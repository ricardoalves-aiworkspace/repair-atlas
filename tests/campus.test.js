import test from 'node:test';
import assert from 'node:assert/strict';
import { day,stats,shopStart,trade,cost,measure,validParts } from '../src/core/campus.js';
import { Sim } from '../src/core/sim.js';
import { evaluateBoot } from '../src/core/boot.js';
import { MODELS } from '../src/data/catalog.js';
import { ITEMS } from '../src/data/items.js';

test('one daily XP bonus per date, streak counts local days, misses excluded',()=>{
  const at=new Date(2026,11,12,13).getTime(),today=day(at);
  const id=today%9;
  const rows=[{at,id,score:100},{at,id,score:70},{at,id,score:50},{at:at-86400000,id,score:80}];
  const p=stats(rows,today);
  assert.equal(p.xp,300);
  assert.equal(p.streak,2);
  assert.equal(p.total,3);
  assert.equal(p.solved,1);
  assert.equal(p.dailyDone,true);
  assert.equal(stats(rows,today+2).streak,0);
});

test('order requires quote, stock and repair. Late delivery reduces payment and reputation',()=>{
  const id=0, price=cost(id);
  assert.equal(trade(shopStart(),'accept',id,price+101),null);
  let shop=trade(shopStart(),'accept',id,price+60);
  assert.equal(trade(shop,'repair',id),null);
  assert.equal(trade(shop,'deliver',id),null);
  shop=trade(shop,'buy',id);
  for(let i=0;i<3;i++)shop=trade(shop,'work',id);
  shop=trade(shop,'repair',id);
  assert.equal(shop.stock[id],0);
  shop=trade(shop,'deliver',id);
  assert.equal(shop.cash,540);
  assert.equal(shop.reputation,45);
  assert.equal(trade(shop,'deliver',id),null);
});

test('divider polarity, open contacts, isolation, continuity and thermal response',()=>{
  const target={a:1,b:2,r1:100,r2:100,mode:'V',power:true};
  assert.equal(measure(target).value,2.5);
  assert.equal(measure({...target,a:2,b:1}).value,-2.5);
  assert.equal(measure({...target,mode:'Ω'}).value,null);
  assert.equal(measure({...target,power:false,mode:'Ω',a:0}).value,200);
  assert.equal(measure({...target,power:false,mode:'continuity',a:3}).value,true);
  assert.equal(measure({...target,power:false,mode:'Ω',r2:Infinity}).value,Infinity);
  assert.ok(measure(target).heat[1]>measure({...target,power:false}).heat[1]);
});

test('editor rejects forward, circular and invalid dependencies',()=>{
  const p={name:'SSD',note:'',before:[]};
  assert.ok(validParts([p,{...p,before:[0]}]));
  for(const j of [-1,0,1,.3])assert.equal(validParts([{...p,before:[j]}]),false);
});

test('practice damage affects POST only when enabled and can be undone',()=>{
  const sim=new Sim(MODELS[0],ITEMS);
  for(const [i,code] of [[1,'noBoard'],[2,'ramFault'],[3,'thermalTrip']]){
    sim.commit({type:'damage'},st=>{st.damage=[i];st.damageEnabled=true;});
    assert.equal(evaluateBoot(sim).code,code);
    sim.undo();
    assert.equal(evaluateBoot(sim).code,'os');
  }
  Object.assign(sim.state,{damageEnabled:true,damage:[0,4]});
  assert.equal(evaluateBoot(sim).video,false);
  assert.ok(evaluateBoot(sim).warnings.includes('keyboardNotDetected'));
  sim.state.damageEnabled=false;
  assert.equal(evaluateBoot(sim).video,true);
});
