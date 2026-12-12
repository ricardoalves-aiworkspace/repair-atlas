import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cases,trayAfter,evaluate} from '../src/core/training.js';

for(const c of cases)test('Reassembly before handoff · case '+c.id,()=>{
  let tray=[];
  const mobile=c.type==='mobile';
  assert.deepEqual(c.steps.slice(1,6),[mobile?'pry':'driver','unlock','unplug','lift','meter']);
  assert.deepEqual(c.steps.slice(-6),['seat','plug','lock','close',mobile?'snap':'tighten','test']);
  c.steps.forEach((step,index)=>{
    if(step!=='test')assert.equal(evaluate(c,index,'test'),false);
    if(['pry','driver','snap','tighten'].includes(step)){
      for(const i of [1,0,3,2])tray=trayAfter(tray,step,i);
      if(index===1)tray=trayAfter(tray,'open');
    }else tray=trayAfter(tray,step);
    if(step==='meter')assert.equal(tray.length,7);
    if(step==='close')assert.equal(tray.length,4);
    if(step==='test')assert.deepEqual(tray,[]);
  });
});
