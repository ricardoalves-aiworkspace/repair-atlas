// MacBook Air 13" (M3, 2024): order, prerequisites and screws from Apple's repair manual, exercised through the same engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../src/core/sim.js';
import { Procedure } from '../src/core/guide.js';
import { evaluateBoot } from '../src/core/boot.js';
import { ITEMS } from '../src/data/items.js';
import model from '../src/data/models/macbook-air-13-m3.js';

const must = (res) => { assert.equal(res.ok, true, `expected ok, got ${JSON.stringify(res)}`); return res; };
const refused = (res, code, part) => { assert.equal(res.ok, false, JSON.stringify(res)); assert.equal(res.code, code); if (part) assert.equal(res.part, part); };
const fresh = () => new Sim(model, ITEMS);
const boot = (sim) => { const p = new Procedure(sim, { boot: true }); p.runAll(); return sim.state.power.boot; };
const bySpec = (pn) => model.parts.filter((p) => p.kind === 'screw' && p.spec.includes(pn)).length;
const run = (sim, remove) => { const p = new Procedure(sim, { remove }); p.runAll(); assert.equal(p.current().done, true, JSON.stringify(p.current().step)); return p; };

function openCase(sim) {
  if (!sim.state.flipped) must(sim.flip());
  refused(sim.remove('bottomcase'), 'retainedBy', 'bc_clips');
  for (let i = 1; i <= 4; i++) must(sim.remove(`bc_s${i}`));
  must(sim.remove('bc_clips')); must(sim.remove('bottomcase'));
}

test('Air M3: factory state boots to macOS from the built-in SSD; no fans, no swappable memory', () => {
  const b = boot(fresh());
  assert.equal(b.code, 'os'); assert.deepEqual(b.warnings, []);
  assert.equal(b.hw.ramTotalGB, 16); assert.equal(b.hw.ramSoldered, true);
  assert.equal(b.hw.storage.length, 1); assert.equal(b.hw.storage[0].builtIn, true); assert.equal(b.hw.storage[0].sizeGB, 256);
  assert.deepEqual(b.hw.fans, []);
  assert.equal(b.hw.wlan.antennaTotal, 2);
});

test('Air M3: screw counts follow Apple’s screw table and procedures (part numbers)', () => {
  assert.equal(model.parts.filter((p) => p.kind === 'screw' && p.spec.startsWith('Pentalobe')).length, 4);
  assert.equal(bySpec('923-10367'), 21);           // every connector cowling: 2+2+2+3+4+1+2+2+1+2
  assert.equal(bySpec('923-10382'), 10);           // trackpad
  assert.equal(bySpec('923-10372'), 6);            // display hinges (8IP)
  assert.equal(bySpec('923-10384'), 2);            // display flex cables cowling
  assert.equal(['923-10364', '923-10365', '923-10368', '923-10369', '923-10370'].reduce((s, pn) => s + bySpec(pn), 0), 7); // logic board 5IP
  assert.equal(bySpec('923-10366'), 2);            // heat sink
  assert.equal(bySpec('923-10381') + bySpec('923-10386'), 6); // Touch ID corners + middle
  assert.equal(bySpec('923-10387') + bySpec('923-10375'), 4); // battery tray
  assert.equal(bySpec('923-10376'), 4);            // two USB-C boards
  assert.equal(bySpec('923-10377'), 2);            // MagSafe 3 board
  assert.equal(bySpec('923-10380'), 2);            // audio board
  assert.equal(bySpec('923-10383'), 4); assert.equal(bySpec('923-10373'), 2); // speakers
  assert.equal(bySpec('923-10476'), 1); assert.equal(bySpec('923-10477'), 2);
});

test('Air M3: the battery flex cable is the isolation point, right after the bottom case', () => {
  const sim = fresh(); openCase(sim);
  assert.equal(sim.isolated(), false);
  refused(sim.remove('tp_conn'), 'notIsolated');
  refused(sim.remove('batt_conn'), 'blockedBy', 'batt_cow');
  must(sim.remove('batt_cow_s1')); must(sim.remove('batt_cow_s2')); must(sim.remove('batt_cow'));
  must(sim.remove('batt_conn'));
  assert.equal(sim.isolated(), true);
  assert.equal(!!sim.state.rtcLost, false);
});

test('Air M3: the battery comes out with the logic board still in — trackpad cable, tray screws, adhesive', () => {
  const sim = fresh();
  run(sim, ['batt_conn']);
  refused(sim.remove('battery'), 'retainedBy', 'tp_conn');
  run(sim, ['battery']);
  assert.equal(sim.isIn('board'), true);
  assert.equal(sim.isIn('trackpad'), true);
  for (const id of ['tp_conn', 'bat_adh', 'bat_s1', 'bat_s4']) assert.equal(sim.isOut(id), true, id);
});

test('Air M3: right speaker needs its hinge cover and the display cowling, whose middle screw comes out first', () => {
  const sim = fresh();
  run(sim, ['batt_conn']);
  refused(sim.remove('disp_cow_s1'), 'blockedBy', 'disp_cow_s2');
  must(sim.remove('disp_cow_s2')); must(sim.remove('disp_cow_s1'));
  run(sim, ['spk_r']);
  for (const id of ['hc_r', 'disp_cow', 'rspk_conn', 'ant_r']) assert.equal(sim.isOut(id), true, id);
  assert.equal(sim.isIn('hc_l'), true);
});

