import {h} from './dom.js';
import {modal} from './workshop.js';
import {say as s} from '../core/training.js';
import {tl} from '../i18n/index.js';

const groups={
  part:()=>s('Peças removidas','Removed parts','Pièces retirées'),
  screw:()=>s('Parafusos soltos ou retirados','Loose or removed screws','Vis desserrées ou retirées'),
  connector:()=>s('Cabos desconectados','Disconnected cables','Câbles débranchés'),
  latch:()=>s('Travas abertas','Open latches','Verrous ouverts')
};
export function trayData(sim){
  const before=sim.undoStack.at(-1)?.state;
  return sim.model.parts.filter(p=>sim.exists(p.id)).map(p=>({
    name:tl(p.name),kind:p.kind in groups?p.kind:'part',
    out:sim.isOut(p.id),was:before?!!before.out[p.id]:sim.isOut(p.id)
  }));
}
const title=()=>s('Bandeja e inspeção','Tray and inspection','Plateau et contrôle');
export function inspection(sim,finished=false){
  const old=sim.undoStack.at(-1)?.state,now=sim.state;
  const changes=[];
  if(old){
    const diff=(a,b,yes,no)=>{if(a!==b)changes.push((a?yes:no)+' → '+(b?yes:no));};
    diff(old.flipped,now.flipped,s('Base para cima','Base up','Base en haut'),s('Posição de uso','Upright','Position normale'));
    diff(old.lidOpen,now.lidOpen,s('Tela aberta','Lid open','Écran ouvert'),s('Tela fechada','Lid closed','Écran fermé'));
    diff(old.power.on,now.power.on,s('Ligado','Power on','Allumé'),s('Desligado','Power off','Éteint'));
    diff(old.power.charger,now.power.charger,s('Carregador conectado','Charger connected','Chargeur branché'),s('Carregador desconectado','Charger unplugged','Chargeur débranché'));
  }
  return trayButton(trayData(sim),finished,changes);
}
export function trayButton(rows,finished=false,system=[]){
  const pending=rows.filter(p=>p.out);
  const changes=rows.filter(p=>p.out!==p.was);
  const ok=s('✓ Montagem virtual conferida','✓ Virtual assembly checked','✓ Montage virtuel vérifié');
  return h('button',{class:'btn',onclick:()=>{
    const root=modal(title());
    const status=(p,out)=>({
      screw:out?s('Solto','Loose','Desserrée'):s('Apertado','Tight','Serrée'),
      connector:out?s('Desconectado','Disconnected','Débranché'):s('Conectado','Connected','Branché'),
      latch:out?s('Aberta','Open','Ouvert'):s('Fechada','Closed','Fermé'),
      part:out?s('Retirada','Removed','Retirée'):s('Instalada','Installed','En place')
    })[p.kind];
    root.append(h('h3',null,pending.length?s('Pendências para remontar','Pending reassembly','À remonter')+' · '+pending.length:ok),
      h('p',null,s('A conferência cobre os itens da simulação. Antes de ligar o aparelho real, verifique cabos, fixações e ferramentas esquecidas.','This checks simulated items. Before powering on, inspect cables, fasteners and leftover tools.','Contrôle virtuel. Avant la mise sous tension, vérifiez les câbles, fixations et outils oubliés.')));
    if(changes.length||system.length)root.append(h('h4',null,s('Última etapa · antes → depois','Last step · before → after','Dernière étape · avant → après')),
      h('div',{class:'trayDelta'},system.map(line=>h('div',null,line)),changes.map(p=>h('div',null,h('b',null,p.name),h('div',null,status(p,p.was),' → ',status(p,p.out))))));
    for(const [kind,label] of Object.entries(groups)){
      const items=pending.filter(p=>p.kind===kind);
      if(items.length)root.append(h('details',{open:true,class:'trayGroup'},h('summary',null,label(),' · ',items.length),
        h('ol',null,items.map(p=>h('li',null,p.name)))));
    }
  }},finished&&!pending.length?ok:title()+' · '+pending.length);
}
