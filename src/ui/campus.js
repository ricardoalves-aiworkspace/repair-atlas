import {savedRepair} from '../core/repairProgress.js';
import {encyclopedia,atlasTitle,roadmap,pathTitle} from './tutor.js';
import {guide,guideTitle,moduleTips} from './learn.js';
import {blueprint,navIcon} from './blueprint.js';
import {instrumentTitle,instruments} from './instruments.js';
import {studiesTitle,studies} from './studies.js';
import {boardTitle,circuit,biosTitle,bios} from './bench.js';
import {roomTitle,classroom} from './classroom.js';
import {h,clear} from './dom.js';
import {say as s,cases,titles} from '../core/training.js';
import {tl,t} from '../i18n/index.js';
import {stats,shopStart,trade,cost} from '../core/campus.js';
import {academy,profile,labTitle,backup,backupTitle} from './academy.js';
import {modal} from './workshop.js';
import {electronics,damageLab} from './electronics.js';
import {library} from './library.js';

export const button=(name,onclick,cls='')=>h('button',{class:'btn '+cls,onclick},name);
const careerTitle=()=>s('Carreira','Career','Carrière');
const rankTitle=()=>s('Conquistas','Achievements','Succès');
const label=c=>tl(titles[c.type])+' · '+tl(c.symptom);
function ranking(){
  const root=modal(rankTitle());
  const {results,name}=profile();
  const rows=[...new Set([name,...results.map(r=>r.name)])].map(n=>({n,...stats(results.filter(r=>r.name===n))})).sort((a,b)=>b.xp-a.xp);
  const me=rows.find(r=>r.n===name);
  const goals=[[me.total>=1,s('Primeiro reparo','First repair','Première réparation')],[me.perfect,s('Sem erros','Flawless','Sans erreur')],
    [me.streak>=3,s('3 dias seguidos','3 days in a row','3 jours de suite')],[me.solved===cases.length,s('Todos os casos','All cases','Tous les cas')]];
  root.append(h('div',{class:'badges'},goals.map(([on,name])=>h('span',{class:on?'badge official':'badge plain'},on?'★ ':'☆ ',name))),
    h('h4',null,s('Ranking deste navegador','Browser leaderboard','Classement local')),
    h('ol',null,rows.map(r=>h('li',null,r.n||s('Visitante','Guest','Invité'),' · ',r.xp,' XP'))));
}

function career(sound){
  const root=modal(careerTitle());
  const key='atlas:shop:1:'+profile().name;
  let shop=shopStart();
  try{shop=JSON.parse(localStorage.getItem(key))||shop;}catch{}
  const clients=['Ada','Theo','Sam','Alex','Jules','Lou','Max','Kim','Ali'];
  const day=s('Dia','Day','Jour'), inventory=s('Kits em estoque','Kits in stock','Kits en stock');
  const note=h('p',{role:'status',class:'hint'});
  function act(type,id,value){
    const result=trade(shop,type,id,value);
    if(!result){note.textContent=s('Orçamento recusado. Revise a faixa de preço.','Quote declined. Check the price range.','Devis refusé. Vérifiez le prix.');return;}
    shop=result;note.textContent='';
    try{localStorage.setItem(key,JSON.stringify(shop));}catch{note.textContent=t('lab.unsaved');}
    draw();
  }
  function draw(){
    const o=shop.current;
    const grade=shop.orders.length>=8&&shop.reputation>=75?s('Especialista','Specialist','Spécialiste'):shop.orders.length>=3?s('Técnico','Technician','Technicien'):s('Aprendiz','Apprentice','Apprenti');
    clear(root,h('h2',null,'₡ ',shop.cash,' · ',day,' ',shop.day,' · ★ ',shop.reputation,'/100'),
      h('p',null,grade,' · ',s('Créditos virtuais. Atrasos custam 20% e 5 de reputação.','Virtual credits. Late jobs cost 20% and 5 reputation.','Crédits virtuels. Retard −20 % et −5 de réputation.')),
      note);
    if(!o){
      const mission=shop.orders.length<3?3:8;
      root.append(h('div',{class:'card'},h('b',null,s('Missão especial','Special mission','Mission spéciale')),
        h('p',null,s('Entregas','Deliveries','Livraisons'),' · ',shop.orders.length,' / ',mission,
          mission===8?' · ★ ≥75':'',shop.orders.length>=mission&&(mission===3||shop.reputation>=75)?' ✓':''),
        h('progress',{max:mission,value:Math.min(mission,shop.orders.length)})));
      root.append(h('h4',null,s('Ordens de serviço · orçamento','Service orders · quote','Interventions · devis')));
      for(let i=0;i<3;i++){
        const id=(shop.orders.length+i*3)%cases.length,price=cost(id);
        const input=h('input',{type:'number',min:price,max:price+100,value:price+60,'aria-label':clients[id]});
        root.append(h('div',{class:'card'},h('b',null,clients[id]+' · '+label(cases[id])),
          h('div',{class:'rowline'},'₡ '+price+' – '+(price+100),input,button(s('Enviar orçamento','Submit quote','Proposer'),()=>act('accept',id,+input.value)))));
      }
    }else{
      const id=o.id;
      root.append(h('h3',null,clients[id]+' · '+label(cases[id])),
        h('p',null,'₡ ',o.quote,' · ',s('Prazo','Due','Échéance'),' ',o.due),
        h('p',null,inventory,' · ',shop.stock[id]||0),
        o.ready?button(s('Entregar','Deliver','Livrer'),()=>act('deliver',id),'primary'):
        !shop.stock[id]?button(s('Comprar kit','Buy kit','Acheter le kit')+' · ₡ '+cost(id),()=>act('buy',id),'primary'):
        button(s('Executar reparo','Repair','Réparer')+' · ≥70/100',()=>{
          act('work',id);academy(sound,cases[id],score=>{if(score>=70)act('repair',id);});
        },'primary'));
    }
    root.append(h('h4',null,t('tab.history')),h('ol',null,[...shop.orders].reverse().map(r=>h('li',null,clients[r.id],' · ',label(cases[r.id]),' · ₡ ',r.paid,r.late?' −20%':''))));
  }
  draw();
}