test('Air M3: display needs both speakers, the hinge covers and the lid angle sensor cable', () => {
  const sim = fresh();
  run(sim, ['display']);
  for (const id of ['spk_l', 'spk_r', 'hc_l', 'hc_r', 'las_conn', 'dflex_cow', 'disp_conn', 'cam_conn']) assert.equal(sim.isOut(id), true, id);
  assert.equal(sim.isIn('board'), true);
  assert.equal(sim.isIn('las'), true);
});

test('Air M3: Touch ID only after the logic board; it is the power button', () => {
  const sim = fresh();
  run(sim, ['batt_conn']);
  refused(sim.remove('tid_cow'), 'blockedBy', 'board');
  run(sim, ['touchid']);
  for (const id of ['board', 'spk_l', 'spk_r', 'io_tape', 'intp_conn', 'tid_set', 'tid_fcow']) assert.equal(sim.isOut(id), true, id);
  assert.equal(sim.isIn('battery'), true);   // the board slides out over the battery
  const f = fresh(); must(f.loadScenario('dead'));
  assert.equal(evaluateBoot(f).code, 'noPower');
});

test('Air M3: chip, memory, SSD and Wi-Fi are soldered; heat sink stays on the board, no paste work, no upgrades', () => {
  const sim = fresh();
  for (const id of ['soc', 'ram', 'ssd', 'wlan']) refused(sim.remove(id), 'soldered', id);
  refused(sim.remove('heatsink'), 'fixed', 'heatsink');
  assert.equal(sim.isRemovable('topcase'), false);
  run(sim, ['batt_conn']);
  refused(sim.maintenance('cleanPaste'), 'blockedBy', 'heatsink');
  assert.deepEqual(model.upgrades, []);
  for (const id of ['ram', 'ssd', 'keyboard']) assert.equal(model.eggs.find((e) => e.id === id).cls, 'incompatible');
  assert.equal(model.procedures.some((p) => p.actions.length), false);
});

test('Air M3: full teardown and reassembly round-trips to the factory state', () => {
  const sim = fresh(); const factory = structuredClone(sim.state.out);
  const down = new Procedure(sim, model.procedures.find((p) => p.id === 'topcase-swap')); down.runAll();
  assert.equal(down.current().done, true, JSON.stringify(down.current().step));
  assert.equal(sim.isFullyTornDown(), true);
  const up = new Procedure(sim, { assemble: true, boot: true }); up.runAll();
  assert.equal(up.current().done, true, JSON.stringify(up.current().step));
  assert.deepEqual(sim.state.out, factory);
  assert.equal(sim.state.power.boot.code, 'os');
});

test('Air M3: the planner reaches every removable part and closes up again', () => {
  for (const part of model.parts) {
    const sim = fresh();
    if (!sim.isRemovable(part.id)) continue;
    const proc = new Procedure(sim, { remove: [part.id], assemble: true, boot: true }); proc.runAll();
    assert.equal(proc.current().done, true, `${part.id}: ${JSON.stringify(proc.current().step)}`);
    assert.equal(sim.isFullyAssembled(), true, part.id);
    assert.equal(sim.state.power.boot.code, 'os', part.id);
  }
});

test('Air M3: every procedure completes', () => {
  for (const p of model.procedures) {
    const sim = fresh();
    const proc = new Procedure(sim, p); proc.runAll();
    assert.equal(proc.current().done, true, `${p.id}: ${JSON.stringify(proc.current().step)}`);
    for (const id of p.remove) assert.equal(sim.isOut(id), true, `${p.id}: ${id}`);
  }
});

test('Air M3: every fault scenario shows its symptom', () => {
  const EXPECT = {
    dead: (b) => b.code === 'noPower', battery: (b) => b.code === 'noPower', // on battery alone; on the charger it starts (checked below)
    nodisplay: (b) => b.code === 'os' && !b.video, camera: (b) => b.warnings.includes('cameraNotDetected'),
    wifi: (b) => b.warnings.includes('antennaDisconnected'), trackpad: (b) => b.warnings.includes('touchpadNotDetected'),
    ports: (b) => b.warnings.includes('ioBoardMissing'), speaker: (b) => b.warnings.includes('speakerFault'),
  };
  assert.deepEqual(model.faults.map((f) => f.id).sort(), Object.keys(EXPECT).sort());
  for (const f of model.faults) {
    const sim = fresh(); must(sim.loadScenario(f.id));
    const b = boot(sim);
    assert.ok(EXPECT[f.id](b), `${f.id}: ${b.code} ${b.warnings}`);
  }
  const sim = fresh(); must(sim.loadScenario('battery')); must(sim.setCharger(true));
  const b = evaluateBoot(sim);
  assert.equal(b.code, 'os'); assert.equal(b.source, 'ac'); assert.ok(b.warnings.includes('batteryDisconnected'));
});
