import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import {components,board,measure,solder,install,bootChoice} from '../core/bench.js';
import {modal} from './workshop.js';

const btn=(text,onclick,selected=false)=>h('button',{class:'btn'+(selected?' primary':''),onclick},text);
const reset=()=>s('Reiniciar','Restart','Recommencer');
export const boardTitle=()=>s('Microssolda e placa','Soldering & PCB','Microsoudure et carte');
export const biosTitle=()=>s('BIOS e sistema','BIOS & OS','BIOS et système');

export function circuit(){
  const root=modal(boardTitle());
  let state=board(),index=0,diagram=false,zoom=1;
  const canvas=h('canvas',{width:1200,height:460,class:'pcb','aria-label':boardTitle()});
  const ctx=canvas.getContext('2d');
  const readings=h('p',{role:'status'}),feedback=h('p',{role:'status'});
  const tabs=h('div',{class:'rowline'}),tools=h('div',{class:'rowline'});
  const heat=h('meter',{min:0,max:5,high:4,optimum:2});
  const power=h('input',{type:'range',min:1,max:3,value:2,oninput:draw});
  const number=h('b'),pins=h('div',{class:'rowline'});
  function paint(){
    const c=ctx;
    c.resetTransform();
    c.fillStyle=diagram?'#0b2036':'#0a423a';c.fillRect(0,0,1200,460);
    const x=220+index*380;
    c.translate(600,230);c.scale(zoom,zoom);c.translate(zoom===1?-600:-x,-230);
    c.fillStyle='#ffffff21';
    for(let i=0;i<1200;i+=30)for(let j=0;j<460;j+=30)c.fillRect(i,j,3,3);
    c.textAlign='center';c.font='bold 27px monospace';
    function bar(color,x,y,w,b){c.fillStyle=color;c.fillRect(x,y,w,b);}
    bar(diagram?'#8aaace':'#458f74',30,diagram?227:205,1140,diagram?6:50);
    for(const [i,component] of components.entries()){
      const cx=220+i*380,selected=i===index;
      const gold='#fbc579',white='#edf7ff';
      if(selected){
        c.strokeStyle='#62efcf';c.lineWidth=4;c.beginPath();c.roundRect(cx-139,110,278,240,26);c.stroke();
        bar('#62efcf',cx-182,225,364,10);
      }
      c.fillStyle=white;
      c.fillText(component.id,cx,159);c.fillText(component.ohms+' Ω',cx,319);
      c.fillText(component.pins[0],cx-163,191);
      if(i===2)c.fillText('GND',cx+159,191);
      if(diagram){
        bar('#a9cee4',cx-85,200,170,60);bar('#0b2036',cx-79,206,158,48);
        if(!component.ohms)bar('#a9cee4',cx-80,227,160,6);
      }else{
        for(const side of [-1,1]){
          bar(gold,cx+side*90-28,182,56,96);
          bar('#b5c7c9',cx+side*78-23,191,46,78);
          bar(white,cx+side*78-23,191,46,10);
        }
        bar('#14212c',cx-66,186,132,88);bar('#374758',cx-66,186,132,8);
        c.fillStyle=white;c.fillText(component.ohms?'101':'F',cx,240);
        if(measure(state,i)===Infinity)bar('#092721',cx+92,182,16,96);
        if(measure(state,i)===0&&component.ohms)bar('#cfdde0',cx-99,261,198,17);
        if(state.damagedPad===i)bar('#62351b',cx+56,182,64,96);
      }
    }
  }
  function select(i){index=i;readings.textContent='';draw();}
  canvas.onclick=e=>{
    if(zoom===1)select(Math.min(2,Math.floor(e.offsetX/canvas.clientWidth*3)));
  };
  function act(action){
    if(state.broken||state.passed)return;
    state=solder(state,index,action,+power.value);
    readings.textContent='';
    feedback.textContent=state.broken?s('Ilha danificada. Reinicie.','Pad damaged. Restart.','Pastille endommagée. Recommencez.'):
      state.passed?s('✓ Teste aprovado. Circuito restaurado.','✓ Test passed. Circuit restored.','✓ Test réussi. Circuit rétabli.'):
      action==='cool'?s('Resfriado','Cooled','Refroidi'):
      state.fixed?s('Confira a leitura e teste a placa.','Measure again and test.','Mesurez puis testez.'):
      state.heat===1?s('Calor insuficiente','Not enough heat','Chaleur insuffisante'):
      s('Falha presente. Meça e confira a ferramenta.','Fault present. Check readings and tool.','Défaut présent. Vérifiez mesure et outil.');
    draw();
  }
  function draw(){
    clear(tabs,btn('BoardView',()=>{diagram=false;draw();},!diagram),
      btn(s('Esquema','Schematic','Schéma'),()=>{diagram=true;draw();},diagram),
      ...[1,2,3].map(n=>btn(n+'×',()=>{zoom=n;draw();},zoom===n)));
    clear(pins,...components.map((c,i)=>btn(c.id,()=>select(i),i===index)),components[index].pins.join(' → '),
      btn(s('Medir','Measure','Mesurer'),()=>{
        const n=measure(state,index);
        readings.textContent=components[index].id+' · '+(n===Infinity?'OL':n+' Ω')+' / '+s('esperado','expected','attendu')+' '+components[index].ohms+' Ω';
      }));
    heat.value=state.heat;number.textContent='+'+power.value+' · '+state.heat+'/4';
    tools.hidden=diagram;
    paint();
  }
  tools.append(h('label',null,s('Calor','Heat','Chaleur'),power),number,heat,
    btn(s('Soldar','Solder','Souder'),()=>act('join')),btn(s('Remover ponte','Wick bridge','Retirer le pont'),()=>act('wick')),
    btn(s('Resfriar','Cool','Refroidir'),()=>act('cool')));
  function start(n){state=board(n);zoom=1;feedback.textContent='';select(0);}
  root.append(h('p',null,s('Placa virtual isolada. Compare as leituras com o esquema. Solde a abertura (OL) ou remova a ponte sobre R1. Use 2 a 4 unidades fictícias de calor acumulado.',
    'Isolated virtual board. Compare readings to the diagram. Solder the open joint (OL) or remove the bridge across R1. Aim for 2–4 imaginary heat units.',
    'Carte virtuelle isolée. Comparez les mesures au schéma. Soudez la coupure (OL) ou retirez le pont sur R1. Visez 2 à 4 unités fictives de chaleur.')),
    tabs,canvas,pins,readings,tools,feedback,h('div',{class:'rowline'},
      btn(s('Testar placa','Test board','Tester'),()=>act('verify'),true),btn(reset(),()=>start(state.fault)),
      btn(s('Próxima falha','Next fault','Défaut suivant'),()=>start((state.fault+1)%3))));
  draw();
}

