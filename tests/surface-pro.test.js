// Surface Pro 9 (Intel) — the first model built with the generic Surface Pro builder. Rules come from Microsoft's
// official Surface Pro 9 service guide; the tablet form (no lid) is exercised through the same engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { ITEMS, itemsForSlot } from '../src/data/items.js';
import sp9 from '../src/data/models/surface-pro-9.js';
import { buildSurfacePro } from '../src/data/models/surface-pro.parts.js';

const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const fresh = () => new Sim(sp9, ITEMS);
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };
const count = (prefix) => sp9.parts.filter((p) => p.kind === 'screw' && p.retains === prefix).length;

/** Official front end: screen-down, kickstand open, door, screw, rSSD, screen-up. */
function rssdOut(sim) {
  must(sim.flip());
  refused(sim.remove('ssd_door'), 'blockedBy', 'ks_open');
  must(sim.remove('ks_open')); must(sim.remove('ssd_door'));
  refused(sim.remove('rssd'), 'retainedBy', 'rssd_screw');
  must(sim.remove('rssd_screw')); must(sim.remove('rssd'));
  must(sim.flip());
}
function displayOut(sim) {
  rssdOut(sim);
  must(sim.remove('disp_psa'));
  refused(sim.remove('display'), 'retainedBy', 'disp_fpc');
  refused(sim.remove('disp_fpc'), 'retainedBy', 'disp_shield');
  must(sim.remove('disp_shield')); must(sim.remove('disp_fpc')); must(sim.remove('display'));
}

test('SP9: a tablet has no lid — lid commands refused, power and flip work without one', () => {
  const sim = fresh();
  assert.equal(sim.hasLid, false);
  refused(sim.setLid(true), 'noLid');
  const b = boot(sim);
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramType, 'LPDDR5'); assert.equal(b.hw.storage[0].sizeGB, 256); assert.match(b.hw.cpu, /i5-1235U/);
  must(sim.pressPower()); must(sim.flip()); must(sim.flip());
});

test('SP9: screw counts and drivers match the guide (2 / 1 / 2 / 14 / 8 + 1 / 2 / 3 + 2 / 6 / 2 / 5)', () => {
  assert.deepEqual(['kickstand', 'rssd', 'surflink', 'thermal', 'battery', 'buttons', 'spk_l', 'spk_r', 'wifi_deck', 'cam_r', 'board'].map(count), [2, 1, 2, 14, 9, 2, 3, 2, 6, 2, 5]);
  const spec = (id) => sp9.parts.find((p) => p.id === id).spec;
  assert.equal(spec('battery_s1'), 'Torx Plus 4IP'); assert.equal(spec('battery_s9'), 'Torx Plus 3IP');
  assert.equal(spec('wifi_deck_s1'), 'Torx Plus 5IP'); assert.equal(spec('wifi_deck_s5'), 'Torx Plus 3IP');
});

test('SP9: rSSD comes out from the back with the kickstand open, without touching the display', () => {
  const sim = fresh();
  refused(sim.remove('ks_open'), 'needFlip');
  rssdOut(sim);
  assert.equal(sim.isIn('display'), true);
  assert.equal(itemsForSlot('rssd', sp9.id).some((i) => i.id === 'rssd-sl3-256'), false, 'Laptop 3 rSSD part numbers are not offered');
});

test('SP9: the display needs the rSSD out; the shield lid goes back before bonding', () => {
  const sim = fresh();
  refused(sim.remove('disp_psa'), 'blockedBy', 'rssd');
  displayOut(sim);
  must(sim.install('display'));
  refused(sim.install('disp_psa'), 'needFirst', 'disp_shield');
  refused(sim.install('disp_shield'), 'targetMissing', 'disp_fpc');
  must(sim.install('disp_fpc')); must(sim.install('disp_shield'));
  must(sim.install('disp_psa'));
  assert.ok(sim.state.used.disp_psa && sim.state.used.disp_shield, 'adhesive and shield are single-use');
});

test('SP9: lifted display blocks turning the tablet over', () => {
  const sim = fresh(); rssdOut(sim); must(sim.remove('disp_psa'));
  refused(sim.flip(), 'deckLifted', 'display');
});

test('SP9: official internal order — Surflink before thermal, thermal before battery, Wi-Fi deck before cameras', () => {
  const sim = fresh(); displayOut(sim);
  refused(sim.remove('thermal'), 'blockedBy', 'surflink');
  refused(sim.remove('batt_conn'), 'blockedBy', 'surflink');
  for (let i = 1; i <= 2; i++) must(sim.remove(`surflink_s${i}`));
  must(sim.remove('sc_conn')); must(sim.remove('surflink'));
  refused(sim.remove('batt_conn'), 'blockedBy', 'thermal');
  must(sim.remove('fan_conn')); for (let i = 1; i <= 14; i++) must(sim.remove(`thermal_s${i}`)); must(sim.remove('thermal'));
  must(sim.remove('batt_conn'));
  assert.equal(sim.isolated(), true, 'the battery connector is the isolation point');
  refused(sim.remove('cam_f'), 'blockedBy', 'wifi_deck');
  refused(sim.remove('wifi_fpc1'), 'blockedBy', 'wifi_shield');
  refused(sim.remove('cpu'), 'soldered'); refused(sim.remove('ram'), 'soldered');
});

test('SP9: reusing the thermal module is recorded; a new module brings fresh thermal interface', () => {
  const sim = fresh();
  const out = new Procedure(sim, { remove: ['thermal'] }); out.runAll();
  assert.equal(out.current().done, true, JSON.stringify(out.current().step));
  assert.equal(sim.state.thermal.paste, 'disturbed');
  must(sim.replaceConsumable('thermal'));
  assert.equal(sim.state.thermal.paste, 'fresh');
});

