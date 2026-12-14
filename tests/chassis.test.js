import test from 'node:test';
import assert from 'node:assert/strict';
import {findDevices,guideOrder} from '../src/core/deviceGuides.js';
import {groupCatalog,shellStudies} from '../src/data/chassis.js';
import thumbs from '../src/data/shellThumbs.js';
import {simulatorGoals} from '../src/core/repairs.js';

test('family grouping keeps only matching models and exact generation codes',()=>{
 const all=findDevices('');
 const groups=groupCatalog(all);
 assert.equal(groups.filter(g=>g.length>1).length,7);
 assert.equal(new Set(groups.flat()).size,all.length);
 for(const code of ['1872','1873','1953','1979','Surface Laptop 3 15','Surface Laptop 4 15']){
   const match=findDevices(code);
   assert.equal(match.length,1,code);
   assert.equal(match[0].model.shell,'sl15');
 }
 assert.equal(findDevices('1959')[0].variant.id,'sl4-1959');
 for(const m of shellStudies){
   assert.ok(thumbs[m.shell].startsWith('data:image/webp;base64,'));
   for(const target of Object.values(simulatorGoals(m)))assert.ok(guideOrder(m).includes(target));
 }
});
