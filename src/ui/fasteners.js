import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {say as s} from '../core/training.js';
import {tl} from '../i18n/index.js';

export function screwGroups(sim){
  const groups=new Map();
  for(const p of sim.model.parts){
    if(p.kind!=='screw'||!sim.exists(p.id))continue;
    const key=[p.frame,p.access,p.retains].join('/');
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(p);
  }
  return [...groups.values()];
}
const captive=p=>/captive/i.test(p.spec+' '+p.name.en);
export function stepCare(sim,step){
  const p=step?.id&&sim.part(step.id);
  if(!p)return null;
  let tip;
  if(p.kind==='screw'){
    tip=[p.spec,captive(p)?s('Cativo · fica preso à peça.','Captive · stays attached.','Vis imperdable · reste en place.'):
      step.kind==='in'?s('Confira o comprimento antes de apertar.','Check length before tightening.','Vérifiez la longueur avant serrage.'):
      s('Separe por posição no mapa.','Sort by position on the map.','Triez selon la position sur le plan.')].filter(Boolean).join(' · ');
  }else if(/battery/i.test(p.name.en))tip=s('Se a bateria estiver inchada, pare. Nunca dobre ou perfure.','Stop if swollen. Never bend or puncture the battery.','Arrêtez si la batterie est gonflée. Ne la pliez et ne la percez jamais.');
  else if(p.kind==='connector')tip=s('Confira a trava e a direção do encaixe. Evite puxar os fios.','Check latch and direction. Avoid pulling wires.','Vérifiez le verrou et le sens. Ne tirez pas les fils.');
  return tip?h('small',{class:'stepCare'},tip):null;
}

export function mapButton(sim,step){
  return h('button',{class:'btn',onclick:()=>showMap(sim,step?.id)},s('Mapa e ferramentas','Map and tools','Plan et outils'));
}
function showMap(sim,target){
  const groups=screwGroups(sim),all=groups.flat();
  const root=modal(s('Mapa de parafusos','Screw map','Plan des vis')+' · '+sim.model.name);
  const panel=h('div'),loose=all.filter(p=>sim.isOut(p.id));
  const count=group=>group.filter(p=>sim.isOut(p.id)).length;
  const picker=h('select',{style:'width:100%',onchange:()=>draw(groups[picker.selectedIndex]),
    'aria-label':s('Conjunto','Assembly','Ensemble')},groups.map((g,i)=>h('option',{value:String(i)},
    tl(sim.part(g[0].retains)?.name)||g[0].retains,' · ',count(g),'/',g.length)));
  const first=Math.max(0,groups.findIndex(g=>g.some(p=>p.id===target)));
  picker.selectedIndex=first;
  root.append(h('b',null,s('Ferramentas do modelo','Model tools','Outils du modèle')),h('p',null,tl(sim.model.tools)),
    h('p',null,s('Soltos ou retirados','Loose or removed','Desserrées ou retirées'),' · ',loose.length,' / ',all.length,
      ' · ',s('Cativos soltos','Loose captive screws','Vis imperdables desserrées'),' · ',loose.filter(captive).length),
    picker,panel,h('small',null,s('Vista esquemática do simulador. Confirme a posição e a ponta da chave no manual da revisão.','Simulator diagram. Verify position and driver in the revision manual.','Schéma du simulateur. Vérifiez la position et l’embout dans le manuel de la révision.')));
  function draw(group){
    const board=h('div',{class:'boltBoard'}),list=h('div',{class:'boltList'});
    const coords=k=>{
      const values=group.map(p=>p.pos[k]),min=Math.min(...values),span=Math.max(...values)-min;
      return values.map(v=>span?8+84*(v-min)/span:50);
    };
    const x=coords(0),y=coords(2);
    const select=i=>{
      for(const box of [board,list])Array.from(box.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
    };
    group.forEach((p,i)=>{
      const out=sim.isOut(p.id),label=tl(p.name);
      const pin=h('button',{title:label,'aria-label':label,style:'left:'+x[i]+'%;top:'+y[i]+'%',class:out?'loose':'',
        onclick:()=>{select(i);list.children[i].focus();}},i+1);
      board.append(pin);
      list.append(h('button',{onclick:()=>select(i)},h('b',null,i+1,' · ',label,p.id===target?' ◀':''),h('small',null,
        [p.spec,out?(captive(p)?s('Solto','Loose','Desserrée'):s('Retirado','Removed','Retirée')):s('Instalado','Installed','En place')].filter(Boolean).join(' · '))));
    });
    const bins=new Map();
    for(const p of group){
      const spec=p.spec||s('Medida não informada','Size unknown','Taille inconnue');
      if(!bins.has(spec))bins.set(spec,[]);
      bins.get(spec).push(p);
    }
    clear(panel,h('div',{class:'rowline'},Array.from(bins,([spec,items])=>h('div',{class:'card'},h('b',null,items.length,' × ',spec),
      h('p',null,s('Soltos','Loose','Desserrées'),' · ',count(items),' / ',items.length),items.map(p=>group.indexOf(p)+1).join(' · ')))),board,list);
    const current=group.findIndex(p=>p.id===target);
    select(current);
    if(current>=0)list.scrollTop=list.children[current].offsetTop;
  }
  if(groups.length)draw(groups[first]);
}
