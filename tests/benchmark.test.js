import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,place,faults} from '../src/core/pc.js';
import {profile,workload,delta,thermal,qualifies,suggestions,measure} from '../src/core/benchmark.js';

test('benchmarks separate capacity from speed and use the correct denominator',()=>{
  assert.equal(delta(60,90),50);
  assert.equal(delta(0,90),null);
  assert.equal(delta(100,80),-20);
  const p=fresh().parts;
  assert.equal(workload(profile(p),0),workload(profile({...p,disk:2}),0));
});
test('career goals are reachable and cooling lowers simulated temperature',()=>{
  for(let i=0;i<3;i++){
    const {parts:p}=fresh(i);
    assert.ok(qualifies(p,i));
    assert.ok(thermal(p,100,true,true)<thermal(p,35));
  }
});
test('free assembly still requires dependencies',()=>{
  const state=place(fresh(),'chassis');
  assert.equal(place(state,'gpu'),state);
  assert.ok(place(state,'psu').installed.includes('psu'));
  assert.equal(place(state,'panel'),state);
});
test('recommendations respect budget and compatibility',()=>{
  const p=fresh(1).parts;
  assert.equal(suggestions(p,0,0).length,0);
  const picks=suggestions(p,0,4000);
  assert.ok(picks.length);
  for(const x of picks)assert.ok(x.cost<=4000&&x.gain>0&&!faults(x.parts).length);
});
test('local CPU measurement completes',async()=>assert.ok((await measure()).rate>0));
