import {patch,locate} from '../core/anchor.js';
import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {photos} from '../data/partPhotos.js';
import {say as s} from '../core/training.js';
import {encyclopedia} from './tutor.js';

const button=(label,onclick)=>h('button',{class:'btn',onclick},label);
export function cameraButton(snapshot){
 return button(s('Sobrepor 3D à câmera','Overlay 3D on camera','Superposer la 3D'),async()=>{
   const source=snapshot?.();
   if(!source)return;
   const layer=h('canvas',{width:source.width,height:source.height});
   layer.getContext('2d').drawImage(source,0,0);
   const root=modal(s('Comparar com a câmera','Camera comparison','Comparer avec la caméra'));
   const dialog=root.closest('dialog'),video=h('video',{muted:true,autoplay:true,playsInline:true});
   const stage=h('div',{class:'cameraCompare'},video,layer);
   const status=h('p',{role:'status'},s('Aguardando câmera…','Waiting for camera…','En attente de la caméra…'));
   let x=0,y=0,drag;
   const range=(name,min,max,value)=>h('label',null,name,h('input',{type:'range',min,max,value,oninput:apply}));
   const opacity=range(s('Opacidade','Opacity','Opacité'),0,100,50),scale=range('Zoom',25,300,100),angle=range(s('Girar','Rotate','Rotation'),-180,180,0);
   function apply(){
     layer.style.opacity=opacity.lastChild.value/100;
     layer.style.transform='translate('+x+'px,'+y+'px) rotate('+angle.lastChild.value+'deg) scale('+scale.lastChild.value/100+')';
   }
   stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y];};
   stage.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];apply();}};
   stage.onlostpointercapture=()=>drag=null;
   const buffer=h('canvas',{width:192,height:108}),ctx=buffer.getContext('2d',{willReadFrequently:true});
   let anchor,timer;
   const pin=h('span',{class:'cameraPin',hidden:true});
   stage.append(pin);
   function frame(){
     buffer.height=Math.max(24,Math.round(192*video.videoHeight/video.videoWidth));
     ctx.drawImage(video,0,0,buffer.width,buffer.height);
     return ctx.getImageData(0,0,buffer.width,buffer.height);
   }
   function release(){
     clearInterval(timer);anchor=null;pin.hidden=true;
     track.textContent=s('Fixar no centro','Track center','Suivre le centre');
   }
   function lost(){
     release();
     status.textContent=s('Sem ponto estável. Centralize um detalhe contrastante e tente de novo.','No stable point. Center a high-contrast detail and retry.','Centrez un détail contrasté et réessayez.');
   }
   const track=button(s('Fixar no centro','Track center','Suivre le centre'),()=>{
     if(anchor){release();return;}
     if(!video.videoWidth)return;
     const image=frame(),cx=96,cy=Math.floor(image.height/2);
     const values=patch(image,cx,cy);
     if(!values){lost();return;}
     anchor={x:cx,y:cy,values};
     pin.hidden=false;pin.style.left=pin.style.top='50%';
     track.textContent=s('Soltar ponto','Release point','Libérer le point');
     status.textContent=s('Acompanha pequenos deslocamentos. Mantenha distância e ângulo.','Tracks small shifts. Keep angle and distance constant.','Suivi des petits mouvements. Gardez la distance et l’angle.');
     timer=setInterval(()=>{
       if(!video.videoWidth||video.paused){lost();return;}
       const image=frame(),match=locate(image,anchor);
       if(!match){lost();return;}
       const ratio=Math.min(stage.clientWidth/image.width,stage.clientHeight/image.height);
       x+=(match.x-anchor.x)*ratio;y+=(match.y-anchor.y)*ratio;
       anchor.x=match.x;anchor.y=match.y;
       pin.style.left=(stage.clientWidth/2+(anchor.x-cx)*ratio)+'px';
       pin.style.top=(stage.clientHeight/2+(anchor.y-cy)*ratio)+'px';
       apply();
     },100);
   });
   root.append(status,stage,h('div',{class:'rowline'},track,opacity,scale,angle,button(s('Centralizar','Center','Centrer'),()=>{release();x=y=0;angle.lastChild.value=0;scale.lastChild.value=100;apply();})));
   apply();
   let stream;
   const stop=()=>{release();stream?.getTracks().forEach(track=>track.stop());video.srcObject=null;};
   const hide=()=>{if(document.hidden)dialog.close();};
   document.addEventListener('visibilitychange',hide);
   dialog.addEventListener('close',()=>{stop();document.removeEventListener('visibilitychange',hide);});
   try{
     stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
     if(!dialog.open){stop();return;}
     video.srcObject=stream;
     await video.play();
     status.textContent=s('Arraste a vista 3D congelada para alinhar. Fixe um detalhe no centro para acompanhar pequenos movimentos, sem escala real.','Drag the 3D snapshot to align. Track a detail at the center. Scale is illustrative.','Déplacez la capture 3D. Suivez un détail au centre. Échelle indicative.');
   }catch{
     stop();stage.hidden=true;
     status.textContent=s('Câmera indisponível. Confira a permissão ou abra uma foto local no guia.','Camera unavailable. Check access or open a local photo.','Caméra indisponible. Vérifiez les autorisations ou ouvrez une photo locale.');
   }
 });
}

