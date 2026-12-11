// Simulation core: dependency rules, history, planner, boot evaluation, scenarios and procedures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { evaluateBoot } from '../src/core/boot.js';
import { Procedure, stepToRemove, stepToBoot } from '../src/core/guide.js';
import { ITEMS } from '../src/data/items.js';
import tecra from '../src/data/models/tecra-a50-j.js';

const fresh = (variant) => { const sim = new Sim(tecra, ITEMS); if (variant) sim.reset(variant); return sim; };
const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
/** Open the machine up to the point where internal parts may be handled. */
function openUp(sim) {
  must(sim.flip());
  for (let i = 1; i <= 9; i++) must(sim.remove(`cs${i}`));
  must(sim.remove('cover_clips'));
  must(sim.remove('cover'));
  must(sim.remove('batt_conn'));
}
const bootNow = (sim) => { new Procedure(sim, { boot: true }).runAll(); return sim.state.power.boot; };

test('factory state: everything fitted, second RAM slot empty', () => {
  const sim = fresh();
  assert.equal(sim.placement('ram2'), 'none');
  assert.equal(sim.isIn('ram1'), true);
  assert.equal(sim.isFullyAssembled(), true);
  assert.equal(sim.isFullyTornDown(), false);
});

test('blocked actions always carry a reason code', () => {
  const sim = fresh();
  refused(sim.remove('cover'), 'retainedBy', 'cs1');
  refused(sim.remove('cs1'), 'needFlip');
  refused(sim.remove('ram1'), 'notIsolated', 'batt_conn');
  refused(sim.remove('cpu'), 'soldered', 'cpu');
  refused(sim.remove('topcover'), 'fixed', 'topcover');
  refused(sim.pressPower(), 'lidClosed');
  refused(sim.install('cover'), 'alreadyIn', 'cover');
  refused(sim.undo(), 'nothingToUndo');
});

test('orientation: flip needs lid closed, power off and charger unplugged', () => {
  const sim = fresh();
  must(sim.setLid(true));
  refused(sim.flip(), 'needLidClosed');
  must(sim.setLid(false));
  must(sim.setCharger(true));
  refused(sim.flip(), 'chargerConnected');
  must(sim.setCharger(false));
  must(sim.flip());
  refused(sim.setLid(true), 'needUpright');
  refused(sim.pressPower(), 'needUpright');
});

test('electrical safety: power and charger block internal work', () => {
  const sim = fresh();
  must(sim.setLid(true)); must(sim.pressPower());
  assert.equal(sim.state.power.boot.code, 'os');
  refused(sim.remove('cs1'), 'powerOn');
  must(sim.pressPower());
  must(sim.setCharger(true));
  refused(sim.remove('cs1'), 'chargerConnected');
});

test('physical chain: cover → battery isolation → latches → RAM', () => {
  const sim = fresh();
  must(sim.flip());
  refused(sim.remove('cover_clips'), 'retainedBy', 'cs1');
  for (let i = 1; i <= 9; i++) must(sim.remove(`cs${i}`));
  refused(sim.remove('cover'), 'retainedBy', 'cover_clips');
  must(sim.remove('cover_clips')); must(sim.remove('cover'));
  refused(sim.remove('ram1'), 'notIsolated', 'batt_conn');
  must(sim.remove('batt_conn'));
  refused(sim.remove('ram1'), 'retainedBy', 'ram1_la');
  must(sim.remove('ram1_la')); must(sim.remove('ram1_lb'));
  must(sim.remove('ram1'));
  assert.equal(sim.placement('ram1'), 'bench');
  refused(sim.remove('board'), 'retainedBy');
  refused(sim.remove('touchpad'), 'blockedBy', 'battery');
  refused(sim.remove('usbboard'), 'blockedBy', 'hinge_l1');
});

test('reassembly rules: tilted module stops the cover; install re-opens latches', () => {
  const sim = fresh(); openUp(sim);
  must(sim.remove('ram1_la')); must(sim.remove('ram1_lb'));
  must(sim.install('batt_conn'));
  refused(sim.install('cover'), 'collision', 'ram1');
  must(sim.remove('batt_conn'));
  must(sim.remove('ram1')); must(sim.install('ram1'));
  assert.equal(sim.isOut('ram1_la'), true, 'module goes in tilted, latches still open');
  must(sim.install('ram1_la')); must(sim.install('ram1_lb'));
  must(sim.install('batt_conn')); must(sim.install('cover'));
});

