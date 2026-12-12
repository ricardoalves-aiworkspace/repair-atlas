import {gpuFPS,gameTests} from './references.js';
export const resolutions=['1080p','1440p','4K'];
export function reference(model,game,index){
  return (game?gameTests[model]?.[1][game]:gpuFPS[model])?.[index]??null;
}
export function diagnose({fps,lower,load,target}){
  if(!(fps>0))return 'unknown';
  if(target>0&&fps>=target)return 'met';
  if(!(lower>=fps&&load>0&&load<=100))return 'unknown';
  if(load>=95&&lower>=fps*1.15)return 'gpu';
  if(load<90&&lower<=fps*1.05)return 'cpu';
  return 'mixed';
}
export function quote(a,b,cost){
  return a>0&&b>a&&cost>0?Math.round(cost/(b-a)*100)/100:null;
}
export function socket(model){
  if(model.startsWith('Ryzen'))return 'AM5';
  return model.startsWith('Core Ultra')?'LGA1851':'LGA1700';
}
