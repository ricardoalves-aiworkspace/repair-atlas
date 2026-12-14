import {pcTitle,pcBuilder} from './pc.js';
import {exercise,assess} from '../core/directory.js';
import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import {thermal,quote} from '../core/signals.js';
import {modal} from './workshop.js';
import {seriesScene} from '../engine/series.js';
import {MODELS} from '../data/catalog.js';
import {series} from '../data/series.js';
export const title=m=>m.brand+' '+m.name+' · '+m.code;
const btn=(label,onclick)=>h('button',{class:'btn',onclick},label);
const range=(value,max=100)=>h('input',{type:'range',min:0,max,value});
export function inspectSeries(item){
  const root=modal(title(item)),phone=['phone','tablet'].includes(item.type),compact=['mini','console'].includes(item.type);
  const tower=item.type==='desktop',sequence=exercise(item);
  const canvas=h('canvas',{class:'practice3d'});
  const parts=[s('Base','Base','Base'),s('Placa','Board','Carte'),compact||tower?s('Armazenamento','Storage','Stockage'):s('Bateria','Battery','Batterie'),
    phone?s('Câmeras','Cameras','Caméras'):s('Refrigeração','Cooling','Refroidissement'),s('Tampa','Cover','Capot')];
  if(item.shell==='sl15')parts.splice(0,5,'Base','Tela','Teclado','SSD removível','Pés e fixadores');
  if(tower){
    parts[4]=s('Painel lateral','Side panel','Panneau latéral');
    parts.push('RAM',s('Fonte','Power supply','Alimentation'));
    if(item.layout!=='office')parts.push('GPU');
  }
  const spread=range(45),load=range(65),fan=range(55),blocked=h('input',{type:'checkbox'});
  const damage=h('select',{'aria-label':s('Danos','Damage','Dégâts')},[
    s('Normal','Normal','Normal'),s('Líquido','Liquid','Liquide'),s('Oxidação','Corrosion','Oxydation'),s('Queda','Drop','Chute')
  ].map(n=>h('option',null,n)));
  const output=h('output'),rack=h('div',{class:'rowline'}),hidden=new Set([4]);
  const status=h('p',{role:'status'}),remedy=btn(s('Simular reparo','Simulate repair','Simuler la réparation'),()=>{
    if(!damage.selectedIndex)return;
    if(!hidden.has(4)||!hidden.has(2)){status.textContent=s('Retire os módulos 5 e 3 na simulação.','Remove modules 5 and 3 first.','Retirez les modules 5 et 3.');return;}
    damage.selectedIndex=0;status.textContent='✓';draw();
  });
  let exam=null;
  const progress=h('div',{class:'card',hidden:true});
  const start=btn(s('Avaliação prática','Practical assessment','Épreuve pratique'),()=>{
    exam={step:0,errors:0};hidden.clear();damage.selectedIndex=0;damage.disabled=true;
    status.textContent='';spread.value=65;progress.hidden=false;start.hidden=true;draw();
  });
  function toggle(i){
    if(exam){
      const next=assess(exam.step,exam.errors,i,sequence);
      if(next.errors!==exam.errors){exam=next;draw();return;}
      exam=next;
    }
    if(hidden.has(i))hidden.delete(i);else hidden.add(i);
    draw();
  }
  function report(){
    if(!exam)return;
    const {step,errors}=exam,score=Math.max(0,100-errors*10);
    const action=step<sequence.length/2?s('Retirar','Remove','Retirer'):s('Reinstalar','Reinstall','Remonter');
    clear(progress,h('b',null,step,' / ',sequence.length,' · ',score,' / 100'),h('progress',{max:sequence.length,value:step}),
      h('p',null,s('Desmonte e remonte. Cada erro custa 10 pontos. Mínimo de 70.','Disassemble and rebuild. Each error costs 10 points. Pass at 70.','Démontez puis remontez. Chaque erreur coûte 10 points. Minimum 70.')),
      step<sequence.length&&h('p',null,action,' · ',parts[sequence[step]]),
      btn(s('Sair','Exit','Quitter'),()=>{exam=null;damage.disabled=false;progress.hidden=true;start.hidden=false;draw();}));
    if(step===sequence.length){
      if(score<70){progress.append(btn(s('Tentar novamente','Retry','Réessayer'),()=>start.click()));return;}
      const name=h('input',{maxLength:60,placeholder:s('Nome','Name','Nom')});
      progress.append(name,btn(s('Certificado local','Local certificate','Certificat local'),()=>{
        if(!name.value.trim()){name.focus();return;}
        const page=h('section',{id:'printAtlas'},h('h1',null,'Repair Atlas · '+s('Avaliação prática','Practical assessment','Épreuve pratique')),
          h('h2',null,name.value.trim()),h('p',null,title(item),' · ',score,' / 100 · ',new Date().toLocaleDateString()),
          s('Simulação didática sem acreditação profissional.','Educational simulation without accreditation.','Simulation sans accréditation.'));
        document.body.append(page);try{window.print();}finally{page.remove();}
      }));
    }
  }
  root.append(h('p',null,item.size==='—'?'':item.size+'″ · ',s('Estudo por família. Posições, danos e temperaturas ilustrativos.','Family study. Illustrative positions, damage and temperatures.','Étude par famille. Positions, dégâts et températures indicatifs.')),
    tower&&btn(pcTitle(),()=>{root.closest('dialog').close();pcBuilder();}),start,progress,canvas,h('div',{class:'rowline'},h('label',null,s('Separação','Spread','Écart'),spread),damage,remedy),status,
    h('h4',null,s('Peças e bandejas · toque para alternar','Parts and trays · tap to toggle','Pièces et bacs · toucher pour alterner')),rack,
    h('div',{class:'rowline'},h('label',null,s('Carga','Load','Charge'),load),
      !phone&&h('label',null,s('Ventoinha','Fan','Ventilateur'),fan),
      !phone&&h('label',null,blocked,s('Obstrução','Obstruction','Obstruction')),output),
    h('div',{class:'rowline'},btn(s('Ordem de serviço','Work order','Intervention'),()=>orders(item)),
      h('a',{href:item.url,target:'_blank',rel:'noopener noreferrer'},item.brand+' ↗')));
  let view;
  try{view=seriesScene(canvas,item);}catch{canvas.replaceWith('WebGL 2 '+s('indisponível','unavailable','indisponible'));}
  function draw(){
    report();
    const {temperature,flow}=thermal(hidden.has(tower?6:2)||hidden.has(1)||damage.selectedIndex===1?0:+load.value,
      phone||hidden.has(3)?0:+fan.value,blocked.checked);
    output.textContent=temperature+' °C'+(phone?'':' · '+s('Fluxo','Flow','Flux')+' '+Math.round(flow)+'%');
    output.style.color=temperature>=75?'var(--bad)':'var(--accent)';
    view?.update(spread.value/100,hidden,damage.selectedIndex,temperature);
    remedy.disabled=!damage.selectedIndex;
    clear(rack,parts.map((name,i)=>btn((hidden.has(i)?'▤ '+(i+1)+' · ':'✓ '+(i+1)+' · ')+name,()=>{
      if(exam?.step!==sequence.length)toggle(i);
    })));
  }
  damage.onchange=()=>{
    status.textContent=['',s('Placa molhada · carga suspensa','Wet board · load suspended','Carte mouillée · charge suspendue'),
      s('Oxidação na placa','Board corrosion','Corrosion de la carte'),s('Tampa desalinhada','Cover misaligned','Capot décalé')][damage.selectedIndex];
    hidden.delete(damage.selectedIndex===3?4:1);draw();
  };
  for(const input of [spread,load,fan,blocked])input.oninput=draw;
  root.closest('dialog').addEventListener('close',()=>view?.close());draw();
}
export function orders(item=series[0]){
  const root=modal(s('Oficina profissional','Repair shop','Atelier'));
  const key='atlas:orders:1',list=h('div'),note=h('p',{role:'status'});
  let rows=[];
  try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))rows=saved;}catch{}
  const customer=h('input',{required:true,maxLength:60}),date=h('input',{type:'date',required:true});
  const model=h('select',null,series.map(m=>h('option',{selected:item===m},title(m))),
    [...MODELS.map(m=>m.manufacturer+' '+m.name),'Raspberry Pi 5','Framework Laptop 13'].map(name=>h('option',null,name)));
  const amounts=[80,2,45,220].map(value=>h('input',{type:'number',required:true,min:0,max:1000000,step:.01,value}));
  const result=h('output');
  const labels=[s('Cliente','Customer','Client'),s('Prazo','Due','Échéance'),s('Modelo','Model','Modèle'),s('Peças','Parts','Pièces'),
    s('Horas','Hours','Heures'),s('Custo/h','Cost/h','Coût/h'),s('Preço','Price','Prix')];
  const fields=[customer,date,model,...amounts];
  const form=h('form',{class:'orderForm'},fields.map((el,i)=>h('label',null,labels[i],el)),result,
    h('button',{class:'btn primary'},s('Criar ordem','Create order','Créer')));
  const totals=({cost,profit})=>s('Custo','Cost','Coût')+' '+cost.toFixed(2)+' · '+s('Lucro','Profit','Profit')+' '+profit.toFixed(2);
  const calc=()=>quote(...amounts.map(el=>el.valueAsNumber));
  form.oninput=()=>{const value=calc();result.textContent=value?totals(value):'—';};
  function save(next){
    try{localStorage.setItem(key,JSON.stringify(next));rows=next;draw();return true;}
    catch{note.textContent=s('Falha ao salvar','Save failed','Échec');return false;}
  }
  function draw(){
    const stages=[s('Orçamento','Quote','Devis'),s('Em reparo','In repair','Réparation'),s('Entregue','Delivered','Livré')];
    clear(list,rows.map((r,i)=>h('div',{class:'card'},h('b',null,'#',rows.length-i,' · ',r.client,' · ',r.model),
      h('p',null,r.due,' · ',stages[r.stage],' · ',totals(r)),
      h('small',null,r.amounts.map((n,j)=>labels[j+3]+' '+n).join(' · ')),
      r.stage<2&&btn('→ '+stages[r.stage+1],()=>save(rows.map(x=>x===r?{...x,stage:x.stage+1}:x))))));
  }
  form.onsubmit=e=>{
    e.preventDefault();const q=calc();
    if(q&&customer.value.trim()&&save([{client:customer.value.trim(),due:date.value,model:model.value,amounts:amounts.map(x=>x.valueAsNumber),stage:0,...q},...rows]))customer.value='';
  };
  root.append(h('p',null,s('Ordens locais neste navegador. Use apelidos e uma única moeda.','Local orders. Use aliases and one currency.','Ordres locaux. Utilisez des alias et une seule devise.')),form,note,list);
  form.oninput();draw();
}
