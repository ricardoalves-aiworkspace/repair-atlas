// Dell Latitude 5450: rules taken from Dell's Owner's Manual, exercised through the engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { ITEMS, itemsForSlot } from '../src/data/items.js';
import model from '../src/data/models/dell-latitude-5450.js';

const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const fresh = (variant) => { const s = new Sim(model, ITEMS); if (variant) s.reset(variant); return s; };
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };
const count = (re) => model.parts.filter((p) => p.kind === 'screw' && re.test(p.id)).length;
const part = (id) => model.parts.find((p) => p.id === id);

/** Base cover: 8 captive screws, then pry from the top edge. */
function openCover(sim) {
  if (!sim.state.flipped) must(sim.flip());
  refused(sim.remove('cover'), 'retainedBy');
  for (let i = 1; i <= 8; i++) must(sim.remove(`cs${i}`));
  must(sim.remove('cover_pry')); must(sim.remove('cover'));
}

test('Latitude 5450: factory state boots; Core i5 runs DDR5 at 5200 with Iris Xe, Core Ultra at 5600 with Arc', () => {
  const b = boot(fresh());
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramTotalGB, 16); assert.equal(b.hw.ramType, 'DDR5'); assert.equal(b.hw.ramSpeed, 5200); assert.equal(b.hw.channels, 2);
  assert.equal(b.hw.gpu, 'Intel Iris Xe Graphics'); assert.equal(b.hw.wlan.builtIn ?? false, false);
  const u = boot(fresh('lat5450-u5'));
  assert.equal(u.code, 'os'); assert.equal(u.hw.ramSpeed, 5600); assert.equal(u.hw.gpu, 'Intel Arc Graphics');
});

test('Latitude 5450: screw counts and sizes match the manual', () => {
  assert.equal(count(/^cs\d$/), 8); assert.equal(count(/^batt_s\d$/), 5); assert.equal(count(/^hs_s\d$/), 4);
  assert.equal(count(/^ssd_s\d$/), 2); assert.equal(count(/^fan_s\d$/), 2); assert.equal(count(/^if_s\d$/), 8);
  assert.equal(count(/^db_s\d$/), 2); assert.equal(count(/^hinge_s\d$/), 4); assert.equal(count(/^usbc_s\d$/), 3);
  assert.equal(count(/^mb_s\d$/), 3); assert.equal(count(/^pwr_s\d$/), 2); assert.equal(count(/^kb_s\d+$/), 17);
  assert.equal(part('ssd_s1').spec, 'M2x3'); assert.equal(part('fan_s1').spec, 'M2x5'); assert.equal(part('if_s1').spec, 'M2x3');
  assert.equal(part('hinge_s1').spec, 'M2.5x5'); assert.equal(part('mb_s1').spec, 'M2x4'); assert.equal(part('usbc_s1').spec, 'M2x5');
  assert.equal(part('pwr_s1').spec, 'M2x2.5'); assert.equal(part('kb_s1').spec, 'M2x2'); assert.equal(part('fpb_s').spec, 'M2x3');
});

test('Latitude 5450: the battery cable is the isolation point; memory waits for it and the coin cell keeps the clock', () => {
  const sim = fresh(); openCover(sim);
  refused(sim.remove('ram1_la'), 'notIsolated');
  refused(sim.remove('ssd_s1'), 'notIsolated');
  must(sim.remove('batt_conn'));
  assert.equal(sim.isolated(), true); assert.equal(sim.state.rtcLost, undefined);
  must(sim.remove('ram1_la')); must(sim.remove('ram1_lb')); must(sim.remove('ram1'));
  refused(sim.remove('ssd'), 'blockedBy', 'ssd_shield');
  must(sim.remove('ssd_s1')); must(sim.remove('ssd_s2')); must(sim.remove('ssd_shield')); must(sim.remove('ssd'));
  refused(sim.remove('battery'), 'retainedBy');
  for (let i = 1; i <= 5; i++) must(sim.remove(`batt_s${i}`));
  must(sim.remove('battery'));
});

test('Latitude 5450: the wireless card is removable; speakers and display wait for it', () => {
  const sim = fresh(); openCover(sim); must(sim.remove('batt_conn'));
  refused(sim.remove('wlan'), 'retainedBy');
  must(sim.remove('wlan_s')); must(sim.remove('wlan_bkt'));
  refused(sim.remove('wlan'), 'retainedBy');
  must(sim.remove('ant_main')); must(sim.remove('ant_aux')); must(sim.remove('wlan'));
  assert.ok(part('speakers').requiresOut.includes('wlan')); assert.ok(part('display').requiresOut.includes('wlan'));
  assert.ok(itemsForSlot('m2e', model.id).some((i) => i.id === 'wlan-rtl8852be'));
  assert.ok(!itemsForSlot('m2e', model.id).some((i) => i.id === 'wlan-ax201'), 'Tecra cards are not offered');
  const swap = fresh();
  const p = new Procedure(swap, { fit: [{ part: 'wlan', item: 'wlan-rtl8852be' }], assemble: true, boot: true }); p.runAll();
  assert.equal(p.current().done, true, JSON.stringify(p.current().step)); assert.equal(swap.state.power.boot.code, 'os');
});

test('Latitude 5450: the fan waits for the coin-cell cable that runs over it', () => {
  const sim = fresh(); openCover(sim); must(sim.remove('batt_conn'));
  must(sim.remove('fan_conn')); must(sim.remove('fan_tape')); must(sim.remove('fan_s1')); must(sim.remove('fan_s2'));
  refused(sim.remove('fan'), 'retainedBy');
  must(sim.remove('rtc_conn')); must(sim.remove('fan'));
});

