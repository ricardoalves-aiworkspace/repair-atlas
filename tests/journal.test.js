import test from 'node:test';
import assert from 'node:assert/strict';
import {elapsed,estimateCost} from '../src/ui/repairAlbum.js';
test('timer totals accumulated and active work only',()=>{
 const job={ms:900000,start:1000,rate:80,parts:20};
 assert.equal(estimateCost(job,901000),60);
 assert.equal(elapsed(job,500),900000);
 job.start=null;
 assert.equal(estimateCost(job,7200000),40);
});
