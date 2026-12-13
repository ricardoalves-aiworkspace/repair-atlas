import {h} from './dom.js';

// Keep one live canvas when switching between the workbench and the expanded view.
export function benchHeader(dialog,name){
  const header=dialog.firstElementChild;
  const toggle=h('button',{class:'btn','aria-pressed':'false',onclick:()=>{
    const wide=dialog.classList.toggle('hwWide');
    toggle.textContent=wide?'Mostrar guia':'Ampliar 3D';
    toggle.setAttribute('aria-pressed',String(wide));
  }},'Ampliar 3D');
  header.classList.add('benchHeader');
  header.replaceChildren(h('b',null,'Repair Atlas'),h('strong',null,name),toggle,
    h('button',{class:'btn',onclick:()=>dialog.close()},document.body.classList.contains('home')?'← Catálogo':'← Voltar'));
}
