import {h} from './dom.js';
import {modal} from './workshop.js';
import {tl} from '../i18n/index.js';
import {say as s} from '../core/training.js';
import {category} from '../core/directory.js';
import {guideKey} from '../core/deviceGuides.js';

export function layers(entries,values,repaint){
 const root=h('details',{class:'atlasLayers'},h('summary',null,s('Camadas','Layers','Couches')));
 const ranges=entries.map(([id,name])=>{
   const input=h('input',{type:'range',min:0,max:200,value:values[id]??100,'aria-label':name,oninput:()=>{
     values[id]=+input.value;value.textContent=input.value+'%';repaint();
   }});
   const value=h('output',null,input.value+'%');
   root.append(h('label',{class:'layerLine'},name,input,value));
   return input;
 });
 root.append(h('button',{class:'btn',onclick:()=>{
   ranges.forEach(input=>{input.value=100;input.dispatchEvent(new Event('input'));});
 }},s('Restaurar','Reset','Réinitialiser')));
 return root;
}
export function checks(model){
 const type=category(model);
 const common=[s('Sem peças soltas, cabos presos ou sinais de dano','No loose parts, trapped cables or damage','Aucune pièce libre, câble coincé ou dégât'),
 s('Inicialização normal, sem odor ou aquecimento anormal','Normal startup, no unusual odor or heat','Démarrage normal, sans odeur ni surchauffe')];
 if(['phone','tablet','laptop'].includes(type))common.push(s('Tela, áudio, câmera e carga','Display, audio, camera and charging','Écran, audio, caméra et charge'));
 if(type==='laptop')common.push(s('Teclado, touchpad e dobradiças','Keyboard, touchpad and hinges','Clavier, pavé tactile et charnières'));
 if(type==='console')common.push(s('Imagem, controle e abertura de um jogo','Video, controller and game launch','Image, manette et lancement du jeu'));
 if(['desktop','mini','laptop'].includes(type))common.push(s('Memória e discos reconhecidos pelo sistema','Memory and drives detected','Mémoire et disques reconnus'));
 return [...common,s('Problema original resolvido','Original issue resolved','Problème initial résolu')];
}
export function helpButton(model,sim,focus){
 return h('button',{class:'btn',onclick:()=>{
  const root=modal(model.name),key=guideKey(model)+':checks';
  const beginner=h('details',{class:'supplies'},h('summary',null,s('Modo iniciante','Beginner mode','Mode débutant')),
   h('p',null,s('Vista explodida separa as peças na tela para mostrar as camadas. Avance uma etapa por vez e compare com a revisão do seu aparelho.','Exploded view separates layers. Advance one step at a time and verify the device revision.','La vue éclatée sépare les couches. Avancez étape par étape et vérifiez la version.')),
   h('p',null,s('Cabo flex é uma fita de circuitos. O conector é o encaixe. A trava mantém o cabo preso. Confira o tipo de trava antes de mover o cabo.','A flex cable is a circuit ribbon. Its connector holds it with a latch. Check latch type first.','Une nappe est un circuit souple. Vérifiez le verrou du connecteur avant de déplacer la nappe.')),
   h('p',null,s('Parafuso cativo fica preso à peça depois de solto. RAM é memória temporária. SSD armazena arquivos.','Captive screws stay attached. RAM is temporary memory. SSD stores files.','Les vis imperdables restent attachées. La RAM est temporaire. Le SSD conserve les fichiers.')));
  const connectors=sim?.model.parts.filter(p=>p.kind==='connector'&&sim.exists(p.id))||[];
  root.append(beginner,connectorsDemo());if(sim)root.append(partsTable(sim)??"");
  if(connectors.length){
   const map=h('details',{class:'supplies'},h('summary',null,s('Mapa de conexões','Connection map','Connexions'),' · ',connectors.length));
   for(const p of connectors){
    const ends=(p.connects||[]).map(id=>tl(sim.part(id)?.name)).filter(Boolean);
    map.append(h('section',{class:'card'},h('b',null,tl(p.name)),h('p',null,ends.join(' ↔ ')||'—'),
      sim.isOut(p.id)?s('Desconectado','Disconnected','Débranché'):s('Conectado','Connected','Branché'),
      focus&&h('button',{class:'btn',onclick:()=>{root.closest('dialog').close();focus(p.id);}},s('Ver em 3D','Show in 3D','Voir en 3D'))));
   }
   root.append(map);
  }
  const tasks=checks(model),progress=h('progress',{max:tasks.length}),status=h('p',{role:'status'});
  let saved=[];
  try{saved=JSON.parse(localStorage.getItem(key))||[];}catch{}
  const boxes=tasks.map((task,i)=>h('input',{type:'checkbox',checked:!!saved[i],onchange:update}));
  function update(){
    progress.value=boxes.filter(b=>b.checked).length;
    status.textContent=progress.value+' / '+tasks.length;
    try{localStorage.setItem(key,JSON.stringify(boxes.map(b=>b.checked)));}catch{status.textContent+=' · '+s('Sem salvamento','Not saved','Non enregistré');}
  }
  root.append(h('h3',null,s('Conferência após o reparo','Post-repair checks','Contrôles après réparation')),
   h('p',null,s('Verificação manual. Se houver dano, cheiro ou calor anormal, interrompa o teste.','Manual checks. Stop if damaged, hot or smelling unusual.','Vérification manuelle. Arrêtez en cas de dommage, chaleur ou odeur.')),
   progress,status,...tasks.map((task,i)=>h('label',{class:'checkLine'},boxes[i],task)),
   h('button',{class:'btn',onclick:()=>{boxes.forEach(b=>b.checked=false);update();}},s('Reiniciar conferência','Reset checks','Recommencer')));
  update();
 }},s('Ajuda e conferência','Help and checks','Aide et contrôles'));
}

