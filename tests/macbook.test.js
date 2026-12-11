// MacBook Pro 16" 2019 (A2141): order and fasteners from the iFixit community guides, exercised through the same engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { evaluateBoot } from '../src/core/boot.js';
import { ITEMS } from '../src/data/items.js';
import model from '../src/data/models/macbook-pro-16-2019.js';

const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const fresh = () => new Sim(model, ITEMS);
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };
const screws = (re) => model.parts.filter((p) => p.kind === 'screw' && re.test(p.id));

/** Lower case: six P5 screws, then the clips. */
function openCase(sim) {
  if (!sim.state.flipped) must(sim.flip());
  refused(sim.remove('lowercase'), 'retainedBy', 'lc_clips');
  for (let i = 1; i <= 6; i++) must(sim.remove(`lc_s${i}`));
  must(sim.remove('lc_clips')); must(sim.remove('lowercase'));
}

test('MBP16: factory state boots to macOS from the soldered SSD with soldered memory', () => {
  const b = boot(fresh());
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramTotalGB, 16);
  assert.equal(b.hw.storage.length, 1); assert.equal(b.hw.storage[0].builtIn, true); assert.equal(b.hw.storage[0].sizeGB, 512);
});

test('MBP16: fastener counts follow the guides (case 6 P5, trackpad 13 T5, antenna bar 16 P2, display board 4 T5, logic board 11)', () => {
  assert.equal(screws(/^lc_s\d$/).length, 6);
  assert.deepEqual(screws(/^lc_s\d$/).map((p) => p.spec).filter((s) => s.includes('7.3')).length, 2);
  assert.equal(screws(/^tp_s\d+$/).length, 13);
  assert.equal(screws(/^tp_s\d+$/).filter((p) => p.spec.includes('5.8')).length, 9);
  assert.equal(screws(/^antbar_s\d+$/).length, 16);
  assert.equal(screws(/^dboard_s\d$/).length, 4);
  assert.equal(screws(/^mb_s\d+$/).length, 11);
});

test('MBP16: the battery connector is the isolation point — sticker, data cable, pancake screw, then the connector', () => {
  const sim = fresh(); openCase(sim);
  assert.equal(sim.isolated(), false);
  refused(sim.remove('trackpad'), 'notIsolated');
  refused(sim.remove('batt_conn'), 'retainedBy', 'batt_screw');
  refused(sim.remove('batt_screw'), 'blockedBy', 'batt_sticker');
  must(sim.remove('batt_sticker'));
  must(sim.remove('batt_screw')); must(sim.remove('batt_conn'));
  assert.equal(sim.isolated(), true);
});

test('MBP16: the trackpad leaves from above with the display open after its cable and 13 screws', () => {
  const sim = fresh();
  new Procedure(sim, { remove: ['batt_conn'] }).runAll();
  refused(sim.remove('tp_conn'), 'blockedBy', 'tp_bkt');
  new Procedure(sim, { remove: ['trackpad'] }).runAll();
  assert.equal(sim.isOut('trackpad'), true);
  assert.equal(sim.isOut('tp_conn'), true);
  for (const s of screws(/^tp_s\d+$/)) assert.equal(sim.isOut(s.id), true, s.id);
});

test('MBP16: memory, SSD, CPU, GPU, T2 and Wi-Fi are soldered; fans and heat sink are not removed (undocumented)', () => {
  const sim = fresh();
  for (const id of ['ram', 'ssd', 'cpu', 'gpu', 't2', 'wlan']) refused(sim.remove(id), 'soldered', id);
  for (const id of ['fan_l', 'fan_r', 'heatsink']) { refused(sim.remove(id), 'undocumented', id); assert.equal(sim.isRemovable(id), false); }
  assert.equal(sim.isRemovable('topcase'), false);
  assert.deepEqual(model.upgrades, []);
  for (const id of ['ram', 'ssd', 'touchid']) assert.equal(model.eggs.find((e) => e.id === id).cls, 'incompatible');
});

test('MBP16: the glued battery only comes out after the logic board and the trackpad', () => {
  const sim = fresh();
  new Procedure(sim, { remove: ['batt_conn'] }).runAll();
  const r = sim.remove('battery'); assert.equal(r.ok, false); assert.equal(r.code, 'blockedBy');
  const proc = new Procedure(sim, { remove: ['battery'] }); proc.runAll();
  assert.equal(proc.current().done, true, JSON.stringify(proc.current().step));
  for (const id of ['board', 'trackpad', 'batt_bs', 'kb_conn', 'tbt_l', 'tbt_r']) assert.equal(sim.isOut(id), true, id);
});

test('MBP16: the Touch ID cable is the power switch — without it nothing turns on', () => {
  const sim = fresh();
  new Procedure(sim, { remove: ['tid_conn'] }).runAll();
  const b = evaluateBoot(sim);
  assert.notEqual(b.code, 'os');
});

test('MBP16: full teardown and reassembly round-trips to the factory state', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  const down = new Procedure(sim, { remove: model.parts.filter((p) => sim.isRemovable(p.id)).map((p) => p.id) }); down.runAll();
  assert.equal(down.current().done, true, JSON.stringify(down.current().step));
  assert.equal(sim.isFullyTornDown(), true);
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.deepEqual(sim.state.out, factory);
  assert.equal(sim.state.power.boot.code, 'os');
});

test('MBP16: the planner reaches every removable part and closes up again', () => {
  for (const part of model.parts) {
    const sim = fresh();
    if (!sim.isRemovable(part.id)) continue;
    const proc = new Procedure(sim, { remove: [part.id], assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${part.id}: ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, part.id);
    assert.equal(sim.state.power.boot.code, 'os', part.id);
  }
});

test('MBP16: fan cleaning runs with the lower case off and the battery isolated', () => {
  const sim = fresh();
  const proc = new Procedure(sim, model.procedures.find((p) => p.id === 'clean-fan')); proc.runAll();
  assert.equal(proc.current().done, true, JSON.stringify(proc.current().step));
});

test('MBP16: every fault scenario shows its symptom', () => {
  const EXPECT = {
    dead: (b) => b.code === 'noPower', kbd: (b) => b.warnings.includes('keyboardNotDetected'),
    nodisplay: (b) => b.code === 'os' && !b.video, wifi: (b) => b.warnings.includes('antennaDisconnected'),
    hot: (b) => b.warnings.includes('fanFault'), trackpad: (b) => b.warnings.includes('touchpadNotDetected'),
    ports: (b) => b.warnings.includes('ioBoardMissing'), speaker: (b) => b.warnings.includes('speakerFault'),
    backlight: (b) => b.warnings.includes('backlightDisconnected'),
  };
  assert.deepEqual(model.faults.map((f) => f.id).sort(), Object.keys(EXPECT).sort());
  for (const f of model.faults) {
    const sim = fresh(); must(sim.loadScenario(f.id));
    const b = boot(sim);
    assert.ok(EXPECT[f.id](b), `${f.id}: ${b.code} ${b.warnings}`);
  }
});
