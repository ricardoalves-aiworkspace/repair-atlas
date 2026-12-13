import test from 'node:test';
import assert from 'node:assert/strict';
import {series} from '../src/data/series.js';
import {thermal,quote} from '../src/core/signals.js';
test('67 distinct family studies',()=>{
  assert.equal(new Set(series.map(m=>m.brand)).size,13);
  assert.equal(new Set(series.map(m=>m.brand+m.name)).size,67);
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
import {devices,category,sequence,assess,compatible} from '../src/core/directory.js';
test('directory covers 80 devices with correct form factors',()=>{
  assert.equal(devices.length,80);
  assert.deepEqual(['laptop','tablet','mini','phone','console','desktop'].map(k=>devices.filter(m=>category(m)===k).length),[31,3,3,22,11,10]);
  for(const model of devices)for(const item of compatible(model)){
    assert.equal(item.status,'official');
    assert.ok(item.models.includes(model.id));
  }
});
test('assessment penalizes invalid actions and reverses the removal sequence',()=>{
  let state=assess(0,0,1);
  assert.deepEqual(state,{step:0,errors:1});
  for(const id of [4,2,3,1,1,3,2,4])state=assess(state.step,state.errors,id);
  assert.equal(state.step,sequence.length);
  assert.equal(state.errors,1);
});
import {exercise} from '../src/core/directory.js';
test('desktop exercises remove power first after the panel and reinstall in reverse',()=>{
  for(const model of series.filter(m=>m.type==='desktop')){
    const order=exercise(model),half=order.length/2;
    assert.deepEqual(order.slice(0,2),[4,6]);
    assert.deepEqual(order.slice(0,half),order.slice(half).reverse());
    assert.equal(order.includes(7),model.layout!=='office');
    assert.deepEqual(assess(1,0,2,order),{step:1,errors:1});
  }
});