test('Latitude 5450: DDR5 — 64 GB official, a 5600 module runs at 5200 on Core i5, DDR4 does not go in', () => {
  const s64 = fresh();
  const p64 = new Procedure(s64, { fit: [{ part: 'ram1', item: 'ram-ddr5-32g-5600' }, { part: 'ram2', item: 'ram-ddr5-32g-5600' }], assemble: true, boot: true }); p64.runAll();
  assert.equal(p64.current().done, true, JSON.stringify(p64.current().step));
  const b64 = s64.state.power.boot;
  assert.equal(b64.hw.ramTotalGB, 64); assert.equal(b64.hw.ramSpeed, 5200); assert.ok(b64.notes.includes('ramSpeedLimited'));
  assert.equal(b64.notes.includes('ramAboveOfficial'), false);
  const ddr4 = new Procedure(fresh(), { fit: [{ part: 'ram2', item: 'ram-ddr4-in-ddr5' }] }); ddr4.runAll();
  assert.equal(ddr4.current().step.kind, 'blocked'); assert.equal(ddr4.current().step.check.code, 'mechanical');
  assert.ok(itemsForSlot('sodimm5', model.id).some((i) => i.id === 'ram-ddr5-8g-5200'));
  assert.ok(!itemsForSlot('sodimm5', 'lenovo-thinkpad-t14-gen5').some((i) => i.id === 'ram-ddr5-8g-5200'), '5200 modules are Dell-only');
});

test('Latitude 5450: Arc needs two modules; with one the Core Ultra falls back to Intel Graphics', () => {
  const one = fresh('lat5450-u5');
  new Procedure(one, { remove: ['ram2'] }).runAll();
  must(one.fitItem('ram2', null));
  new Procedure(one, { assemble: true, boot: true }).runAll();
  const b = one.state.power.boot;
  assert.equal(b.hw.ramTotalGB, 8); assert.equal(b.hw.gpu, 'Intel Graphics'); assert.ok(b.notes.includes('singleChannel'));
});

test('Latitude 5450: M.2 2230 drive slot — 2 TB official, a 2280 drive does not fit', () => {
  const big = fresh();
  const p = new Procedure(big, { fit: [{ part: 'ssd', item: 'ssd-2230-2tb-lat' }], assemble: true, boot: true }); p.runAll();
  assert.equal(p.current().done, true, JSON.stringify(p.current().step));
  assert.equal(big.state.power.boot.code, 'noOS');
  const long = new Procedure(fresh(), { fit: [{ part: 'ssd', item: 'ssd-2280-in-2230' }] }); long.runAll();
  assert.equal(long.current().step.kind, 'blocked');
});

test('Latitude 5450: keyboard comes out last from inside, after the system board', () => {
  const kb = part('keyboard');
  assert.ok(kb.blockedBy.includes('board')); assert.equal(kb.access, 'bottom');
  const sim = fresh();
  new Procedure(sim, { remove: ['board'] }).runAll();
  assert.equal(sim.isOut('board'), true);
  refused(sim.remove('keyboard'), 'retainedBy');
  for (let i = 1; i <= 17; i++) must(sim.remove(`kb_s${i}`));
  must(sim.remove('kb_conn')); must(sim.remove('kbl_conn')); must(sim.remove('keyboard'));
  const back = new Procedure(sim, { assemble: true, boot: true }); back.runAll();
  assert.equal(back.current().done, true, JSON.stringify(back.current().step));
});

test('Latitude 5450: the system board needs the manual prerequisites; the power button sits behind it', () => {
  const board = part('board');
  for (const id of ['battery', 'ram1', 'ram2', 'ssd', 'wlan', 'rtc', 'fan', 'heatsink', 'inner']) assert.ok(board.requiresOut.includes(id), id);
  assert.ok(!board.requiresOut.includes('display'));
  assert.ok(part('inner').requiresOut.includes('speakers'));
  assert.ok(part('pwr').blockedBy.includes('board')); assert.ok(model.system.roles.powerButton.includes('pwr'));
  // with its cable (JFPBTN1) unplugged and everything else in place, the button does nothing
  const off = fresh(); new Procedure(off, { remove: ['fpr_conn'] }).runAll();
  off.state.power.charger = true;
  assert.equal(boot(off).code, 'noPower');
});

test('Latitude 5450: processor soldered; the palm rest stays', () => {
  const sim = fresh();
  refused(sim.remove('cpu'), 'soldered');
  assert.equal(sim.isRemovable('topcover'), false);
});

test('Latitude 5450: full teardown and reassembly round-trips to the factory state', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  const down = new Procedure(sim, { remove: model.parts.filter((p) => sim.isRemovable(p.id)).map((p) => p.id) }); down.runAll();
  assert.equal(down.current().done, true, JSON.stringify(down.current().step));
  assert.equal(sim.isFullyTornDown(), true);
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.deepEqual(sim.state.out, factory);
  assert.equal(sim.state.power.boot.code, 'os'); assert.ok(sim.state.power.boot.warnings.every((w) => w === 'pasteDisturbed' || w === 'rtcLost'), String(sim.state.power.boot.warnings));
});

test('Latitude 5450: the planner reaches every removable part and closes up again', () => {
  for (const p of model.parts) {
    const sim = fresh();
    if (!sim.isRemovable(p.id)) continue;
    const proc = new Procedure(sim, { remove: [p.id], assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${p.id}: ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, p.id);
    assert.equal(sim.state.power.boot.code, 'os', p.id);
  }
});

test('Latitude 5450: every fault scenario shows its symptom', () => {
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