export function bios(){
  const root=modal(biosTitle());
  let stage=0,errors=0;
  const questions=[
    s('SSD vazio. Inicie pelo instalador externo.','Empty SSD. Boot the external installer.','SSD vide. Lancez le support externe.'),
    s('Escolha o SSD interno. Preserve os dados do SATA.','Select the internal SSD. Preserve SATA data.','Sélectionnez le SSD interne. Préservez le SATA.'),
    s('Confirme o particionamento UEFI do NVMe virtual.','Confirm UEFI partitioning of the virtual NVMe.','Confirmez le partitionnement UEFI du NVMe virtuel.'),
    s('Sistema instalado. Reinicie a partir do SSD.','System installed. Boot from the SSD.','Système installé. Démarrez sur le SSD.'),
    '01 · Ethernet 2500 Mbps','02 · WLAN 802.11ax','03 · Graphics PCIe'
  ];
  function draw(){
    const choices=install[stage],note=h('p',{role:'status'});
    clear(root,h('p',null,s('Simulação isolada. Nenhum disco real será alterado.','Simulation only. No physical drives will change.','Simulation sans modification des disques réels.')),
      h('progress',{value:stage,max:install.length,style:'width:100%'}),
      h('div',{class:'bootScreen'},h('small',null,stage,' / ',install.length,' · ',stage<1?'UEFI':stage<4?'Setup':'Drivers'),
        h('h2',null,questions[stage]||s('✓ Sistema operacional pronto','✓ System ready','✓ Système prêt')),
        stage>=3&&h('p',null,'NVMe · GPT ✓  /  SATA ✓  /  Drivers ',Math.max(0,stage-4),'/3'),
        choices&&choices.map((_,i)=>choices[(i+stage+1)%choices.length]).map(value=>btn(value,()=>{
          const next=bootChoice(stage,value);
          if(next===stage){
            errors++;
            note.textContent=value.startsWith('SATA')?s('Disco de dados protegido.','Protected data drive.','Disque de données protégé.'):
              s('Opção incompatível. Confira o destino ou a interface.','Incompatible. Check the destination or interface.','Incompatible. Vérifiez la cible ou l’interface.');
          }else{stage=next;draw();}
        })),note),
      h('div',{class:'rowline'},btn(reset(),()=>{stage=errors=0;draw();}),!choices&&s('Erros','Errors','Erreurs')+' · '+errors));
  }
  draw();
}
