import {h} from './dom.js';
import {say as s} from '../core/training.js';
import {getLang} from '../i18n/index.js';

export function guideVoice(dialog){
  const engine=globalThis.speechSynthesis;
  let enabled=false,active,last='',current='';
  const toggle=h('button',{class:'btn',onclick:()=>{
    if(enabled)stop();
    else {enabled=true;paint();read();}
  }});
  const repeat=h('button',{class:'btn',onclick:read},s('Repetir','Repeat','Répéter'));
  const message=h('small',{role:'status'});
  const controls=h('span',{class:'voiceControls'},toggle,repeat,message);
  function paint(){
    toggle.textContent=enabled?s('Desligar voz','Mute guide','Couper la voix'):s('Ouvir etapas','Read steps aloud','Écouter les étapes');
    toggle.setAttribute('aria-pressed',String(enabled));
    repeat.hidden=!enabled;
  }
  function stop(){
    enabled=false;
    const speaking=active;
    active=null;
    if(speaking)engine.cancel();
    paint();
  }
  function failed(){
    stop();
    message.textContent=s('Voz indisponível. Confira as vozes instaladas.','Speech unavailable. Check installed voices.','Voix indisponible. Vérifiez les voix installées.');
  }
  function read(){
    if(!enabled||!current)return;
    message.textContent='';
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
  return {stop,step(...parts){
    if(!engine||!globalThis.SpeechSynthesisUtterance)return null;
    current=parts.filter(Boolean).join('. ').replace(/\.{2,}/g,'.');
    if(last!==current){last=current;read();}
    return controls;
  }};
}
