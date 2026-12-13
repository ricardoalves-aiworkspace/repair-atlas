import {trayData} from '../src/ui/tray.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {devices} from '../src/core/directory.js';
import {goalOrder,findDevices,guideKey,guideOrder,guideState,advanceGuide,prepareAssembly} from '../src/core/deviceGuides.js';
import {Sim} from '../src/core/sim.js';
import {Procedure} from '../src/core/guide.js';
import {ITEMS} from '../src/data/items.js';

test('catalog lookup and separate saves cover every device',()=>{
  assert.equal(findDevices('').length,84);
  assert.equal(new Set(devices.map(guideKey)).size,84);
  for(const m of devices){
    for(const term of [m.name,m.code?.replaceAll('-','')].filter(Boolean)){
      assert.ok(findDevices(term).some(row=>row.model===m),term);
    }
  }
});
for(const m of devices)test('guided teardown and assembly · '+m.name,()=>{
  if(m.id){
    for(const variant of m.variants){
      const sim=new Sim(m,ITEMS);
      sim.reset(variant.id);
      const initial=structuredClone(sim.state.out);
      const down=new Procedure(sim,{remove:m.parts.filter(p=>sim.isRemovable(p.id)).map(p=>p.id)});
      down.runAll();
      assert.deepEqual(trayData(sim).filter(p=>p.out).map(p=>p.name),m.parts.filter(p=>sim.exists(p.id)&&sim.isOut(p.id)).map(p=>p.name.pt));
      assert.ok(down.current().done&&sim.isFullyTornDown(),variant.id);
      const up=new Procedure(sim,{assemble:true,boot:true});
      up.runAll();
      assert.equal(trayData(sim).filter(p=>p.out).length,0);
      assert.ok(up.current().done&&sim.isFullyAssembled(),variant.id);
      assert.deepEqual(sim.state.out,initial);
    }
  }else{
    const order=guideOrder(m);
    assert.ok(order.length>=4);
    assert.equal(new Set(order).size,order.length);
    let state=guideState(order);
    for(const id of order){
      assert.equal(state.target,id);
      state=advanceGuide(order,state);
      const restore=guideState(order,JSON.parse(JSON.stringify(state)));
      assert.deepEqual(restore,state);
      assert.equal(guideState(order,{...state,reverse:true}).target,id);
    }
    assert.ok(state.done);
    state=guideState(order,{...state,reverse:true});
    for(const id of [...order].reverse()){
      assert.equal(state.target,id);state=advanceGuide(order,state);
    }
    assert.ok(state.done&&!state.removed.length);
  }
});
test('direct assembly starts dismantled and can be undone',()=>{
  for(const m of devices.filter(m=>m.id)){
    const sim=new Sim(m,ITEMS);
    const original=structuredClone(sim.state);
    assert.ok(prepareAssembly(sim));
    assert.ok(sim.isFullyTornDown());
    sim.undo();
    assert.deepEqual(sim.state,original);
  }
});

test('each illustrated goal stops at the chosen layer and returns only removed parts',()=>{
  for(const m of devices.filter(m=>!m.id)){
    const full=guideOrder(m);
    full.forEach((id,i)=>{
      const route=goalOrder(full,id);
      assert.deepEqual(route,full.slice(0,i+1));
      assert.deepEqual(goalOrder(full,id,i+2),full);
      let state=guideState(route,{count:i});
      state=advanceGuide(route,state);
      assert.equal(state.done,true);
      state=guideState(route,{count:state.count,reverse:true});
      assert.equal(state.target,id);
      for(let j=0;j<=i;j++)state=advanceGuide(route,state);
      assert.deepEqual(state.removed,[]);
    });
  }
});
test('model labels accept prefixes and preserve ambiguous editions',()=>{
  for(const term of ['Número do modelo: SM-S911B/DS','Model number SM-S911B','Modèle : SM-S911B']){
    assert.deepEqual(findDevices(term).map(row=>row.model.name),['Galaxy S23']);
  }
  assert.ok(findDevices('B13V').length>1);
});

test('problem search keeps the model and distinguishes console editions',async()=>{
  const {issueSearch}=await import('../src/core/deviceGuides.js');
  const heat=issueSearch('Meu PS5 está esquentando');
  assert.equal(heat.kind,'fan');
  assert.deepEqual(heat.hits.map(x=>x.model.name),['PlayStation 5','PlayStation 5 Pro']);
  assert.equal(issueSearch('iPhone 15 não carrega').kind,'charging');
});
