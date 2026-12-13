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
 const parts=h('input',{placeholder:s('Peças trocadas','Replaced parts','Pièces remplacées'),maxLength:200});
 const cost=h('input',{type:'number',min:0,step:0.01,placeholder:s('Custo','Cost','Coût')});
 const currency=h('select',{'aria-label':s('Moeda','Currency','Devise')},['BRL','CAD','USD','EUR'].map(v=>h('option',null,v)));
 const money=r=>r.cost!=null?new Intl.NumberFormat(undefined,{style:'currency',currency:r.currency}).format(r.cost):'';
 const report=()=>{
   const win=window.open('','_blank');
   if(!win){status.textContent=s('Permita janelas pop-up','Allow popups','Autorisez les fenêtres');return;}
   const doc=win.document;
   doc.title='Repair Atlas';
   doc.body.style='font:15px system-ui;padding:24px;color:#123;overflow-wrap:anywhere';
   doc.body.append(h('h1',null,'Repair Atlas'),h('h2',null,s('Histórico de manutenção','Maintenance history','Historique de maintenance')));
   const totals={};
   for(const r of records){
     const m=devices.find(m=>key(m)===r.id);
     doc.body.append(h('section',{style:'break-inside:avoid;border-top:1px solid #aaa'},h('h3',null,m?.name,' · ',new Date(r.time).toLocaleDateString()),h('p',null,r.note),r.parts&&h('p',null,s('Peças','Parts','Pièces'),' · ',r.parts),h('b',null,money(r))));
     if(r.cost!=null)totals[r.currency]=(totals[r.currency]||0)+r.cost;
   }
   for(const [currency,cost] of Object.entries(totals))doc.body.append(h('h3',null,'Total · ',money({currency,cost})));
   win.focus();win.print();
 };
 const list=h('div'),status=h('p',{role:'status'});
 let records=[];
 try{records=JSON.parse(localStorage.getItem('atlas:maintenance')||'[]');}catch{}
 const key=m=>m.id||guideKey(m);
 function save(next){
   try{localStorage.setItem('atlas:maintenance',JSON.stringify(next));records=next;field.value=parts.value=cost.value='';draw();}
   catch{status.textContent=s('Não foi possível salvar','Could not save','Échec de sauvegarde');}
 }
 function draw(){
   const rows=devices.filter(m=>favorites.includes(key(m))||records.some(r=>r.id===key(m)));
   clear(list,rows.map(m=>h('section',{class:'card'},h('button',{class:'btn',onclick:()=>{root.closest('dialog').close();open(m);}},m.name,' →'),
     records.filter(r=>r.id===key(m)).map(r=>h('p',null,new Date(r.time).toLocaleDateString(),' · ',r.note,' · ',r.parts||'', ' ',money(r),' ',h('button',{class:'btn',onclick:()=>{if(confirm(s('Excluir registro?','Delete entry?','Supprimer ?')))save(records.filter(x=>x!==r));}},'×'))))));
 }
 root.append(h('p',null,s('Marque uma estrela no catálogo ou registre uma manutenção neste navegador.','Star a device or log maintenance in this browser.','Ajoutez un favori ou une intervention dans ce navigateur.')),
   h('div',{class:'rowline'},picker,field,parts,cost,currency,h('button',{class:'btn primary',onclick:()=>{if(!cost.reportValidity())return;if(field.value.trim())save([{parts:parts.value.trim(),cost:cost.value===''?null:Number(cost.value),currency:currency.value,id:key(devices[picker.value]),time:Date.now(),note:field.value.trim()},...records]);}},s('Registrar','Log','Ajouter'))),h('button',{class:'btn',onclick:report},s('Imprimir / Salvar PDF','Print / Save PDF','Imprimer / PDF')),status,list);
 draw();
 for(const m of devices)for(const route of routesFor(m))savedCopy(route.id).then(copy=>{
   if(copy)root.append(h('button',{class:'choice',onclick:()=>openGuide(m,route.id)},'Offline · ',m.name,' · ',partLabel(route.kind)));
 });
}
