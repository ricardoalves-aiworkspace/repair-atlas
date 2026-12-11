// Lenovo ThinkPad T14 Gen 5: rules taken from Lenovo's Hardware Maintenance Manual and PSREF, exercised through the engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { ITEMS, itemsForSlot } from '../src/data/items.js';
import model from '../src/data/models/thinkpad-t14-gen5.js';

const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const fresh = (variant) => { const s = new Sim(model, ITEMS); if (variant) s.reset(variant); return s; };
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };
const count = (re) => model.parts.filter((p) => p.kind === 'screw' && re.test(p.id)).length;

/** Base cover: 7 captive screws, then the hooks at the rear corners. */
function openCover(sim) {
  if (!sim.state.flipped) must(sim.flip());
  refused(sim.remove('cover'), 'retainedBy');
  refused(sim.remove('cover_hooks'), 'retainedBy');
  for (let i = 1; i <= 7; i++) must(sim.remove(`cs${i}`));
  must(sim.remove('cover_hooks')); must(sim.remove('cover'));
}

test('T14 Gen 5: factory state boots to the OS, 16 GB DDR5-5600 in dual channel, Intel Graphics on the U processor', () => {
  const b = boot(fresh());
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramTotalGB, 16); assert.equal(b.hw.ramType, 'DDR5'); assert.equal(b.hw.ramSpeed, 5600); assert.equal(b.hw.channels, 2);
  assert.equal(b.hw.gpu, 'Intel Graphics');
  assert.equal(b.hw.wlan.builtIn, true);
});

test('T14 Gen 5: screw counts and kinds match the manual', () => {
  assert.equal(count(/^cs\d$/), 7); assert.equal(count(/^kb_s\d$/), 2); assert.equal(count(/^batt_s\d$/), 2);
  assert.equal(count(/^th_s\d$/), 5); assert.equal(count(/^spk_s\d$/), 4); assert.equal(count(/^tp_s\d$/), 7);
  assert.equal(count(/^io_s\d$/), 3); assert.equal(count(/^rj_s\d$/), 2); assert.equal(count(/^usb_s\d$/), 1);
  assert.equal(count(/^pwr_s\d$/), 2); assert.equal(count(/^hinge_s\d$/), 6); assert.equal(count(/^mb_s\d$/), 3);
  const spec = (id) => model.parts.find((p) => p.id === id).spec;
  assert.match(spec('ssd_screw'), /M2\.0 × 2\.5 mm/); assert.match(spec('hinge_s1'), /M2\.5 × 4\.5 mm/); assert.match(spec('tp_s1'), /M1\.6 × 2\.1 mm/);
  assert.match(spec('rj_s1'), /M2\.0 × 7\.4 mm/); assert.match(spec('mb_s1'), /M2\.0 × 3\.0 mm/);
});

test('T14 Gen 5: keyboard — 2 screws from below, then from above with the lid open, without opening the base cover', () => {
  const sim = fresh(); must(sim.flip());
  must(sim.remove('kb_s1')); must(sim.remove('kb_s2'));
  must(sim.flip());
  refused(sim.remove('kb_latch'), 'needLidOpen');
  must(sim.setLid(true)); must(sim.remove('kb_latch'));
  refused(sim.remove('keyboard'), 'retainedBy');
  must(sim.remove('kb_conn1')); must(sim.remove('kb_conn2')); must(sim.remove('keyboard'));
  assert.equal(sim.isOut('cover'), false, 'the base cover stayed on');
  const back = new Procedure(sim, { assemble: true, boot: true }); back.runAll();
  assert.equal(back.current().done, true, JSON.stringify(back.current().step));
  assert.deepEqual(sim.state.power.boot.warnings, []);
});

test('T14 Gen 5: the battery is the isolation point; memory and SSD wait for it, the coin cell keeps the clock', () => {
  const sim = fresh(); openCover(sim);
  refused(sim.remove('ssd_screw'), 'notIsolated', 'battery');
  refused(sim.remove('ram_cap'), 'notIsolated', 'battery');
  refused(sim.remove('battery'), 'retainedBy');
  must(sim.remove('batt_s1')); must(sim.remove('batt_s2')); must(sim.remove('battery'));
  assert.equal(sim.isolated(), true);
  assert.equal(sim.state.rtcLost, undefined, 'a separate coin cell keeps the clock');
  must(sim.remove('ssd_screw')); must(sim.remove('ssd'));
  refused(sim.remove('ram1_la'), 'blockedBy', 'ram_cap');
  must(sim.remove('ram_cap')); must(sim.remove('ram1_la')); must(sim.remove('ram1_lb')); must(sim.remove('ram1'));
});

