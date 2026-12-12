import {cases} from './training.js';

// A portable history includes just one learner. Do not restore arbitrary storage keys.
export function historyFile({name,results}){
  return {format:'atlas-history-1',name,results:results.filter(r=>r.name===name).map(({id,at,score})=>({id,at,score}))};
}
export function mergeHistory(profile,file){
  if(file?.format!=='atlas-history-1'||typeof file.name!=='string'||file.name.length>60||
    !Array.isArray(file.results)||file.results.length>10000)throw Error();
  const results=[...profile.results],name=file.name.trim();
  const seen=new Set(results.filter(r=>r.name===name).map(r=>r.id+'-'+r.at));
  for(const {id,at,score} of file.results){
    if(!Number.isInteger(id)||!cases[id]||!Number.isSafeInteger(at)||at<=0||at>Date.now()+86400000||
      !Number.isInteger(score)||score<0||score>100)throw Error();
    const key=id+'-'+at;
    if(!seen.has(key))results.push({name,id,at,score});
    seen.add(key);
  }
  return {...profile,name,results:results.sort((a,b)=>a.at-b.at)};
}
