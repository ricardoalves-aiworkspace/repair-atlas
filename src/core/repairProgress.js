import {tools,evaluate} from './training.js';

export const repairKey=(name,id)=>'atlas:repair:1:'+JSON.stringify([name,id]);
export function targetsFor(step){
  if(['driver','pry','snap','tighten'].includes(step))return 4;
  return ['meter','sodimm'].includes(step)?2:1;
}
export function checkpoint(c,raw){
  try{
    const p=JSON.parse(raw);
    if(!p||p.plan!==c.steps.join('/')||!Number.isInteger(p.index)||!c.steps[p.index])return null;
    const step=c.steps[p.index];
    if(typeof p.active!=='boolean'||(p.active&&!tools[step]))return null;
    const count=targetsFor(step);
    if(!Array.isArray(p.hits)||(!p.active&&p.hits.length)||p.hits.length>=count||
      new Set(p.hits).size!==p.hits.length||!p.hits.every(i=>Number.isInteger(i)&&i>=0&&i<count))return null;
    if(!Array.isArray(p.misses)||!p.misses.every(m=>Number.isInteger(m.index)&&m.index>=0&&m.index<=p.index&&
      ['number','string'].includes(typeof m.choice)&&!evaluate(c,m.index,m.choice)))return null;
    return p;
  }catch{return null;}
}
export function savedRepair(name,c){
  try{return checkpoint(c,localStorage.getItem(repairKey(name,c.id)));}catch{return null;}
}
