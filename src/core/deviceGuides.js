import {Procedure} from './guide.js';
import {Sim} from './sim.js';
import {searchCatalog} from '../data/catalog.js';
import {series} from '../data/series.js';
import {category,exercise,extras} from './directory.js';
import {sequence} from './disassembly.js';

const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export const guideId=m=>m.id||[m.brand,m.name,m.code].filter(Boolean).join('|');
export const guideKey=m=>'atlas:guide:1:'+guideId(m);
export function findDevices(query){
  query=query.replace(/^\s*(?:(?:n[úu]mero do modelo|modelo|model number|model|modèle|numéro du modèle)\s*[:#]?\s+)/i,'').trim();
  // Samsung dual SIM labels append /DS to the base model.
  query=query.replace(/(SM[- ]?[a-z0-9]+)\/DS\b/i,'$1');
  const words=query.trim().split(/\s+/).map(normalize).filter(Boolean);
  const laptop=/\b(notebook|laptop)\b/i;
  const hits=laptop.test(query)?searchCatalog(query.replace(/\b(notebook|laptop)\b/ig,'')).filter(({model})=>category(model)==='laptop'):searchCatalog(query);
  for(const model of [...extras,...series]){
    const aliases={laptop:'notebook laptop',console:'videogame console',desktop:'pc desktop torre',phone:'smartphone celular',mini:'mini pc'};
    const key=normalize([model.brand,model.name,model.code,aliases[category(model)]||category(model),model===extras[1]?'11 12 DIY':''].join(' '));
    if(words.every(w=>key.includes(w)))hits.push({model,variant:null});
  }
  const generation=query.match(/surface[ _-]*laptop[ _-]*([34])\b/i);
  return generation?hits.filter(({model})=>model.name.startsWith('Surface Laptop '+generation[1]+' ')):hits;
}
export function guideOrder(model){
  const i=extras.indexOf(model);
  if(i>=0)return sequence(i===0);
  if(!series.includes(model))throw new Error('Use Procedure for a detailed simulator');
  const cycle=exercise(model);
  return cycle.slice(0,cycle.length/2);
}
export function guideState(order,saved){
  const count=Number.isInteger(saved?.count)&&saved.count>=0&&saved.count<=order.length?saved.count:0;
  const reverse=!!saved?.reverse;
  return {count,reverse,target:order[reverse?count-1:count],done:reverse?count===0:count===order.length,
    removed:order.slice(0,count),progress:reverse?order.length-count:count};
}
export function advanceGuide(order,state){
  return guideState(order,{count:state.count+(state.done?0:state.reverse?-1:1),reverse:state.reverse});
}

// Prepare a separate simulated teardown before changing the visible workbench.
export function prepareAssembly(sim){
  const copy=new Sim(sim.model,sim.items);
  copy.state=structuredClone(sim.state);
  const remove=sim.model.parts.filter(p=>copy.isRemovable(p.id)).map(p=>p.id);
  const procedure=new Procedure(copy,{remove});
  procedure.runAll();
  if(!procedure.current().done||!copy.isFullyTornDown())return false;
  sim.commit({type:'prepareAssembly'},()=>{sim.state=copy.state;});
  return true;
}

// Simplified scenes represent a fixed stack, so only stop at a layer that
// hasn't already been passed. Never silently reinstall removed modules.
export function goalOrder(full,goal,count=0){
  const end=full.indexOf(goal)+1;
  return end && end>=count ? full.slice(0,end) : full;
}

export function issueSearch(query){
 const terms=query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const rules=[
   ['fan',/esquentando|aquecendo|superaquece|muito quente|overheating|ventoinha|barulho|surchauffe/],
   ['charging',/nao carrega|sem carga|not charging|ne charge pas/],
   ['battery',/bateria|battery|batterie/],['screen',/tela|screen|ecran/],
   ['speaker',/sem som|no sound|alto falante/],['power',/nao liga|won.t turn on/],
   ['storage',/ssd|disco cheio/]
 ];
 for(const [kind,re] of rules)if(re.test(terms)){
   const model=terms.replace(re,' ').replace(/\b(meu|minha|esta|o|a|do|da|de|com|problema|trocar|troca|quebrada|trincada|fraca|descarregando|rapido|my|is|the|mon|du|no|na)\b/g,' ').replace(/[?!,]/g,' ').trim();
   return {kind,hits:findDevices(model)};
 }
 return {hits:findDevices(query)};
}
