// HP ProBook 650 G1: rules taken from HP's Maintenance and Service Guide (c04823617), exercised through the same engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { evaluateBoot } from '../src/core/boot.js';
import { ITEMS, itemsForSlot } from '../src/data/items.js';
import model from '../src/data/models/hp-probook-650-g1.js';

const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const fresh = () => new Sim(model, ITEMS);
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };
const count = (re) => model.parts.filter((p) => p.kind === 'screw' && re.test(p.id)).length;

/** Official order from below: battery latch → battery → optional screw → cover latch → service cover. */
function openService(sim, flipped = sim.state.flipped) {
  if (!flipped) must(sim.flip());
  refused(sim.remove('battery'), 'retainedBy', 'batt_latch');
  must(sim.remove('batt_latch')); must(sim.remove('battery'));
  refused(sim.remove('svc_cover'), 'retainedBy', 'svc_screw');
  refused(sim.remove('svc_latch'), 'retainedBy', 'svc_screw');
  must(sim.remove('svc_screw')); must(sim.remove('svc_latch')); must(sim.remove('svc_cover'));
}

test('650 G1: factory state boots to the OS from the 2.5" drive, mSATA slot empty', () => {
  const b = boot(fresh());
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramTotalGB, 4); assert.equal(b.hw.ramType, 'DDR3L');
  assert.equal(b.hw.storage[0].part, 'hdd'); assert.equal(b.hw.storage[0].sizeGB, 500);
  assert.equal(b.hw.storage[1].detected, false);
});

test('650 G1: screw counts match the guide (top cover 14 + 2 + 3 + 2, board 5 + 1, USB board 4, drive 4, heat sink 4)', () => {
  assert.equal(count(/^tc_s\d+$/), 14); assert.equal(count(/^tc_odd\d$/), 2); assert.equal(count(/^tc_bay\d$/), 3); assert.equal(count(/^tc_ph\d$/), 2);
  assert.equal(count(/^mb_s\d$/), 6); assert.equal(count(/^usb_s\d$/), 4); assert.equal(count(/^hdd_s\d$/), 4);
  assert.equal(count(/^hs_s\d$/), 4); assert.equal(count(/^kb_s\d$/), 2); assert.equal(count(/^fan_s\d$/), 2);
});

test('650 G1: the battery comes out from outside and is the isolation point; the cover needs it out', () => {
  const sim = fresh(); must(sim.flip());
  refused(sim.remove('svc_screw'), 'blockedBy', 'battery');
  openService(sim, true);
  assert.equal(sim.isolated(), true);
  assert.equal(sim.state.rtcLost, undefined, 'a separate RTC battery keeps the clock');
});

test('650 G1: stacked memory — the expansion module comes out before the primary one; DDR4 does not go in', () => {
  const sim = fresh(); openService(sim);
  // factory: expansion slot empty, so the primary module is reachable
  must(sim.remove('ram1_la')); must(sim.remove('ram1_lb')); must(sim.remove('ram1'));
  const s2 = fresh();
  new Procedure(s2, { fit: [{ part: 'ram2', item: 'ram-ddr3l-4g-hp' }], assemble: true }).runAll();
  assert.equal(s2.isOut('ram2'), false); openService(s2);
  refused(s2.remove('ram1_la'), 'blockedBy', 'ram2');
  must(s2.remove('ram2_la')); must(s2.remove('ram2_lb')); must(s2.remove('ram2'));
  must(s2.remove('ram1_la')); must(s2.remove('ram1_lb')); must(s2.remove('ram1'));
  assert.ok(itemsForSlot('sodimm3', model.id).some((i) => i.id === 'ram-ddr4-in-ddr3'));
  const proc = new Procedure(fresh(), { fit: [{ part: 'ram2', item: 'ram-ddr4-in-ddr3' }] }); proc.runAll();
  assert.equal(proc.current().step.kind, 'blocked'); assert.equal(proc.current().step.check.code, 'mechanical');
});

test('650 G1: two identical 8 GB modules give 16 GB in dual channel', () => {
  const sim = fresh();
  const proc = new Procedure(sim, { fit: [{ part: 'ram1', item: 'ram-ddr3l-8g-hp' }, { part: 'ram2', item: 'ram-ddr3l-8g-hp' }], assemble: true, boot: true }); proc.runAll();
  assert.equal(proc.current().done, true, JSON.stringify(proc.current().step));
  const b = sim.state.power.boot;
  assert.equal(b.code, 'os'); assert.equal(b.hw.ramTotalGB, 16); assert.equal(b.hw.channels, 2); assert.equal(b.notes.includes('singleChannel'), false);
});

