import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,plan,metrics,faults,install,detach,swap,remaining,boot,advance,restore} from '../src/core/pc.js';
const complete=state=>remaining(state).reduce(install,state);
for(let i=0;i<3;i++)test('PC preset '+i+' assembles from empty case, POST, firmware and virtual OS',()=>{
  const state=fresh(i);
  assert.deepEqual(faults(state.parts),[]);
  assert.equal(boot(state),state);
  assert.equal(install(state,'ram'),state);
  assert.equal(plan(state.parts).includes('sata'),i===0);
  const pc=complete(state);
  assert.deepEqual(remaining(pc),[]);
  const post=boot(pc);
  assert.equal(post.phase,'post');
  assert.equal(swap(post,'ram',0),post);
  assert.equal(detach(post,'cpu'),post);
  const running=advance(advance(advance(post)));
  assert.equal(running.phase,'running');
  assert.equal(advance(advance(boot(boot(running)))).phase,'running');
  assert.deepEqual(restore(JSON.parse(JSON.stringify(running))),running);
});
test('blocks mismatches across sockets, cooling, size, RAM, GPU power and cables',()=>{
  const state=fresh();
  for(const [id,value,reason] of [['board',1,'board'],['cpu',2,'cpu'],['cpu',3,'cooler'],['ram',1,'ram'],['gpu',2,'psu'],['gpu',2,'gpu'],['gpu',1,'pci2']]){
    const next=swap(state,id,value);
    assert.ok(faults(next.parts).includes(reason));
    assert.equal(install(next,'chassis'),next);
  }
});
test('upgrade preserves other parts, baseline and system until disk replaced',()=>{
  const running=advance(advance(advance(boot(complete(fresh(1))))));
  const base=metrics(running.parts).score;
  const upgraded=swap({...boot(running),previous:base},'gpu',2);
  assert.ok(remaining(upgraded).includes('pci2'));
  assert.ok(upgraded.installed.includes('cpu'));
  assert.ok(upgraded.os);
  assert.ok(metrics(upgraded.parts).score>upgraded.previous);
  const disk=swap(upgraded,'disk',0);
  assert.ok(!disk.os&&remaining(disk).includes('sata'));
  assert.deepEqual(remaining(complete(disk)),[]);
});
