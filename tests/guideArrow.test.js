import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {guideArrow} from '../src/engine/guideArrow.js';
test('removal and reassembly arrows share an anchor and point in opposite directions',()=>{
  globalThis.matchMedia=()=>({matches:true});
  try{
    const scene=new T.Scene(),display=guideArrow(scene),[arrow]=scene.children;
    const origin=new T.Vector3(3,1,2),axis=new T.Vector3(0,0,-2);
    display(origin,axis,4,false,.25);
    assert.deepEqual(arrow.position.toArray(),[3,1,1]);
    const tip=arrow.position.clone().addScaledVector(axis,2);
    display(origin,axis,4,true,.75);
    assert.ok(arrow.position.equals(tip));
    assert.ok(new T.Vector3(0,1,0).applyQuaternion(arrow.quaternion).z>.99);
    display(null);
    assert.equal(arrow.visible,false);
  }finally{delete globalThis.matchMedia;}
});
