import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELS } from '../src/data/catalog.js';
import { ITEMS } from '../src/data/items.js';
import { Sim } from '../src/core/sim.js';
import { cases, tools, tasks, titles, evaluate, points, qualified } from '../src/core/training.js';

test('every practical case has a solution, localized clues and matching tools',()=>{
  assert.equal(new Set(cases.map(c=>c.type)).size,8);
  assert.equal(cases.length,10);
  for(const c of cases){
    assert.equal(c.steps.at(-1),'test');
    for(const lang of ['pt','en','fr']){
      for(const name of [titles[c.type],c.symptom,c.reading,c.cause])assert.ok(name[lang]);
      c.steps.forEach((step,i)=>{
        const answer=step==='diagnosis'?c.id:step==='correction'?'fix-'+c.id:step;
        assert.equal(evaluate(c,i,answer),true);
        assert.equal(evaluate(c,i,'other'),false);
        if(!['diagnosis','correction'].includes(step))assert.ok(tools[step][lang]&&tasks[step][lang]);
      });
    }
  }
});

test('a certificate requires a passing result per exercise',()=>{
  const rows=cases.map(c=>({id:c.id,score:points(3)}));
  assert.equal(qualified(rows),true);
  rows[0].score=points(4);
  assert.equal(qualified(rows),false);
  assert.equal(points(20),0);
});

test('timeline navigation preserves the log, redo state and emits one event',()=>{
  const sim=new Sim(MODELS[0],ITEMS);
  const start=structuredClone(sim.state);
  sim.flip();sim.flip();sim.setLid(true);
  const end=structuredClone(sim.state),log=structuredClone(sim.log);
  const events=[];
  sim.onChange(e=>events.push(e.type));
  assert.equal(sim.seek(-1).ok,false);
  assert.equal(sim.seek(4).ok,false);
  assert.equal(sim.seek(0).ok,true);
  assert.deepEqual(sim.state,start);
  assert.deepEqual(sim.log,[]);
  assert.deepEqual(events,['seek']);
  sim.seek(1);
  assert.equal(sim.state.flipped,true);
  sim.seek(3);
  assert.deepEqual(sim.state,end);
  assert.deepEqual(sim.log,log);
  sim.seek(0);sim.setLid(true);
  assert.equal(sim.redoStack.length,0);
});
