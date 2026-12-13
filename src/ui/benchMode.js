import {h} from './dom.js';
import {say as s} from '../core/training.js';

// A native dialog cannot itself enter the Fullscreen API. Expand it within
// the viewport first, then optionally hide browser chrome on supported devices.
export function benchMode(target){
  const isDialog=target.tagName==='DIALOG';
  let ownsScreen=false;
  const button=h('button',{class:'btn benchToggle',onclick:toggle});
  function paint(){
    const active=target.classList.contains('benchOpen');
    button.setAttribute('aria-pressed',String(active));
    button.textContent=active?s('Sair da bancada','Exit bench','Quitter l’établi'):s('Modo bancada','Bench mode','Mode établi');
  }
  function leave(){
    document.removeEventListener('fullscreenchange',changed);
    target.classList.remove('benchOpen');
    if(ownsScreen&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
    ownsScreen=false;
    paint();
  }
  function changed(){
    if(!document.fullscreenElement&&ownsScreen)leave();
  }
  async function toggle(){
    if(target.classList.contains('benchOpen'))return leave();
    target.classList.add('benchOpen');
    if(isDialog)target.scrollTop=0;
    paint();
    if(!document.fullscreenElement&&document.fullscreenEnabled){
      try{
        await document.documentElement.requestFullscreen();
        ownsScreen=true;
        document.addEventListener('fullscreenchange',changed);
        if(!target.classList.contains('benchOpen'))leave();
      }catch{/* Keep the viewport version when the host disallows fullscreen. */}
    }
  }
  if(isDialog){
    const head=target.querySelector('.dlg-head');
    head.insertBefore(button,head.lastChild);
    target.addEventListener('close',leave,{once:true});
  }
  paint();
  return {button,leave};
}
