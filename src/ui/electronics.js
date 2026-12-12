import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import {measure} from '../core/campus.js';
import {modal} from './workshop.js';

const btn=(label,onclick,cls='')=>h('button',{class:'btn '+cls,onclick},label);

export function electronics(){
  const root=modal(s('Laboratório de eletrônica','Electronics lab','Laboratoire électronique'));
  const model={r1:100,r2:10,power:true,a:1,b:2,mode:'V'};
  let probe='a',thermal=false,part='r2',diagram=false;
  const board=h('div',{class:'circuit'});
  const reading=h('div',{class:'reading',role:'status'});
  const actions=h('div',{class:'rowline'});
  const details=h('div',{class:'card'});
  const names=['5 V','OUT','GND','GND 2'];
  const pads=[10,42,74,91];
  const tips=['a','b'].map(k=>h('button',{class:'tipPin '+k,'aria-label':k==='a'?s('Vermelha','Red','Rouge'):s('Preta','Black','Noire'),
    onclick:()=>{probe=k;draw();}},k==='a'?'+':'−'));
  function place(i){
    model[probe]=i;
    probe=probe==='a'?'b':'a';
    draw();
  }
  tips.forEach((tip,i)=>{
    tip.onpointerdown=e=>{probe=i?'b':'a';tip.setPointerCapture(e.pointerId);};
    tip.onpointermove=e=>{
      if(!tip.hasPointerCapture(e.pointerId))return;
      const r=board.getBoundingClientRect();
      tip.style.left=Math.min(96,Math.max(4,(e.clientX-r.left)/r.width*100))+'%';
      tip.style.top=Math.min(90,Math.max(10,(e.clientY-r.top)/r.height*100))+'%';
    };
    tip.onpointerup=e=>{
      const r=board.getBoundingClientRect(),x=(e.clientX-r.left)*100/r.width;
      const closest=pads.reduce((a,b)=>Math.abs(x-a)<Math.abs(x-b)?a:b);
      if(Math.abs(e.clientY-r.top-r.height/2)<45)place(pads.indexOf(closest));else draw();
    };
    tip.onpointercancel=()=>draw();
  });
  const elements=['r1','r2'].map((key,i)=>h('button',{class:'smd',style:'left:'+(26+32*i)+'%',onclick:()=>{part=key;draw();}}));
  board.append(h('div',{class:'trace'}),...elements,...pads.map((x,i)=>h('button',{class:'pad',style:'left:'+x+'%',onclick:()=>place(i)},names[i])),...tips);
  function draw(){
    const {value,heat}=measure(model);
    board.classList.toggle('schematic',diagram);
    tips.forEach((node,i)=>{
      const k=i?'b':'a';
      node.style.left=pads[model[k]]+'%';node.style.top=i?'78%':'22%';
      node.classList.toggle('active',probe===k);
    });
    elements.forEach((node,i)=>{
      const r=model['r'+(i+1)];
      node.style.background=thermal?'hsl('+Math.max(0,220-(heat[i]-24)*3)+' 78% 35%)':'';
      node.setAttribute('aria-pressed',String(part==='r'+(i+1)));
      node.textContent='R'+(i+1)+' · '+(thermal?heat[i]+'°C':!isFinite(r)?'—':diagram?r+' Ω':r===100?'101':'100');
    });
    reading.textContent=names[model.a]+' − '+names[model.b]+'   |   '+(value===null?s('Desligue a fonte virtual','Turn off virtual supply','Coupez la source virtuelle'):
      typeof value==='boolean'?(value?s('Continuidade','Continuity','Continuité'):'OL'):isFinite(value)?value.toFixed(2)+' '+model.mode:'OL');
    clear(actions,btn(model.power?'5 V · ON':'5 V · OFF',()=>{model.power=!model.power;draw();},model.power?'primary':''),
      ['V','Ω','⁀'].map((m,i)=>btn(i===2?s('Continuidade','Continuity','Continuité'):m,()=>{model.mode=m;draw();},model.mode===m?'primary':'')),
      btn(s('Térmica','Thermal','Thermique'),()=>{thermal=!thermal;draw();},thermal?'primary':''),
      btn(s('Esquema','Schematic','Schéma'),()=>{diagram=!diagram;draw();},diagram?'primary':''));
    clear(details,h('b',null,part.toUpperCase(),' · SMD · ',isFinite(model[part])?model[part]+' Ω':'OL'),
      h('p',null,s('Divisor de tensão. Desligue a fonte para trocar os resistores. Obtenha 2,50 V entre OUT e GND.','Voltage divider. Switch off to swap resistors. Target 2.50 V from OUT to GND.','Pont diviseur. Coupez la source pour remplacer les résistances. Visez 2,50 V entre OUT et GND.')),
      model.power?null:h('div',{class:'rowline'},isFinite(model[part])?btn(s('Dessoldar','Desolder','Dessouder'),()=>{model[part]=Infinity;draw();}):
        [10,100].map(n=>btn(s('Soldar','Solder','Souder')+' '+n+' Ω',()=>{model[part]=n;draw();}))),
      model.mode==='V'&&model.a===1&&model.b===2&&value===2.5&&h('strong',null,'✓ 2,50 V'));
  }

  root.append(h('p',null,s('Arraste as pontas ou selecione + ou − e toque no ponto de teste. Selecione R1 ou R2. Temperaturas ilustrativas.','Drag probes or select + or − and tap a pad. Select R1 or R2. Illustrative temperatures.','Glissez les sondes ou choisissez + ou − et touchez une pastille. Sélectionnez R1 ou R2. Températures indicatives.')),actions,board,reading,details);
  draw();
}

