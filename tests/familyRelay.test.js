import test from 'node:test';
import assert from 'node:assert/strict';
import {familyRelay} from '../src/ui/familyRelay.js';

test('encrypted assistance accepts reordered image pieces once and preserves the step channel',async t=>{
  const peers=[],posts=[];
  class Source {
    constructor(){peers.push(this);}
    close(){}
  }
  const previous={EventSource:globalThis.EventSource,fetch:globalThis.fetch,location:globalThis.location};
  t.after(()=>Object.assign(globalThis,previous));
  Object.assign(globalThis,{
    EventSource:Source,location:{href:'https://example.org/#start'},
    fetch:async(url,{body})=>{posts.push({data:JSON.stringify({message:body})});return {ok:true};}
  });
  const wait=async count=>{
    for(let i=0;i<100&&posts.length<count;i++)await new Promise(r=>setTimeout(r,5));
    assert.ok(posts.length>=count);
  };
  let invite;
  const marks=[],updates=[];
  const callbacks={error:()=>assert.fail(),invite:url=>invite=url.split('~')[1],
    read:()=>[2,[5,1]],apply:x=>updates.push(x),connected(){},board:x=>marks.push(x)};
  const host=await familyRelay('device',null,callbacks);
  peers[0].onopen();
  const guest=await familyRelay('device',invite,callbacks);
  peers[1].onopen();
  await wait(1);await peers[0].onmessage(posts.shift());
  await wait(1);await peers[1].onmessage(posts.shift());
  assert.deepEqual(updates,[[2,[5,1]]]);
  const piece=['image','1-2-3',0,2,'SECRET'.repeat(350)];
  await guest.board(piece);await guest.board(['point','1-2-3',[.2,.1]]);
  assert.ok(posts[0].data.length<4096&&!posts[0].data.includes('SECRET'));
  await peers[0].onmessage(posts[1]);await peers[0].onmessage(posts[0]);await peers[0].onmessage(posts[0]);
  assert.equal(marks.length,2);
  assert.deepEqual(marks[1],piece);
  host.close();guest.close();
});