test('undo / redo restore state and history exactly', () => {
  const sim = fresh();
  must(sim.flip()); must(sim.remove('cs1')); must(sim.remove('cs2'));
  assert.equal(sim.log.length, 3);
  must(sim.undo());
  assert.equal(sim.isIn('cs2'), true); assert.equal(sim.log.length, 2);
  must(sim.undo()); must(sim.undo());
  assert.equal(sim.state.flipped, false); assert.equal(sim.log.length, 0);
  must(sim.redo()); must(sim.redo()); must(sim.redo());
  assert.equal(sim.isOut('cs2'), true); assert.equal(sim.log.length, 3);
  refused(sim.redo(), 'nothingToRedo');
  must(sim.undo()); must(sim.remove('cs3'));
  refused(sim.redo(), 'nothingToRedo');
});

test('full teardown then reassembly round-trips through the rules', () => {
  const sim = fresh();
  const down = new Procedure(sim, { remove: tecra.parts.filter((p) => sim.isRemovable(p.id)).map((p) => p.id) });
  const n = down.runAll();
  assert.equal(down.current().done, true, `teardown stopped: ${JSON.stringify(down.current().step)}`);
  assert.equal(sim.isFullyTornDown(), true);
  assert.ok(n > 60, `expected a long procedure, got ${n} steps`);
  const up = new Procedure(sim, { assemble: true, boot: true });
  up.runAll();
  assert.equal(up.current().done, true, `reassembly stopped: ${JSON.stringify(up.current().step)}`);
  assert.equal(sim.isFullyAssembled(), true);
  const b = sim.state.power.boot;
  assert.equal(b.code, 'os');
  assert.deepEqual(b.warnings, ['pasteDisturbed'], 'heatsink was lifted and the paste not renewed');
  assert.ok(b.notes.includes('rtcReset'));
});

