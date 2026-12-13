import test from 'node:test';
import assert from 'node:assert/strict';
import {patch,locate} from '../src/core/anchor.js';
import {descriptor} from '../src/ui/benchVision.js';
import {repairIds} from '../src/ui/photoGuide.js';
import {devices} from '../src/core/directory.js';

test('each photo route is specific to a single catalog device',()=>{
 assert.equal(repairIds.size,12);
 assert.equal(new Set(repairIds.values()).size,12);
 for(const name of repairIds.keys())assert.equal(devices.filter(m=>m.name===name).length,1);
});
test('featureless component pictures return no match',()=>{
 for(const value of [0,150,255])assert.equal(descriptor(new Uint8ClampedArray(1024).fill(value)),null);
});
test('camera anchor follows a shifted detail and rejects missing features',()=>{
 const frame=()=>({width:40,height:40,data:new Uint8ClampedArray(6400)});
 const a=frame(),b=frame();
 for(let y=13;y<26;y++)for(let x=13;x<26;x++){
   const value=(x*79+y*55+x*y*23)%256;
   for(let c=0;c<3;c++){
     a.data[(40*y+x)*4+c]=value;
     b.data[(40*(y-2)+x+4)*4+c]=value;
   }
 }
 const anchor={x:20,y:20,values:patch(a,20,20)};
 const result=locate(b,anchor);
 assert.equal(result.x,24);
 assert.equal(result.y,18);
 assert.equal(locate(frame(),anchor),null);
 assert.equal(patch(a,2,2),null);
});
