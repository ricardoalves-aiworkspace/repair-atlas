// HP ProBook 440 G11: order, prerequisites and screws from HP's Maintenance and Service Guide, exercised through the engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { evaluateBoot } from '../src/core/boot.js';
import { ITEMS, itemAllowed } from '../src/data/items.js';
import model from '../src/data/models/hp-probook-440-g11.js';

const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const fresh = (variant) => { const s = new Sim(model, ITEMS); if (variant) s.reset(variant); return s; };
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };
const bySpec = (spec) => model.parts.filter((p) => p.kind === 'screw' && p.spec === spec).length;
const run = (sim, remove) => { const p = new Procedure(sim, { remove }); p.runAll(); assert.equal(p.current().done, true, JSON.stringify(p.current().step)); return p; };

function openCover(sim) {
  if (!sim.state.flipped) must(sim.flip());
  refused(sim.remove('cover'), 'retainedBy');
  for (let i = 1; i <= 5; i++) must(sim.remove(`cs${i}`));
  must(sim.remove('cover_pry')); must(sim.remove('cover'));
}

test('ProBook 440 G11: both reference configurations boot with their memory, drive, graphics and Wi-Fi', () => {
  const a = boot(fresh('pb440g11-u5'));
  assert.equal(a.code, 'os'); assert.deepEqual(a.warnings, []);
  assert.equal(a.hw.ramTotalGB, 16); assert.equal(a.hw.storage[0].sizeGB, 512);
  assert.equal(a.hw.fans.length, 1); assert.equal(a.hw.wlan.antennaTotal, 2);
  const b = boot(fresh('pb440g11-u7'));
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramTotalGB, 32); assert.equal(b.hw.storage[0].sizeGB, 1000);
  assert.match(JSON.stringify(b.hw), /Arc/);
});

test('ProBook 440 G11: screw counts and sizes follow the guide', () => {
  assert.equal(model.parts.filter((p) => p.kind === 'screw' && p.spec.startsWith('Phillips cativo')).length, 9); // 5 cover + 4 heat sink
  assert.equal(bySpec('M2.5×4.0'), 6);             // display hinges
  assert.equal(bySpec('M2.0×1.8'), 3);             // system board
  assert.equal(bySpec('M2.0×4.0'), 3 + 5 + 3 + 1); // fan, I/O board (WLAN-only), system board, SSD
  assert.equal(bySpec('M2.0×2.0'), 4 + 4);         // speakers, touchpad
  assert.equal(bySpec('M1.6×2.0'), 3);             // touchpad
  assert.equal(bySpec('M2.0×2.5'), 2 + 1);         // fingerprint bracket, SSD
  assert.equal(bySpec('M2.0×3.0'), 1);             // WLAN module
  assert.equal(model.parts.find((p) => p.id === 'io_s5').conf, 'approx');
});

test('ProBook 440 G11: the battery cable is the isolation point and the RTC battery never comes off', () => {
  const sim = fresh(); openCover(sim);
  assert.equal(sim.isolated(), false);
  refused(sim.remove('ram_shield'), 'notIsolated');
  must(sim.remove('batt_conn'));
  assert.equal(sim.isolated(), true);
  assert.equal(!!sim.state.rtcLost, false);
  assert.equal(sim.isRemovable('rtc'), false);
  refused(sim.remove('rtc'), 'nonService', 'rtc');
});

test('ProBook 440 G11: memory sits under a shield; WLAN antennas under a protector', () => {
  const sim = fresh();
  run(sim, ['batt_conn']);
  refused(sim.remove('ram1_la'), 'blockedBy', 'ram_shield');
  refused(sim.remove('ant_main'), 'blockedBy', 'wlan_prot');
  run(sim, ['ram1', 'wlan']);
  for (const id of ['ram_shield', 'ram1_la', 'ram1_lb', 'wlan_prot', 'ant_main', 'ant_aux', 'wlan_s']) assert.equal(sim.isOut(id), true, id);
  assert.equal(sim.isIn('battery'), true);
});

test('ProBook 440 G11: SSD slot takes 2280 and 2230 NVMe, not SATA', () => {
  const slot = model.parts.find((p) => p.id === 'ssd').slot;
  assert.deepEqual(slot.forms.sort(), ['m2-2230-m', 'm2-2280-m']);
  assert.equal(itemAllowed(ITEMS['ssd-2230-512-hp'], model.id), true);
  assert.equal(slot.forms.includes(ITEMS['ssd-sata-25'].form), false);
});

