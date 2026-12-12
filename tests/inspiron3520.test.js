// Dell Inspiron 15 3520: order, prerequisites and screws from Dell's online Service Manual, exercised through the engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { ITEMS, itemAllowed } from '../src/data/items.js';
import model from '../src/data/models/dell-inspiron-15-3520.js';

const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const fresh = (variant) => { const s = new Sim(model, ITEMS); if (variant) s.reset(variant); return s; };
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };
const bySpec = (spec) => model.parts.filter((p) => p.kind === 'screw' && p.spec === spec).length;
const run = (sim, remove) => { const p = new Procedure(sim, { remove }); p.runAll(); assert.equal(p.current().done, true, JSON.stringify(p.current().step)); return p; };

function openCover(sim) {
  if (!sim.state.flipped) must(sim.flip());
  refused(sim.remove('cover'), 'retainedBy');
  for (let i = 1; i <= 6; i++) must(sim.remove(`cs${i}`));
  must(sim.remove('cc1')); must(sim.remove('cc2'));
  must(sim.remove('cover_pry')); must(sim.remove('cover'));
}

test('Inspiron 15 3520: both reference configurations boot with their memory, drive and Wi-Fi', () => {
  const a = boot(fresh('ins3520-i3'));
  assert.equal(a.code, 'os'); assert.deepEqual(a.warnings, []);
  assert.equal(a.hw.ramTotalGB, 8); assert.equal(a.hw.channels, 1); assert.equal(a.hw.ramSpeed, 2666);
  assert.equal(a.hw.storage.find((d) => d.part === 'ssd').sizeGB, 256);
  assert.equal(a.hw.storage.find((d) => d.part === 'hdd').detected, false);
  assert.equal(a.hw.wlan.label, 'RTL8821CE'); assert.equal(a.hw.wlan.antennaTotal, 2);
  const b = boot(fresh('ins3520-i5'));
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramTotalGB, 16); assert.equal(b.hw.channels, 2);
  assert.equal(b.hw.storage.find((d) => d.part === 'ssd').sizeGB, 512);
  assert.match(JSON.stringify(b.hw), /Iris Xe/);
});

test('Inspiron 15 3520: screw counts and sizes follow the service manual', () => {
  assert.equal(bySpec('M2x5'), 6 + 2);          // base cover, fan
  assert.equal(bySpec('cativo · captive'), 2);  // base cover
  assert.equal(bySpec('M2x3'), 3);              // 3-cell battery
  assert.equal(bySpec('M2x3 (cativo · captive)'), 4); // heat sink
  assert.equal(bySpec('M2x3.5'), 1 + 3 + 4 + 3); // wireless card, I/O board, hard drive, system board
  assert.equal(bySpec('M2x2 (OD=5)'), 1 + 1 + 1); // SSD plate, power button, system board
  assert.equal(bySpec('M2x2 (OD=5, cabeça grande · big head)'), 3 + 2); // touchpad bracket, touchpad
  assert.equal(bySpec('M2.5x5'), 4);            // display hinges
});

test('Inspiron 15 3520: the battery cable comes off right after the cover; no clock battery is simulated', () => {
  const sim = fresh(); openCover(sim);
  assert.equal(sim.isolated(), false);
  refused(sim.remove('ram1_la'), 'notIsolated');
  must(sim.remove('batt_conn'));
  assert.equal(sim.isolated(), true);
  assert.equal(!!sim.state.rtcLost, false);
  must(sim.remove('ram1_la'));
});

test('Inspiron 15 3520: with the hard-drive bay empty, its cable and screws do not exist', () => {
  const sim = fresh();
  for (const id of ['hdd', 'hdd_conn', 'hdd_s1', 'hdd_s4']) assert.equal(sim.exists(id), false, id);
  assert.equal(sim.isFullyAssembled(), true);
  // fitting a drive brings its cable and screws; an unplugged cable hides the drive
  const fitted = fresh(); const v = { ...model.variants[0], fitted: { ...model.variants[0].fitted, hdd: 'hdd-1tb-5400-ins' } };
  model.variants.push({ ...v, id: 'test-hdd' });
  try {
    fitted.reset('test-hdd');
    for (const id of ['hdd', 'hdd_conn', 'hdd_s1']) assert.equal(fitted.exists(id), true, id);
    const b = boot(fitted);
    assert.equal(b.code, 'os'); assert.equal(b.hw.storage.find((d) => d.part === 'hdd').sizeGB, 1000);
    const s3 = fresh(); s3.reset('test-hdd');
    s3.state.out.hdd_conn = true;   // cable left unplugged after a repair
    assert.equal(boot(s3).hw.storage.find((d) => d.part === 'hdd').detected, false);
    // the touchpad needs the hard-drive cable off as well
    const s4 = fresh(); s4.reset('test-hdd'); run(s4, ['touchpad']);
    for (const id of ['battery', 'hdd_conn', 'tp_bkt', 'tp_conn', 'tp_s1']) assert.equal(s4.isOut(id), true, id);
  } finally { model.variants.pop(); }
});

test('Inspiron 15 3520: SSD slot takes 2280 and 2230 NVMe under the thermal plate, not SATA', () => {
  const slot = model.parts.find((p) => p.id === 'ssd').slot;
  assert.deepEqual([...slot.forms].sort(), ['m2-2230-m', 'm2-2280-m']);
  assert.equal(itemAllowed(ITEMS['ssd-2230-512-ins'], model.id), true);
  assert.equal(slot.forms.includes(ITEMS['ssd-sata-25'].form), false);
  const sim = fresh(); run(sim, ['ssd']);
  for (const id of ['ssd_s', 'ssd_plate']) assert.equal(sim.isOut(id), true, id);
});

