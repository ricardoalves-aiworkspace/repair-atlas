import {h} from './dom.js';
import {say as s} from '../core/training.js';
import {instruments,instrumentTitle} from './instruments.js';

export function toolRack(app,apply){
  const tools=[
    ['driver',s('Chave','Driver','Tournevis')],
    ['pick',s('Espátula','Spudger','Spatule')],
    ['grip',s('Pinça','Tweezers','Pince')],
    ['hand',s('Mão','Hand','Main')]
  ];
  const rack=h('div',{class:'toolRack'});
  const status=h('small',{role:'status'},s('Arraste até a peça ou selecione a peça e toque na ferramenta.','Drag to a part or select a part and tap a tool.','Glissez sur une pièce ou sélectionnez la pièce puis un outil.'));
  function use(tool,id){
    const part=app.sim.part(id);
    if(!part){status.textContent=s('Selecione uma peça','Select a part','Sélectionnez une pièce');return;}
    const expected={screw:'driver',latch:'pick',connector:'grip'}[part.kind]||'hand';
    apply(id,tool===expected);
  }
  for(const [id,label] of tools){
    let start,ghost;
    const btn=h('button',{class:'btn rackTool',onclick:()=>{if(!ghost)use(id,app.selected);}},
      h('i',{class:id,'aria-hidden':'true'}),label);
    function clearDrag(){
      start=null;ghost?.remove();ghost=null;
    }
    btn.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      start=e;btn.setPointerCapture(e.pointerId);
    };
    btn.onpointermove=e=>{
      if(!start||!e.isPrimary)return;
      if(!ghost&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>6){
        ghost=btn.cloneNode(true);ghost.classList.add('toolGhost');document.body.append(ghost);
      }
      if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';}
    };
    btn.onpointerup=e=>{
      if(!ghost){clearDrag();return;}
      const hit=app.scene.pick(e.clientX,e.clientY);
      // A pointer release also synthesises click on the captured button.
      btn.addEventListener('click',stop,{once:true,capture:true});
      function stop(event){event.stopImmediatePropagation();}
      setTimeout(()=>btn.removeEventListener('click',stop,true),0);
      clearDrag();use(id,hit?.id);
    };
    btn.onpointercancel=clearDrag;
    btn.onlostpointercapture=clearDrag;
    rack.append(btn);
  }
  rack.append(h('button',{class:'btn',onclick:instruments},instrumentTitle()),status);
  return rack;
}
