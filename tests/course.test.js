import {test} from 'node:test';
import assert from 'node:assert/strict';
import {course,rotation,component} from '../src/core/course.js';
import {photos} from '../src/data/partPhotos.js';

test('course recommends the earliest outstanding case and keeps the best result',()=>{
  const {path}=course([]);
  assert.deepEqual(path.map(c=>c.level),[0,0,0,1,1,1,1,2,2]);
  const progress=course([{id:0,score:70},{id:0,score:60},{id:1,score:69}]);
  assert.equal(progress.next.id,1);
  assert.equal(progress.done.length,1);
  assert.equal(course(path.map(c=>({id:c.id,score:90}))).next,undefined);
});
test('every mission has a licensed offline component photo',()=>{
  for(const c of course([]).path){
    const [file,author,license,photo]=photos[component[c.id]];
    assert.ok(file&&author&&license);
    assert.match(photo,/^data:image\/webp;base64,UklG/);
  }
});
test('a left turn across the angle boundary stays negative',()=>{
  assert.ok(Math.abs(rotation(-3,3)-(6-2*Math.PI))<1e-6);
});
