import {album} from './repairAlbum.js';
import {helpButton} from './assistantPanel.js';
import {savedCopy,downloadButton} from './offline.js';
import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {say as s} from '../core/training.js';
import {getLang} from '../i18n/index.js';

import {routesFor,optionsFor,partLabel} from '../core/repairs.js';
import {symptomGuide} from './symptomGuide.js';
import {benchMode} from './benchMode.js';
import {photoSteps} from '../data/photoSteps.js';
import {repairFocus} from '../engine/repairFocus.js';

const btn=(label,onclick)=>h('button',{class:'btn',onclick},label);
const link=(href,label)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},label);
const plain=html=>new DOMParser().parseFromString(html||'','text/html').body.textContent.trim();

export function photoGuide(model,goals={},simulate=()=>{},issue=null){
 const options=optionsFor(model,goals),count=routesFor(model).length;
 const launch=btn(count?s('Reparos com fotos','Photo repairs','Réparations photo')+' · '+count:s('Investigar sintomas','Check symptoms','Examiner les symptômes'),()=>{
   const root=modal(model.name),dlg=root.closest('dialog');
   const body=h('div');
   function choose(option){
     if(option.id)openGuide(model,option.id);
     else{dlg.close();simulate(option.target);}
   }
   const repairs=btn(s('Por peça','By part','Par pièce'),()=>draw(false));
   const symptoms=btn(s('Por sintoma','By symptom','Par symptôme'),()=>draw(true));
   function draw(triage){
     repairs.setAttribute('aria-pressed',String(!triage));
     symptoms.setAttribute('aria-pressed',String(triage));
     if(triage){
       clear(body,symptomGuide(model,options,kind=>choose(options.find(o=>o.kind===kind)),issue));
       return;
     }
     clear(body,h('p',null,s('Escolha o componente. Os guias do iFixit precisam de internet.','Pick a part. iFixit guides require internet.','Choisissez une pièce. Les guides iFixit nécessitent Internet.')),
       h('div',{class:'repairChoices'},options.map(o=>{
         let resume=false;
         try{resume=o.id&&localStorage.getItem('atlas:ifixit:'+o.id);}catch{}
         return h('button',{class:'choice',onclick:()=>choose(o)},h('b',null,o.label,' →'),h('small',null,o.id?'iFixit · '+o.steps+s(' etapas',' steps',' étapes'):'3D · '+s('Simulação','Simulation','Simulation'),resume?' · '+s('Retomar','Resume','Reprendre'):''));
       })));
   }
   root.append(h('h3',null,s('Como quer começar?','Where to start?','Par où commencer ?')),h('div',{class:'rowline'},repairs,symptoms),body);
   draw(!!issue||!count);
 });
 launch.classList.add('repairLaunch');
 return launch;
}

export async function openGuide(model,id){
 const root=modal(model.name+' · iFixit'),dialog=root.closest('dialog');
 dialog.classList.add('photoBench');
 benchMode(dialog);
 const controller=new AbortController();
 dialog.addEventListener('close',()=>controller.abort());
 const original=link('https://www.ifixit.com/Guide/-/'+id,s('Original no iFixit ↗','Original on iFixit ↗','Original sur iFixit ↗'));
 root.append(s('Carregando fotos e instruções…','Loading photos and steps…','Chargement des photos…'),' ',original);
 const timer=setTimeout(()=>controller.abort(),18000);
 const copy=await savedCopy(id);
 let guide=copy;
 try{
   if(!copy){
   const response=await fetch('https://www.ifixit.com/api/2.0/guides/'+id+'?langid='+getLang(),{signal:controller.signal,credentials:'omit'});
   if(!response.ok)throw Error();
   guide=await response.json();
   }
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
 const canvas=h('canvas',{'aria-label':'3D'}),caption3d=h('b');
 const preview=h('section',{class:'syncPart'},caption3d,canvas,btn(s('Centralizar','Center','Centrer'),()=>viewer?.fit()),h('small',null,s('Ilustração da peça. Confirme a posição na foto.','Illustrative part. Verify position in photo.','Pièce indicative. Vérifiez la position sur la photo.')));
 let viewer;
 dialog.addEventListener('close',()=>viewer?.close());
 const route=routesFor(model).find(r=>r.id===id);

 const caption=step=>plain(step.title)||plain(step.lines[0]?.text_rendered).slice(0,72);
 const select=h('select',{'aria-label':s('Etapa','Step','Étape'),onchange:()=>draw(select.selectedIndex)},
   steps.map((step,i)=>h('option',{value:String(i)},(i+1)+' · '+caption(step))));
 const prev=btn('← '+s('Anterior','Previous','Précédente'),()=>draw(index-1));
 const next=btn(s('Próxima','Next','Suivante')+' →',()=>draw(index+1));
 const intro=h('details',{open:index===0},h('summary',null,s('Antes de começar','Before you begin','Avant de commencer')),h('p',null,plain(guide.introduction_rendered)));
 const supplies=h('details',{class:'supplies'},h('summary',null,s('Ferramentas e peças','Tools and parts','Outils et pièces')),
   [guide.tools,guide.parts].map((items,i)=>h('section',null,h('h4',null,i?s('Peças','Parts','Pièces'):s('Ferramentas','Tools','Outils')),
     items?.length?items.map(item=>h('label',null,h('input',{type:'checkbox'}),' ',item.quantity||1,' × ',item.text,' ',item.notes||'')):s('Confira no original','See source','Voir la source'))));
 clear(root,h('h3',null,guide.title),helpButton(model),supplies,downloadButton(guide,!!copy,dialog),h('small',null,guide.author.username,' · ',original,' · ',link('https://creativecommons.org/licenses/by-nc-sa/3.0/','CC BY-NC-SA 3.0')),
   h('p',null,s('Confira a revisão e os avisos no original. O 3D acompanha a peça quando identificada.','Verify revision and warnings in the original. 3D follows identified parts.','Vérifiez la révision et les consignes sur la source. La 3D suit les pièces identifiées.')),intro,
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
     gallery.append(frame,h('div',{class:'rowline'},images.map((m,j)=>btn(String(j+1),()=>{image.src=copy?m.standard:m.large||m.standard;frame.scrollTo(0,0);})),h('label',null,'Zoom ',zoom)));
     image.src=copy?images[0].standard:images[0].large||images[0].standard;
   }
   const lines=step.lines.map(line=>h('p',{class:['red','icon_caution','icon_note'].includes(line.bullet)?'guideScope':''},plain(line.text_rendered)||line.text_raw));
   clear(page,gallery,preview,h('div',{class:'stepCopy'},album(model,'guide-'+id,step.stepid,caption(step)),h('b',null,i+1,' / ',steps.length,' · ',caption(step)),lines,
     next.disabled&&h('p',{class:'guideScope'},plain(guide.conclusion_rendered))));
   const focus=photoSteps[step.stepid];
   caption3d.textContent=(focus?'3D · ':s('Objetivo · ','Goal · ','Objectif · '))+partLabel(focus||route.kind);
   try{
     if(!preview.hidden){viewer??=repairFocus(canvas,model);viewer.show(focus||route.kind);}
   }catch{preview.hidden=true;page.classList.add('noViewer');}
   if(i)intro.open=false;dialog.scrollTop=0;
   root.scrollTop=0;
 }
 draw(index);
}
