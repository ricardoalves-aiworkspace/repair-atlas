import {identify} from "./benchVision.js";
import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import s23 from '../data/s23Photo.js';
import s24 from '../data/s24Photo.js';
import ip15 from '../data/ip15Photo.js';
const photos={
 'SM-S911B':[s23,'Samsung_Galaxy_S23_Series.jpg','Wikiwater2020','3.0','Galaxy S23 Series'],
 'SM-S921B':[s24,'Samsung_Galaxy_S24%2C_Sperrbildschirm.JPG','C.Stadler/Bwag','4.0','Galaxy S24'],
 A3090:[ip15,'IPhone_15.jpeg','Ka Kit Pang','4.0','iPhone 15']
};
export function reference(model){
 const slot=h('div'),source=photos[model.code];
 const link=(href,label)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},label);
 const img=(src,alt)=>h('img',{src,alt});
 function reset(){
   clear(slot);
   if(source){
     const [src,file,author,license,name]=source;
     slot.append(img(src,name),h('small',null,name,' · ',author,' · ',
       link('https://commons.wikimedia.org/wiki/File:'+file,'Wikimedia Commons'),' · ',
       link('https://creativecommons.org/licenses/by-sa/'+license+'/','CC BY-SA '+license)));
   }
 }
 const field=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp',onchange:()=>{
   const file=field.files[0];
   if(!file)return;
   const url=URL.createObjectURL(file),image=img(url,file.name);
   image.onload=image.onerror=()=>URL.revokeObjectURL(url);
   clear(slot,image,identify(image),h('button',{class:'btn',onclick:reset},s('Remover foto','Remove photo','Retirer la photo')));
   field.value='';
 }});
 reset();
 return h('details',{class:'guidePhoto'},h('summary',null,source?s('Foto externa do aparelho','Exterior photo','Photo extérieure'):s('Minha foto de referência','My reference photo','Ma photo de référence')),
   slot,h('label',null,s('Abrir foto local da bancada','Open a local bench photo','Ouvrir une photo locale'),field));
}
export function estimate(n,total=n){
 if(!n)return null;
 const level=total<=6?s('Básico','Basic','Simple'):total<=24?s('Intermediário','Intermediate','Intermédiaire'):s('Avançado','Advanced','Avancé');
 return h('small',{class:'guideEstimate'},s('Simulação','Simulation','Simulation'),' · ',level,' · ≈ ',Math.max(1,Math.floor(n/4)),'–',Math.max(2,Math.ceil(n/2)),' min',
   h('span',null,' · ',s('Nível por quantidade de peças · 15 a 30 s por item restante','Level by part count · 15–30 s per remaining item','Niveau par nombre de pièces · 15 à 30 s par élément restant')));
}