import {itemsForSlot} from '../data/items.js';
export function alternatives(sim,p){
 return itemsForSlot(p.slot.type,sim.model.id).filter(i=>i.status==='official'&&p.slot.forms.includes(i.form));
}
function partsTable(sim){
 const slots=sim.model.parts.filter(p=>p.slot&&alternatives(sim,p).length);
 if(!slots.length)return null;
 return h('details',{class:'supplies'},h('summary',null,s('Comparar peças','Compare parts','Comparer les pièces')),
 h('p',null,s('Opções do simulador por encaixe. Confira a revisão e o código antes da compra.','Simulator options by slot. Verify revision before purchase.','Options par emplacement. Vérifiez la version avant achat.')),
 slots.map(p=>h('section',null,h('h4',null,tl(p.name)),alternatives(sim,p).map(i=>h('div',{class:'card'},
   h('b',null,sim.itemOf(p.id)?.id===i.id?'✓ ':'',tl(i.name)),h('p',null,i.spec),h('small',null,i.form))))));
}
function connectorsDemo(){
 const box=h('details',{class:'supplies'},h('summary',null,s('Como os conectores abrem','Connector motions','Mouvements des connecteurs')),
 h('p',null,s('Exemplos ilustrativos. Verifique o tipo no manual antes de tocar no conector.','Examples only. Verify the type in the manual.','Exemples. Vérifiez le type dans le manuel.')));
 for(const [kind,title] of [['flip',s('ZIF · levantar trava e deslizar fita','ZIF · lift latch and slide','ZIF · lever puis glisser')],['press',s('Pressão · separar na vertical','Press fit · lift vertically','Pression · soulever')],['slide',s('Plugue horizontal · deslizar pelo corpo','Horizontal plug · slide by housing','Prise horizontale · glisser le boîtier')]]){
   const demo=h('div',{class:'plugDemo '+kind},h('i'),h('b'),h('em'));
   const btn=h('button',{class:'btn',onclick:()=>{const open=demo.classList.toggle('apart');btn.setAttribute('aria-pressed',String(open));}},'▶ ',title);
   box.append(demo,btn);
 }
 return box;
}
