// Surface Laptop 4 13.5": rules taken from Microsoft's official service guide, exercised through the same engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { ITEMS } from '../src/data/items.js';
import sl4 from '../src/data/models/surface-laptop-4.js';

const fresh = (variant) => { const sim = new Sim(sl4, ITEMS); if (variant) sim.reset(variant); return sim; };
const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };

/** Official order: feet → 4 screws → upright, lid open → lift deck → flex cable → deck. */
function liftDeck(sim) {
  must(sim.flip());
  for (let i = 1; i <= 4; i++) { refused(sim.remove(`cs${i}`), 'blockedBy', `foot${i}`); must(sim.remove(`foot${i}`)); must(sim.remove(`cs${i}`)); }
  must(sim.flip());
  refused(sim.remove('cc_lift'), 'needLidOpen');
  must(sim.setLid(true));
  must(sim.remove('cc_lift'));
}

test('SL4: factory state boots to the OS with soldered memory and built-in Wi-Fi', () => {
  const sim = fresh();
  const b = boot(sim);
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramSoldered, true); assert.equal(b.hw.ramType, 'LPDDR4x'); assert.equal(b.hw.ramTotalGB, null);
  assert.equal(b.hw.wlan.builtIn, true); assert.equal(b.hw.storage[0].sizeGB, 256);
});

test('SL4: deck needs the screws out, the lid open, and cannot be pulled while its cable is connected', () => {
  const sim = fresh();
  must(sim.setLid(true));
  refused(sim.remove('ccover'), 'retainedBy', 'cs1');
  refused(sim.remove('cc_lift'), 'retainedBy', 'cs1');
  must(sim.setLid(false));
  liftDeck(sim);
  refused(sim.remove('ccover'), 'retainedBy', 'cc_fpc');
  refused(sim.flip(), 'needLidClosed');
  must(sim.setLid(false)); refused(sim.flip(), 'deckLifted', 'ccover'); must(sim.setLid(true));
  must(sim.remove('cc_fpc')); must(sim.remove('ccover'));
});

test('SL4: the rSSD is the isolation point — no power at all without it, even on AC', () => {
  const sim = fresh(); liftDeck(sim); must(sim.remove('cc_fpc')); must(sim.remove('ccover'));
  refused(sim.remove('ant_l'), 'notIsolated', 'rssd');
  refused(sim.remove('rssd'), 'retainedBy', 'rssd_screw');
  must(sim.remove('rssd_screw')); must(sim.remove('rssd'));
  assert.equal(sim.isolated(), true);
  assert.equal(sim.state.rtcLost, undefined, 'the guide does not claim a clock reset');
  must(sim.setCharger(true)); must(sim.pressPower());
  assert.equal(sim.state.power.boot.code, 'noPower'); assert.equal(sim.state.power.boot.gate, 'rssd');
});

test('SL4: non-service and soldered parts are explained, never removed', () => {
  const sim = fresh(); liftDeck(sim); must(sim.remove('cc_fpc')); must(sim.remove('ccover'));
  for (const id of ['battery', 'board', 'fan', 'heatsink', 'speakers']) refused(sim.remove(id), 'nonService', id);
  refused(sim.remove('cpu'), 'soldered'); refused(sim.remove('ram'), 'soldered');
});

test('SL4: rSSD bay only takes 2230; a new Microsoft rSSD is blank until restored', () => {
  const sim = fresh();
  const proc = new Procedure(sim, { fit: [{ part: 'rssd', item: 'ssd-2242-512' }] }); proc.runAll();
  assert.equal(proc.current().step.kind, 'blocked'); assert.equal(proc.current().step.check.code, 'mechanical');
  must(sim.fitItem('rssd', 'rssd-ms-256'));
  const up = new Procedure(sim, { install: true, assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.equal(sim.state.power.boot.code, 'noOS');
  must(sim.setFirmware(true)); must(sim.installOS('rssd'));
  assert.equal(sim.state.power.boot.code, 'os');
});

test('SL4: refitting removed feet and screws is allowed but reported; fitting new ones clears the note', () => {
  const sim = fresh();
  new Procedure(sim, { remove: ['rssd'], assemble: true, boot: true }).runAll();
  let b = sim.state.power.boot; assert.equal(b.code, 'os');
  assert.ok(b.notes.includes('reusedConsumables'));
  must(sim.pressPower());
  const consumables = sl4.parts.filter((p) => p.consumable && sim.state.used[p.id]).map((p) => p.id);
  assert.deepEqual(consumables.sort(), ['cs1', 'cs2', 'cs3', 'cs4', 'foot1', 'foot2', 'foot3', 'foot4']);
  const fresh2 = fresh();
  const proc = new Procedure(fresh2, { remove: ['cs1', 'cs2', 'cs3', 'cs4'] }); proc.runAll();
  for (const id of consumables) { refused(fresh2.replaceConsumable('ccover'), 'fixed'); if (fresh2.isOut(id)) must(fresh2.replaceConsumable(id)); }
  new Procedure(fresh2, { assemble: true, boot: true }).runAll();
  assert.equal(fresh2.state.power.boot.notes.includes('reusedConsumables'), false);
});

test('SL4: full teardown and reassembly round-trips (display included)', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  const down = new Procedure(sim, { remove: sl4.parts.filter((p) => sim.isRemovable(p.id)).map((p) => p.id) });
  down.runAll();
  assert.equal(down.current().done, true, JSON.stringify(down.current().step));
  assert.equal(sim.isFullyTornDown(), true);
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.deepEqual(sim.state.out, factory);
  assert.equal(sim.state.power.boot.code, 'os'); assert.deepEqual(sim.state.power.boot.warnings, []);
});

test('SL4: the planner reaches every removable part and closes up again', () => {
  for (const part of sl4.parts) {
    const sim = fresh();
    if (!sim.isRemovable(part.id)) continue;
    const proc = new Procedure(sim, { remove: [part.id], assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${part.id}: ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, part.id);
    assert.equal(sim.state.power.boot.code, 'os', part.id);
  }
});

test('SL4: every fault scenario shows a symptom and the guide can fix it', () => {
  const EXPECT = {
    dead: (b) => b.code === 'noPower', kbd: (b) => b.code === 'os' && b.warnings.includes('keyboardNotDetected'),
    noboot: (b) => b.code === 'noOS', nodisplay: (b) => b.code === 'os' && !b.video, wifi: (b) => b.warnings.includes('antennaDisconnected'),
  };
  assert.deepEqual(sl4.faults.map((f) => f.id).sort(), Object.keys(EXPECT).sort());
  for (const f of sl4.faults) {
    const sim = fresh(); must(sim.loadScenario(f.id));
    const b = boot(sim);
    assert.ok(EXPECT[f.id](b), `${f.id}: ${b.code} ${b.warnings}`);
    if (f.id === 'noboot') { must(sim.setFirmware(true)); must(sim.installOS('rssd')); assert.equal(sim.scenarioSolved(), true); continue; }
    const proc = new Procedure(sim, { assemble: true, boot: true }); proc.runAll();
    if (sim.state.power.on && !sim.scenarioSolved()) { must(sim.pressPower()); new Procedure(sim, { remove: [f.apply.out[0] === 'rssd' ? 'rssd_screw' : 'ccover'] }).runAll(); }
    const fix = new Procedure(sim, { assemble: true, boot: true }); fix.runAll();
    assert.equal(sim.scenarioSolved(), true, `${f.id}: ${JSON.stringify(sim.state.power.boot?.code)} ${sim.state.power.boot?.warnings}`);
  }
});
