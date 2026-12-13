// Optional encrypted relay. The secret stays in the invitation fragment.
// ntfy sees a random topic, connection metadata and ciphertext.
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const encode=b=>btoa(String.fromCharCode(...b));
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

export async function familyRelay(route,invite,events){
  const guest=!!invite;
  const secret=guest?invite.slice(1):hex(bytes(32));
  if(!/^[a-f0-9]{64}$/.test(secret))throw Error();
  const raw=Uint8Array.from(secret.match(/../g),n=>parseInt(n,16));
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
  const topic=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',raw))).slice(0,40);
  const url='https://ntfy.sh/atlas-'+topic;
  const source=new EventSource(url+'/sse');
  const id=hex(bytes(12));
  const aad=new TextEncoder().encode(route);
  let remote,closed=false,seq=0,last=0,timer,ready=false;
  const seen=new Set();
  async function send(type,state){
    if(closed&&type!=='bye')throw Error();
    const iv=bytes(12);
    const data=new TextEncoder().encode(JSON.stringify({id,guest,seq:++seq,type,state}));
    const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,data));
    const res=await fetch(url+'?cache=no&firebase=no',{method:'POST',body:encode(iv)+encode(cipher),referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error();
  }
  const fail=()=>{if(!closed)events.error();};
  const emit=(type,state)=>send(type,state).catch(fail);
  source.onerror=fail;
  source.onopen=()=>{
    if(closed)return;
    if(guest)emit('hello');
    else events.invite(location.href.split('#')[0]+'#'+route+'~r'+secret);
  };
  source.onmessage=async event=>{
    try{
      if(event.data.length>4096)return;
      const msg=JSON.parse(event.data).message;
      const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(msg.slice(0,16)),additionalData:aad},key,decode(msg.slice(16)));
      const packet=JSON.parse(new TextDecoder().decode(data));
      if(closed||packet.guest!==!guest||remote&&remote!==packet.id||!Number.isSafeInteger(packet.seq)||packet.seq<1||seen.has(packet.seq))return;
      if(!remote){
        if(packet.type!==(guest?'welcome':'hello'))return;
        remote=packet.id;
        if(!guest)emit('welcome',events.read());
        ready=true;events.connected();
      }
      seen.add(packet.seq);
      if(packet.type==='board'){events.board(packet.state);return;}
      if(packet.seq<=last)return;
      last=packet.seq;
      if(packet.type==='bye')return fail();
      if(packet.type==='update'||packet.type==='welcome')events.apply(packet.state);
    }catch{/* Ignore malformed or unauthenticated events. */}
  };
  return {
    board(value){
      if(closed||!ready)throw Error();
      return send('board',value);
    },
    update(){
      if(!ready||closed)return;
      clearTimeout(timer);
      timer=setTimeout(()=>emit('update',events.read()),220);
    },
    close(){
      if(closed)return;
      closed=true;clearTimeout(timer);source.close();
      if(ready)emit('bye');
    }
  };
}
