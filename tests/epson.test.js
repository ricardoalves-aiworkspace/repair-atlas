import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchesEpson} from '../src/ui/epson.js';

test('L3250 manual matches model, category and symptom searches',()=>{
  for(const name of ['','Epson EcoTank L3250','L-3250','impressora','L3250 papel preso','Epson L 3250']) assert.ok(matchesEpson(name));
  for(const name of ['PS5','Epson L3150','L32500','iPhone 15']) assert.ok(!matchesEpson(name));
});

import {printHelp} from '../src/ui/epson.js';
test('L3250 troubleshooting answers lead to valid, reachable screens',()=>{
  const seen=new Set(['start']);
  for(const id of seen){
    const [title,text,answers]=printHelp[id];
    assert.ok(title && text);
    for(const [label,next] of answers){
      assert.ok(label && Object.hasOwn(printHelp,next));
      seen.add(next);
    }
  }
  assert.equal(seen.size,Object.keys(printHelp).length);
});
