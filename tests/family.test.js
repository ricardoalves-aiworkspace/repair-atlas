import {test} from 'node:test';
import assert from 'node:assert/strict';
import {devices} from '../src/core/directory.js';
import {familyPlan,familyRoute} from '../src/core/familyPlan.js';
import {printHelp} from '../src/ui/epson.js';

test('every catalog device has a distinct assistance route and reversible timeline',()=>{
  const routes=new Set();
  for(const model of devices){
    const route=familyRoute(model);
    assert.ok(!routes.has(route)&&!route.includes('~')&&!route.includes(':'));
    routes.add(route);
    const {steps,sim,end}=familyPlan(model);
    assert.ok(steps.some(s=>s.kind==='out'),route);
    assert.ok(steps.some(s=>s.kind==='in'),route);
    if(sim){
      assert.equal(sim.undoStack.length,0);
      assert.equal(sim.seek(end).ok,true);
      assert.equal(sim.seek(0).ok,true);
    }else assert.equal(steps[0].id,steps.at(-1).id);
  }
  assert.ok(printHelp.stopped);
});
