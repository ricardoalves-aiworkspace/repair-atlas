import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import {modal} from './workshop.js';
import {studyScene} from '../engine/studies.js';

export const studiesTitle=()=>s('Estudos 3D','3D studies','Études 3D');
export function studies(){
  const root=modal(studiesTitle());
  const names=['Raspberry Pi 5','Framework Laptop 13 DIY · Intel 11/12'];
  const models=h('select',{onchange:open,'aria-label':studiesTitle()},names.map(n=>h('option',null,n)));
  const panel=h('div');
  root.append(models,h('p',null,s('Estudo simplificado. Selecione uma peça para destacá-la. A separação é ilustrativa e inclui chips soldados.',
    'Simplified study. Select a component to highlight. Exploded views include soldered chips.',
    'Étude simplifiée. Sélectionnez un composant. La vue éclatée inclut des puces soudées.')),panel);
  let view;
  function open(){
    view?.close();view=null;
    const pi=models.selectedIndex===0;
    const source=pi?'https://datasheets.raspberrypi.com/rpi5/raspberry-pi-5-product-brief.pdf':'https://guides.frame.work/Guide/Framework+Laptop+13+DIY+Edition+Quick+Start+Guide/57';
    const parts=pi?['PCB','BCM2712 · Cortex-A76 2.4 GHz','RP1 · I/O','LPDDR4X','GPIO · 40', 'USB 3 / USB 2 / Gigabit Ethernet','USB-C / 2 × micro HDMI','microSD']:
      [s('Base','Base','Base'),s('Teclado e touchpad','Input cover','Clavier et pavé tactile'),'RAM · SO-DIMM','SSD · M.2',s('Cartões de expansão','Expansion cards','Cartes d’extension')];
    const canvas=h('canvas',{class:'practice3d','aria-label':models.value});
    const spread=h('input',{type:'range',min:0,max:100,value:50,oninput:refresh});
    const solo=h('input',{type:'checkbox',onchange:refresh});
    let selected=1;
    const chips=parts.map((name,id)=>h('button',{class:'chip',onclick:()=>choose(id)},name));
    function choose(id){selected=id;refresh();}
    function refresh(){
      chips.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
      spread.disabled=solo.checked;
      view?.update(selected,spread.value/50,solo.checked);
    }
    clear(panel,canvas,h('div',{class:'rowline'},h('label',null,s('Separação','Spread','Écart'),spread),
      h('label',null,solo,s('Isolar','Isolate','Isoler')),
      h('button',{class:'btn',onclick:()=>view?.fit()},s('Enquadrar','Fit','Recadrer'))),
      h('div',{class:'chips'},chips),h('a',{href:source,target:'_blank',rel:'noopener noreferrer'},s('Fonte oficial','Official reference','Source officielle'),' ↗'));
    try{view=studyScene(canvas,pi,choose);refresh();}
    catch{canvas.replaceWith(h('p',null,s('WebGL indisponível','WebGL unavailable','WebGL indisponible')));}
  }
  root.closest('dialog').addEventListener('close',()=>view?.close());open();
}
