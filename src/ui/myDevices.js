import {modal} from './workshop.js';
import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import {devices} from '../core/directory.js';
import {guideKey} from '../core/deviceGuides.js';
import {routesFor,partLabel} from '../core/repairs.js';
import {openGuide} from './photoGuide.js';
import {savedCopy} from './offline.js';

export function myDevices(favorites,open){
 const root=modal(s('Meus aparelhos','My devices','Mes appareils'));
 const picker=h('select',{'aria-label':s('Aparelho','Device','Appareil')},devices.map((m,i)=>h('option',{value:String(i)},m.name)));
 const field=h('input',{placeholder:s('O que foi feito?','Work performed','Travail effectué'),maxLength:240});
 const list=h('div'),status=h('p',{role:'status'});
 let records=[];
 try{records=JSON.parse(localStorage.getItem('atlas:maintenance')||'[]');}catch{}
 const key=m=>m.id||guideKey(m);
 function save(next){
   try{localStorage.setItem('atlas:maintenance',JSON.stringify(next));records=next;field.value='';draw();}
   catch{status.textContent=s('Não foi possível salvar','Could not save','Échec de sauvegarde');}
 }
 function draw(){
   const rows=devices.filter(m=>favorites.includes(key(m))||records.some(r=>r.id===key(m)));
   clear(list,rows.map(m=>h('section',{class:'card'},h('button',{class:'btn',onclick:()=>{root.closest('dialog').close();open(m);}},m.name,' →'),
     records.filter(r=>r.id===key(m)).map(r=>h('p',null,new Date(r.time).toLocaleDateString(),' · ',r.note,' ',h('button',{class:'btn',onclick:()=>{if(confirm(s('Excluir registro?','Delete entry?','Supprimer ?')))save(records.filter(x=>x!==r));}},'×'))))));
 }
 root.append(h('p',null,s('Marque uma estrela no catálogo ou registre uma manutenção neste navegador.','Star a device or log maintenance in this browser.','Ajoutez un favori ou une intervention dans ce navigateur.')),
   h('div',{class:'rowline'},picker,field,h('button',{class:'btn primary',onclick:()=>{if(field.value.trim())save([{id:key(devices[picker.value]),time:Date.now(),note:field.value.trim()},...records]);}},s('Registrar','Log','Ajouter'))),status,list);
 draw();
 for(const m of devices)for(const route of routesFor(m))savedCopy(route.id).then(copy=>{
   if(copy)root.append(h('button',{class:'choice',onclick:()=>openGuide(m,route.id)},'Offline · ',m.name,' · ',partLabel(route.kind)));
 });
}
