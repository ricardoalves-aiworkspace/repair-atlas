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
const btn=(text,onclick)=>h('button',{class:'btn',onclick},text);
export function elapsed(job,now=Date.now()){
 return job.ms+(job.start?Math.max(0,now-job.start):0);
}
export function estimateCost(job,now=Date.now()){
 return job.parts+elapsed(job,now)*job.rate/3600000;
}
function duration(job){
 const n=Math.floor(elapsed(job)/1000);
 return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(i=>String(i).padStart(2,'0')).join(':');
}
function price(job){
 return new Intl.NumberFormat(undefined,{style:'currency',currency:job.currency}).format(estimateCost(job));
}
function picture(row,url,edit){
 const image=h('img',{src:url,alt:row.label,style:'display:block;width:100%'});
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('style','position:absolute;inset:0;width:100%;height:100%;touch-action:none');
 const frame=h('div',{style:'position:relative;width:min(100%,540px);margin:10px auto'},image,svg);
 function paint(draft){
   svg.replaceChildren();
   for(const points of [...(row.marks||[]),draft].filter(Boolean)){
     const [a,b,c,d,circle]=points;
     const x=a*svg.clientWidth,y=b*svg.clientHeight,u=c*svg.clientWidth,v=d*svg.clientHeight;
     const angle=Math.atan2(v-y,u-x);
     const path=document.createElementNS(svg.namespaceURI,'path');
     const head=t=>(u-16*Math.cos(angle+t))+' '+(v-16*Math.sin(angle+t));
     path.setAttribute('d',circle?'M '+x+' '+y+' A 1 1 0 1 0 '+u+' '+v+' A 1 1 0 1 0 '+x+' '+y:
      'M '+x+' '+y+' L '+u+' '+v+' M '+head(.55)+' L '+u+' '+v+' '+head(-.55));
     path.setAttribute('style','fill:none;stroke:#ff4c21;stroke-width:4;stroke-linecap:round;filter:drop-shadow(0 1px 1px white)');
     svg.append(path);
   }
 }
 let start;
 const point=e=>{const rect=svg.getBoundingClientRect();return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];};
 svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);start=point(e);};
 svg.onpointermove=e=>{if(start)paint([...start,...point(e),edit.circle]);};
 svg.onpointercancel=()=>{start=null;paint();};
 svg.onpointerup=e=>{
   if(!start)return;
   (row.marks??=[]).push([...start,...point(e),edit.circle]);start=null;paint();edit.save();
 };
 const observer=new ResizeObserver(()=>paint());observer.observe(frame);
 return {frame,paint,close:()=>observer.disconnect()};
}
async function exportBook(job,model,rows){
 const title=model.name+' · '+job.name;
 const body=h('body',{style:'font:16px system-ui;max-width:800px;margin:auto;padding:20px;color:#123'},
   h('h1',null,'Repair Atlas'),h('h2',null,title),h('p',null,duration(job),' · ',job.parts,' + ',job.rate,'/h · ',price(job)),h('p',null,job.note));
 for(const row of [...rows].reverse()){
   const bitmap=await createImageBitmap(row.file);
   const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
   const canvas=h('canvas',{width:bitmap.width*scale,height:bitmap.height*scale});
   const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   ctx.strokeStyle='#ff4c21';ctx.lineWidth=Math.max(3,canvas.width/140);ctx.lineCap='round';
   for(const [a,b,c,d,circle] of row.marks||[]){
     const x=a*canvas.width,y=b*canvas.height,u=c*canvas.width,v=d*canvas.height;
     ctx.beginPath();
     if(circle)ctx.arc((x+u)/2,(y+v)/2,Math.hypot(u-x,v-y)/2,0,2*Math.PI);
     else{
       ctx.moveTo(x,y);ctx.lineTo(u,v);
       const angle=Math.atan2(v-y,u-x);
       for(const t of [angle+.55,angle-.55]){ctx.moveTo(u,v);ctx.lineTo(u-ctx.lineWidth*4*Math.cos(t),v-ctx.lineWidth*4*Math.sin(t));}
     }
     ctx.stroke();
   }
   body.append(h('section',{style:'break-inside:avoid'},h('h3',null,row.label),h('p',null,new Date(row.time).toLocaleString()),
     h('img',{src:canvas.toDataURL('image/jpeg',.9),style:'max-height:65vh;max-width:100%'}),h('p',{style:'white-space:pre-wrap'},row.note)));
 }
 const blob=new Blob(['<!doctype html><meta charset="utf-8"><title>Repair Atlas</title>',body.outerHTML],{type:'text/html'});
 const url=URL.createObjectURL(blob);
 h('a',{href:url,download:'RepairAtlas-'+job.name+'.html'}).click();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function album(model,scope,id,label){
 const base=guideKey(model)+'/'+scope,pref=base+':jobs';
 const fresh=(name,device)=>({name,device,ms:0,rate:0,parts:0,currency:'BRL',note:''});
 function load(){
   try{const data=JSON.parse(localStorage.getItem(pref));if(data?.jobs?.length)return data;}catch{}
   return {jobs:[fresh(s('Serviço inicial','Initial job','Première intervention'),base)],index:0};
 }
 const button=btn('',launch);
 function mark(found){button.textContent=found?s('Ver foto desta etapa','View step photo','Photo de cette étape'):s('Fotos da bancada','Bench photos','Photos de l’atelier');}
 mark(false);
 if(id!=null){
   const data=load();
   transaction(store=>store.count(JSON.stringify([data.jobs[data.index].device,id]))).then(mark).catch(()=>{});
 }
 function launch(){
   const data=load(),root=modal(model.name+' · '+s('Caderno de manutenção','Service journal','Carnet d’entretien'));
   const dialog=root.closest('dialog'),status=h('p',{role:'status'});
   let cleanup=()=>{},version=0;
   dialog.addEventListener('close',()=>{version++;cleanup();});
   const error=()=>status.textContent=s('Falha ao salvar ou abrir. Confira o espaço e as permissões.','Check storage space and permissions.','Vérifiez l’espace et les permissions.');
   function persist(){
     try{localStorage.setItem(pref,JSON.stringify(data));return true;}catch{error();return false;}
   }
   function render(){
     cleanup();status.textContent='';
     const serial=++version,job=data.jobs[data.index],device=job.device,key=JSON.stringify([device,id]);
     const picker=h('select',{'aria-label':s('Serviço','Job','Intervention'),onchange:()=>{data.index=picker.selectedIndex;persist();render();}},
       data.jobs.map((j,i)=>h('option',{selected:i===data.index},j.name)));
     const add=btn(s('Novo serviço','New job','Nouvelle intervention'),()=>{
       const name=prompt(s('Nome ou identificação do aparelho','Device name or ID','Nom ou référence'))?.trim();
       if(!name)return;
       if(data.jobs.some(j=>j.name===name)){status.textContent=s('Use outro nome','Choose another name','Choisissez un autre nom');return;}
       data.jobs.push(fresh(name,base+'/'+crypto.randomUUID()));data.index=data.jobs.length-1;
       if(persist())render();
     });
     const clock=h('output'),total=h('b'),toggle=btn('',()=>{
       if(job.start){job.ms=elapsed(job);job.start=null;}else job.start=Date.now();
       persist();tick();
     });
     function tick(){
       toggle.textContent=job.start?s('Pausar','Pause','Pause'):s('Iniciar','Start','Démarrer');
       clock.textContent=duration(job);total.textContent=s('Estimativa','Estimate','Estimation')+' · '+price(job);
     }
     const interval=setInterval(tick,1000);tick();
     let dispose=()=>{};
     cleanup=()=>{clearInterval(interval);dispose();};
     const cost=(text,k)=>h('label',null,text,h('input',{type:'number',min:0,step:.01,value:job[k],oninput:e=>{
       job[k]=Math.max(0,+e.target.value||0);persist();tick();
     }}));
     const field=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp'});
     const gallery=h('section');
     const all=()=>transaction(store=>store.index('device').getAll(device)).then(rows=>rows.sort((a,b)=>b.time-a.time));
     async function draw(){
       const rows=await all();
       if(serial!==version)return;
       const current=rows.findIndex(row=>row.key===key);
       mark(current>=0);
       function show(i){
         dispose();
         if(!rows.length||!dialog.open){clear(gallery);return;}
         const row=rows[i],url=URL.createObjectURL(row.file);
         const edit={circle:false,save:()=>transaction(store=>store.put(row),true).catch(error)};
         const pic=picture(row,url,edit);
         dispose=()=>{URL.revokeObjectURL(url);pic.close();};
         const move=(step,text)=>h('button',{class:'btn',disabled:!rows[i+step],onclick:()=>show(i+step)},text);
         clear(gallery,h('div',{class:'rowline'},move(-1,'←'),s('Mais recentes','Newest first','Plus récentes'),' · ',i+1,' / ',rows.length,move(1,'→'),h('b',null,row.label)),
           h('div',{class:'rowline'},s('Arraste na foto','Drag on photo','Glissez sur la photo'),h('select',{'aria-label':'Forma',onchange:e=>edit.circle=!!e.target.selectedIndex},h('option',null,s('Seta','Arrow','Flèche')),h('option',null,s('Círculo','Circle','Cercle'))),
           btn(s('Desfazer','Undo','Annuler'),()=>{row.marks?.pop();pic.paint();edit.save();})),
           pic.frame,h('textarea',{placeholder:s('Nota da foto','Photo note','Note photo'),value:row.note||'',oninput:e=>{row.note=e.target.value;edit.save();}}),
           btn(s('Excluir foto','Delete photo','Supprimer'),async()=>{
             if(confirm(s('Excluir esta foto?','Delete photo?','Supprimer cette photo ?')))try{await transaction(store=>store.delete(row.key),true);await draw();}catch{error();}
           }));
       }
       show(Math.max(0,current));
     }
     field.onchange=async()=>{
       const file=field.files[0];if(!file)return;
       try{
         const old=await transaction(store=>store.get(key));
         if(old&&!confirm(s('Substituir foto, nota e marcações?','Replace photo, note and marks?','Remplacer photo, note et marques ?')))return;
         await transaction(store=>store.put({device,key,label,file,time:Date.now()}),true);
         status.textContent=s('Foto salva neste navegador','Saved in this browser','Photo enregistrée ici');
         await draw();
       }catch{error();}finally{field.value='';}
     };
     clear(root,h('div',{class:'rowline'},picker,add,btn(s('Exportar álbum','Export album','Exporter'),async()=>{try{await exportBook(job,model,await all());}catch{error();}})),
       h('div',{class:'rowline'},toggle,clock,total),
       h('details',{class:'supplies'},h('summary',null,s('Custos e notas','Costs and notes','Coûts et notes')),
       h('div',{class:'rowline'},cost(s('Peças','Parts','Pièces'),'parts'),cost(s('Valor por hora','Hourly rate','Taux horaire'),'rate'),
       h('select',{'aria-label':'Moeda',onchange:e=>{job.currency=e.target.value;persist();tick();}},['BRL','CAD','USD','EUR'].map(c=>h('option',{selected:c===job.currency},c)))),
       h('textarea',{value:job.note,placeholder:s('Nota do serviço','Job note','Note'),oninput:e=>{job.note=e.target.value;persist();}})),
       h('p',null,s('Salvo neste navegador por guia. Pause o cronômetro antes de sair.','Saved per guide in this browser. Pause before leaving.','Enregistré par guide. Faites une pause avant de quitter.')),
       id!=null&&h('label',null,s('Fotografar ou importar','Take or import photo','Prendre ou importer'),' · ',label,field),status,gallery);
     draw().catch(error);
   }
   render();
 }
 return button;
}
