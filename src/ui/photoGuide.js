import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {say as s} from '../core/training.js';
import {getLang} from '../i18n/index.js';

export const repairIds=new Map(Object.entries({
 'PlayStation 4':24722,'PlayStation 5':141723,'Xbox Series S':141302,'Xbox Series X':141741,
 'Galaxy S23':174225,'Galaxy S24':175612,'Framework Laptop 13 DIY Intel':208215,
 'iPhone 12':140588,'iPhone 13':145896,'iPhone 14':152966,'iPhone 15':165733,'iPhone 16':177286
}));
const btn=(label,onclick)=>h('button',{class:'btn',onclick},label);
const link=(href,label)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},label);
const plain=html=>new DOMParser().parseFromString(html||'','text/html').body.textContent.trim();

export function photoGuide(model){
 const id=repairIds.get(model.name);
 if(!id)return null;
 const task=model.type==='console'?s('Ventoinha','Fan','Ventilateur'):s('Bateria','Battery','Batterie');
 return btn(s('Guia com fotos','Photo guide','Guide photo')+' · '+task+' · iFixit ↗',()=>openGuide(model,id));
}

async function openGuide(model,id){
 const root=modal(model.name+' · iFixit'),dialog=root.closest('dialog');
 const controller=new AbortController();
 dialog.addEventListener('close',()=>controller.abort());
 const original=link('https://www.ifixit.com/Guide/-/'+id,s('Original no iFixit ↗','Original on iFixit ↗','Original sur iFixit ↗'));
 root.append(s('Carregando fotos e instruções…','Loading photos and steps…','Chargement des photos…'),' ',original);
 const timer=setTimeout(()=>controller.abort(),18000);
 let guide;
 try{
   const response=await fetch('https://www.ifixit.com/api/2.0/guides/'+id+'?langid='+getLang(),{signal:controller.signal,credentials:'omit'});
   if(!response.ok)throw Error();
   guide=await response.json();
   if(guide.guideid!==id||!guide.steps?.length)throw Error();
 }catch{
   clear(root,s('Guia online indisponível. Confira sua conexão ou abra a fonte.','Online guide unavailable. Check connection or open source.','Guide indisponible. Vérifiez la connexion ou ouvrez la source.'),' ',original);
   return;
 }finally{clearTimeout(timer);}
 if(!dialog.open)return;
 const key='atlas:ifixit:'+id,steps=guide.steps;
 let index=0;
 try{index=Math.max(0,steps.findIndex(step=>String(step.stepid)===localStorage.getItem(key)));}catch{}
 const page=h('section',{class:'repairPage'});
 const caption=step=>plain(step.title)||plain(step.lines[0]?.text_rendered).slice(0,72);
 const select=h('select',{'aria-label':s('Etapa','Step','Étape'),onchange:()=>draw(select.selectedIndex)},
   steps.map((step,i)=>h('option',{value:String(i)},(i+1)+' · '+caption(step))));
 const prev=btn('← '+s('Anterior','Previous','Précédente'),()=>draw(index-1));
 const next=btn(s('Próxima','Next','Suivante')+' →',()=>draw(index+1));
 const intro=h('details',{open:index===0},h('summary',null,s('Antes de começar','Before you begin','Avant de commencer')),h('p',null,plain(guide.introduction_rendered)));
 clear(root,h('h3',null,guide.title),h('small',null,guide.author.username,' · ',original,' · ',link('https://creativecommons.org/licenses/by-nc-sa/3.0/','CC BY-NC-SA 3.0')),
   h('p',null,s('Confira a revisão e os avisos no original. Sequência independente do 3D.','Verify revision and warnings in the original. Separate from 3D.','Vérifiez la révision et les consignes sur la source. Parcours indépendant du modèle 3D.')),intro,
   h('div',{class:'photoNav'},prev,select,next),page);
 function draw(i){
   index=i;select.selectedIndex=i;prev.disabled=!i;next.disabled=i===steps.length-1;
   const step=steps[i];
   try{localStorage.setItem(key,String(step.stepid));}catch{}
   original.href='https://www.ifixit.com/Guide/-/'+id+'#s'+step.stepid;
   const images=step.media?.type==='image'?step.media.data.filter(m=>m.standard?.startsWith('https://guide-images.cdn.ifixit.com/')):[];
   const gallery=h('div'),frame=h('div',{class:'photoZoom'}),image=h('img',{alt:plain(step.title)||model.name});
   const zoom=h('input',{type:'range',min:100,max:400,value:100,'aria-label':'Zoom',oninput:()=>image.style.width=zoom.value+'%'});
   if(images.length){
     frame.append(image);
     image.onerror=()=>image.alt=s('Foto indisponível. Abra o original.','Missing photo. Open original.','Photo indisponible. Consultez la source.');
     gallery.append(frame,h('div',{class:'rowline'},images.map((m,j)=>btn(String(j+1),()=>{image.src=m.large||m.standard;frame.scrollTo(0,0);})),h('label',null,'Zoom ',zoom)));
     image.src=images[0].large||images[0].standard;
   }
   const lines=step.lines.map(line=>h('p',{class:['red','icon_caution','icon_note'].includes(line.bullet)?'guideScope':''},plain(line.text_rendered)||line.text_raw));
   clear(page,gallery,h('div',null,h('b',null,i+1,' / ',steps.length,' · ',caption(step)),lines,
     next.disabled&&h('p',{class:'guideScope'},plain(guide.conclusion_rendered))));
   if(i)intro.open=false;
   root.scrollTop=0;
 }
 draw(index);
}
