import {album} from './repairAlbum.js';
import {layers,helpButton} from './assistantPanel.js';
import {benchMode} from './benchMode.js';
import {simulatorGoals} from '../core/repairs.js';
import {cameraButton} from './benchVision.js';
import {photoGuide} from './photoGuide.js';
import {reference,estimate} from './guideExtras.js';
import {guideVoice} from './guideVoice.js';
import {trayButton} from './tray.js';
import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {say as s} from '../core/training.js';
import {extras} from '../core/directory.js';
import {studyParts} from '../core/disassembly.js';
import {goalOrder,guideKey,guideOrder,guideState,advanceGuide} from '../core/deviceGuides.js';
import {seriesScene} from '../engine/series.js';
import {studyScene} from '../engine/studies.js';
import {studies} from './studies.js';
import {inspectSeries,title} from './series.js';

const button=(label,onclick,primary=false)=>h('button',{class:'btn'+(primary?' primary':''),onclick},label);
export const familyLabel=()=>s('Guia por família','Family guide','Guide par famille');
export const studyLabel=()=>s('Guia por módulos','Module guide','Guide par modules');
export const detailedLabel=()=>s('Guia do modelo','Model guide','Guide du modèle');
export function guideProgress(m){
  try{return JSON.parse(localStorage.getItem(guideKey(m)));}catch{return null;}
}
export function labels(m){
  if(m.shell==='sl15')return ['Base','Tela','Teclado','SSD removível','Pés e fixadores'];
  if(extras.includes(m))return studyParts(m===extras[0]);
  const phone=['phone','tablet'].includes(m.type),tower=m.type==='desktop';
  const battery=phone||['handheld','laptop','gaming'].includes(m.type);
  return ['',s('Placa principal','Main board','Carte mère'),
    battery?s('Bateria','Battery','Batterie'):s('Armazenamento','Storage','Stockage'),
    phone?s('Câmeras','Cameras','Caméras'):s('Refrigeração','Cooling','Refroidissement'),
    tower?s('Painel lateral','Side panel','Panneau latéral'):s('Tampa','Cover','Capot'),
    'RAM',s('Fonte fechada','Sealed power supply','Bloc d’alimentation fermé'),'GPU'];
}
export function instruction(m,id,reverse){
  if(m.shell==='sl15'){
    const notes=reverse?['','Confira dobradiças, antena e cabos da tela no guia.','Reconecte o cabo antes de assentar o teclado.','O SSD restabelece a alimentação interna. Confira as conexões antes.','Use pés adesivos novos após os fixadores.']:
      ['','Localize antena, blindagens, cabos e dobradiças no guia oficial.','O teclado tem cabo flexível. Não levante além de 45° antes de desconectar.','Nesta família, retirar o SSD isola a alimentação interna.','Desligue e desconecte o carregador. O modelo agrupa os pés e os quatro parafusos sob eles.'];
    return {verb:reverse?'Reinstalar':'Retirar',hint:notes[id]};
  }
  if(m.shell==='air'&&id===3)return {verb:'Observar',hint:'Dissipação passiva, sem ventoinha. A camada térmica é ilustrativa.'};
  const pi=m===extras[0],fw=m===extras[1];
  const cable=pi?id===9:fw&&[6,7,10,11,12,13,14].includes(id);
  const screws=fw&&[5,9,15,17,23,24].includes(id);
  const verb=cable?(reverse?s('Conectar','Connect','Brancher'):s('Desconectar','Disconnect','Débrancher')):
    screws?(reverse?s('Apertar','Tighten','Serrer'):s('Soltar','Loosen','Desserrer')):
    reverse?s('Reinstalar','Refit','Reposer'):s('Retirar','Remove','Retirer');
  let hint;
  if(cable)hint=s('Identifique a extremidade do cabo e o encaixe correspondente. Use o conector, sem puxar os fios.','Match the cable end to its socket. Hold the connector, not the wires.','Repérez la prise correspondante. Manipulez le connecteur sans tirer les fils.');
  else if(screws)hint=id===5?s('Os parafusos cativos ficam presos à tampa.','Captive screws stay in the cover.','Les vis captives restent sur le capot.'):s('Mantenha os fixadores deste grupo separados dos demais.','Keep these fasteners together.','Gardez ces vis ensemble.');
  else if(pi&&id===0)hint=s('Os chips soldados e o dissipador acompanham a placa neste estudo.','Soldered chips and heatsink stay on this board.','Les composants soudés et le dissipateur restent sur la carte.');
  else if(!fw&&!pi&&id===4)hint=reverse?s('Confira cabos e encaixes antes de fechar o gabinete virtual.','Check cables and seating before closing the case.','Vérifiez les câbles avant de refermer.'):s('Localize a camada externa destacada. Confira no manual por qual lado sua revisão abre.','Find the highlighted outer layer. Verify the opening side in your manual.','Repérez la couche externe. Vérifiez le côté d’ouverture dans le manuel.');
  else if(!fw&&!pi&&id===6)hint=s('A fonte é representada como um bloco fechado. Nunca abra a fonte.','The supply is a closed unit. Never open it.','Le bloc est fermé. Ne l’ouvrez jamais.');
  else if(!fw&&!pi&&id===2&&['phone','tablet','handheld','gaming','laptop'].includes(m.type)||fw&&id===19)hint=s('A bateria é um módulo virtual. Não force, dobre ou perfure uma bateria. Se estiver inchada, interrompa o serviço.','Do not bend, pry or puncture a battery. Stop if swollen.','Ne forcez et ne percez pas la batterie. Arrêtez en cas de gonflement.');
  else if(!fw&&!pi&&id===1)hint=s('A placa reúne os circuitos principais. Neste estudo, componentes soldados acompanham a placa.','Soldered components stay with the main board.','Les composants soudés restent avec la carte.');
  else if(!fw&&!pi&&id===3)hint=['phone','tablet'].includes(m.type)?s('Observe o conjunto de lentes e a posição do conector flexível.','Check the lenses and flex connector.','Repérez les objectifs et la nappe.'):s('Identifique o ventilador e o dissipador. Verifique o cabo da ventoinha.','Locate the fan, its cable and the heatsink.','Repérez le ventilateur, son câble et le radiateur.');
  else hint=reverse?s('Confira o alinhamento com o encaixe antes de confirmar a reposição.','Check alignment before confirming the refit.','Vérifiez l’alignement avant de confirmer.'):s('Confira fixadores e conexões. Separe o módulo e guarde suas peças juntas.','Check connections and fasteners. Keep the parts together.','Vérifiez les fixations et les connexions. Gardez les pièces ensemble.');
  return {verb,hint};
}
export function deviceGuide(m,follow=true,initial=null){
  const study=extras.indexOf(m),family=study<0,names=labels(m),full=guideOrder(m),saved=guideProgress(m);
  let order=goalOrder(full,saved?.goal,saved?.count);
  const root=modal(family?title(m):m.name),dialog=root.closest('dialog');
  dialog.classList.add('deviceGuide');
  benchMode(dialog);
  const voice=guideVoice(dialog);
  const canvas=h('canvas',{class:'practice3d','aria-label':m.name});
  const panel=h('section',{class:'guidePanel'}),steps=h('ol',{class:'guideSteps'}),save=h('small',{role:'status'});
  const slider=h('input',{type:'range',min:0,max:100,value:42,oninput:()=>paint()});
  const levels={};
  let state=guideState(order,saved),view;
  const direction=[s('Desmontar','Disassemble','Démonter'),s('Montar','Reassemble','Remonter')];
  const tabs=direction.map((name,i)=>button(name,()=>{
    if(state.reverse===!!i)return;
    const count=i&&state.count===0?order.length:state.count;
    change(guideState(order,{count,reverse:!!i}));
  }));
  const picker=h('select',{style:'max-width:100%;width:100%',onchange:()=>{
    order=goalOrder(full,full[Number(picker.value)],state.count);
    change(guideState(order,{count:state.count,reverse:false}));
  }},h('option',{value:'-1'},s('Desmontagem completa','Full teardown','Démontage complet')),
    full.slice(0,-1).map((id,i)=>h('option',{value:String(i)},names[id]+' · '+(i+1)+'/'+full.length)));
  const goalBox=h('label',null,s('Até qual peça desmontar?','Stop at which part?','Démonter jusqu’à quelle pièce ?'),picker);
  const source=family?m.url:study===0?'https://www.raspberrypi.com/products/raspberry-pi-5-case/':'https://guides.frame.work/Guide/Mainboard+Replacement+for+Framework+Laptop+13/79';
  root.append(photoGuide(m,simulatorGoals(m),target=>{
    if(state.count>full.indexOf(target)){
      if(!confirm(s('Reiniciar a simulação para esta peça?','Reset simulation for this part?','Recommencer pour cette pièce ?')))return;
      state=guideState(full);
    }
    order=goalOrder(full,target);
    change(guideState(order,{count:state.count}));
  }),h('div',{class:'guideScope'},h('b',null,family?familyLabel():studyLabel()),' · ',
    family?s('Simulação ilustrativa. Abertura, fixadores e módulos podem diferir do aparelho real. Consulte o manual da revisão antes de intervir.','Illustrative simulation. Opening, fasteners and modules may differ. Check the exact service manual.','Simulation indicative. Vérifiez le manuel de la révision avant intervention.'):
    s('Sequência didática simplificada. Confira a revisão e as instruções oficiais.','Simplified sequence. Check revision and official instructions.','Séquence simplifiée. Vérifiez la révision et les instructions officielles.'),
    ' ',h('a',{href:source,target:'_blank',rel:'noopener noreferrer'},s('Fabricante ↗','Manufacturer ↗','Fabricant ↗'))),
    h('div',{class:'guideLayout'},h('section',null,canvas,layers(full.map(id=>[id,names[id]]),levels,paint),helpButton(m),
      h('div',{class:'rowline'},family&&h('label',null,s('Separação','Spread','Écart'),slider),button(s('Centralizar','Center','Centrer'),()=>view?.fit()),save)),
      h('section',null,reference(m),goalBox,h('div',{class:'rowline'},tabs),panel,steps)),
    h('div',{class:'rowline'},button(s('Explorar e praticar','Explore and practice','Explorer et pratiquer'),()=>{dialog.close();if(family)inspectSeries(m);else studies(study);}),
    button(s('Reiniciar guia','Restart guide','Recommencer'),()=>{
      if(confirm(s('Voltar ao aparelho montado?','Reset to assembled?','Revenir à l’appareil assemblé ?')))change(guideState(order));
    })));
  try{view=family?seriesScene(canvas,m):studyScene(canvas,study===0,()=>{});}
  catch{canvas.replaceWith(h('p',null,s('3D indisponível. Continue pela lista de etapas.','3D unavailable. Follow the step list.','3D indisponible. Suivez la liste.')));}
  if(view)canvas.after(cameraButton(()=>view.snapshot()));
  dialog.addEventListener('close',()=>view?.close());
  let previous=state;
  function change(next){
    if(next.count!==state.count)previous=state;
    state=next;
    try{localStorage.setItem(guideKey(m),JSON.stringify({goal:order.at(-1),count:state.count,reverse:state.reverse,time:Date.now()}));save.textContent=s('Salvo localmente','Saved locally','Enregistré ici');}
    catch{save.textContent=s('Sem salvamento local','Not saved','Non enregistré');}
    draw();
  }
  function paint(){
    if(family)view?.guide(slider.value/100,state.removed,state.target,state.reverse,follow,levels);
    else view?.update(state.target??(study===0?12:0),0,false,state.count,state.reverse,state.done,levels);
  }
  function draw(){
    const {progress,reverse,target,done}=state;
    const partial=order.length<full.length;
    picker.value=String(partial?order.length-1:-1);
    goalBox.hidden=reverse;
    Array.from(picker.options).forEach((opt,i)=>opt.disabled=i>0&&i<state.count);
    tabs.forEach((b,i)=>{b.classList.toggle('primary',reverse===!!i);b.setAttribute('aria-pressed',String(reverse===!!i));});
    const {verb,hint}=instruction(m,target,reverse);
    const back=button(s('Voltar uma etapa','Back one step','Étape précédente'),()=>change(guideState(order,{count:state.count+(reverse?1:-1),reverse})));
    back.disabled=!progress;
    const tray=full.map(id=>({
      name:names[id],out:state.removed.includes(id),was:previous.removed.includes(id),
      kind:study===1&&[5,9,15,17,23,24].includes(id)?'screw':
        (study===0&&id===9)||(study===1&&[6,7,10,11,12,13,14].includes(id))?'connector':'part'
    }));
    voice.commands(()=>{if(!done)change(advanceGuide(order,state));},()=>back.click());
    clear(panel,!done&&estimate(order.length-progress,order.length),h('progress',{max:order.length,value:progress}),h('small',null,progress,' / ',order.length,' · ',s('Concluídas','Completed','Terminées')),
      h('h3',{'aria-live':'polite'},done?(reverse?s('Montagem concluída','Reassembly complete','Remontage terminé'):partial?s('Peça retirada','Part removed','Pièce retirée')+' · '+names[order.at(-1)]:s('Desmontagem concluída','Disassembly complete','Démontage terminé')):verb+' · '+names[target]),
      !progress&&h('p',null,s('Comece com o aparelho desligado e sem cabos externos.','Power off and unplug external cables first.','Éteignez et débranchez les câbles externes.')),
      h('p',null,done?(reverse?s('Verifique se não sobraram peças ou cabos soltos antes do teste.','Check for leftover parts and loose cables before testing.','Vérifiez pièces et câbles avant le test.'):s('Agora siga a ordem de retorno.','Now follow the return sequence.','Suivez maintenant le remontage.')):hint),
      h('div',{class:'rowline'},done?button(direction[reverse?0:1],()=>tabs[reverse?0:1].click(),true):button(verb+' →',()=>change(advanceGuide(order,state)),true),back,trayButton(tray,done&&reverse)));
    panel.append(album(m,"study",target,names[target]),voice.step(...Array.from(panel.querySelectorAll("h3,p"),el=>el.textContent))??"");
    clear(steps,(reverse?[...order].reverse():order).map((id,i)=>h('li',{class:i<progress?'finished':i===progress?'active':''},i<progress?'✓ ':i+1+' · ',names[id])));
    steps.scrollTop=Math.max(0,(steps.querySelector('.active')?.offsetTop??steps.scrollHeight)-42);
    paint();
  }
  draw();
  if(initial!==null&&full.includes(initial)){
    picker.value=String(initial===full.at(-1)?-1:full.indexOf(initial));
    picker.dispatchEvent(new Event('change'));
  }
}