test('Inspiron 15 3520: the I/O board needs its hinge unscrewed and lifted; its flat cable needs the fan out', () => {
  const sim = fresh();
  run(sim, ['io']);
  for (const id of ['hinge_s1', 'hinge_s2', 'hinge_io', 'io_conn', 'io_s1', 'io_s3']) assert.equal(sim.isOut(id), true, id);
  for (const id of ['display', 'hinge_s3', 'fan']) assert.equal(sim.isIn(id), true, id);
  const s2 = fresh();
  run(s2, ['io_ffc']);
  for (const id of ['fan', 'io_conn', 'io_ffc_mb']) assert.equal(s2.isOut(id), true, id);
});

test('Inspiron 15 3520: display needs the wireless card out and the speaker cable and antennas released', () => {
  const sim = fresh();
  run(sim, ['display']);
  for (const id of ['wlan', 'spk_conn', 'disp_conn', 'ant_route', 'hinge_s1', 'hinge_s4']) assert.equal(sim.isOut(id), true, id);
  for (const id of ['board', 'battery', 'speakers']) assert.equal(sim.isIn(id), true, id);
});

test('Inspiron 15 3520: system board after battery, fan, heat sink and display; processor stays on it', () => {
  const sim = fresh();
  run(sim, ['board']);
  for (const id of ['battery', 'fan', 'heatsink', 'display', 'ssd', 'ram1', 'wlan', 'kb_conn', 'kbl_conn', 'tp_conn', 'io_ffc_mb', 'dcin_conn', 'mb_s4']) assert.equal(sim.isOut(id), true, id);
  refused(fresh().remove('cpu'), 'soldered', 'cpu');
  assert.equal(sim.isRemovable('palmrest'), false);
});

test('Inspiron 15 3520: power button and power-adapter port follow the manual prerequisites', () => {
  const sim = fresh(); run(sim, ['pwrbtn']);
  for (const id of ['wlan', 'io', 'display', 'pwr_s']) assert.equal(sim.isOut(id), true, id);
  const s2 = fresh(); run(s2, ['dcin']);
  for (const id of ['display', 'dcin_conn']) assert.equal(s2.isOut(id), true, id);
  assert.equal(s2.isIn('board'), true);
});

test('Inspiron 15 3520: upgrades and Master Eggs use items offered for this model', () => {
  assert.deepEqual(model.upgrades, ['ram1', 'ram2', 'ssd', 'hdd', 'wlan']);
  for (const e of model.eggs) if (e.try) assert.equal(itemAllowed(ITEMS[e.try.item], model.id), true, e.id);
  assert.equal(itemAllowed(ITEMS['wlan-ax201'], model.id), false);   // the Dynabook-scoped card is not offered here
});

test('Inspiron 15 3520: full teardown and reassembly round-trips to the factory state', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  const down = new Procedure(sim, model.procedures.find((p) => p.id === 'palmrest-swap')); down.runAll();
  assert.equal(down.current().done, true, JSON.stringify(down.current().step));
  assert.equal(sim.isFullyTornDown(), true);
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.deepEqual(sim.state.out, factory);
  assert.equal(sim.state.power.boot.code, 'os');
});

test('Inspiron 15 3520: the planner reaches every removable part and closes up again', () => {
  for (const part of model.parts) {
    const sim = fresh();
    if (!sim.isRemovable(part.id) || !sim.exists(part.id)) continue;
    const proc = new Procedure(sim, { remove: [part.id], assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${part.id}: ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, part.id);
    assert.equal(sim.state.power.boot.code, 'os', part.id);
  }
});

test('Inspiron 15 3520: every procedure completes', () => {
  for (const p of model.procedures) {
    const sim = fresh();
    const proc = new Procedure(sim, p); proc.runAll();
    assert.equal(proc.current().done, true, `${p.id}: ${JSON.stringify(proc.current().step)}`);
    for (const id of p.remove) if (sim.exists(id)) assert.equal(sim.isOut(id), true, `${p.id}: ${id}`);
  }
});

test('Inspiron 15 3520: every fault scenario shows its symptom', () => {
  const EXPECT = {
    black: (b) => b.code === 'ramUnseated' || b.warnings.includes('ramUnseated'), badram: (b) => b.code === 'ramFault' || b.warnings.includes('ramFault'),
    noboot: (b) => b.code === 'noOS', hot: (b) => b.warnings.includes('fanFault'), speaker: (b) => b.warnings.includes('speakerFault'),
    wifi: (b) => b.warnings.includes('antennaDisconnected'), keyboard: (b) => b.warnings.includes('keyboardNotDetected'),
    nodisplay: (b) => b.code === 'os' && !b.video && b.warnings.includes('cameraNotDetected'),
    ports: (b) => b.warnings.includes('ioBoardMissing'), touchpad: (b) => b.warnings.includes('touchpadNotDetected'),
  };
  assert.deepEqual(model.faults.map((f) => f.id).sort(), Object.keys(EXPECT).sort());
  for (const f of model.faults) {
    const sim = fresh(); must(sim.loadScenario(f.id));
    const b = boot(sim);
    assert.ok(EXPECT[f.id](b), `${f.id}: ${b.code} ${b.warnings}`);
  }
});