test('650 G1: keyboard — 2 screws from below, then from above with the lid open; it swings onto the palm rest', () => {
  const sim = fresh(); openService(sim);
  refused(sim.remove('kb_s1'), 'blockedBy', 'odd');
  must(sim.remove('odd_screw')); must(sim.remove('odd_tab')); must(sim.remove('odd'));
  must(sim.remove('kb_s1')); must(sim.remove('kb_s2'));
  must(sim.flip());
  refused(sim.remove('kb_tabs'), 'needLidOpen');
  must(sim.setLid(true)); must(sim.remove('kb_tabs'));
  refused(sim.remove('keyboard'), 'retainedBy', 'kb_conn');
  must(sim.setLid(false)); refused(sim.flip(), 'deckLifted', 'keyboard'); must(sim.setLid(true));
  must(sim.remove('kb_conn')); must(sim.remove('keyboard'));
});

test('650 G1: heat sink screws follow the stamped 1–4 order; removal disturbs the thermal material', () => {
  const sim = fresh();
  new Procedure(sim, { remove: ['fan'] }).runAll();
  refused(sim.remove('hs_s2'), 'retainedBy', 'hs_s1');
  for (let i = 1; i <= 4; i++) must(sim.remove(`hs_s${i}`));
  must(sim.remove('heatsink'));
  const proc = new Procedure(sim, { assemble: true, boot: true }); proc.runAll();
  assert.ok(sim.state.power.boot.warnings.includes('pasteDisturbed'));
});

test('650 G1: the processor is socketed — removable after the heat sink, and the board does not POST without it', () => {
  const sim = fresh();
  new Procedure(sim, { remove: ['keyboard'] }).runAll();
  refused(sim.remove('cpu'), 'blockedBy', 'heatsink');
  new Procedure(sim, { remove: ['heatsink'] }).runAll();
  refused(sim.remove('cpu'), 'retainedBy', 'cpu_lock');
  must(sim.remove('cpu_lock')); must(sim.remove('cpu'));
  assert.equal(evaluateBoot(sim).code, 'noPower', 'battery out, no charger');
  must(sim.flip()); must(sim.install('battery')); must(sim.install('batt_latch'));
  const b = evaluateBoot(sim);
  assert.equal(b.code, 'noCpu'); assert.equal(b.post, false);
});

test('650 G1: TPM is soldered and the base is the frame — explained, never removed', () => {
  const sim = fresh();
  refused(sim.remove('tpm'), 'soldered');
  assert.equal(sim.isRemovable('base'), false);
});

test('650 G1: a new drive is blank until the system is restored from Computer Setup', () => {
  const sim = fresh();
  const proc = new Procedure(sim, { fit: [{ part: 'hdd', item: 'ssd25-256-hp' }], assemble: true, boot: true }); proc.runAll();
  assert.equal(proc.current().done, true, JSON.stringify(proc.current().step));
  assert.equal(sim.state.power.boot.code, 'noOS');
  must(sim.setFirmware(true)); must(sim.installOS('hdd'));
  assert.equal(sim.state.power.boot.code, 'os');
  const nvme = new Procedure(fresh(), { fit: [{ part: 'hdd', item: 'nvme-in-sata25' }] }); nvme.runAll();
  assert.equal(nvme.current().step.check.code, 'mechanical');
});

test('650 G1: full teardown and reassembly round-trips to the factory state', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  const down = new Procedure(sim, { remove: model.parts.filter((p) => sim.isRemovable(p.id)).map((p) => p.id) }); down.runAll();
  assert.equal(down.current().done, true, JSON.stringify(down.current().step));
  assert.equal(sim.isFullyTornDown(), true);
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.deepEqual(sim.state.out, factory);
  assert.equal(sim.state.power.boot.code, 'os'); assert.deepEqual(sim.state.power.boot.warnings, ['pasteDisturbed']);
});

test('650 G1: the planner reaches every removable part and closes up again', () => {
  for (const part of model.parts) {
    const sim = fresh();
    if (!sim.isRemovable(part.id)) continue;
    const proc = new Procedure(sim, { remove: [part.id], assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${part.id}: ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, part.id);
    assert.equal(sim.state.power.boot.code, 'os', part.id);
  }
});

test('650 G1: every fault scenario shows its symptom', () => {
  const EXPECT = {
    black: (b) => b.code === 'ramUnseated', badram: (b) => b.code === 'ramFault', noboot: (b) => b.code === 'noOS',
    hot: (b) => b.warnings.includes('fanFault'), wifi: (b) => b.warnings.includes('antennaDisconnected'),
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
