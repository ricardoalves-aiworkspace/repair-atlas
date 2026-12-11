// Catalog integrity: every cross-reference in the model data must resolve, every claim must cite a source.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODELS, getModel, searchCatalog } from '../src/data/catalog.js';
import { ITEMS } from '../src/data/items.js';

const CLASSES = ['official', 'validated', 'conditional', 'experimental', 'incompatible'];
const KINDS = ['component', 'screw', 'panel', 'assembly', 'connector', 'latch', 'frame', 'soldered'];
const modeled = MODELS.filter((m) => m.status === 'modeled');

/** Walk any data structure and check every { pt, en, fr } object is complete. */
function checkLocalised(value, path, problems) {
  if (!value || typeof value !== 'object') return;
  if ('pt' in value || 'en' in value || 'fr' in value) {
    for (const l of ['pt', 'en', 'fr']) if (typeof value[l] !== 'string' || !value[l].trim()) problems.push(`${path}: missing ${l}`);
    return;
  }
  for (const [k, v] of Object.entries(value)) checkLocalised(v, `${path}.${k}`, problems);
}

test('catalog: ids are unique and every model declares its status honestly', () => {
  assert.equal(new Set(MODELS.map((m) => m.id)).size, MODELS.length);
  for (const m of MODELS) {
    assert.ok(['modeled', 'datasheet'].includes(m.status), m.id);
    if (m.status === 'datasheet') assert.equal(m.geometry, null, `${m.id}: a data-sheet entry must not carry geometry`);
    else { assert.ok(m.geometry && m.parts.length > 20 && m.system, m.id); }
    assert.ok(m.variants.length >= 1 && m.specs.length >= 1 && Object.keys(m.sources).length >= 1, m.id);
  }
  assert.ok(modeled.length >= 1);
});

test('catalog: all localised text exists in pt, en and fr', () => {
  const problems = [];
  for (const m of MODELS) checkLocalised(m, m.id, problems);
  checkLocalised(ITEMS, 'items', problems);
  assert.deepEqual(problems, []);
});

