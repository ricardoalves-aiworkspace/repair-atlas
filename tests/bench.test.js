import test from 'node:test';
import assert from 'node:assert/strict';
import {historyFile,mergeHistory} from '../src/core/offline.js';
import {board,measure,solder,bootChoice,install} from '../src/core/bench.js';

test('history only exports the active learner and merges without doubling XP',()=>{
  const row={id:1,at:100,score:80};
  const data={name:'Ana',results:[{...row,name:'Bia'},{...row,name:'Ana'}],assignment:3};
  const file=historyFile(data);
  assert.deepEqual(file.results,[row]);
  assert.deepEqual(mergeHistory(data,file),data);
  assert.deepEqual(mergeHistory({...data,results:[]},file).results,[data.results[1]]);
});
test('invalid or oversized history is rejected before writing',()=>{
  const data={name:'',results:[]};
  for(const row of [null,{id:100,score:80,at:100},{id:0,score:101,at:100},{id:0,at:'x',score:10}]){
    assert.throws(()=>mergeHistory(data,{...historyFile(data),results:[row]}));
  }
  assert.throws(()=>mergeHistory(data,{...historyFile(data),results:Array(10001)}));
  assert.equal(data.results.length,0);
});
test('isolated readings, correct pads and tools for three board faults',()=>{
  for(let i=0;i<3;i++){
    const action=i===2?'wick':'join',start=board(i);
    assert.equal(measure(start,i),i===2?0:Infinity);
    assert.equal(solder(start,(i+1)%3,action,2).fixed,false);
    assert.equal(solder(start,i,i===2?'join':'wick',2).fixed,false);
    const result=solder(start,i,action,2);
    assert.equal(measure(result,i),i===2?100:0);
    assert.equal(solder(result,i,'verify').passed,true);
  }
});
test('overheating ends practice and cooling avoids accumulating heat',()=>{
  const warm=solder(board(),0,'join',1);
  assert.equal(warm.fixed,false);
  const hot=solder(warm,1,'join',3);
  assert.equal(solder(hot,0,'join',2).broken,true);
  assert.equal(solder(solder(hot,0,'cool'),0,'join',2).fixed,true);
});
test('the boot sequence preserves the data drive and requires matching drivers',()=>{
  let stage=0;
  for(const value of ['UEFI · USB','NVMe 512 GB','GPT · EFI','UEFI · NVMe','LAN 2.5G','Wi-Fi 6','GPU']){
    for(const v of install[stage].filter(x=>x!==value))assert.equal(bootChoice(stage,v),stage);
    stage=bootChoice(stage,value);
  }
  assert.equal(stage,install.length);
});
