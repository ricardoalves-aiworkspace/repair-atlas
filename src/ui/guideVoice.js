import {h} from './dom.js';
import {say as s} from '../core/training.js';
import {getLang} from '../i18n/index.js';

export function guideVoice(dialog){
  const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  let mic,actions;
  const listen=h('button',{class:'btn',onclick:()=>{
    if(mic){mute();return;}
    if(!confirm(s('Ativar o microfone? O navegador pode enviar áudio ao serviço de reconhecimento. Diga “avançar”, “voltar”, “repetir” ou “parar”.','Enable microphone? Your browser may send audio to its recognition service. Say next, back, repeat or stop.','Activer le micro ? Le navigateur peut envoyer le son au service vocal. Dites suivant, retour, répéter ou arrêter.')))return;
    try{
      const session=mic=new Recognition();
      session.lang={pt:'pt-BR',en:'en-US',fr:'fr-FR'}[getLang()];
      session.continuous=true;
      session.onresult=e=>{
        const top=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
        if(mic!==session||active||document.hidden||!controls.isConnected)return;
        if(top&&controls.closest('dialog')!==top)return;
        const result=e.results[e.results.length-1];
        if(!result.isFinal)return;
        const cmd=result[0].transcript.trim().toLowerCase().replace(/[.!?]+$/,'');
        if(['parar','stop','arrêter'].includes(cmd))mute();
        else if(['repetir','repeat','répéter'].includes(cmd))read(true);
        else if(['avançar','avancar','next','suivant'].includes(cmd))actions.next();
        else if(['voltar','back','retour'].includes(cmd))actions.back();
      };
      session.onend=()=>{if(mic===session)mute();};
      session.onerror=()=>{if(mic===session)micError();};
      session.start();
      listen.textContent=s('Parar microfone','Stop microphone','Arrêter le micro');
      message.textContent=s('Avançar · Voltar · Repetir','Next · Back · Repeat','Suivant · Retour · Répéter');
    }catch{micError();}
  }});
  function mute(){
    const old=mic;mic=null;old?.abort();
    listen.textContent=s('Comandos de voz','Voice commands','Commandes vocales');
    message.textContent='';
  }
  function micError(){mute();message.textContent=s('Microfone indisponível','Microphone unavailable','Micro indisponible');}
  const engine=globalThis.speechSynthesis;
  let enabled=false,active,last='',current='';
  const toggle=h('button',{class:'btn',onclick:()=>{
    if(enabled)stop();
    else {enabled=true;paint();read();}
  }});
  const repeat=h('button',{class:'btn',onclick:read},s('Repetir','Repeat','Répéter'));
  const message=h('small',{role:'status'});
  const controls=h('span',{class:'voiceControls'},toggle,repeat,message);
  mute();
  function paint(){
    toggle.textContent=enabled?s('Desligar voz','Mute guide','Couper la voix'):s('Ouvir etapas','Read steps aloud','Écouter les étapes');
    toggle.setAttribute('aria-pressed',String(enabled));
    repeat.hidden=!enabled;
  }
  function stop(){
    mute();enabled=false;
    const speaking=active;
    active=null;
    if(speaking)engine.cancel();
    paint();
  }
  function failed(){
    stop();
    message.textContent=s('Voz indisponível. Confira as vozes instaladas.','Speech unavailable. Check installed voices.','Voix indisponible. Vérifiez les voix installées.');
  }
  function read(once=false){
    if((!enabled&&once!==true)||!current)return;
    if(!mic)message.textContent='';
    try{
      active=null;
      engine.cancel();
      const line=new SpeechSynthesisUtterance(current);
      line.lang={pt:'pt-BR',en:'en-US',fr:'fr-FR'}[getLang()];
      line.rate=.95;
      line.onerror=()=>{if(active===line)failed();};
      line.onend=()=>{if(active===line)active=null;};
      active=line;
      engine.speak(line);
    }catch{failed();}
  }
  dialog?.addEventListener('close',stop);
  paint();
  return {stop,commands(next,back){actions={next,back};if(Recognition)controls.append(listen);},step(...parts){
    if(!engine||!globalThis.SpeechSynthesisUtterance)return null;
    current=parts.filter(Boolean).join('. ').replace(/\.{2,}/g,'.');
    if(last!==current){last=current;read();}
    return controls;
  }};
}
