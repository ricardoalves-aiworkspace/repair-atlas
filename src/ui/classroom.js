import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {say as s,cases,titles} from '../core/training.js';
import {academy} from './academy.js';
import {tl} from '../i18n/index.js';

const button=(name,onclick,cls='')=>h('button',{class:'btn '+cls,onclick},name);
const nameOf=c=>tl(titles[c.type])+' · '+tl(c.symptom);
export const roomTitle=()=>s('Aula ao vivo','Live class','Cours en direct');

// Exchange messages, exercise IDs, steps and scores. Never transmit a local profile or files.
export function classroom(sound){
  const root=modal(roomTitle());
  const status=h('p',{role:'status'});
  if(!window.RTCPeerConnection&&!window.BroadcastChannel){root.append(s('WebRTC indisponível','WebRTC unavailable','WebRTC indisponible'));return;}
  const panel=h('div'),activity=h('div',{class:'card'});
  let peer,channel,teacher=false,closed=false,lesson=null;
  const local=h('input',{type:'checkbox',checked:!window.RTCPeerConnection,disabled:!window.RTCPeerConnection});
  const stun=h('input',{type:'checkbox'});
  const outgoing=h('textarea',{readOnly:true,rows:3,'aria-label':'SDP out'});
  const incoming=h('textarea',{rows:3,maxLength:32000,'aria-label':'SDP in'});
  const source=h('select',{'aria-label':roomTitle()},cases.map(c=>h('option',{value:c.id},nameOf(c))));
  function send(msg){if(channel?.readyState==='open')channel.send(JSON.stringify(msg));}
  function progress(e){if(!teacher&&lesson===e.detail.id)send({type:'progress',...e.detail});}
  const log=h('div',{class:'classLog','aria-live':'polite'});
  function line(text){log.prepend(h('p',null,text));if(log.children.length>20)log.lastChild.remove();}
  function connect(dc){
    channel=dc;
    dc.onmessage=e=>{
      if(typeof e.data!=='string'||e.data.length>900)return;
      let m;try{m=JSON.parse(e.data);}catch{return;}
      if(!m)return;
      if(m.type==='text'&&typeof m.text==='string')line('← '+m.text.slice(0,250));
      const c=Number.isInteger(m.id)&&cases[m.id];
      if(!c)return;
      if(m.type==='lesson'&&!teacher)clear(activity,h('h3',null,nameOf(c)),button(s('Começar','Begin','Commencer'),()=>{lesson=c.id;academy(sound,c);},'primary'));
      if(m.type==='progress'&&teacher&&Number.isInteger(m.step)&&Number.isInteger(m.score)){
        clear(activity,h('h3',null,nameOf(c)),h('progress',{max:c.steps.length,value:m.step}),
          h('p',null,m.step,' / ',c.steps.length,' · ',m.score,' / 100'));
      }
    };
    dc.onclose=()=>{clear(panel);status.textContent=s('Aula encerrada','Class ended','Cours terminé');};
    dc.onopen=()=>{
      status.textContent=s('Conectado · feche para sair','Connected · close to leave','Connecté · fermez pour quitter');
      const msg=h('input',{maxLength:250,placeholder:s('Mensagem','Message','Message')});
      clear(panel,teacher&&h('div',{class:'rowline'},source,button(s('Atribuir','Assign','Attribuer'),()=>{
        send({type:'lesson',id:+source.value});clear(activity,nameOf(cases[+source.value]));
      },'primary')),activity,h('form',{class:'ask',onsubmit:e=>{
        e.preventDefault();if(!msg.value.trim())return;send({type:'text',text:msg.value});line('→ '+msg.value);msg.value='';
      }},msg,h('button',{class:'btn'},s('Enviar','Send','Envoyer'))),log);
    };
  }
  function localRoom(code){
    if(!window.BroadcastChannel)return invalid();
    const bus=new BroadcastChannel(code);
    const dc={readyState:'connecting',send:data=>bus.postMessage(data),close:()=>{
      bus.postMessage('bye');bus.close();dc.readyState='closed';
    }};
    connect(dc);
    bus.onmessage=({data})=>{
      if(data==='bye'){dc.readyState='closed';dc.onclose();bus.close();return;}
      if(dc.readyState==='connecting'){
        if(teacher&&data==='join')bus.postMessage('ready');
        else if(teacher||data!=='ready')return;
        dc.readyState='open';dc.onopen();
      }else dc.onmessage({data});
    };
    if(!teacher){
      status.textContent=s('Aguardando o professor…','Waiting for teacher…','En attente du professeur…');
      bus.postMessage('join');
      setTimeout(()=>{if(!closed&&channel===dc&&dc.readyState==='connecting')invalid();},6000);
    }
  }
  function localOffer(){
    const code='atlas-local-'+Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    outgoing.value=code;
    localRoom(code);
    status.textContent=s('Modo local. Abra outra aba deste navegador, escolha Aluno e cole o código. Não funciona em outro dispositivo.',
      'Local mode. Open another tab in this browser, choose Student and paste the code. Same device only.',
      'Mode local. Dans un autre onglet de ce navigateur, choisissez Élève puis collez le code. Même appareil uniquement.');
    panel.querySelector('label').hidden=true;panel.querySelector('.primary').hidden=true;
  }
  async function describe(description){
    await peer.setLocalDescription(description);
    if(peer.iceGatheringState!=='complete')await new Promise(resolve=>{
      const timer=setTimeout(resolve,5500);
        peer.onicegatheringstatechange=()=>{if(peer.iceGatheringState==='complete'){clearTimeout(timer);resolve();}};
    });
    if(closed)return;
    if(!peer.localDescription.sdp.includes('a=candidate:')){
      if(teacher&&window.BroadcastChannel){
        channel.onclose=null;channel.close();peer.close();localOffer();
      }else invalid();
      return;
    }
    outgoing.value=btoa(JSON.stringify(peer.localDescription));
    status.textContent=teacher?s('Envie seu código ao aluno e cole a resposta.','Send your code to the student and paste the reply.','Envoyez le code puis collez la réponse.'):
      s('Devolva o código ao professor.','Return the code to the teacher.','Renvoyez le code au professeur.');
  }
  const invalid=()=>{status.textContent=s('Não foi possível conectar. Confira o código ou reabra a sala.','Cannot connect. Check code or reopen room.','Connexion impossible. Vérifiez le code ou rouvrez la salle.');};
  async function start(role){
    teacher=role;
    status.textContent=teacher?'…':s('Cole o código do professor.','Paste the teacher code.','Collez le code du professeur.');
    if(window.RTCPeerConnection&&!(teacher&&local.checked)){
      peer=new RTCPeerConnection({iceServers:stun.checked?[{urls:'stun:stun.l.google.com:19302'}]:[]});
      peer.onconnectionstatechange=()=>{if(peer.connectionState==='failed')invalid();};
      peer.ondatachannel=e=>{if(!teacher&&!channel)connect(e.channel);};
    }
    const copy=button(s('Copiar código','Copy code','Copier le code'),async()=>{
      outgoing.select();try{await navigator.clipboard.writeText(outgoing.value);}catch{outgoing.focus();}
    });
    clear(panel,h('label',null,s('Código recebido','Received code','Code reçu'),incoming),
      button(s('Conectar','Connect','Connecter'),async()=>{
        try{
          if(!teacher&&/^atlas-local-[0-9-]{7,48}$/.test(incoming.value.trim())){
            channel?.close();localRoom(incoming.value.trim());return;
          }
          if(!peer||incoming.value.length>32000)throw Error();
          const remote=JSON.parse(atob(incoming.value.trim()));
          if(remote.type!==(teacher?'answer':'offer')||typeof remote.sdp!=='string')throw Error();
          await peer.setRemoteDescription({type:remote.type,sdp:remote.sdp});
          if(!teacher)await describe(await peer.createAnswer());
        }catch{invalid();}
      },'primary'),h('hr'),outgoing,copy);
    if(teacher&&local.checked){localOffer();return;}
    if(teacher){
      try{connect(peer.createDataChannel('atlas'));await describe(await peer.createOffer());}catch{invalid();}
    }
  }
  root.classList.add('room');
  root.append(h('p',null,s('Aula individual. Troque os códigos em privado. A conexão direta pode revelar seu IP ao colega. Sem retransmissão, algumas redes bloqueiam a aula.','One-to-one class. Exchange codes privately. A direct connection may reveal your IP. Some networks block connections without relays.','Cours individuel. Échangez les codes en privé. Votre IP peut être visible. Certains réseaux bloquent les connexions sans relais.')),status,panel);
  panel.append(window.BroadcastChannel?h('label',{class:'check'},local,s('Professor · praticar em duas abas','Teacher · practise in two tabs','Enseignant · utiliser deux onglets')):'',
    h('label',{class:'check'},stun,s('Usar STUN do Google para redes diferentes','Use Google STUN across networks','Utiliser Google STUN entre réseaux')),
    h('div',{class:'rowline'},button(s('Professor','Teacher','Enseignant'),()=>start(true),'primary'),button(s('Aluno','Student','Élève'),()=>start(false))));
  document.addEventListener('atlas-live',progress);
  root.closest('dialog').addEventListener('close',()=>{closed=true;document.removeEventListener('atlas-live',progress);channel?.close();peer?.close();});
}
