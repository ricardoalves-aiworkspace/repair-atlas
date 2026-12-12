// Educational component families. Ratings and benchmark units are simulated.
export const options={
  chassis:['mATX · 270 mm','ATX · 360 mm'],
  board:['AM4 · mATX · DDR4','AM5 · ATX · DDR5','LGA1700 · mATX · DDR4'],
  cpu:['AM4 · 6C · 65 W','AM5 · 8C · 120 W','LGA1700 · 6C · 85 W','AM4 · 8C · 105 W'],
  cooler:['Universal · 95 W','Universal · 180 W'],
  ram:['DDR4 · 2 × 8 GB','DDR5 · 2 × 16 GB','DDR4 · 2 × 16 GB','DDR5 · 4 × 16 GB'],
  disk:['SATA · 512 GB','NVMe · 1 TB','NVMe · 2 TB'],
  psu:['400 W · 1 × PCIe','650 W · 2 × PCIe','850 W · 2 × PCIe'],
  gpu:['PCIe · 6 GB · 120 W · 220 mm','PCIe · 12 GB · 240 W · 260 mm','PCIe · 16 GB · 330 W · 320 mm']
};
export const presets=[[0,0,0,0,0,0,0,0],[1,1,1,1,1,1,1,1],[1,1,1,1,3,2,2,2]];
export function fresh(index=0){
  return {parts:Object.fromEntries(Object.keys(options).map((id,i)=>[id,presets[index][i]])),installed:[],phase:'off',previous:null,os:false};
}
export function plan(p){
  return ['chassis','posts','board','cpu','paste','cooler','ram','disk','psu','gpu','atx','eps','fan','front',
    ...(p.disk===0?['sata','power']:[]),'pci',...(p.gpu?['pci2']:[]),'panel','monitor','ac'];
}
export function metrics(p){
  const watts=55+[65,120,85,105][p.cpu]+[120,240,330][p.gpu];
  const capacity=[400,650,850][p.psu];
  const score=[65,124,88,105][p.cpu]+[68,153,215][p.gpu]+[15,34,23,45][p.ram]+[6,16,21][p.disk];
  return {watts,capacity,score};
}
export function faults(p){
  const {watts,capacity}=metrics(p);
  return [
    !p.chassis&&p.board===1&&'board',
    p.board!==[0,1,2,0][p.cpu]&&'cpu',
    !p.cooler&&[1,3].includes(p.cpu)&&'cooler',
    (p.board===1)!==!!(p.ram%2)&&'ram',
    !p.chassis&&p.gpu===2&&'gpu',
    p.psu===0&&p.gpu>0&&'pci2',
    watts>capacity&&'psu'
  ].filter(Boolean);
}
const dependents={
  chassis:['posts','psu','panel'],posts:['board'],board:['cpu','ram','disk','gpu','atx','eps','front'],
  cpu:['paste'],paste:['cooler'],cooler:['fan'],psu:['atx','eps','power','pci','pci2','ac'],
  disk:['sata','power'],gpu:['pci','pci2','monitor']
};
export function detach(state,id){
  if(state.phase!=='off')return state;
  const removed=new Set(['panel','ac']);
  function drop(part){
    removed.add(part);
    for(const child of dependents[part]||[])drop(child);
  }
  drop(id);
  return {...state,installed:state.installed.filter(k=>!removed.has(k))};
}
export function swap(state,id,index){
  if(state.phase!=='off'||!options[id]?.[index]||state.parts[id]===index)return state;
  const next=state.installed.includes(id)?detach(state,id):state;
  return {...next,parts:{...next.parts,[id]:index},os:id==='disk'?false:state.os};
}
export function remaining(state){
  return plan(state.parts).filter(k=>!state.installed.includes(k));
}
export function install(state,id){
  if(state.phase!=='off'||faults(state.parts).length||remaining(state)[0]!==id)return state;
  return {...state,installed:[...state.installed,id]};
}
export function boot(state){
  if(state.phase!=='off')return {...state,phase:'off'};
  if(faults(state.parts).length||remaining(state).length)return state;
  return {...state,phase:'post'};
}
export function advance(state){
  const phase={post:'uefi',uefi:state.os?'running':'setup',setup:'running'}[state.phase];
  return phase?{...state,phase,os:state.os||phase==='running'}:state;
}
export function restore(saved){
  if(!saved||!Object.keys(options).every(k=>Number.isInteger(saved.parts?.[k])&&options[k][saved.parts[k]])||
    !Array.isArray(saved.installed)||!saved.installed.every(k=>plan(saved.parts).includes(k))||
    !['off','post','uefi','setup','running'].includes(saved.phase))return fresh();
  if(saved.phase!=='off'&&(remaining(saved).length||faults(saved.parts).length))return fresh();
  return saved;
}

export function needed(state,id){
  const order=plan(state.parts);
  const required=id==='panel'?order.slice(0,-3):id==='ac'?['panel','monitor']:
    Object.keys(dependents).filter(k=>dependents[k].includes(id));
  return required.filter(k=>!state.installed.includes(k));
}
export function place(state,id){
  if(state.phase!=='off'||faults(state.parts).length||!remaining(state).includes(id)||needed(state,id).length)return state;
  return {...state,installed:[...state.installed,id]};
}
