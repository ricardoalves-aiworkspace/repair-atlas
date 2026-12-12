import test from 'node:test';
import assert from 'node:assert/strict';
import {signal,sample,meterValue,nextFault,defects,nodes} from '../src/core/signals.js';
import {assemblyGroup,nextStep,studyParts,sequence} from '../src/core/disassembly.js';
import {AtlasScene} from '../src/engine/scene.js';
import {Tweens} from '../src/engine/tween.js';
import {Group,Vector3,Quaternion} from 'three';

for(const pi of [true,false])test((pi?'Pi':'Framework')+' teardown is ordered and reversible',()=>{
  const ids=sequence(pi),parts=studyParts(pi);
  assert.equal(ids.length,new Set(ids).size);
  let step=0;
  for(const id of ids){
    assert.ok(parts[id]);
    assert.equal(nextStep(pi,step,-1,false),step);
    step=nextStep(pi,step,id,false);
  }
  assert.equal(step,ids.length);
  assert.equal(nextStep(pi,step,undefined,false),step);
  for(const id of [...ids].reverse())step=nextStep(pi,step,id,true);
  assert.equal(step,0);
  const base=pi?12:0;
  for(let i=0;i<parts.length;i++)if(i!==base)assert.ok(ids.includes(assemblyGroup(pi,i)),parts[i]);
});
test('Pi board includes all soldered groups and bonded heatsink',()=>{
  for(const id of [1,2,3,4,5,6,13]){
    assert.equal(assemblyGroup(true,id),0);
    assert.ok(!sequence(true).includes(id));
  }
});
test('a new challenge avoids the previous fault unless no alternative exists',()=>{
  for(const random of [0,.999]){
    assert.notEqual(nextFault(defects,'supply',()=>random),'supply');
    assert.equal(nextFault(['a'],'a',()=>random),'a');
  }
});
test('TP3 scope duty cycle gives the same DC average as the meter',()=>{
  const r=signal('nominal',2,true);
  assert.equal(r.hz,1000);
  assert.equal(sample(r,.49),3.3);
  assert.equal(sample(r,.5),0);
  assert.equal(sample(r,1),3.3);
  assert.equal(meterValue(r,'V'),'1.65 V');
  assert.equal(signal('oscillator',2,true).hz,0);
});
test('resistance is only available when the supply is off',()=>{
  for(const fault of defects)for(let i=0;i<nodes.length;i++){
    assert.equal(meterValue(signal(fault,i,true),'Ω'),null);
    assert.equal(signal(fault,i,false).temp,25);
    assert.equal(signal(fault,i,false).dc,0);
  }
  assert.equal(meterValue(signal('supply',1,false),'Ω'),'OL');
  assert.equal(meterValue(signal('short',3,false),'Ω'),'0.4 Ω');
  assert.equal(signal('short',3,true).temp,89);
});
test('driver follows screw thread and releases at both end poses',async()=>{
  const scene=Object.create(AtlasScene.prototype);
  scene.tweens=new Tweens();scene.driver=new Group();
  const screw=new Group(),frame=new Group();frame.add(screw);
  const from=new Vector3(),to=new Vector3(0,7,0),base=new Quaternion();
  for(const install of [false,true]){
    const motion=scene.turnFastener(screw,from,to,base,4,install);
    assert.equal(scene.driver.parent,frame);
    scene.tweens.update(190);await Promise.resolve();
    scene.tweens.update(460);
    assert.ok(screw.position.y>0&&screw.position.y<7);
    assert.ok(scene.driver.position.equals(screw.position));
    scene.tweens.update(1000);await Promise.resolve();scene.tweens.update(200);
    await motion;
    assert.ok(screw.position.equals(install?from:to));
    assert.ok(screw.quaternion.equals(base));
    assert.equal(scene.driver.parent,null);
  }
});
