import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reference,diagnose,socket,quote} from '../src/core/planner.js';
import {cpuIndex,gpuFPS,gameTests} from '../src/core/references.js';
import {stats} from '../src/core/campus.js';
import {cases} from '../src/core/training.js';
test('published game values remain separate from raster suite and absent data',()=>{
  const model='GeForce RTX 4070';
  assert.equal(reference(model,'Cyberpunk 2077',1),72.5);
  assert.equal(reference(model,'',1),gpuFPS[model][1]);
  assert.equal(reference('GeForce RTX 3050','Cyberpunk 2077',1),null);
  assert.equal(cpuIndex['Core i5-12600K'],60.8);
  assert.equal(socket('Ryzen 7 7800X3D'),'AM5');
  for(const [key,[url,rows]] of Object.entries(gameTests)){
    assert.ok(gpuFPS[key]&&url.endsWith('.html'));
    for(const row of Object.values(rows))assert.equal(row.length,3);
  }
});
test('cost per additional FPS requires a gain',()=>{
  assert.equal(quote(40,60,800),40);
  assert.equal(quote(60,40,800),null);
});
test('diagnosis needs valid readings and distinguishes high GPU load',()=>{
  assert.equal(diagnose({}), 'unknown');
  assert.equal(diagnose({fps:50,lower:80,load:99}), 'gpu');
  assert.equal(diagnose({fps:50,lower:51,load:60}), 'cpu');
  assert.equal(diagnose({fps:65,target:60}), 'met');
});
test('daily practice excludes deferred devices',()=>{
  for(let i=0;i<18;i++)assert.notEqual(cases[stats([],i).daily].type,'printer');
});
