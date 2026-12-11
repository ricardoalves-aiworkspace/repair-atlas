// i18n: three complete languages, consistent placeholders, and no key used by the code that is missing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STR } from '../src/i18n/strings.js';
import { t, tl, setLang, getLang } from '../src/i18n/index.js';
import { BOOT_CODES, BOOT_WARNINGS, BOOT_NOTES } from '../src/core/boot.js';

const SRC = fileURLToPath(new URL('../src', import.meta.url));
const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.js') ? [p] : []; });
const sources = files(SRC).filter((f) => !f.endsWith('strings.js')).map((f) => [f, readFileSync(f, 'utf8')]);
const read = (rel) => readFileSync(join(SRC, rel), 'utf8');

test('every string has pt, en and fr, with the same placeholders', () => {
  const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const [key, entry] of Object.entries(STR)) {
    assert.equal(entry.length, 3, key);
    for (const s of entry) assert.ok(typeof s === 'string' && s.trim().length > 0, `${key}: empty translation`);
    assert.equal(holes(entry[1]), holes(entry[0]), `${key}: en placeholders`);
    assert.equal(holes(entry[2]), holes(entry[0]), `${key}: fr placeholders`);
  }
});

test('every literal key used in the code exists', () => {
  const missing = [];
  for (const [file, text] of sources) {
    for (const m of text.matchAll(/\bt\(\s*'([^'$]+)'/g)) if (!STR[m[1]]) missing.push(`${file}: ${m[1]}`);
    for (const m of text.matchAll(/\bt\([^)]*\?\s*'(\w+\.[\w.-]+)'\s*:\s*'(\w+\.[\w.-]+)'/g)) for (const k of [m[1], m[2]]) if (!STR[k]) missing.push(`${file}: ${k}`);
    for (const m of text.matchAll(/\['((?:free|tool|sys)\.[\w.]+)'(?:,\s*'([\w.]+)')*\]/g)) for (const k of m[0].match(/'([\w.]+)'/g)) if (!STR[k.slice(1, -1)]) missing.push(`${file}: ${k}`);
  }
  assert.deepEqual(missing, []);
});

test('every dynamic key family is complete', () => {
  const need = (keys) => { const missing = keys.filter((k) => !STR[k]); assert.deepEqual(missing, []); };
  const reasons = new Set(['noChange']);
  for (const file of ['core/sim.js', 'core/guide.js']) for (const m of read(file).matchAll(/(?:no\(|code:\s*)'(\w+)'/g)) reasons.add(m[1]);
  need([...reasons].map((c) => `why.${c}`));
  need(BOOT_CODES.flatMap((c) => [`boot.${c}`, `bootd.${c}`]));
  need(BOOT_WARNINGS.map((w) => `warn.${w}`));
  need(BOOT_NOTES.map((n) => `note.${n}`));
  const main = read('main.js');
  const list = (name) => JSON.parse(main.match(new RegExp(`${name} = (\\[[^\\]]+\\])`))[1].replace(/'/g, '"'));
  need(list('MODES').flatMap((m) => [`mode.${m}`, `mode.${m}.desc`]));
  need(list('TABS').map((k) => `tab.${k}`));
  need(list('VIEWS').map((k) => `view.${k}`));
  need(list('GROUPS').map((k) => `group.${k}`));
  need(list('EGG_CLASSES').flatMap((k) => [`cls.${k}`, `cls.${k}.desc`]));
  need(['cls.diagnostic', 'cls.diagnostic.desc']);
  need(['component', 'screw', 'panel', 'assembly', 'connector', 'latch', 'frame', 'soldered'].map((k) => `kind.${k}`));
  need(['installed', 'removed', 'connected', 'disconnected', 'locked', 'released', 'empty', 'soldered', 'fixed'].map((k) => `state.${k}`));
  need(['confirmed', 'approx', 'third-party', 'reseller'].map((k) => `conf.${k}`));
  need(['official', 'teardown', 'review', 'reseller', 'vendor', 'community', 'reference'].map((k) => `srcKind.${k}`));
  need(['modeled', 'datasheet'].map((k) => `status.${k}`));
  const verbs = ['screw', 'connector', 'latch', 'part'];
  need(verbs.flatMap((v) => [`step.out.${v}`, `step.in.${v}`, `act.out.${v}`, `act.in.${v}`, `log.remove.${v}`, `log.install.${v}`]));
  need(['powerOff', 'powerOn', 'plug', 'unplug', 'flip', 'lidOpen', 'lidClose'].map((k) => `step.${k}`));
  need(['cleanPaste', 'applyPaste', 'cleanFan'].flatMap((k) => [`step.act.${k}`, `log.${k}`]));
  const logTypes = new Set();
  for (const m of read('core/sim.js').matchAll(/type:\s*(?:[\w.]+\s*\?\s*)?'(\w+)'(?:\s*:\s*'(\w+)')?/g)) { logTypes.add(m[1]); if (m[2]) logTypes.add(m[2]); }
  for (const skip of ['remove', 'install', 'reset', 'undo', 'redo']) logTypes.delete(skip);
  need([...logTypes].map((k) => `log.${k}`));
  need(['remove', 'fit', 'install', 'act', 'assemble', 'boot'].map((k) => `phase.${k}`));
  need(['guided', 'teardown', 'reassemble', 'upgrade', 'maintenance'].map((k) => `proc.done.${k}`));
  need(['factory', 'disturbed', 'clean', 'fresh', 'none'].map((k) => `paste.${k}`));
  need(['ok', 'elevated', 'critical'].map((k) => `thermal.${k}`));
  need(['ac', 'battery'].map((k) => `source.${k}`));
});

test('data values in catalog sources/kinds map to strings', async () => {
  const { MODELS } = await import('../src/data/catalog.js');
  for (const m of MODELS) {
    for (const s of Object.values(m.sources)) assert.ok(STR[`srcKind.${s.kind}`], `${m.id}: srcKind.${s.kind}`);
    for (const v of m.variants) assert.ok(STR[`conf.${v.conf}`], `${m.id}: conf.${v.conf}`);
    for (const p of m.parts || []) assert.ok(STR[`group.${p.group}`], `${m.id}: group.${p.group} (${p.id})`);
  }
});

test('no hardcoded user-facing text in the UI shell', () => {
  // String literals handed to DOM builders must come from t()/tl(); allow symbols, units and identifiers.
  const allowed = /^(?:[\s\d×−+·:…—→/()%.,-]*|GLB|Wi-Fi|REPAIR ATLAS|[a-z][\w-]*(?: [a-z][\w-]*)*)$/;
  const offenders = [];
  const text = read('main.js');
  for (const m of text.matchAll(/h\('[a-z0-9]+',\s*(?:null|\{[^}]*\}),\s*'([^']+)'\)/g)) if (!allowed.test(m[1])) offenders.push(m[1]);
  for (const m of text.matchAll(/toast\('([^']+)'/g)) offenders.push(m[1]);
  assert.deepEqual(offenders, []);
});

test('t() interpolates and switches language; tl() falls back safely', () => {
  const before = getLang();
  setLang('en'); assert.equal(t('hw.slot', { n: 2 }), 'Slot 2');
  setLang('fr'); assert.equal(t('hw.slot', { n: 2 }), 'Emplacement 2');
  setLang('pt'); assert.equal(t('step.out.part', { part: 'X' }), 'Remova: X');
  assert.equal(tl({ pt: 'a', en: 'b', fr: 'c' }), 'a');
  assert.equal(tl('plain'), 'plain'); assert.equal(tl(null), '');
  assert.match(t('missing.key'), /missing\.key/);
  setLang(before);
});
