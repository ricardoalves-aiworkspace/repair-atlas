import { cases } from './training.js';

// Turn local calendar dates into consecutive integers, including across DST changes.
export function day(at=Date.now()){
  const d=new Date(at);
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
}
function dailyCase(today){
  // Preserve historical daily bonuses. From Dec 13 the laptop fills the deferred printer slot.
  const id=today%9;
  if(cases[id].type!=='printer')return id;
  return today>=Date.UTC(2026,11,13)/86400000?9:4;
}
export function stats(rows,today=day()){
  const pass=rows.filter(r=>r.score>=70);
  const dates=new Set(pass.map(r=>day(r.at)));
  let streak=0;
  for(let n=dates.has(today)?today:today-1; dates.has(n); n--)streak++;
  const week=today-(today+3)%7;
  const weekly=new Set(pass.filter(r=>day(r.at)>=week && day(r.at)<=today).map(r=>r.id)).size;
  const daily=dailyCase(today);
  const dailyDone=pass.some(r=>r.id===daily&&day(r.at)===today);
  const solved=new Set(pass.map(r=>r.id)).size;
  const perfect=pass.some(r=>r.score===100);
  const bonus=new Set(pass.filter(r=>dailyCase(day(r.at))===r.id).map(r=>day(r.at))).size;
  const xp=pass.reduce((n,r)=>n+r.score,0)+bonus*50;
  return {xp,streak,level:1+Math.floor(xp/300),daily,dailyDone,weekly,solved,perfect,total:pass.length};
}
export const shopStart=()=>({cash:500,day:1,reputation:50,stock:{},orders:[],current:null});
export const cost=id=>40+cases[id].level*20+(id%3)*10;
export function trade(shop,action,id,quote){
  const next=structuredClone(shop),order=next.current;
  const price=cost(id);
  if(action==='accept'&&!order&&Number.isInteger(quote)&&quote>=price&&quote<=price+100){
    next.current={id,quote,due:shop.day+3,ready:false};
  }else if(action==='buy'&&next.cash>=price){
    next.cash-=price;next.stock[id]=(next.stock[id]||0)+1;next.day++;
  }else if(action==='work'&&order?.id===id&&!order.ready){
    next.day++;
  }else if(action==='repair'&&order?.id===id&&!order.ready&&next.stock[id]>0){
    next.stock[id]--;order.ready=true;
  }else if(action==='deliver'&&order?.ready&&id===order.id){
    const late=next.day>order.due;
    const paid=late?Math.round(order.quote*.8):order.quote;
    next.cash+=paid;next.reputation=Math.min(100,Math.max(0,next.reputation+(late?-5:5)));
    next.orders.push({...order,paid,late});next.current=null;next.day++;
  }else return null;
  return next;
}

// Resistors along a single series path. Power off disconnects the source.
export function measure({r1,r2,power,a,b,mode}){
  const total=r1+r2;
  const current=power?5/total:0;
  const readings=[5,current*r2,0,0];
  let value;
  if(mode==='V')value=power?readings[a]-readings[b]:0;
  else if(power)value=null;
  else {
    const ohms=[r1,r2,0].slice(Math.min(a,b),Math.max(a,b)).reduce((x,y)=>x+y,0);
    value=mode==='Ω'?ohms:ohms<30;
  }
  return {value,heat:[r1,r2].map(r=>isFinite(r)?Math.round(24+current*current*r*600):24)};
}
export function validParts(parts){
  return Array.isArray(parts)&&parts.length>0&&parts.length<=100&&parts.every((p,i)=>
    typeof p?.name==='string'&&p.name.trim()&&p.name.length<=100&&typeof p.note==='string'&&p.note.length<=500&&
    Array.isArray(p.before)&&p.before.every(j=>Number.isInteger(j)&&j>=0&&j<i));
}
