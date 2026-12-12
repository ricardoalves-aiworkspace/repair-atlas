import {MODELS} from '../data/catalog.js';
import {series} from '../data/series.js';
import {itemsForSlot} from '../data/items.js';
export const category=m=>m.type==='gaming'?'laptop':m.type==='handheld'?'console':m.type||(m.system?.form==='tablet'?'tablet':'laptop');
export const level=m=>m.parts?3:m.type==='gaming'||m.type==='phone'||m.type==='console'?2:1;
export const extras=[{name:'Raspberry Pi 5',type:'mini'},{name:'Framework Laptop 13 DIY Intel',type:'laptop'}];
export const devices=[...MODELS,...extras,...series];
export function compatible(model){
  return [...new Set((model.parts||[]).flatMap(p=>p.slot?itemsForSlot(p.slot.type,model.id).filter(i=>i.status==='official'&&i.models?.includes(model.id)):[]))];
}
export const sequence=[4,2,3,1,1,3,2,4];
export function assess(step,errors,id){
  return id===sequence[step]?{step:step+1,errors}:{step,errors:errors+1};
}
