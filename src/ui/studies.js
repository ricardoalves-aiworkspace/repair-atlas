import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import {studyParts,sequence,nextStep} from '../core/disassembly.js';
import {modal} from './workshop.js';
import {studyScene} from '../engine/studies.js';

export const studiesTitle=()=>s('Estudos 3D','3D studies','Études 3D');
export function studies(initial=0){
  const root=modal(studiesTitle());
  root.closest('dialog').classList.add('studyDialog');
  const names=['Raspberry Pi 5','Framework Laptop 13 DIY · Intel 11/12'];
  const models=h('select',{onchange:open,'aria-label':studiesTitle()},names.map(n=>h('option',null,n)));
  models.selectedIndex=initial===1?1:0;
  const panel=h('div');
  root.append(models,panel);
  let view;
  function open(){
    view?.close();view=null;
    const pi=models.selectedIndex===0;
    const source=pi?'https://www.raspberrypi.com/products/raspberry-pi-5-case/':'https://guides.frame.work/Guide/Mainboard+Replacement+for+Framework+Laptop+13/79';
    const parts=studyParts(pi),order=sequence(pi);
    const canvas=h('canvas',{class:'practice3d','aria-label':models.value});
    const spread=h('input',{type:'range',min:0,max:100,value:50,oninput:refresh});
    const solo=h('input',{type:'checkbox',onchange:refresh});
    const key='atlas:study:1:'+models.selectedIndex;
    let selected=1,training=false,index=0;
    try{const saved=Number(localStorage.getItem(key));if(Number.isInteger(saved)&&saved>=0&&saved<=order.length)index=saved;}catch{}
    const guide=h('section',{class:'studyGuide'});
    const chips=parts.map((name,id)=>h('button',{class:'chip',onclick:()=>choose(id)},name));
    const toggle=h('button',{class:'btn primary',onclick:()=>{
      training=!training;solo.checked=false;
      choose(training?order[index]??(pi?12:0):1);
    }});
    function choose(id){selected=id;refresh();}
    function move(reverse){
      index=nextStep(pi,index,reverse?order[index-1]:selected,reverse);
      try{localStorage.setItem(key,index);}catch{}
      choose(order[index]??(pi?12:0));
    }
    function refresh(){
      toggle.textContent=training?s('Explorar','Explore','Explorer'):s('Desmontagem','Disassembly','Démontage')+' · '+index+'/'+order.length;
      const done=order.slice(0,index),target=order[index];
      chips.forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===selected));b.disabled=training&&done.includes(i);
        b.classList.toggle('target',training&&i===target);
      });
      spread.disabled=solo.checked||training;solo.disabled=training;
      const operation=!pi&&target===5?s('Soltar','Loosen','Desserrer'):
        (pi?[9]:[6,7,10,11,12,13,14]).includes(target)?s('Desconectar','Disconnect','Débrancher'):s('Retirar','Remove','Retirer');
      guide.hidden=!training;
      if(training)clear(guide,h('progress',{value:index,max:order.length}),
        h('div',{class:'rowline'},h('b',{role:'status'},index,' / ',order.length,' · ',parts[target]??s('Desmontagem concluída','Disassembly complete','Démontage terminé')),
          h('button',{class:'btn',disabled:!index,onclick:()=>move(true)},s('Reinstalar','Reinstall','Remonter')),
          target!==undefined&&h('button',{class:'btn primary',onclick:()=>selected===target?move(false):choose(target)},
            selected===target?operation:s('Localizar','Locate','Localiser'))),
        h('small',null,s('Equipamento desligado e sem cabos externos. Sequência didática por módulos. Peças soldadas acompanham a placa.',
          'Powered off, external cables unplugged. Educational module sequence. Soldered parts stay on the board.',
          'Appareil éteint et débranché. Séquence pédagogique par modules. Les composants soudés restent sur la carte.')));
      view?.update(selected,spread.value/50,solo.checked,training?index:null);
    }
    clear(panel,h('div',{class:'rowline'},toggle,h('label',null,s('Separação','Spread','Écart'),spread),
      h('label',null,solo,s('Isolar','Isolate','Isoler')),
      h('button',{class:'btn',onclick:()=>view?.fit()},s('Enquadrar','Fit','Recadrer'))),
      canvas,guide,h('div',{class:'chips'},chips),
      h('small',null,s('Modelo didático simplificado','Simplified study model','Modèle pédagogique simplifié'),' · '),
      h('a',{href:source,target:'_blank',rel:'noopener noreferrer'},s('Fonte oficial','Official reference','Source officielle'),' ↗'));
    try{view=studyScene(canvas,pi,choose);refresh();}
    catch{canvas.replaceWith(h('p',null,s('WebGL indisponível','WebGL unavailable','WebGL indisponible')));}
  }
  root.closest('dialog').addEventListener('close',()=>view?.close());open();
}