test('T14 Gen 5: DDR5 slots — 64 GB with two 32 GB modules, DDR4 does not go in, a 4800 module slows memory down', () => {
  assert.ok(itemsForSlot('sodimm5', model.id).some((i) => i.id === 'ram-ddr4-in-ddr5'));
  assert.ok(!itemsForSlot('sodimm5', model.id).some((i) => i.id === 'ram-ddr3l-4g-hp'));
  const s64 = fresh();
  const p64 = new Procedure(s64, { fit: [{ part: 'ram1', item: 'ram-ddr5-32g-5600-t14' }, { part: 'ram2', item: 'ram-ddr5-32g-5600-t14' }], assemble: true, boot: true }); p64.runAll();
  assert.equal(p64.current().done, true, JSON.stringify(p64.current().step));
  assert.equal(s64.state.power.boot.hw.ramTotalGB, 64); assert.equal(s64.state.power.boot.notes.includes('ramAboveOfficial'), false);
  const ddr4 = new Procedure(fresh(), { fit: [{ part: 'ram2', item: 'ram-ddr4-in-ddr5' }] }); ddr4.runAll();
  assert.equal(ddr4.current().step.kind, 'blocked'); assert.equal(ddr4.current().step.check.code, 'mechanical');
  const slow = fresh();
  new Procedure(slow, { fit: [{ part: 'ram2', item: 'ram-ddr5-16g-4800-t14' }], assemble: true, boot: true }).runAll();
  assert.equal(slow.state.power.boot.hw.ramSpeed, 4800); assert.ok(slow.state.power.boot.notes.includes('ramSpeedLimited'));
});

test('T14 Gen 5: Intel Arc only on the H processor with two modules (dual channel)', () => {
  const sim = fresh('t14g5-155h');
  assert.equal(boot(sim).hw.gpu, 'Intel Arc Graphics');
  const one = fresh('t14g5-155h');
  new Procedure(one, { remove: ['ram2'] }).runAll();
  must(one.fitItem('ram2', null));   // leave slot 2 empty
  new Procedure(one, { assemble: true, boot: true }).runAll();
  const b = one.state.power.boot;
  assert.equal(b.hw.ramTotalGB, 16); assert.equal(b.hw.gpu, 'Intel Graphics'); assert.ok(b.notes.includes('singleChannel'));
});

test('T14 Gen 5: display needs the I/O bracket and its cables out; the board needs everything but the display', () => {
  const sim = fresh();
  new Procedure(sim, { remove: ['battery'] }).runAll();
  for (let i = 1; i <= 6; i++) must(sim.remove(`hinge_s${i}`));
  must(sim.remove('lcd_conn')); must(sim.remove('ant_main')); must(sim.remove('ant_aux')); must(sim.remove('cam_conn'));
  must(sim.flip()); must(sim.setLid(true));
  refused(sim.remove('display'), 'retainedBy', 'io_bkt');
  const board = model.parts.find((p) => p.id === 'board');
  assert.ok(!board.requiresOut.includes('display'));
  for (const id of ['keyboard', 'ssd', 'ram1', 'ram2', 'battery', 'speakers', 'rtc', 'trackpad', 'io_bkt', 'thermal', 'usbboard', 'pwr']) assert.ok(board.requiresOut.includes(id), id);
});

test('T14 Gen 5: the power button sits behind the USB board, and without it the laptop does not start', () => {
  const sim = fresh();
  new Procedure(sim, { remove: ['usbboard'] }).runAll();
  must(sim.remove('pwr_s1')); must(sim.remove('pwr_s2')); must(sim.remove('pwr'));
  const p = new Procedure(sim, { assemble: true, boot: true }); p.runAll();
  assert.equal(sim.state.power.boot.code, 'os');
  const off = fresh(); new Procedure(off, { remove: ['pwr'] }).runAll();
  off.state.power.charger = true;
  assert.equal(boot(off).code, 'noPower');
});

test('T14 Gen 5: processor and Wi-Fi are soldered; the frame stays', () => {
  const sim = fresh();
  refused(sim.remove('cpu'), 'soldered'); refused(sim.remove('wlan'), 'soldered');
  assert.equal(sim.isRemovable('topcover'), false);
});

test('T14 Gen 5: full teardown and reassembly round-trips to the factory state', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  const down = new Procedure(sim, { remove: model.parts.filter((p) => sim.isRemovable(p.id)).map((p) => p.id) }); down.runAll();
  assert.equal(down.current().done, true, JSON.stringify(down.current().step));
  assert.equal(sim.isFullyTornDown(), true);
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.deepEqual(sim.state.out, factory);
  assert.equal(sim.state.power.boot.code, 'os'); assert.deepEqual(sim.state.power.boot.warnings, ['pasteDisturbed']);
});

test('T14 Gen 5: the planner reaches every removable part and closes up again', () => {
  for (const part of model.parts) {
    const sim = fresh();
    if (!sim.isRemovable(part.id)) continue;
    const proc = new Procedure(sim, { remove: [part.id], assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${part.id}: ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, part.id);
    assert.equal(sim.state.power.boot.code, 'os', part.id);
  }
});

test('T14 Gen 5: every fault scenario shows its symptom', () => {
  const EXPECT = {
    black: (b) => b.code === 'ramUnseated' || b.warnings.includes('ramUnseated'), badram: (b) => b.code === 'ramFault' || b.warnings.includes('ramFault'),
    noboot: (b) => b.code === 'noOS', hot: (b) => b.warnings.includes('fanFault'), wifi: (b) => b.warnings.includes('antennaDisconnected'),
    clock: (b) => b.warnings.includes('rtcLost'), keyboard: (b) => b.warnings.includes('keyboardNotDetected'),
    nodisplay: (b) => b.code === 'os' && !b.video,
  };
  assert.deepEqual(model.faults.map((f) => f.id).sort(), Object.keys(EXPECT).sort());
  for (const f of model.faults) {
    const sim = fresh(); must(sim.loadScenario(f.id));
    const b = boot(sim);
    assert.ok(EXPECT[f.id](b), `${f.id}: ${b.code} ${b.warnings}`);
  }
});
