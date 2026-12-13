import test from 'node:test';
import assert from 'node:assert/strict';
import {cases} from '../src/core/training.js';
import {checkpoint,repairKey,targetsFor} from '../src/core/repairProgress.js';
import {stats} from '../src/core/campus.js';

test('profiles and cases keep separate attempts',()=>{
  assert.notEqual(repairKey('Ana',0),repairKey('Leo',0));
  assert.notEqual(repairKey('Ana',0),repairKey('Ana',1));
});
test('partial work restores valid targets only',()=>{
  const c=cases[9];
  const saved={plan:c.steps.join('/'),index:c.steps.indexOf('sodimm'),active:true,hits:[1],misses:[{index:0,choice:'driver'}]};
  assert.deepEqual(checkpoint(c,JSON.stringify(saved)),saved);
  assert.equal(checkpoint(cases[0],JSON.stringify(saved)),null);
  for(const change of [{hits:[2]},{hits:[1,1]},{active:false},{index:123},{misses:[{index:0,choice:'esd'}]}])
    assert.equal(checkpoint(c,JSON.stringify({...saved,...change})),null);
  assert.equal(checkpoint(c,'invalid'),null);
  assert.equal(targetsFor('meter'),2);
  assert.equal(targetsFor('driver'),4);
});
test('distinct repair tasks and laptop rotation',()=>{
  for(const [id,step] of [[0,'supply'],[4,'battery'],[5,'hdmi'],[9,'insert']])assert.ok(cases[id].steps.includes(step));
  assert.equal(stats([],20805).daily,9);
});
