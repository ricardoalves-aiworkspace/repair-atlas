// A fictitious 5 V training board. DC readings are time averages.
// Oscillator output is a 50% duty square wave. Resistances are virtual
// point-to-ground readings on the unpowered board.
export const nodes=[
  {id:'TP1',part:'J1',x:78,y:150,volts:5,ohms:1200,temp:30},
  {id:'TP2',part:'U1',x:238,y:150,volts:3.3,ohms:330,temp:42},
  {id:'TP3',part:'Y1',x:418,y:78,volts:3.3,ohms:680,temp:34,hz:1000},
  {id:'TP4',part:'U2',x:566,y:192,volts:3.3,ohms:220,temp:39},
];
export const defects=['nominal','supply','oscillator','short'];
export function nextFault(pool,current,random=Math.random){
  const candidates=pool.filter(id=>id!==current);
  return candidates.length?candidates[Math.floor(random()*candidates.length)]:pool[0];
}
export function signal(fault,i,on){
  const node=nodes[i];
  let {volts,ohms,hz=0,temp}=node;
  if(fault==='supply'&&i>0){
    volts=0;hz=0;temp=i===1?76:26;
    if(i===1)ohms=Infinity;
  }
  if(fault==='oscillator'&&i===2){hz=0;volts=0;temp=26;}
  if(fault==='short'&&i===3){ohms=.4;volts=.1;temp=89;}
  if(!on){volts=0;temp=25;hz=0;}
  return {volts,hz,temp,ohms:on?null:ohms,dc:hz?volts/2:volts};
}
export function sample({volts,hz},ms){
  return !hz||((ms*hz/1000)%1)<.5?volts:0;
}
export function meterValue(reading,mode){
  if(mode==='V')return reading.dc.toFixed(2)+' V';
  if(reading.ohms===null)return null;
  if(mode==='Ω')return Number.isFinite(reading.ohms)?reading.ohms+' Ω':'OL';
  return reading.ohms<10?'● < 10 Ω':'○ ≥ 10 Ω';
}

export function thermal(load,fan,blocked){
  const flow=fan*(blocked ? .18:1);
  return {flow,temperature:Math.round(24+load*.86/(1+flow/55))};
}
export function quote(parts,hours,rate,price){
  if(![parts,hours,rate,price].every(v=>Number.isFinite(v)&&v>=0&&v<=1000000))return null;
  const cost=Math.round((parts+hours*rate)*100)/100;
  return {cost,profit:Math.round((price-cost)*100)/100};
}
