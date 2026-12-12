import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODELS } from '../src/data/catalog.js';
import thumbnails from '../src/data/thumbnails.js';
import { ITEMS } from '../src/data/items.js';
import { Sim } from '../src/core/sim.js';
import { readProgress, saveProgress, score } from '../src/core/progress.js';

const storage = new Map();
Object.defineProperty(globalThis, 'localStorage', { value: {
  setItem: (key,value) => storage.set(key,value), getItem: key => storage.get(key)
} });

test('each 3D model has a WebP interior render', () => {
  for (const m of MODELS) assert.match(thumbnails[m.id], /^data:image\/webp;base64,UklGR/);
});

test('each device independently resumes its saved fault and challenge', () => {
  const challenge = { errors:2, hint:true, best:{} };
  for (const model of MODELS) {
    const sim = new Sim(model,ITEMS);
    assert.equal(readProgress(model,ITEMS),null);
    sim.loadScenario(model.faults[0].id);
    assert.ok(saveProgress(sim,challenge,[...sim.parts.keys()]));
    sim.reset();
  }
  for (const model of MODELS) {
    const record = readProgress(model,ITEMS);
    assert.equal(record.state.scenario,model.faults[0].id);
    assert.deepEqual(record.challenge,challenge);
    assert.equal(score(record.challenge),65);
  }
});

test('scores have a floor and hints have a single fixed cost', () => {
  assert.equal(score({ errors:0, hint:false }),100);
  assert.equal(score({ errors:0, hint:true }),75);
  assert.equal(score({ errors:20, hint:true }),0);
});

test('corrupt data and unknown variants do not block the catalog', () => {
  const m = MODELS[0], sim = new Sim(m,ITEMS);
  sim.state.variant = 'unknown';
  saveProgress(sim,{},[]);
  assert.equal(readProgress(m,ITEMS),null);
  for (const key of storage.keys()) storage.set(key,'{');
  assert.equal(readProgress(m,ITEMS),null);
});
