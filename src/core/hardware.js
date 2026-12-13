// State for the virtual controls only. No host device APIs are called.
export const initialHardware=()=>({on:false,plug:true,screen:0,open:false,tray:false,paper:true,wifi:false,job:0,action:'',fault:false});
export const operations=['power','plug','display','restart','lid','wifi','network','mono','color','cancel','paper','ink','fault','nozzle','status','exit','volume'];
export function validHardware(state){
  return state&&['on','plug','open','tray','paper','wifi','fault'].every(k=>typeof state[k]==='boolean')&&
    Number.isInteger(state.screen)&&state.screen>=0&&state.screen<5&&Number.isInteger(state.job)&&state.job>=0&&state.job<=5&&
    (state.action===''||operations.includes(state.action));
}
export function operate(prev,action,battery=false){
  const s={...prev,action};
  if(action==='plug'){
    s.plug=!s.plug;
    if(!s.plug&&!battery){s.on=false;s.screen=s.job=0;}
  }else if(action==='lid')s.open=!s.open;
  else if(action==='exit')s.tray=!s.tray;
  else if(action==='paper')s.paper=!s.paper;
  else if(action==='fault'){s.fault=!s.fault;s.job=0;}
  else if(action==='power'){
    s.on=!s.on&&(s.plug||battery);
    s.job=s.screen=0;
  }else if(s.on){
    if(action==='restart')s.screen=0;
    if(action==='display')s.screen=(s.screen+1)%5;
    if(action==='wifi')s.wifi=!s.wifi;
    if(action==='cancel')s.job=0;
    if(['mono','color','network','nozzle'].includes(action)){
      s.job=!s.paper||s.open&&['mono','color'].includes(action)?0:s.fault?5:{mono:1,color:2,network:3,nozzle:4}[action];
    }
  }
  return s;
}