test('the planner never proposes a step the rules refuse (every single target)', () => {
  for (const part of tecra.parts) {
    const sim = fresh();
    if (!sim.isRemovable(part.id) || sim.isOut(part.id)) continue;
    const proc = new Procedure(sim, { remove: [part.id], assemble: true, boot: true });
    proc.runAll();
    assert.equal(proc.current().done, true, `${part.id}: stopped at ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, part.id);
    assert.equal(sim.state.power.boot.code, 'os', part.id);
  }
});

test('soldered and fixed parts resolve to an explained block, not a removal', () => {
  const sim = fresh();
  const step = stepToRemove(sim, 'cpu');
  assert.equal(step.kind, 'blocked'); assert.equal(step.check.code, 'soldered');
});

test('boot: no RAM, unseated RAM, faulty RAM', () => {
  let sim = fresh(); openUp(sim);
  must(sim.remove('ram1_la')); must(sim.remove('ram1_lb'));
  assert.equal(evaluateBoot(sim).code, 'noPower', 'battery isolated and no charger');
  must(sim.install('batt_conn'));
  assert.equal(evaluateBoot(sim).code, 'ramUnseated');
  must(sim.remove('batt_conn')); must(sim.remove('ram1')); must(sim.install('batt_conn'));
  assert.equal(evaluateBoot(sim).code, 'noRam');
  must(sim.remove('batt_conn'));
  must(sim.fitItem('ram1', 'ram-ddr4-8g-faulty')); must(sim.install('ram1')); must(sim.install('ram1_la')); must(sim.install('ram1_lb')); must(sim.install('batt_conn'));
  const b = evaluateBoot(sim);
  assert.equal(b.code, 'ramFault'); assert.equal(b.post, false); assert.equal(b.video, false);
});

test('boot: incompatible memory does not go into the slot', () => {
  const sim = fresh(); openUp(sim);
  must(sim.remove('ram1_la')); must(sim.remove('ram1_lb')); must(sim.remove('ram1'));
  must(sim.fitItem('ram1', 'ram-ddr3l-8g'));
  refused(sim.install('ram1'), 'mechanical', 'ram1');
  refused(sim.fitItem('ram1', 'ssd-nvme-512'), 'wrongSlot');
  refused(sim.fitItem('ssd', 'ssd-nvme-512'), 'mustRemoveFirst');
});

test('boot: blank SSD → no OS → firmware restore → boots', () => {
  const sim = fresh(); openUp(sim);
  must(sim.remove('ssd_screw')); must(sim.remove('ssd'));
  must(sim.install('batt_conn'));
  assert.equal(evaluateBoot(sim).code, 'noBootDevice');
  must(sim.remove('batt_conn'));
  must(sim.fitItem('ssd', 'ssd-nvme-1tb')); must(sim.install('ssd')); must(sim.install('ssd_screw'));
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(sim.state.power.boot.code, 'noOS');
  assert.equal(sim.state.power.on, true);
  must(sim.setFirmware(true));
  must(sim.installOS('ssd'));
  assert.equal(sim.state.power.boot.code, 'os');
  assert.equal(sim.state.power.boot.hw.storage[0].sizeGB, 1000);
});

test('boot: power path — battery disconnected needs the charger', () => {
  const sim = fresh(); openUp(sim);
  must(sim.install('cover')); must(sim.install('cover_clips'));
  for (let i = 1; i <= 9; i++) must(sim.install(`cs${i}`));
  let b = bootNow(sim);
  assert.equal(b.code, 'noPower'); assert.equal(sim.state.power.on, false);
  must(sim.setCharger(true));
  must(sim.pressPower());
  b = sim.state.power.boot;
  assert.equal(b.code, 'os'); assert.equal(b.source, 'ac');
  assert.ok(b.warnings.includes('batteryDisconnected'));
  must(sim.setCharger(false));
  assert.equal(sim.state.power.on, false, 'pulling the only power source shuts the machine off');
});

test('boot: fan unplugged → thermal alert; no heatsink → protection trip', () => {
  let sim = fresh(); openUp(sim);
  must(sim.remove('fan_conn1')); must(sim.install('batt_conn'));
  let b = evaluateBoot(sim);
  assert.equal(b.code, 'os'); assert.ok(b.warnings.includes('fanFault')); assert.equal(b.hw.thermal, 'critical');
  assert.deepEqual(b.hw.fans.map((f) => f.connected), [false, true]);
  sim = fresh(); openUp(sim);
  for (const s of ['hs_s3', 'hs_s2', 'hs_s1']) must(sim.remove(s));
  must(sim.remove('heatsink')); must(sim.install('batt_conn'));
  b = evaluateBoot(sim);
  assert.equal(b.code, 'thermalTrip'); assert.equal(b.on, false);
});

test('upgrade: 8 GB + 16 GB is recognised as dual channel with Iris Xe', () => {
  const sim = fresh();
  assert.equal(bootNow(sim).hw.gpu, 'Intel UHD Graphics (Xe)');
  assert.ok(sim.state.power.boot.notes.includes('singleChannel'));
  const proc = new Procedure(sim, { fit: [{ part: 'ram2', item: 'ram-ddr4-16g-3200' }], assemble: true, boot: true });
  proc.runAll();
  assert.equal(proc.current().done, true, JSON.stringify(proc.current().step));
  const b = sim.state.power.boot;
  assert.equal(b.code, 'os'); assert.equal(b.hw.ramTotalGB, 24); assert.equal(b.hw.channels, 2);
  assert.equal(b.hw.gpu, 'Intel Iris Xe Graphics (80 EU)');
  assert.deepEqual(b.warnings, []);
});

test('upgrade: slower module limits speed; 64 GB is flagged as above the official maximum', () => {
  let sim = fresh();
  new Procedure(sim, { fit: [{ part: 'ram2', item: 'ram-ddr4-8g-2666' }], assemble: true, boot: true }).runAll();
  assert.equal(sim.state.power.boot.hw.ramSpeed, 2666);
  assert.ok(sim.state.power.boot.notes.includes('ramSpeedLimited'));
  sim = fresh();
  new Procedure(sim, { fit: [{ part: 'ram1', item: 'ram-ddr4-32g-3200' }, { part: 'ram2', item: 'ram-ddr4-32g-3200' }], assemble: true, boot: true }).runAll();
  assert.equal(sim.state.power.boot.hw.ramTotalGB, 64);
  assert.ok(sim.state.power.boot.notes.includes('ramAboveOfficial'));
});

test('upgrade: unsupported WLAN card fits but is not recognised; incompatible part blocks with a reason', () => {
  let sim = fresh();
  new Procedure(sim, { fit: [{ part: 'wlan', item: 'wlan-ax211' }], assemble: true, boot: true }).runAll();
  assert.ok(sim.state.power.boot.warnings.includes('wlanUnsupported'));
  sim = fresh();
  const proc = new Procedure(sim, { fit: [{ part: 'ssd', item: 'ssd-sata-25' }], assemble: true, boot: true });
  proc.runAll();
  const cur = proc.current();
  assert.equal(cur.done, false); assert.equal(cur.step.kind, 'blocked'); assert.equal(cur.step.check.code, 'mechanical');
});

test('maintenance: repaste and fan cleaning end with a clean bill of health', () => {
  for (const p of tecra.procedures) {
    const sim = fresh();
    if (p.wear) must(sim.applyWear());
    const proc = new Procedure(sim, { remove: p.remove, actions: p.actions, assemble: true, boot: true });
    proc.runAll();
    assert.equal(proc.current().done, true, `${p.id}: ${JSON.stringify(proc.current().step)}`);
    const b = sim.state.power.boot;
    assert.equal(b.code, 'os', p.id);
    assert.deepEqual(b.warnings, [], p.id);
  }
});

test('maintenance actions are refused with a reason when preconditions are missing', () => {
  const sim = fresh();
  refused(sim.maintenance('cleanPaste'), 'blockedBy', 'heatsink');
  refused(sim.maintenance('cleanFan'), 'blockedBy', 'cover');
  openUp(sim);
  for (const s of ['hs_s3', 'hs_s2', 'hs_s1']) must(sim.remove(s));
  must(sim.remove('heatsink'));
  refused(sim.maintenance('applyPaste'), 'pasteNotClean');
  must(sim.maintenance('cleanPaste')); must(sim.maintenance('applyPaste'));
  assert.equal(sim.state.thermal.paste, 'fresh');
});

const EXPECT = {
  dead: (b) => b.code === 'noPower',
  black: (b) => b.code === 'ramUnseated',
  badram: (b) => b.code === 'ramFault',
  noboot: (b) => b.code === 'noOS',
  hot: (b) => b.code === 'os' && b.warnings.includes('fanFault'),
  wifi: (b) => b.code === 'os' && b.warnings.includes('antennaDisconnected'),
  nodisplay: (b) => b.code === 'os' && b.video === false,
};
const FIX = {
  dead: (sim) => { must(sim.install('batt_conn')); },
  black: (sim) => { must(sim.remove('batt_conn')); must(sim.install('ram1_lb')); },
  badram: (sim) => { must(sim.remove('batt_conn')); must(sim.remove('ram1_la')); must(sim.remove('ram1_lb')); must(sim.remove('ram1')); must(sim.fitItem('ram1', 'ram-ddr4-8g-3200')); },
  noboot: () => {},
  hot: (sim) => { must(sim.remove('batt_conn')); must(sim.install('fan_conn2')); },
  wifi: (sim) => { must(sim.remove('batt_conn')); must(sim.install('ant_main')); },
  nodisplay: (sim) => { must(sim.remove('batt_conn')); must(sim.install('lcd_conn')); },
};

test('diagnostic scenarios show their symptom and can be solved', () => {
  assert.deepEqual(tecra.faults.map((f) => f.id).sort(), Object.keys(EXPECT).sort());
  for (const f of tecra.faults) {
    const sim = fresh();
    assert.equal(sim.loadScenario(f.id).ok, true);
    assert.equal(sim.scenarioSolved(), false, f.id);
    let b = bootNow(sim);
    assert.ok(EXPECT[f.id](b), `${f.id}: unexpected symptom ${b.code} ${b.warnings}`);
    if (f.id === 'noboot') { must(sim.setFirmware(true)); must(sim.installOS('ssd')); assert.equal(sim.scenarioSolved(), true); continue; }
    if (sim.state.power.on) must(sim.pressPower());
    must(sim.setLid(false)); must(sim.flip());
    for (let i = 1; i <= 9; i++) must(sim.remove(`cs${i}`));
    must(sim.remove('cover_clips')); must(sim.remove('cover'));
    FIX[f.id](sim);
    const proc = new Procedure(sim, { assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${f.id}: ${JSON.stringify(proc.current().step)}`);
    b = sim.state.power.boot;
    assert.equal(b.code, 'os', f.id); assert.deepEqual(b.warnings, [], f.id);
    assert.equal(sim.scenarioSolved(), true, f.id);
  }
});