test('SP9: every removable part can be reached and put back by the planner, and the tablet boots clean', () => {
  for (const p of sp9.parts) {
    const sim = fresh();
    if (!sim.isRemovable(p.id)) continue;
    const down = new Procedure(sim, { remove: [p.id] }); down.runAll();
    assert.equal(down.current().done, true, `${p.id}: ${JSON.stringify(down.current().step)}`);
    const up = new Procedure(sim, { install: true, assemble: true, boot: true }); up.runAll();
    assert.equal(up.current().done, true, `${p.id} back: ${JSON.stringify(up.current().step)}`);
    assert.equal(sim.state.power.boot.code, 'os', p.id);
  }
});

test('SP9: every fault scenario shows a symptom and is fixed by putting things back', () => {
  for (const f of sp9.faults) {
    const sim = fresh(); sim.loadScenario(f.id);
    if (f.id === 'dead') must(sim.setCharger(true));
    must(sim.pressPower());
    const b = sim.state.power.boot;
    assert.ok(b.code !== 'os' || b.warnings.length, `${f.id}: no symptom`);
    if (f.id === 'nobutton') assert.equal(b.code, 'noPower');
    if (f.id === 'camera') assert.ok(b.warnings.includes('cameraNotDetected'));
    if (f.id === 'nodisplay') assert.ok(b.warnings.includes('noInternalDisplay'));
    if (f.id === 'noboot') continue; // fixed by restoring the image, covered in the Laptop tests
    if (sim.state.power.on) must(sim.pressPower());
    if (sim.state.power.charger) must(sim.setCharger(false));
    const fix = new Procedure(sim, { install: true, assemble: true, boot: true }); fix.runAll();
    assert.equal(fix.current().done, true, `${f.id}: ${JSON.stringify(fix.current().step)}`);
    assert.equal(sim.state.power.boot.code, 'os', f.id);
    if (sim.state.power.boot.warnings.includes('pasteDisturbed')) {
      // reaching the battery connector meant lifting the thermal module: the guide wants a NEW one every time
      assert.ok(sim.state.used.thermal, f.id);
      must(sim.pressPower());
      const again = new Procedure(sim, { remove: ['thermal'] }); again.runAll();
      must(sim.replaceConsumable('thermal'));
      const back = new Procedure(sim, { install: true, assemble: true, boot: true }); back.runAll();
    }
    assert.deepEqual(sim.state.power.boot.warnings, [], f.id);
  }
});

test('Surface Pro builder is generic: another generation is just different data', () => {
  // A spec shaped like the Pro 11 / Pro 10 (Wi-Fi) guide: buttons before the thermal module, speakers right after the display.
  const mods = [
    { id: 'buttons', group: 'input', after: [], name: 'b', pos: [-100, 2, -100], geo: { type: 'box', w: 30, h: 1, d: 5 }, screws: [{ driver: 'T3', y: 3, at: [[-110, -100], [-90, -100]] }] },
    { id: 'surflink', group: 'power', after: [], name: 's', pos: [110, 7, 0], geo: { type: 'box', w: 10, h: 0.4, d: 60 }, screws: [{ driver: 'T3', y: 7, at: [[110, 10], [110, -20]] }], conns: [{ id: 'sc_conn', to: 'board', name: 'c', pos: [100, 5, -30], geo: { type: 'ribbon', w: 6, to: [0, 0, 5] } }] },
    { id: 'thermal', group: 'cooling', after: ['surflink', 'buttons'], name: 't', pos: [0, 6, 0], geo: { type: 'box', w: 40, h: 1, d: 30 }, conns: [{ id: 'fan_conn', to: 'board', name: 'f', pos: [20, 5, -30], geo: { type: 'ribbon', w: 6, to: [0, 0, 5] } }] },
    { id: 'battery', group: 'power', after: ['surflink', 'buttons', 'thermal'], name: 'bt', pos: [0, 2, 50], geo: { type: 'box', w: 200, h: 4, d: 80 }, conns: [{ id: 'batt_conn', to: 'board', name: 'bc', pos: [0, 5, -10], geo: { type: 'ribbon', w: 6, to: [0, 0, 5] } }] },
    { id: 'board', group: 'board', after: ['surflink', 'buttons', 'thermal'], name: 'mb', pos: [0, 3.6, 0], geo: { type: 'box', w: 200, h: 1, d: 80 } },
  ];
  const { parts } = buildSurfacePro({ ...SPEC_LIKE, modules: mods });
  const thermal = parts.find((p) => p.id === 'thermal');
  assert.deepEqual(thermal.blockedBy, ['display', 'surflink', 'buttons']);
  assert.equal(parts.filter((p) => p.retains === 'buttons').length, 2);
});

const SPEC_LIKE = {
  label: 'test', dims: { w: 287, d: 209, h: 9.3 }, screen: { w: 260, h: 170 }, ports: [{ id: 'sc', side: 'right', type: 'surface', z: 0 }], chargePort: 'sc',
  rssdShape: 'rssd-sp9-256', ramType: 'LPDDR5x', wlanLabel: 'Wi-Fi',
  kickstand: { hingeZ: -50, openDeg: 90, screwX: [-129, 129], driver: 'T3', src: ['sg'] },
  door: { tool: 'press', pos: [0, 0], w: 30, d: 40, src: ['sg'] }, rssd: { pos: [0, -20], driver: 'T3', src: ['sg'] }, display: { fpc: [0, -80], src: ['sg'] },
  soldered: { cpu: { pos: [0, 1, 0], geo: { type: 'box', w: 10, h: 1, d: 10 }, src: ['sg'] }, ram: { pos: [0, 1, 0], geo: { type: 'box', w: 10, h: 1, d: 10 }, name: 'ram', src: ['sg'] } },
  roles: {},
};
