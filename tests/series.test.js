import test from 'node:test';
import assert from 'node:assert/strict';
import {series} from '../src/data/series.js';
import {thermal,quote} from '../src/core/signals.js';
test('four additional manufacturers and twelve distinct studies',()=>{
  assert.equal(new Set(series.map(m=>m.brand)).size,4);
  assert.equal(new Set(series.map(m=>m.brand+m.name)).size,12);
  for(const m of series)assert.equal(new URL(m.url).protocol,'https:');
});
test('obstruction raises temperature at constant load',()=>{
  assert.ok(thermal(90,80,true).temperature>thermal(90,80,false).temperature);
  assert.equal(thermal(0,0,false).temperature,24);
});
test('quotes include labor and allow negative margin',()=>{
  assert.deepEqual(quote(80,2,45,150),{cost:170,profit:-20});
  assert.equal(quote(-1,2,45,150),null);
});
