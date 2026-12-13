import test from 'node:test';
import assert from 'node:assert/strict';
import {devices} from '../src/core/directory.js';
import {Sim} from '../src/core/sim.js';
import {ITEMS} from '../src/data/items.js';
import {screwGroups} from '../src/ui/fasteners.js';
for(const m of devices.filter(m=>m.id))test('Fastener map · '+m.name,()=>{
  const sim=new Sim(m,ITEMS);
  for(const v of m.variants){
    sim.reset(v.id);
    const groups=screwGroups(sim);
    assert.ok(groups.length&&m.tools.pt);
    assert.deepEqual(new Set(groups.flat()),new Set(m.parts.filter(p=>p.kind==='screw'&&sim.exists(p.id))));
    for(const group of groups)for(const p of group){
      assert.ok(sim.part(p.retains));
      assert.equal(p.retains,group[0].retains);
      assert.ok(Number.isFinite(p.pos[0])&&Number.isFinite(p.pos[2]));
    }
  }
});
