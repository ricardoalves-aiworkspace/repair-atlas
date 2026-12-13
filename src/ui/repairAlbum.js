import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {guideKey} from '../core/deviceGuides.js';
import {say as s} from '../core/training.js';

let database;
function open(){
 return database??=new Promise((resolve,reject)=>{
   const request=indexedDB.open('atlas-bench-photos',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('photos',{keyPath:'key'}).createIndex('device','device');
   request.onerror=()=>reject(request.error);
   request.onsuccess=()=>resolve(request.result);
 });
}
async function transaction(action,write=false){
 const db=await open();
 return new Promise((resolve,reject)=>{
   const tx=db.transaction('photos',write?'readwrite':'readonly');
   const request=action(tx.objectStore('photos'));
   tx.oncomplete=()=>resolve(request.result);
   tx.onabort=()=>reject(tx.error);
 });
}
export function album(model,scope,id,label){
 const device=guideKey(model)+'/'+scope,key=JSON.stringify([device,id]);
 const button=h('button',{class:'btn albumBtn',onclick:async()=>{
   const root=modal(model.name+' · '+s('Fotos da bancada','Bench photos','Photos de l’atelier'));
   const status=h('p',{role:'status'}),gallery=h('section');
   const field=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp'});
   const error=()=>status.textContent=s('Não foi possível acessar as fotos. Confira as permissões e o espaço livre.','Check storage permissions and free space.','Vérifiez les permissions et l’espace libre.');
   let url;
   const release=()=>{if(url)URL.revokeObjectURL(url);};
   const dialog=root.closest('dialog');
   dialog.addEventListener('close',release);
   async function draw(){
     const rows=await transaction(store=>store.index('device').getAll(device));
     rows.sort((a,b)=>b.time-a.time);
     const current=rows.findIndex(row=>row.key===key);
     mark(current>=0);
     function show(i){
       release();
       if(!rows.length||!dialog.open){clear(gallery);return;}
       const row=rows[i];
       url=URL.createObjectURL(row.file);
       const move=(step,text)=>h('button',{class:'btn',disabled:!rows[i+step],onclick:()=>show(i+step)},text);
       clear(gallery,h('p',null,s('Ordem inversa de registro','Newest first','Plus récente en premier'),' · ',i+1,' / ',rows.length),
         h('b',null,row.label),h('img',{src:url,alt:row.label,style:'display:block;width:100%;max-height:44vh;object-fit:contain;margin:10px auto'}),
         h('div',{class:'rowline'},move(-1,'←'),move(1,'→'),h('button',{class:'btn',onclick:async()=>{
           if(confirm(s('Excluir esta foto?','Delete photo?','Supprimer cette photo ?')))try{await transaction(store=>store.delete(row.key),true);await draw();}catch{error();}
         }},s('Excluir foto','Delete photo','Supprimer'))));
     }
     show(Math.max(0,current));
   }
   field.onchange=async()=>{
     const file=field.files[0];if(!file)return;
     try{
       const old=await transaction(store=>store.get(key));
       if(old&&!confirm(s('Substituir a foto desta etapa?','Replace this step photo?','Remplacer cette photo ?')))return;
       await transaction(store=>store.put({device,key,label,file,time:Date.now()}),true);
       status.textContent=s('Foto salva neste navegador','Saved in this browser','Photo enregistrée ici');
       await draw();
     }catch{error();}finally{field.value='';}
   };
   root.append(h('p',null,s('Uma foto por etapa neste navegador. Limpar os dados do site apaga o álbum.','One photo per step in this browser. Clearing site data deletes the album.','Une photo par étape. Effacer les données du site supprime les photos.')),
     id!=null?h('label',null,s('Fotografar ou importar','Take or import photo','Prendre ou importer'),' · ',label,field):'',status,gallery);
   draw().catch(error);
 }});
 function mark(found){button.textContent=found?s('Ver foto desta etapa','View step photo','Photo de cette étape'):s('Fotos da bancada','Bench photos','Photos de l’atelier');}
 mark(false);
 if(id!=null)transaction(store=>store.count(key)).then(mark).catch(()=>{});
 return button;
}
