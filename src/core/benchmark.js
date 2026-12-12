import {options,faults} from './pc.js';
// Relative classroom model. Scores are dimensionless and never converted into FPS.
export function profile(p){
  return {
    cpu:[65,124,88,105][p.cpu],
    gpu:[68,153,215][p.gpu],
    ram:[16,32,32,64][p.ram],
    disk:[512,1000,2000][p.disk],
    vram:[6,12,16][p.gpu]
  };
}
export function workload({cpu,gpu,ram,vram},kind){
  const [graphics,memory,video]=[[.72,16,8],[.38,32,8],[.05,16,2]][kind];
  // Harmonic mean of rates with penalties only below the task's working set.
  return Math.round(1/((1-graphics)/cpu+graphics/gpu)*Math.min(1,ram/memory,vram/video));
}
export function delta(a,b){
  return a>0&&b>0?Math.round((b/a-1)*1000)/10:null;
}
export function prices(p){
  const costs={chassis:[180,350],board:[440,950,530],cpu:[550,1450,750,870],cooler:[90,250],ram:[240,620,430,1150],disk:[170,370,680],psu:[230,420,680],gpu:[850,2100,3700]};
  return Object.fromEntries(Object.entries(costs).map(([k,v])=>[k,v[p[k]]]));
}
export const total=p=>Object.values(prices(p)).reduce((a,b)=>a+b,0);
export const jobs=[{limit:3000,kind:2,min:65},{limit:6800,kind:0,min:138},{limit:10000,kind:1,min:145}];
export function qualifies(p,index){
  const {limit,kind,min}=jobs[index];
  return total(p)<=limit&&workload(profile(p),kind)>=min;
}
export function thermal(p,fan=65,water=false,tidy=false){
  const heat=[65,120,85,105][p.cpu];
  return Math.round(26+heat*(water?.35:p.cooler?.45:.64)*(1.35-fan/160)+(tidy?0:5));
}
// Same deterministic arithmetic loop on all devices, median of five timed samples.
export async function measure(){
  let value=17;
  const rates=[];
  for(let i=0;i<6;i++){
    await new Promise(resolve=>setTimeout(resolve,20));
    let batches=0;
    const start=performance.now();
    do{
      for(let j=0;j<50000;j++)value=Math.imul(value^value>>>13,1597334677)+13|0;
      batches++;
    }while(performance.now()-start<45);
    if(i)rates.push(batches*50/(performance.now()-start));
  }
  return {rate:Math.round(rates.sort((a,b)=>a-b)[2]),value};
}

export function suggestions(p,kind,budget){
  const base=workload(profile(p),kind);
  return ['cpu','ram','gpu'].flatMap(id=>options[id].map((name,i)=>{
    const candidate={...p,[id]:i},cost=prices(candidate)[id];
    const gain=workload(profile(candidate),kind)-base;
    if(gain<=0||cost>budget||faults(candidate).length)return null;
    return {id,name,gain,cost,parts:candidate};
  })).filter(Boolean).sort((a,b)=>b.gain/b.cost-a.gain/a.cost);
}
