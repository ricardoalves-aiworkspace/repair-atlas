import {benchmark,uses} from './benchmark.js';
import {prices,total,jobs,qualifies,thermal} from '../core/benchmark.js';
import {place,needed} from '../core/pc.js';
import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {say as s} from '../core/training.js';
import {seriesScene} from '../engine/series.js';
import {options,plan,metrics,faults,remaining,install,detach,swap,fresh,restore,boot,advance} from '../core/pc.js';

export const pcTitle=()=>s('Montar PC','Build PC','Monter un PC');
const button=(label,onclick,primary=false)=>h('button',{class:'btn'+(primary?' primary':''),onclick},label);
const key='atlas:pc:1';
export function pcBuilder(){
  const root=modal(pcTitle()),dlg=root.closest('dialog');
  dlg.classList.add('pcBuilder');
  const names={
    chassis:s('Gabinete','Case','Boîtier'),board:s('Placa-mãe','Motherboard','Carte mère'),cpu:'CPU',
    cooler:s('Cooler','Cooler','Ventirad'),ram:'RAM',disk:'SSD',gpu:'GPU',psu:s('Fonte','Power supply','Alimentation'),
    posts:s('Espaçadores','Standoffs','Entretoises'),paste:s('Pasta térmica','Thermal paste','Pâte thermique'),
    atx:'ATX · 24 pin',eps:'CPU · EPS 8 pin',fan:'CPU_FAN',front:'POWER SW · F_PANEL',
    sata:'SATA · DATA',power:'SATA · POWER',pci:'GPU · PCIe 8 pin',pci2:'GPU · PCIe 8 pin ×2',
    panel:s('Fechar painel','Close panel','Fermer le panneau'),monitor:'DisplayPort · GPU',ac:'AC · PSU'
  };
  const reasons={
    board:s('A placa ATX requer o gabinete ATX.','ATX board requires ATX case.','Carte ATX requiert un boîtier ATX.'),
    cpu:s('O soquete da CPU não corresponde à placa.','CPU socket mismatch.','Socket CPU incompatible.'),
    cooler:s('O cooler não suporta a carga da CPU.','Insufficient cooler rating.','Refroidissement insuffisant.'),
    ram:s('Confira DDR4 ou DDR5 na placa e na memória.','Match board and memory DDR generation.','Vérifiez la génération DDR.'),
    gpu:s('A GPU excede o espaço do gabinete.','GPU exceeds case length.','GPU trop long.'),
    pci2:s('Falta um segundo conector PCIe na fonte.','Second PCIe power plug missing.','Deuxième prise PCIe manquante.'),
    psu:s('Consumo acima da potência da fonte.','Power supply overloaded.','Alimentation surchargée.')
  };
  let state=fresh(),view,editing=true;
  try{state=restore(JSON.parse(localStorage.getItem(key)));}catch{}
  editing=state.phase==='off'&&!state.installed.length;
  const canvas=h('canvas',{class:'practice3d','aria-label':pcTitle()});
  const scene=h('div',{class:'pcScene'},canvas),info=h('div'),panel=h('section'),toolbar=h('div',{class:'rowline'});
  const note=h('p',{role:'status'}),saveNote=h('small'),spread=h('input',{type:'range',min:0,max:100,value:0,oninput:()=>draw()});
  root.append(h('div',{class:'pcGrid'},h('section',null,scene,
    h('div',{class:'rowline'},h('label',null,s('Separação','Spread','Écart'),spread),saveNote),info),
    h('section',null,toolbar,note,panel)));
  try{view=seriesScene(canvas,{type:'desktop',layout:'gaming',builder:true});}
  catch{canvas.replaceWith('WebGL 2 '+s('indisponível','unavailable','indisponible'));}
  dlg.addEventListener('close',()=>view?.close());
  function commit(next,animate){
    state=next;note.textContent='';
    try{localStorage.setItem(key,JSON.stringify(state));saveNote.textContent=s('Salvo localmente','Saved locally','Enregistré en local');}
    catch{saveNote.textContent=s('Não salvo','Unsaved','Non enregistré');}
    render(animate);
  }
  const extra=h('div');
  info.after(extra);
  const update=changes=>commit({...state,...changes});
  function controls(){
    const p=state.parts,fan=state.fan??65;
    const toggle=(id,title)=>h('label',null,h('input',{type:'checkbox',checked:state[id],onchange:e=>update({[id]:e.target.checked})}),title);
    const temp=thermal(p,fan,state.water,state.tidy);
    const details=h('details',{open:extra.querySelector('details')?.open},
      h('summary',null,s('Gabinete e temperatura','Case and thermals','Boîtier et température'),' · ',temp,' °C'),
      h('p',null,s('CPU sob carga simulada · entrada frontal → saída traseira','Simulated CPU load · front intake → rear exhaust','Charge simulée · entrée avant → sortie arrière')),
      toggle('water','Water cooler'),toggle('tidy',s('Organizar cabos','Route cables','Ranger les câbles')),
      h('label',null,'RGB ',h('input',{type:'color',value:state.rgb||'#49d1cf',onchange:e=>update({rgb:e.target.value})})),
      h('p',null,'CPU_FAN · ',fan,'% ',h('input',{type:'range',min:20,max:100,value:fan,onchange:e=>update({fan:+e.target.value})})),
      temp>=85&&h('p',{class:'pcFault'},s('Aumente a ventilação.','Increase cooling.','Augmentez la ventilation.')));
    const shop=h('details',{open:extra.querySelectorAll('details')[1]?.open},
      h('summary',null,s('Loja e carreira','Store and career','Boutique et carrière'),' · R$ ',total(p)),
      h('p',null,s('Preços fictícios · selecione peças em Componentes.','Simulated prices · shop in Components.','Prix simulés · choisir dans Composants.')),
      h('label',null,s('Orçamento','Budget','Budget'),h('input',{type:'number',min:0,value:state.budget??7000,onchange:e=>update({budget:Math.max(0,+e.target.value)})})),
      h('p',{class:total(p)>(state.budget??7000)?'pcFault':''},'Δ R$ ',(state.budget??7000)-total(p)),
      jobs.map(({limit,kind,min},i)=>{
        const done=state.done||[];
        const deliver=button(uses()[kind]+' · R$ '+limit+' · ≥ '+min+(done.includes(i)?' ✓':''),()=>update({done:[...done,i]}));
        deliver.disabled=done.includes(i)||state.phase!=='running'||!qualifies(p,i);
        return deliver;
      }),h('p',null,s('Entregue após iniciar o sistema dentro do preço e índice exigidos.','Deliver after boot within budget and score target.','Livrez après démarrage selon le budget et l’indice.')));
    clear(extra,h('div',{class:'rowline'},button('Benchmark',()=>benchmark(p)),state.phase==='off'&&toggle('free',s('Montagem livre','Free assembly','Montage libre'))),details,shop);
  }
  function selectPreset(index){
    if(state.installed.length&&!confirm(s('Substituir esta montagem?','Replace this build?','Remplacer le montage ?')))return;
    commit({...fresh(index),done:state.done,budget:state.budget,free:state.free});
  }
  function configure(){
    const form=h('div',{class:'pcOptions'});
    for(const [id,choices] of Object.entries(options)){
      const select=h('select',{onchange:()=>{
        const value=+select.value;
        const next=swap(state,id,value);
        if(next.installed.length<state.installed.length&&!confirm(s('Retirar a peça e os módulos dependentes?','Remove this part and dependent modules?','Retirer la pièce et les modules liés ?'))){
          select.value=state.parts[id];return;
        }
        commit(next);
      }},choices.map((name,i)=>h('option',{value:i,selected:i===state.parts[id]},name," · R$ ",prices({...state.parts,[id]:i})[id])));
      form.append(h('label',null,names[id],select));
    }
    clear(panel,h('h3',null,s('Projetos iniciais','Starter builds','Configurations')),
      h('div',{class:'rowline'},[s('Básico','Basic','Base'),'Gaming','Pro'].map((n,i)=>button(n,()=>selectPreset(i)))),
      form,h('p',null,s('Configurações didáticas. Os projetos iniciais selecionam as peças e deixam a instalação para você.',
        'Simulated parts. Presets select parts for manual assembly.','Pièces simulées. Les configurations laissent le montage à faire.')),
      button(s('Ir para montagem','Go to assembly','Passer au montage'),()=>{editing=false;render();},true));
  }
  function build(){
    const order=plan(state.parts),missing=remaining(state),next=missing[0];
    const tips={
      posts:s('Alinhe os espaçadores aos furos da placa.','Match standoffs to board holes.','Alignez les entretoises avec les trous.'),
      cpu:s('Alinhe o triângulo da CPU com o do soquete.','Match the CPU and socket triangles.','Alignez les triangles du processeur et du socket.'),
      ram:s('Para dois módulos, use A2 e B2 nesta placa.','Use A2 and B2 for two modules on this board.','Utilisez A2 et B2 pour deux barrettes sur cette carte.'),
      disk:state.parts.disk?'NVMe → M.2':'SSD → 2.5″',
      atx:'PSU → ATX_PWR · 24 pin',
      eps:'PSU → CPU_PWR · 4 + 4 pin',
      fan:'Cooler → CPU_FAN',
      front:'POWER SW → F_PANEL · PWR',
      sata:'SSD → SATA_1',
      power:'PSU → SSD · SATA 15 pin',
      pci:'PSU → GPU · PCIe 6 + 2 pin',
      pci2:'PSU → GPU · PCIe #2 · 6 + 2 pin',
      monitor:'GPU → DisplayPort → Monitor',
      ac:'AC → PSU'
    };
    function put(id){
      const missingParts=needed(state,id);
      if(missingParts.length){note.textContent=s('Instale primeiro','Install first','Installez d’abord')+' · '+missingParts.map(k=>names[k]).join(', ');return;}
      commit(place(state,id),id);
    }
    canvas.ondragover=e=>e.preventDefault();
    canvas.ondrop=e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(state.free&&missing.includes(id))put(id);};
    const index=order.indexOf(next);
    const action=index>=10&&next!=='panel'?s('Conectar','Connect','Brancher'):s('Instalar','Install','Installer');
    const add=button(action+' · '+names[next],()=>commit(install(state,next),next),true);
    add.disabled=!!faults(state.parts).length;
    clear(panel,h('progress',{max:order.length,value:state.installed.length}),
      h('h3',null,state.installed.length,' / ',order.length,' · ',next?names[next]:s('Pronto para ligar','Ready to boot','Prêt à démarrer')),
      state.free&&h('p',null,s('Arraste uma peça para a bancada 3D ou toque na lista. O encaixe é automático.','Drag a part to the 3D bench or tap to snap it in.','Glissez une pièce sur le banc 3D ou touchez-la.')),
      tips[next]&&h('p',null,tips[next]),
      h('div',{class:'rowline'},next&&add,button(s('Ligar PC','Power on','Allumer'),()=>{
        if(faults(state.parts).length||next){
          note.textContent=faults(state.parts).length?s('Revise a configuração.','Check configuration.','Vérifiez la configuration.'):
            s('Partida bloqueada. Falta ','Start blocked. Missing ','Démarrage bloqué. Il manque ')+names[next];return;
        }
        spread.value=0;commit(boot(state));
      },!next)),
      h('div',{class:'pcSteps'},order.map((id,i)=>{
        const done=state.installed.includes(id);
        const row=button((done?'✓ ':i+1+' · ')+names[id]+(options[id]?' · '+options[id][state.parts[id]]:''),
          ()=>{if(done){
            const result=detach(state,id);
            if(state.installed.length-result.installed.length===1||confirm(s('Retirar também as conexões e peças dependentes?','Also remove dependent parts and connections?','Retirer aussi les éléments liés ?')))commit(result);
          }else if(state.free)put(id);else commit(install(state,id),id);},id===next);
        row.disabled=!done&&((!state.free&&id!==next)||add.disabled);
        row.draggable=!!state.free&&!done&&!row.disabled;
        row.ondragstart=e=>e.dataTransfer.setData('text/plain',id);
        row.title=done?s('Retirar','Remove','Retirer'):names[id];return row;
      })),h('small',null,s('Toque em um item instalado para retirá-lo.','Tap an installed item to remove it.','Touchez un élément installé pour le retirer.')));
    const list=panel.querySelector('.pcSteps'),active=list.querySelector('.primary');
    if(active)list.scrollTop=active.getBoundingClientRect().top-list.getBoundingClientRect().top-44;
  }
  function startup(score){
    const phase=state.phase;
    const labels={post:'POST · ✓',uefi:'UEFI · Boot Manager',setup:s('Instalação virtual','Virtual setup','Installation virtuelle'),running:'Atlas OS'};
    const p=state.parts;
    const screen=h('div',{class:'bootScreen'},h('h2',null,labels[phase]),
      ['cpu','ram','gpu','disk'].map(id=>h('p',null,'✓ ',names[id],' · ',options[id][p[id]])));
    if(phase==='uefi'){
      screen.append(h('label',null,'CPU_FAN ',h('select',{onchange:e=>update({fan:+e.target.value})},[35,65,100].map(n=>h('option',{value:n,selected:n===(state.fan??65)},n+'%')))),
        h('label',null,h('input',{type:'checkbox',checked:state.xmp,onchange:e=>update({xmp:e.target.checked})}),' XMP / EXPO · ',p.ram%2?(state.xmp?6000:4800):(state.xmp?3200:2400),' MT/s'));
    }
    if(phase!=='running'){
      const actions={post:'UEFI →',uefi:state.os?'Boot · SSD':'Boot · USB',setup:s('Instalar Atlas OS no SSD','Install Atlas OS on SSD','Installer Atlas OS sur SSD')};
      screen.append(button(actions[phase],()=>commit(advance(state))));
      if(phase==='uefi'&&state.os)screen.append(button('Boot · USB',()=>update({phase:'setup'})));
      if(phase==='uefi'&&!state.os)screen.append(button('Boot · SSD',()=>note.textContent=s('SSD vazio. Use USB.','Blank SSD. Use USB.','SSD vide. Utilisez USB.')));
    }else{
      screen.append(h('h3',null,s('Sistema iniciado','System running','Système démarré')),
        h('p',null,s('Índice simulado','Simulated score','Indice simulé'),' · ',score),
        state.previous!==null&&h('p',null,s('Referência','Baseline','Référence'),' · ',state.previous,'   Δ ',score-state.previous),
        button(s('Salvar referência','Set baseline','Mémoriser'),()=>commit({...state,previous:score})));
    }
    clear(panel,screen,button(s('Desligar e editar','Shut down and edit','Éteindre et modifier'),()=>{editing=true;commit(boot(state));}));
  }
  function draw(animate){
    const preview=editing?plan(state.parts).slice(0,10):['chassis'];
    view?.assemble(editing||!state.installed.length?{...state,installed:preview}:state,spread.value/100,animate);
  }
  function render(animate){
    canvas.ondrop=null;
    controls();
    draw(animate);
    const {watts,capacity,score}=metrics(state.parts),errors=faults(state.parts);
    clear(info,h('div',{class:'card'},(editing||!state.installed.length)&&h('p',null,s('Prévia 3D','3D preview','Aperçu 3D')),h('b',null,watts,' W / ',capacity,' W · ',s('Estimativa virtual','Virtual estimate','Estimation virtuelle')),
      h('meter',{min:0,max:capacity,value:watts}),errors.length?errors.map(id=>h('p',{class:'pcFault'},reasons[id])):
      h('p',null,'✓ ',s('Configuração compatível','Compatible configuration','Configuration compatible'))));
    clear(toolbar);
    if(!editing&&state.phase==='off'&&!remaining(state).length){
      const errors={
        fan:s('Ventoinha parada · verifique CPU_FAN','Fan stopped · check CPU_FAN','Ventilateur arrêté · CPU_FAN'),
        monitor:s('Sem vídeo · verifique DisplayPort','No video · check DisplayPort','Pas de vidéo · DisplayPort'),
        eps:s('Sem POST · verifique EPS','No POST · check EPS','Pas de POST · EPS')
      };
      const diagnostic=button(s('Simular falha','Simulate fault','Simuler une panne'),()=>{
        const id=Object.keys(errors)[Math.floor(Math.random()*3)];
        commit(detach(state,id));note.textContent=errors[id];
      });
      info.append(diagnostic);
    }
    if(state.phase!=='off'){startup(score);return;}
    toolbar.append(button(s('Componentes','Components','Composants'),()=>{editing=true;render();},editing),
      button(s('Montagem','Assembly','Montage'),()=>{editing=false;render();},!editing));
    if(editing)configure();else build();
  }
  render();
}