test('ProBook 440 G11: fingerprint board needs the battery out and the speakers lifted; I/O board needs the fan out', () => {
  const sim = fresh();
  run(sim, ['fpr']);
  for (const id of ['battery', 'speakers', 'spk_route', 'fpr_bkt', 'fpr_conn']) assert.equal(sim.isOut(id), true, id);
  const s2 = fresh();
  run(s2, ['io']);
  for (const id of ['battery', 'fan', 'fan_clip', 'io_door', 'io_conn', 'io_s5']) assert.equal(s2.isOut(id), true, id);
  assert.equal(s2.isIn('board'), true);
});

test('ProBook 440 G11: touchpad comes out from inside after the battery and the speaker cable', () => {
  const sim = fresh();
  run(sim, ['touchpad']);
  for (const id of ['battery', 'spk_route', 'tp_conn', 'tp_tape', 'tp_s1', 'tp_m3']) assert.equal(sim.isOut(id), true, id);
  assert.equal(sim.isIn('board'), true);
});

test('ProBook 440 G11: system board without removing the heat sink; display needs antennas, cable and hinge clip', () => {
  const sim = fresh();
  run(sim, ['board']);
  assert.equal(sim.isIn('heatsink'), true);
  for (const id of ['battery', 'fan', 'io_bkt', 'kb_conn', 'kbl_conn', 'disp_conn', 'io_conn', 'fpr_conn', 'mb_s1', 'mb_s6']) assert.equal(sim.isOut(id), true, id);
  assert.equal(sim.isIn('io'), true);
  const s2 = fresh();
  run(s2, ['display']);
  for (const id of ['ant_main', 'ant_aux', 'disp_conn', 'disp_clip', 'hinge_s6']) assert.equal(s2.isOut(id), true, id);
  assert.equal(s2.isIn('board'), true); assert.equal(s2.isIn('battery'), true);
});

test('ProBook 440 G11: processor is integrated; keyboard is the top cover; paste work available', () => {
  const sim = fresh();
  refused(sim.remove('cpu'), 'soldered', 'cpu');
  assert.equal(sim.isRemovable('topcover'), false);
  assert.equal(sim.isRemovable('heatsink'), true);
  assert.deepEqual(model.upgrades, ['ram1', 'ram2', 'ssd', 'wlan']);
  for (const e of model.eggs) if (e.try) assert.equal(itemAllowed(ITEMS[e.try.item], model.id), true, e.id);
});

test('ProBook 440 G11: full teardown and reassembly round-trips to the factory state', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  const down = new Procedure(sim, model.procedures.find((p) => p.id === 'topcover-swap')); down.runAll();
  assert.equal(down.current().done, true, JSON.stringify(down.current().step));
  assert.equal(sim.isFullyTornDown(), true);
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.deepEqual(sim.state.out, factory);
  assert.equal(sim.state.power.boot.code, 'os');
});

test('ProBook 440 G11: the planner reaches every removable part and closes up again', () => {
  for (const part of model.parts) {
    const sim = fresh();
    if (!sim.isRemovable(part.id)) continue;
    const proc = new Procedure(sim, { remove: [part.id], assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${part.id}: ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, part.id);
    assert.equal(sim.state.power.boot.code, 'os', part.id);
  }
});

test('ProBook 440 G11: every procedure completes', () => {
  for (const p of model.procedures) {
    const sim = fresh();
    const proc = new Procedure(sim, p); proc.runAll();
    assert.equal(proc.current().done, true, `${p.id}: ${JSON.stringify(proc.current().step)}`);
    for (const id of p.remove) assert.equal(sim.isOut(id), true, `${p.id}: ${id}`);
  }
});

test('ProBook 440 G11: every fault scenario shows its symptom', () => {
  const EXPECT = {
    black: (b) => b.code === 'ramUnseated' || b.warnings.includes('ramUnseated'), badram: (b) => b.code === 'ramFault' || b.warnings.includes('ramFault'),
    noboot: (b) => b.code === 'noOS', hot: (b) => b.warnings.includes('fanFault'), wifi: (b) => b.warnings.includes('antennaDisconnected'),
    keyboard: (b) => b.warnings.includes('keyboardNotDetected'), nodisplay: (b) => b.code === 'os' && !b.video && b.warnings.includes('cameraNotDetected'),
    ports: (b) => b.warnings.includes('ioBoardMissing'), touchpad: (b) => b.warnings.includes('touchpadNotDetected'),
  };
  assert.deepEqual(model.faults.map((f) => f.id).sort(), Object.keys(EXPECT).sort());
  for (const f of model.faults) {
    const sim = fresh(); must(sim.loadScenario(f.id));
    const b = boot(sim);
    assert.ok(EXPECT[f.id](b), `${f.id}: ${b.code} ${b.warnings}`);
  }
});