// Small perceptual descriptor, only for comparison with the local reference set.
export function descriptor(pixels){
 const values=[],n=16;
 let mean=0;
 for(let i=0;i<pixels.length;i+=4){
   const [r,g,b]=pixels.subarray(i,i+3);
   const l=.299*r+.587*g+.114*b;
   mean+=l;values.push(l,(r-g)*.6,(b-g)*.6);
 }
 mean/=n*n;
 for(let i=0;i<values.length;i+=3)values[i]-=mean;
 if(values.every((v,i)=>i%3!==0||Math.abs(v)<8))return null;
 const norm=Math.hypot(...values);
 return norm<100?null:values.map(v=>v/norm);
}
function sample(image,turn=0){
 const canvas=h('canvas',{width:16,height:16}),ctx=canvas.getContext('2d');
 ctx.translate(8,8);ctx.rotate(turn*Math.PI/2);ctx.fillStyle='white';ctx.fillRect(-8,-8,16,16);
 ctx.imageSmoothingQuality='high';ctx.drawImage(image,-8,-8,16,16);
 return descriptor(ctx.getImageData(0,0,16,16).data);
}
let library;
async function match(image,output){
 const names={cpu:'CPU',ram:'RAM',ssd:'SSD',hdmi:'HDMI',battery:s('Bateria','Battery','Batterie'),board:s('Placa-mãe','Motherboard','Carte mère'),power:s('Fonte','Power supply','Alimentation')};
 library??=Promise.all(Object.entries(photos).map(async([id,photo])=>{
   const img=new Image();img.src=photo[3];await img.decode();return [id,sample(img)];
 }));
 const views=[0,1,2,3].map(turn=>sample(image,turn)).filter(Boolean);
 const ranked=(await library).filter(([,v])=>v).map(([id,v])=>({id,score:Math.max(...views.map(q=>q.reduce((sum,a,i)=>sum+a*v[i],0)))})).sort((a,b)=>b.score-a.score);
 const best=ranked[0];
 const likely=best.score>.55&&best.score-ranked[1].score>.08;
 clear(output,h('p',null,likely?s('Semelhança visual. Confirme antes de agir.','Visual similarity. Verify first.','Ressemblance visuelle à confirmer.'):s('Sem correspondência segura. Compare as opções ou aproxime a peça.','Uncertain. Compare options or move closer.','Résultat incertain. Comparez ou rapprochez la pièce.')),
   views.length?ranked.slice(0,likely?1:3).map(({id})=>button(names[id]+' ↗',()=>encyclopedia(id))):null);
}
export function identify(image){
 const output=h('div',{role:'status'});
 return h('div',null,button(s('Identificar peça na foto','Identify part in photo','Identifier la pièce'),async()=>{
   try{await image.decode();await match(image,output);}catch{clear(output,s('Foto ilegível','Unreadable image','Photo illisible'));}
 }),h('small',null,s(' Centralize uma peça. Comparação local com 7 fotos.',' Center one part. Local comparison with 7 photos.',' Centrez une pièce. Comparaison locale avec 7 photos.')),output);
}
