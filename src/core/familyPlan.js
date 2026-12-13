import {guideOrder,guideId} from './deviceGuides.js';
import {Sim} from './sim.js';
import {Procedure} from './guide.js';
import {ITEMS} from '../data/items.js';

export const familyRoute=m=>'assistir/'+encodeURIComponent(guideId(m));
export function familyPlan(m,variant){
  if(!m.id){
    const order=guideOrder(m);
    return {steps:[...order,...order.slice().reverse()].map((id,i)=>({
      id,kind:i<order.length?'out':'in',count:Math.min(i,order.length*2-i)
    }))};
  }
  const sim=new Sim(m,ITEMS);
  if(variant)sim.reset(variant);
  const remove=m.parts.filter(p=>sim.isRemovable(p.id)).map(p=>p.id);
  const proc=new Procedure(sim,{remove,assemble:true});
  const steps=[];
  while(!proc.current().done&&steps.length<390){
    const {step}=proc.current();
    if(step.kind==='blocked')break;
    steps.push({...step,count:sim.undoStack.length});
    if(!proc.advance().ok)break;
  }
  const end=sim.undoStack.length;
  sim.seek(0);
  return {sim,steps,end};
}
