import {h} from './dom.js';
import {say as s} from '../core/training.js';
import {getLang} from '../i18n/index.js';

const name=id=>'atlas-photo-v1-'+getLang()+'-'+id;
const key=id=>new URL('./guide-'+id,location.href).href;
export async function savedCopy(id){
 try{
   const hit=await caches.match(key(id),{cacheName:name(id)});
   return hit?await hit.json():null;
 }catch{return null;}
}
export function downloadButton(guide,saved,dialog){
 const id=guide.guideid,cacheName=name(id);
 const button=h('button',{class:'btn',onclick:change});
 function label(){
   button.textContent=saved?s('Remover cópia offline','Remove offline copy','Supprimer la copie'):s('Salvar offline','Save offline','Enregistrer hors ligne');
 }
 label();
 if(!navigator.serviceWorker?.controller)return h('small',null,s('Reabra o site para ativar o modo offline.','Reopen site for offline mode.','Rouvrez le site pour le mode hors ligne.'));
 const status=h('small',{role:'status'});
 async function change(){
   button.disabled=true;
   try{
     if(saved){await caches.delete(cacheName);saved=false;status.textContent='';}
     else{
       const cache=await caches.open(cacheName);
       const urls=[...new Set(guide.steps.flatMap(step=>step.media.type==='image'?step.media.data.map(i=>i.standard):[]))];
       const total=urls.length;let done=0;
       async function worker(){
         while(urls.length){
           const url=urls.pop();
           if(!dialog.open||!url.startsWith('https://guide-images.cdn.ifixit.com/'))throw Error();
           const image=new Image();image.src=url;await image.decode();
           const res=await fetch(url,{mode:'no-cors',credentials:'omit'});
           await cache.put(url,res);
           status.textContent=++done+' / '+total;
         }
       }
       const results=await Promise.allSettled(Array.from({length:3},worker));
       if(results.some(r=>r.status==='rejected'))throw Error();
       await cache.put(key(id),new Response(JSON.stringify(guide)));
       saved=true;status.textContent=s('Disponível offline','Available offline','Disponible hors ligne');
     }
   }catch{
     if(!saved)await caches.delete(cacheName).catch(()=>{});
     status.textContent=s('Falha ao salvar. Confira conexão e espaço livre.','Check network and storage.','Vérifiez la connexion et le stockage.');
   }finally{button.disabled=false;label();}
 }
 return h('div',{class:'rowline'},button,status);
}
