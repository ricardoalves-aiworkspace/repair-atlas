import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import {nodes,defects,nextFault,signal,sample,meterValue} from '../core/signals.js';
import {modal} from './workshop.js';

export const instrumentTitle=()=>s('Instrumentos','Instruments','Instruments');
const btn=(text,onclick,active=false)=>h('button',{class:'btn','aria-pressed':String(active),onclick},text);

function pcb(canvas,thermal,readings,point){
  const c=canvas.getContext('2d');
  c.setTransform(2,0,0,2,0,0);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  rect(0,0,660,280,thermal?'#17193b':'#0b403d');
  for(let i=10;i<660;i+=20)for(let j=10;j<280;j+=20)rect(i,j,1.5,1.5,'#ffffff35');
  c.lineCap='round';c.lineJoin='round';
  for(let d=-10;d<=10;d+=5){
    c.beginPath();c.moveTo(20,150+d);c.lineTo(306,150+d);c.lineTo(378,78+d);
    c.lineTo(476,78+d);c.lineTo(566,168+d);c.lineTo(566,246);
    c.moveTo(286+d,150);c.lineTo(286+d,173);c.lineTo(305+d,192);c.lineTo(645,192+d);
    c.lineWidth=2.4;c.strokeStyle=thermal?'#515797':'#479477';c.stroke();
  }
  c.font='600 16px monospace';c.textAlign='center';
  nodes.forEach(({x,y,id,part},i)=>{
    for(let n=-21;n<=21;n+=7){
      rect(x+n-2,y-36,4,72,'#b4bcbc');rect(x-36,y+n-2,72,4,'#c6d6df');
    }
    rect(x-27,y-27,54,54,'#131e28');rect(x-25,y-25,50,3,'#435066');
    if(thermal){
      const temp=readings[i].temp;
      const g=c.createRadialGradient(x,y,0,x,y,84);
      g.addColorStop(0,temp>70?'#fff8cb':temp>38?'#ff8c25':'#52d9ff');
      g.addColorStop(.33,temp>70?'#fd6520':'#5348b5');g.addColorStop(.7,temp>70?'#d2167444':'#4d3cbc33');g.addColorStop(1,'#332d7e00');
      c.fillStyle=g;c.fillRect(x-84,y-84,168,168);
    }
    c.fillStyle=thermal?'#080d23':'#f6fafb';c.fillText(thermal?readings[i].temp+'°':part,x,y+5);
    c.fillStyle='#fff';c.fillText(id,x,y-47);
    c.beginPath();c.arc(x,y+46,5,0,2*Math.PI);c.fillStyle='#ffc86a';c.fill();
    if(i===point){c.strokeStyle='#5bf5da';c.lineWidth=3;c.strokeRect(x-39,y-39,78,78);}
  });
}
function trace(canvas,reading,time,scale){
  const c=canvas.getContext('2d');
  c.setTransform(2,0,0,2,0,0);c.fillStyle='#081723';c.fillRect(0,0,660,240);
  for(let x=0;x<=660;x+=66)for(let y=0;y<240;y+=40){c.strokeStyle='#203945';c.strokeRect(x,y,66,40);}
  c.beginPath();
  for(let x=0;x<=660;x++)c.lineTo(x,200-sample(reading,x*time/66)*40/scale);
  c.strokeStyle='#62edbd';c.lineWidth=2;c.stroke();
  c.fillStyle='#f2cc73';c.font='15px monospace';c.fillText('0 V',7,222);
}
export function instruments(){
  const root=modal(instrumentTitle());
  root.closest('dialog').classList.add('instruments');
  const modes=[s('Multímetro','Multimeter','Multimètre'),s('Osciloscópio','Oscilloscope','Oscilloscope'),s('Câmera térmica','Thermal camera','Caméra thermique')];
  const faults=[s('Placa normal','Healthy board','Carte normale'),s('Regulador U1','Regulator U1','Régulateur U1'),
    s('Oscilador Y1','Oscillator Y1','Oscillateur Y1'),s('Curto em U2','U2 short','Court-circuit U2')];
  let fault='nominal',point=2,mode=0,on=true,unit='V',time=.2,scale=1,blind=false,attempts=0;
  const tabs=h('div',{class:'rowline'}),settings=h('div',{class:'rowline'});
  const board=h('canvas',{width:1320,height:560,class:'pcb','aria-label':'PCB · TP1 – TP4'});
  const scope=h('canvas',{width:1320,height:480,class:'pcb','aria-label':'CH1'});
  const probes=h('div',{class:'rowline'}),monitor=h('div',{class:'monitor'}),exam=h('div',{class:'card'});
  const note=h('p',{role:'status'});
  function choose(i){point=i;draw();}
  board.onclick=e=>{
    const x=e.offsetX*660/board.clientWidth,y=e.offsetY*280/board.clientHeight;
    const i=nodes.findIndex(n=>Math.hypot(n.x-x,n.y-y)<68);
    if(i>=0)choose(i);
  };
  function draw(){
    const readings=nodes.map((_,i)=>signal(fault,i,on)),r=readings[point];
    const value=meterValue(r,unit);
    clear(tabs,modes.map((m,i)=>btn(m,()=>{mode=i;draw();},i===mode)));
    clear(probes,btn(on?'5 V · ON':'5 V · OFF',()=>{on=!on;draw();},on),'COM · GND',
      nodes.map(({id},i)=>btn(id,()=>choose(i),point===i)));
    pcb(board,mode===2,readings,point);
    clear(monitor,h('small',null,nodes[point].id,' / ',nodes[point].part,' · ',modes[mode]),
      h('output',{role:'status'},mode===0?value??s('Desligue a placa','Power off first','Éteignez la carte'):
        mode===1?r.hz+' Hz · '+r.volts+' V':r.temp+' °C'));
    clear(settings);
    if(mode===0)clear(settings,['V','Ω','< 10 Ω'].map(m=>btn(m,()=>{unit=m;draw();},m===unit)));
    if(mode===1){
      monitor.append(scope);trace(scope,r,time,scale);
      clear(settings,[.1,.2,.5].map(t=>btn(t+' ms/div',()=>{time=t;draw();},time===t)),
        [1,2].map(v=>btn(v+' V/div',()=>{scale=v;draw();},scale===v)));
    }
    if(mode===2)clear(settings,h('span',{class:'heatKey'}),'25 · 40 · 70 · 90 °C');
    clear(exam,h('h3',null,blind?s('Qual é a falha?','What failed?','Quelle panne ?'):faults[defects.indexOf(fault)]),
      h('div',{class:'rowline'},faults.map((label,i)=>btn(label,()=>{
        if(blind){
          attempts++;
          if(defects[i]!==fault){note.textContent=s('Tente novamente','Try again','Réessayez')+' · '+attempts;return;}
          blind=false;note.textContent='✓ '+s('Tentativas','Attempts','Essais')+' · '+attempts;
        }else note.textContent='';
        fault=defects[i];draw();
      },!blind&&defects[i]===fault))),
      note,!blind&&btn(s('Desafio sem dicas','No-hints challenge','Défi sans indices'),()=>{
        fault=nextFault(defects.slice(1),fault);blind=true;attempts=0;note.textContent='';on=true;draw();
      }));
  }
  root.append(h('p',null,s('Placa de treino virtual. Escolha um ponto no desenho ou nos botões. O multímetro indica tensão média.','Virtual board. Select a point or button. The meter reads average voltage.','Carte virtuelle. Choisissez un point ou un bouton. Le multimètre indique la tension moyenne.')),
    tabs,h('div',{class:'signalPane'},h('section',null,board,probes),h('section',null,monitor,settings)),exam);
  draw();
}