export function campus(sound){
  const {results,name}=profile();
  const rows=results.filter(r=>r.name===name),me=stats(rows);
  const daily=cases[me.daily],progress=savedRepair(name,daily);
  const nav=h('div',{class:'campusNav'},
    button(labTitle(),()=>academy(sound)),button(studiesTitle(),studies),
    button(instrumentTitle(),instruments),button(boardTitle(),circuit),button(biosTitle(),bios),
    button(roomTitle(),()=>classroom(sound)),button(backupTitle(),backup),
    button(s('Eletrônica','Electronics','Électronique'),electronics),
    button(s('Danos','Damage','Dégâts'),()=>damageLab()),button(careerTitle(),()=>career(sound)),button(s('Biblioteca e editor','Library & editor','Bibliothèque et éditeur'),library),button(rankTitle(),ranking));
  const tips=moduleTips();
  Array.from(nav.children).forEach((b,i)=>{
    b.prepend(navIcon(i));
    b.addEventListener('click',()=>{
      const active=document.querySelector('dialog[open]:last-of-type');
      const body=active?.querySelector('.studioContent,.academyBody');
      if(body)body.before(h('div',{class:'moduleTip'},h('b',null,b.textContent+' · '),tips[i]));
    });
  });
  const hero=h('section',{class:'campusHero'},
    h('div',null,h('small',null,s('CENTRAL DE TREINAMENTO','TRAINING CENTER','ESPACE DE FORMATION')),
      h('h2',null,name?s('Olá, ','Hello, ','Bonjour, ')+name:s('Sua bancada','Your workbench','Votre établi')),
      h('div',{class:'courseLinks'},h('button',{class:'btn primary campusGuide',onclick:()=>guide(nav,()=>academy(sound,daily))},guideTitle()),
        button(pathTitle(),()=>roadmap(rows,c=>academy(sound,c))),button(atlasTitle(),()=>encyclopedia('power',c=>academy(sound,c)))),
      h('p',null,s('Nível ','Level ','Niveau '),me.level,' · ',me.xp,' XP · ',me.streak,me.streak===1?s(' dia de estudo',' study day',' jour d’étude'):s(' dias seguidos',' day streak',' jours de suite')),
      h('progress',{max:cases.length,value:me.solved,'aria-label':labTitle()}),
      h('div',null,me.solved,'/',cases.length,' · ',me.total,s(' reparos aprovados',' passed repairs',' réparations validées'))),
    blueprint(),
    h('div',{class:'daily'},h('small',null,s('DESAFIO DO DIA','DAILY CHALLENGE','DÉFI DU JOUR')),
      h('h3',null,label(daily)),h('p',null,daily.steps.length,s(' etapas · Abra, meça e repare no modelo 3D.',' steps · Open, measure and repair in 3D.',' étapes · Ouvrez, mesurez et réparez en 3D.')),button(progress?s('Retomar etapa ','Resume step ','Reprendre étape ')+(progress.index+1):me.dailyDone?s('Concluído ✓','Completed ✓','Terminé ✓'):s('Iniciar','Start','Commencer')+' · +50 XP',()=>academy(sound,daily)),
      h('div',null,s('Missão semanal · 3 casos distintos','Weekly mission · 3 distinct cases','Mission hebdomadaire · 3 cas distincts'),' · ',Math.min(me.weekly,3),'/3',me.weekly>=3?' ★':'')));
  const rail=h('details',{class:'rail',open:innerWidth>850},h('summary',null,t('ux.menu')),nav);
  return h('div',{class:'campus'},rail,hero);
}