export function damageLab(sim=null){
  const root=modal(s('Simulador de danos','Damage simulator','Simulateur de dégâts'));
  const scenarios=[
    [s('Forçar o conector','Force connector','Forcer le connecteur'),s('Conector quebrado · sem vídeo','Broken connector · no video','Connecteur cassé · écran noir')],
    [s('Usar parafuso longo','Use long screw','Utiliser une vis longue'),s('Placa perfurada · sem energia','Pierced board · power failure','Carte percée · alimentation coupée')],
    [s('Ignorar proteção ESD','Skip ESD protection','Ignorer la protection ESD'),s('Dano na memória · POST falhou','Memory damage · POST failed','Mémoire endommagée · POST échoué')],
    [s('Omitir pasta térmica','Skip thermal paste','Omettre la pâte thermique'),s('Superaquecimento · desligamento','Overheating · shutdown','Surchauffe · arrêt')],
    [s('Puxar o cabo','Pull the cable','Tirer la nappe'),s('Cabo rompido · teclado inativo','Torn cable · keyboard offline','Nappe déchirée · clavier inactif')]
  ];
  const toggle=h('input',{type:'checkbox',checked:sim?!!sim.state.damageEnabled:true,onchange:()=>{update();draw();}});
  const pane=h('div');
  const damage=new Set(sim?.state.damage||[]);
  function update(){
    if(!sim)return;
    sim.commit({type:'damage'},state=>{
      state.damageEnabled=toggle.checked;
      state.damage=[...damage];
      state.power.on=false;state.power.boot=null;state.power.firmware=false;
    });
  }
  const test=h('div',{class:'reading',role:'status'});
  function draw(){
    clear(pane,scenarios.map(([action,fault],i)=>h('div',{class:'card'},btn(action,()=>{if(toggle.checked){damage.add(i);update();}draw();}),
      damage.has(i)&&[h('p',{class:'broken'},fault),btn(s('Reparar','Repair','Réparer'),()=>{damage.delete(i);update();draw();},'small')])));
    test.textContent=toggle.checked?(damage.size?scenarios[[1,2,3,0,4].find(i=>damage.has(i))][1]:'✓ POST · OK'):s('Treino sem consequências','Practice without consequences','Exercice sans conséquences');
  }
  root.append(h('p',null,sim?s('Ao alterar as falhas, o simulador desliga o aparelho. Ligue novamente para testar os efeitos. Desativar suspende os danos.','Changing faults powers down the simulation. Restart to test. Disabling suspends damage.','Modifier les pannes éteint la simulation. Redémarrez pour tester. Désactiver suspend les dégâts.'):s('Bancada de treino independente. Os defeitos se acumulam até o reparo ou o fechamento desta janela.','Separate practice bench. Faults persist until repaired or this window closes.','Atelier séparé. Les pannes persistent jusqu’à la réparation ou la fermeture.')),
    h('label',{class:'pref'},s('Simular consequências','Simulate consequences','Simuler les conséquences'),toggle),test,pane);
  draw();
}
