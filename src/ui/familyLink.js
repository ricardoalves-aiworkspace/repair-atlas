import {familyRelay} from './familyRelay.js';
import {h,clear} from './dom.js';

export function familyLink(dialog,route,offer,receive){
  const label=h('summary',null,'Assistência familiar · conectar');
  const box=h('div');
  const panel=h('details',{class:'familyLink',open:!!offer},label,box);
  let relay,attempt=0;
  let timer,state,clock=0,stamp='',joined=false;
  const button=(title,onclick)=>h('button',{class:'btn',onclick},title);
  function stop(note=''){
    panel.dispatchEvent(new Event('sessionend'));
    clearTimeout(timer);
    attempt++;relay?.close();relay=null;joined=false;
    label.textContent='Assistência familiar · conectar';
    if(note)panel.open=true;
    clear(box,h('p',null,note||'A etapa e a peça são sincronizadas. Imagens só são enviadas com sua confirmação. Sem controle remoto.'),
      h('small',null,'Por link · ntfy.sh transmite etapas criptografadas e vê dados de conexão, como o IP. Quem possuir o link pode participar. Compartilhe em privado.'),
        button(offer?'Aceitar convite por link':'Criar link de assistência',startRelay));
  }
  async function startRelay(){
    const token=++attempt;
    const cancel=button('Encerrar',()=>stop());
    clear(box,'Conectando…',cancel);
    const error=()=>{if(attempt===token)stop('Sessão encerrada ou serviço indisponível. Crie um novo convite se necessário.');};
    timer=setTimeout(error,300000);
    clock=0;stamp='';
    try{
      const session=await familyRelay(route,offer,{
        error,
        board:data=>panel.dispatchEvent(new CustomEvent('board',{detail:data})),
        read:()=>[clock,state],
        apply:packet=>{
          if(!Array.isArray(packet)||!Number.isSafeInteger(packet[0]))return;
          const [n,value]=packet;
          if(n<clock||n===clock&&!offer&&stamp==='host')return;
          if(receive(value)===false)return;
          clock=n;state=value;stamp=offer?'host':'guest';
        },
        invite:url=>{
          const field=h('textarea',{readOnly:true,value:url,'aria-label':'Link de assistência'});
          const copy=button('Copiar link',async()=>{
            try{await navigator.clipboard.writeText(url);copy.textContent='Copiado ✓';}catch{field.select();}
          });
          clear(box,'Envie o link em privado. Aguarde nesta aba por até 5 minutos.',field,copy,cancel);
        },
        connected:()=>{
          clearTimeout(timer);joined=true;
          label.textContent='● Conectados · encerrar';panel.open=false;
          clear(box,'Etapa e peça sincronizadas. Mantenha a aba aberta.',cancel);
        }
      });
      if(token!==attempt)session.close();else relay=session;
    }catch{error();}
  }
  stop();
  const leave=()=>stop();
  window.addEventListener('pagehide',leave);
  dialog.addEventListener('close',()=>{
    window.removeEventListener('pagehide',leave);
    stop();
  },{once:true});
  return {panel,connected:()=>joined,board:value=>{
    if(!joined||!relay)return Promise.reject(Error());
    return relay.board(value);
  },active:()=>!!relay,publish(value){
    state=value;
    if(joined){clock++;stamp=offer?'guest':'host';relay?.update();}
  }};
}