test('catalog: every source reference resolves to a URL', () => {
  for (const m of MODELS) {
    const known = new Set(Object.keys(m.sources));
    for (const s of Object.values(m.sources)) assert.match(s.url, /^https:\/\//, `${m.id}: ${s.title}`);
    const refs = [];
    const walk = (v, path) => {
      if (!v || typeof v !== 'object') return;
      if (Array.isArray(v.src)) for (const k of v.src) refs.push([k, path]);
      if (Array.isArray(v.links)) for (const l of v.links) refs.push([l.src, path]);
      for (const [k, x] of Object.entries(v)) if (k !== 'sources' && k !== 'geometry') walk(x, `${path}.${k}`);
    };
    walk(m, m.id);
    for (const [k, path] of refs) assert.ok(known.has(k), `${path}: unknown source "${k}"`);
    for (const group of [m.specs, m.eggs, m.notes || [], m.variants]) for (const entry of group) assert.ok(entry.src?.length, `${m.id}: entry without a source: ${JSON.stringify(entry.id || entry.code || entry.k)}`);
  }
});

test('Master Eggs: classified, sourced, and explained when impossible', () => {
  for (const m of MODELS) {
    assert.equal(new Set(m.eggs.map((e) => e.id)).size, m.eggs.length, m.id);
    for (const e of m.eggs) {
      assert.ok(CLASSES.includes(e.cls), `${m.id}/${e.id}: class ${e.cls}`);
      assert.ok(e.title && e.summary, `${m.id}/${e.id}`);
      if (e.cls === 'incompatible') assert.ok(e.why, `${m.id}/${e.id}: an incompatible entry must explain why`);
      else for (const f of ['needs', 'procedure', 'benefits', 'limits', 'risks']) assert.ok(e[f], `${m.id}/${e.id}: missing ${f}`);
      if (e.try) {
        const part = m.parts.find((p) => p.id === e.try.part);
        assert.ok(part?.slot, `${m.id}/${e.id}: try.part`);
        assert.equal(ITEMS[e.try.item]?.slot, part.slot.type, `${m.id}/${e.id}: try.item`);
      }
    }
  }
});

for (const m of modeled) {
  const ids = new Set(m.parts.map((p) => p.id));
  const has = (id, ctx) => assert.ok(ids.has(id), `${m.id}: ${ctx} → unknown part "${id}"`);

  test(`${m.id}: part graph is closed and well formed`, () => {
    assert.equal(ids.size, m.parts.length, 'duplicate part id');
    for (const p of m.parts) {
      assert.ok(KINDS.includes(p.kind), `${p.id}: kind`);
      assert.ok(['confirmed', 'approx'].includes(p.conf), `${p.id}: conf`);
      assert.ok(p.src?.length, `${p.id}: no source`);
      assert.ok(p.geo?.type, `${p.id}: no geometry`);
      assert.ok(Array.isArray(p.pos) && p.pos.length === 3 && p.pos.every(Number.isFinite), `${p.id}: pos`);
      for (const b of [...(p.blockedBy || []), ...(p.requiresOut || []), ...(p.connects || []), ...(p.seatLatch || [])]) has(b, p.id);
      for (const k of ['retains', 'host', 'follows']) if (p[k]) has(p[k], `${p.id}.${k}`);
      for (const rule of p.fit || []) { has(rule.part, `${p.id}.fit`); for (const [pid] of rule.when) has(pid, `${p.id}.fit.when`); }
      for (const pose of p.poses || []) for (const [pid] of pose.when) has(pid, `${p.id}.poses`);
      if (p.info) assert.ok(m.info[p.info], `${p.id}: info "${p.info}"`);
      if (p.slot) { assert.ok(ITEMS[p.slot.shape], `${p.id}: slot.shape`); assert.ok(p.slot.forms.length); }
      if (p.kind === 'soldered') assert.equal(p.soldered, true, p.id);
      assert.notEqual(p.retains, p.id);
    }
  });

  test(`${m.id}: no dependency cycles (a teardown order exists)`, () => {
    const byId = new Map(m.parts.map((p) => [p.id, p]));
    const retainers = new Map();
    for (const p of m.parts) for (const t of new Set([p.retains, ...(p.connects || [])].filter(Boolean))) retainers.set(t, [...(retainers.get(t) || []), p.id]);
    const state = new Map();
    const visit = (id, trail) => {
      if (state.get(id) === 2) return;
      assert.notEqual(state.get(id), 1, `cycle: ${[...trail, id].join(' → ')}`);
      state.set(id, 1);
      const p = byId.get(id);
      for (const pre of [...(p.blockedBy || []), ...(p.requiresOut || []), ...(retainers.get(id) || [])]) visit(pre, [...trail, id]);
      state.set(id, 2);
    };
    for (const p of m.parts) visit(p.id, []);
  });

  test(`${m.id}: system roles, variants, faults and procedures reference real things`, () => {
    const R = m.system.roles;
    for (const k of ['frame', 'keys', 'cover', 'board', 'cpu', 'battery', 'battConn', 'heatsink', 'display', 'displayConn', 'wlan', 'keyboardConn', 'touchpad', 'touchpadConn']) if (R[k]) for (const id of [].concat(R[k])) has(id, `roles.${k}`);
    for (const id of [...(R.powerGate || []), ...(R.displayConns || [])]) has(id, 'roles.powerGate/displayConns');
    for (const f of R.fans) { has(f.part, 'roles.fans'); if (f.conn) has(f.conn, 'roles.fans'); }
    for (const r of R.ram) { has(r.part, 'roles.ram'); r.latches.forEach((l) => has(l, 'roles.ram')); }
    for (const s of R.storage) { has(s.part, 'roles.storage'); has(s.screw, 'roles.storage'); }
    for (const a of R.antennas) has(a, 'roles.antennas');
    has(m.system.isolation.connector, 'isolation'); has(m.system.isolation.battery, 'isolation');
    assert.ok(m.geometry.ports.some((p) => p.id === m.system.chargePort));
    for (const v of m.variants) {
      for (const [pid, itemId] of Object.entries(v.fitted)) {
        has(pid, `variant ${v.id}`);
        if (!itemId) continue;
        const part = m.parts.find((p) => p.id === pid);
        assert.equal(ITEMS[itemId]?.slot, part.slot.type, `variant ${v.id}: ${itemId}`);
        assert.ok(part.slot.forms.includes(ITEMS[itemId].form));
      }
      assert.ok(v.cpu.name && v.cpu.gpuDual && v.cpu.gpuSingle);
    }
    for (const f of m.faults) {
      for (const pid of f.apply.out || []) has(pid, `fault ${f.id}`);
      for (const [pid, itemId] of Object.entries(f.apply.fitted || {})) { has(pid, `fault ${f.id}`); assert.ok(ITEMS[itemId], `fault ${f.id}: ${itemId}`); }
      assert.ok(f.title && f.symptom && f.hint);
    }
    for (const p of m.procedures) { for (const pid of p.remove) has(pid, `procedure ${p.id}`); for (const a of p.actions) assert.ok(['cleanPaste', 'applyPaste', 'cleanFan'].includes(a)); }
    for (const pid of m.upgrades) assert.ok(m.parts.find((p) => p.id === pid)?.slot, `upgrades: ${pid}`);
  });

  test(`${m.id}: every part sits inside the chassis footprint`, () => {
    const { w, d } = m.geometry.chassis;
    for (const p of m.parts) {
      assert.ok(Math.abs(p.pos[0]) <= w / 2 + 1, `${p.id}: x ${p.pos[0]}`);
      assert.ok(Math.abs(p.pos[2]) <= d / 2 + 1, `${p.id}: z ${p.pos[2]}`);
    }
  });
}

test('search: manufacturer, model, product code and variant code', () => {
  const ids = (q) => searchCatalog(q).map((r) => r.model.id);
  assert.equal(searchCatalog('').length, MODELS.length);
  assert.deepEqual(ids('dynabook'), ['dynabook-tecra-a50-j']);
  assert.deepEqual(ids('tecra a50'), ['dynabook-tecra-a50-j']);
  assert.deepEqual(ids('PML10E'), ['dynabook-tecra-a50-j']);
  assert.deepEqual(ids('pml10u-00c04q'), ['dynabook-tecra-a50-j']);
  assert.equal(ids('microsoft').length, 3);
  assert.deepEqual(ids('Surface Pro 9'), ['microsoft-surface-pro-9']);
  assert.deepEqual(ids('surface laptop').sort(), ['microsoft-surface-laptop-3', 'microsoft-surface-laptop-4']);
  assert.deepEqual(ids('2038'), ['microsoft-surface-pro-9']);
  assert.deepEqual(ids('no-such-device'), []);
  assert.equal(getModel('nope'), null);
});

test('search: a variant code pins that variant and never merges variants', () => {
  const a = searchCatalog('A50-J-13W');
  assert.equal(a.length, 1); assert.equal(a[0].variant?.id, 'a50j-13w');
  const b = searchCatalog('1867');
  assert.equal(b.length, 1); assert.equal(b[0].model.id, 'microsoft-surface-laptop-3'); assert.equal(b[0].variant?.id, 'sl3-1867');
  // the 15" codes still find the model (its sheet says the 15" is not simulated) but pin no variant
  const c = searchCatalog('1873');
  assert.equal(c.length, 1); assert.equal(c[0].model.id, 'microsoft-surface-laptop-3'); assert.equal(c[0].variant, null);
  assert.equal(searchCatalog('dynabook')[0].variant, null);
});

test('items: every part a model fits (factory, Master Egg, fault) exists and is offered for that model', () => {
  for (const m of modeled) {
    const used = [];
    for (const v of m.variants) for (const it of Object.values(v.fitted || {})) if (it) used.push([`variant ${v.id}`, it]);
    for (const e of m.eggs || []) if (e.try?.item) used.push([`egg ${e.id}`, e.try.item]);
    for (const f of m.faults || []) for (const it of Object.values(f.apply?.fitted || {})) if (it) used.push([`fault ${f.id}`, it]);
    for (const [where, id] of used) {
      const item = ITEMS[id];
      assert.ok(item, `${m.id} ${where}: unknown item ${id}`);
      assert.ok(!item.models || item.models.includes(m.id), `${m.id} ${where}: ${id} is scoped to ${item.models}`);
    }
  }
  for (const item of Object.values(ITEMS)) for (const id of item.models || []) assert.ok(getModel(id), `${item.id}: unknown model ${id}`);
});
