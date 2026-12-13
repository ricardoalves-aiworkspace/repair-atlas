import {h} from './dom.js';
import {getLang} from '../i18n/index.js';

const button=(title,onclick)=>h('button',{class:'btn',type:'button',onclick},title);
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1);
const uid=()=>crypto.getRandomValues(new Uint32Array(3)).join('-');
const chunk=2100;
export function preview(source){
  const canvas=h('canvas'),ctx=canvas.getContext('2d');
  for(const side of [800,640,480,360,280]){
    const factor=Math.min(1,side/Math.max(source.width,source.height));
    canvas.width=Math.max(1,Math.round(source.width*factor));
    canvas.height=Math.max(1,Math.round(source.height*factor));
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(source,0,0,canvas.width,canvas.height);
    const data=canvas.toDataURL('image/jpeg',.7).split(',')[1];
    if(data&&data.length<=chunk*22)return data;
  }
  throw Error();
}

export function familyTools(dialog,link,snapshot,read){
  const status=h('p',{role:'status'});
  let image,base,id,shared=false,arrows=[],pointer,drag,mode='point',incoming,waiting,hide,version=0;
  const canvas=h('canvas',{'aria-label':'Imagem de referência. Toque para apontar ou arraste para marcar.'});
  const ctx=canvas.getContext('2d');
  function paint(){
    if(!image)return;
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    const size=Math.max(canvas.width,canvas.height)/100;
    const xy=([x,y])=>[x*canvas.width,y*canvas.height];
    for(const [from,to] of [...arrows,...(drag?[drag]:[])]){
      const [x,y]=xy(from),[u,v]=xy(to),angle=Math.atan2(v-y,u-x);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
      for(const sign of [-1,1]){
        ctx.moveTo(u,v);ctx.lineTo(u-5*size*Math.cos(angle+sign*.54),v-5*size*Math.sin(angle+sign*.54));
      }
      ctx.lineCap='round';
      for(const [color,width] of [['white',1.9],['#d93412',1.1]]){
        ctx.lineWidth=size*width;ctx.strokeStyle=color;ctx.stroke();
      }
    }
    if(pointer){
      ctx.beginPath();ctx.arc(...xy(pointer),size*3,0,Math.PI*2);
      ctx.lineWidth=size*1.6;ctx.strokeStyle='white';ctx.stroke();
      ctx.lineWidth=size;ctx.strokeStyle='#0063da';ctx.stroke();
    }
  }
  const error=()=>status.textContent='Não foi possível transmitir. Verifique a conexão e tente novamente.';
  function mark(point){
    clearTimeout(hide);pointer=point;paint();
    hide=setTimeout(()=>{pointer=null;paint();},5000);
  }
  function transmit(type,data){
    if(shared&&link.connected())link.board([type,id,data]).catch(error);
  }
  function coords(e){
    const r=canvas.getBoundingClientRect(),clamp=x=>Math.min(1,Math.max(0,x));
    return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];
  }
  canvas.onpointerdown=e=>{
    if(!image||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    if(mode==='point'){mark(coords(e));transmit('point',pointer);}
    else drag=[coords(e),coords(e)];
  };
  canvas.onpointermove=e=>{if(drag&&e.isPrimary){drag[1]=coords(e);paint();}};
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    arrows=[...arrows.slice(-7),[drag[0],coords(e)]];
    drag=null;paint();transmit('arrows',arrows);
  };
  canvas.onpointercancel=()=>{drag=null;paint();};
  const point=button('Apontar',()=>choose('point')),arrow=button('Desenhar seta',()=>choose('arrow'));
  function choose(value){
    mode=value;
    point.setAttribute('aria-pressed',String(value==='point'));
    arrow.setAttribute('aria-pressed',String(value==='arrow'));
    usage.textContent=value==='point'?'Toque num ponto para destacá-lo por 5 segundos.':'Arraste até o ponto que deseja indicar. Até 8 setas.';
  }
  const usage=h('small');
  choose('point');
  const send=button('Compartilhar imagem',async()=>{
    if(!link.connected()){status.textContent='Conecte a outra pessoa em Assistência familiar antes de enviar.';return;}
    const key=id,parts=[];
    for(let i=0;i<base.length;i+=chunk)parts.push(base.slice(i,i+chunk));
    send.disabled=true;
    try{
      for(let i=0;i<parts.length;i++){
        if(key!==id||!link.connected())return;
        status.textContent='Enviando imagem · '+(i+1)+' / '+parts.length;
        await link.board(['image',key,i,parts.length,parts[i]]);
      }
      if(key!==id||shared)return;
      status.textContent='Aguardando confirmação de recebimento…';
      waiting=setTimeout(()=>{if(key===id&&!shared){send.disabled=false;error();}},20000);
    }catch{if(key===id){send.disabled=false;error();}}
  });
  const close=button('Fechar imagem',()=>{if(shared)transmit('close');reset();});
  const tools=h('div',{hidden:true},canvas,h('div',{class:'familyBar'},point,arrow,button('Desfazer',()=>{arrows.pop();paint();transmit('arrows',arrows);}),close),
    usage,h('p',null,'Confira se há nomes, senhas ou documentos. Após compartilhar, os dois podem marcar e fechar a imagem. A outra pessoa pode salvar uma captura.'),send);
  function reset(){
    version++;clearTimeout(hide);clearTimeout(waiting);
    canvas.width=1;image=base=id=pointer=drag=incoming=null;shared=false;arrows=[];
    tools.hidden=true;status.textContent='';send.disabled=send.hidden=false;
  }
  async function show(data,key,remote){
    const token=++version;
    const img=new Image();
    img.src='data:image/jpeg;base64,'+data;
    await img.decode();
    if(token!==version||img.width>800||img.height>800)return;
    reset();base=data;image=img;id=key;shared=remote;
    canvas.width=img.width;canvas.height=img.height;paint();
    tools.hidden=false;panel.open=true;send.hidden=remote;
    status.textContent=remote?'Imagem recebida. As marcações são compartilhadas.':'Prévia privada · nada enviado.';
    if(remote){transmit('ack');canvas.scrollIntoView({block:'center'});}
  }
  function receive({detail:packet}){
    if(!Array.isArray(packet))return;
    const [kind,key,data,total,piece]=packet;
    if(typeof key!=='string'||!/^\d{1,10}-\d{1,10}-\d{1,10}$/.test(key))return;
    if(kind==='image'){
      if(!Number.isInteger(total)||total<1||total>22||!Number.isInteger(data)||data<0||data>=total||
        typeof piece!=='string'||piece.length>chunk||!/^[A-Za-z0-9+/]+=*$/.test(piece))return;
      if(!incoming||incoming.key!==key)incoming={key,parts:new Map()};
      incoming.parts.set(data,piece);
      if(incoming.parts.size===total){
        const text=Array.from({length:total},(_,i)=>incoming.parts.get(i)).join('');
        incoming=null;show(text,key,true).catch(error);
      }
    }else if(key===id&&image){
      if(kind==='ack'&&send.disabled){
        clearTimeout(waiting);shared=send.hidden=true;
        status.textContent='Imagem recebida pela outra pessoa. Marcações sincronizadas.';transmit('arrows',arrows);
      }else if(shared&&kind==='close')reset();
      else if(shared&&kind==='point'&&validPoint(data))mark(data);
      else if(shared&&kind==='arrows'&&Array.isArray(data)&&data.length<=8&&data.every(a=>Array.isArray(a)&&a.length===2&&a.every(validPoint))){
        arrows=data;paint();
      }
    }
  }
  link.panel.addEventListener('board',receive);
  link.panel.addEventListener('sessionend',reset);
  const file=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp',hidden:true,onchange:async()=>{
    const photo=file.files[0];file.value='';
    if(!photo)return;
    let bitmap;
    try{
      if(photo.size>16000000||!['image/jpeg','image/png','image/webp'].includes(photo.type))throw Error();
      bitmap=await createImageBitmap(photo);
      await show(preview(bitmap),uid(),false);
    }catch{status.textContent='Escolha uma foto JPG, PNG ou WebP de até 16 MB.';}
    finally{bitmap?.close();}
  }});
  const panel=h('details',{class:'familyBoard'},h('summary',null,'Ponteiro, setas e fotos'),
    h('small',null,'Congele a vista atual para que os dois vejam o mesmo ângulo ou escolha uma foto.'),
    h('div',{class:'familyBar'},button('Marcar vista 3D',async()=>{
      try{const source=snapshot();if(!source)throw Error();await show(preview(source),uid(),false);}
      catch{status.textContent='Abra o modelo 3D e espere carregar antes de marcar.';}
    }),button('Escolher foto',()=>file.click()),file),status,tools);
  const easy=button('Modo fácil',()=>{
    easy.setAttribute('aria-pressed',String(dialog.classList.toggle('familyEasy')));
  });
  easy.setAttribute('aria-pressed','false');
  const voice=button('Ouvir orientação',()=>{
    if(!window.speechSynthesis){voice.textContent='Voz indisponível';return;}
    if(voice.dataset.playing){stop();return;}
    const speech=new SpeechSynthesisUtterance(read());
    speech.lang=dialog.lang||({pt:'pt-BR',fr:'fr-FR',en:'en-US'}[getLang()]||'pt-BR');
    speech.onend=()=>{delete voice.dataset.playing;voice.textContent='Ouvir orientação';};
    speech.onerror=e=>{speech.onend();if(!['canceled','interrupted'].includes(e.error))voice.textContent='Voz indisponível · tentar de novo';};
    voice.dataset.playing='1';voice.textContent='Parar leitura';
    speechSynthesis.speak(speech);
  });
  function stop(){if(voice.dataset.playing){speechSynthesis.cancel();delete voice.dataset.playing;voice.textContent='Ouvir orientação';}}
  dialog.addEventListener('close',()=>{reset();stop();},{once:true});
  return h('section',{class:'familyTools'},h('div',{class:'familyBar'},easy,voice),panel);
}