test('variants start with their own hardware', () => {
  const sim = fresh('a50j-13w');
  const b = bootNow(sim);
  assert.equal(b.hw.cpu, 'Intel Core i7-1165G7'); assert.equal(b.hw.ramTotalGB, 16); assert.equal(b.hw.storage[0].sizeGB, 512);
});

test('stepToBoot walks back to an upright, open machine', () => {
  const sim = fresh(); must(sim.flip());
  assert.deepEqual(stepToBoot(sim), { kind: 'sys', op: 'flip' });
  must(sim.flip());
  assert.deepEqual(stepToBoot(sim), { kind: 'sys', op: 'lidOpen' });
});

test('reassembly returns the machine to the exact factory state (latches of the empty slot included)', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  new Procedure(sim, { remove: tecra.parts.filter((p) => sim.isRemovable(p.id)).map((p) => p.id) }).runAll();
  new Procedure(sim, { assemble: true }).runAll();
  assert.deepEqual(sim.state.out, factory);
});

test('closing up never oscillates: a part left on the bench of a closed machine is refitted', () => {
  const sim = fresh(); openUp(sim);
  must(sim.remove('ssd_screw')); must(sim.remove('ssd'));
  must(sim.install('batt_conn')); must(sim.install('cover')); must(sim.install('cover_clips'));
  for (let i = 1; i <= 9; i++) must(sim.install(`cs${i}`));
  const proc = new Procedure(sim, { assemble: true, boot: true });
  const n = proc.runAll();
  assert.equal(proc.current().done, true); assert.ok(n < 60, `took ${n} steps`);
  assert.equal(sim.state.power.boot.code, 'os'); assert.deepEqual(sim.state.power.boot.warnings, []);
});
