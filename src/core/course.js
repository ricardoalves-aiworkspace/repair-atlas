import {cases} from './training.js';
export const component=['power','cpu','ram','ssd','battery','hdmi',null,'board','board','ram'];
export function course(rows){
  const passed=new Set(rows.filter(r=>r.score>=70).map(r=>r.id));
  const path=cases.filter(c=>component[c.id]).sort((a,b)=>a.level-b.level);
  return {path,done:path.filter(c=>passed.has(c.id)),next:path.find(c=>!passed.has(c.id))};
}
export function rotation(previous,current){
  const diff=current-previous;
  return Math.atan2(Math.sin(diff),Math.cos(diff));
}
