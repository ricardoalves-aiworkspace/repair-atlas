import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';
import {cpuIndex,gpuFPS,gameTests,games} from '../core/references.js';
import {reference,diagnose,quote,resolutions,socket} from '../core/planner.js';
import {delta} from '../core/benchmark.js';

const key='atlas:planner:1';
const btn=(title,onclick)=>h('button',{class:'btn',onclick},title);
const link=(name,href)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},name);
const notebook='https://www.notebookcheck.net/';
const tom='https://www.tomshardware.com/reviews/';
const empty=()=>({name:'',cpu:'Core i5-12600K',nextCPU:'Core i5-12600K',gpu:'GeForce RTX 3060 12GB',next:'GeForce RTX 4070',game:'',res:1,target:60});
export function planner(){
  const root=h('section',{class:'realBench'}),form=h('div'),results=h('div',{'aria-live':'polite'}),history=h('div'),message=h('small',{role:'status'});
  let p=empty(),saved=[];
  try{
    const old=JSON.parse(localStorage.getItem(key));
    if(old?.draft&&Array.isArray(old.saved)){p=old.draft;saved=old.saved;}
  }catch{}
  function persist(){
    try{localStorage.setItem(key,JSON.stringify({draft:p,saved}));message.textContent=s('Salvo localmente','Saved locally','Enregistré ici');}
    catch{message.textContent=s('Falha ao salvar.','Save failed.','Échec de sauvegarde.');}
  }
  function field(id,label,type='number'){
    const input=h('input',{type,min:0,maxLength:80,step:'any',placeholder:'—',value:p[id]??'',oninput:()=>{
      p[id]=type==='text'?input.value:Math.max(0,input.valueAsNumber||0);
      persist();update();
    }});
    return h('label',null,label,input);
  }
  function select(id,label,list){
    const el=h('select',{onchange:()=>{
      p[id]=id==='res'?+el.value:el.value;
      if(['game','res','cpu','gpu'].includes(id))for(const k of ['fps','load','lower'])delete p[k];
      if(id==='next'||id==='nextCPU'){delete p.price;delete p.alt;}
      persist();draw();
    }},list.map((value,i)=>h('option',{value:id==='res'?i:value,selected:id==='res'?p.res===i:p[id]===value},
      value||s('Média da suíte','Suite average','Moyenne de la suite'))));
    return h('label',null,label,el);
  }
  const gpu=Object.keys(gpuFPS),cpu=Object.keys(cpuIndex);
  const grid=(...kids)=>h('div',{class:'realGrid'},kids);
  const heading=s('Hardware real','Real hardware','Matériel réel');
  function draw(){
    const available=p.game?gpu.filter(m=>reference(m,p.game,p.res)):gpu;
    const models=[...new Set([...available,p.gpu,p.next])];
    clear(form,grid(field('name',s('Nome do PC','PC name','Nom du PC'),'text'),field('ram','RAM · GB'),field('disk','SSD / HDD','text')),
      grid(select('game',s('Jogo ou suíte','Game or suite','Jeu ou suite'),['',...games]),select('res',s('Resolução','Resolution','Résolution'),resolutions),field('target',s('Meta · FPS','Target · FPS','Objectif · FPS'))),
      h('div',{class:'benchPair'},
        h('section',{class:'card'},h('b',null,s('Atual','Current','Actuel')),select('cpu','CPU',cpu),select('gpu','GPU',models)),
        h('section',{class:'card'},h('b',null,'Upgrade'),select('nextCPU','CPU',cpu),select('next','GPU',models))),
      h('details',{class:'learnEntry'},h('summary',null,s('Como ler os resultados?','How to read the results','Lire les résultats')),
        h('p',null,s('A barra cinza é o PC atual e a verde é o plano. FPS indica quadros por segundo. A suíte reúne vários jogos. Em títulos individuais usamos as colunas Ultra, QHD e 4K da fonte. Cada R$ por FPS mostra o custo de um quadro adicional na referência, mantendo a CPU.','Gray is current, green is planned. FPS means frames per second. Per-game results use Ultra, QHD and 4K. Cost per extra frame assumes unchanged CPU.','Gris pour le PC actuel, vert pour le projet. FPS signifie images par seconde. Coût par image à CPU identique.'))),
      grid(field('price',s('Oferta A · R$','Offer A · R$','Offre A · R$')),field('alt',s('Oferta B · R$','Offer B · R$','Offre B · R$')),field('budget',s('Orçamento · R$','Budget · R$','Budget · R$'))),
      h('small',null,s('Compare duas cotações do mesmo upgrade completo. Trocar modelos limpa as ofertas do plano.','Compare two quotes for the same upgrade. Changing planned models clears prices.','Comparez deux devis pour le même projet. Changer le projet efface les prix.')),
      h('h3',null,s('Diagnóstico no seu PC','Diagnose your PC','Diagnostic du PC')),
      h('p',null,s('Meça a mesma cena sem limite de FPS. Repita em resolução menor mantendo os ajustes. Trocar cenário ou hardware atual limpa estas medições.','Test the same scene uncapped, then lower only resolution. Changing scenario or current parts clears measurements.','Testez la même scène sans limite puis réduisez la résolution. Un changement de scénario ou de PC efface les mesures.')),
      grid(field('fps','FPS · '+resolutions[p.res]),field('lower',s('FPS em resolução menor','FPS at lower resolution','FPS à résolution réduite')),field('load',s('Uso da GPU · %','GPU load · %','Charge GPU · %'))));
    clear(history,h('h3',null,s('Histórico local','Local history','Historique local'),' · ',saved.length),
      saved.map((entry,i)=>h('div',{class:'rowline'},
        btn(entry.name+' · '+entry.date,()=>{p={...entry};persist();draw();root.scrollIntoView();}),
        btn(s('Excluir','Delete','Supprimer'),()=>{if(confirm(entry.name+'?')){saved.splice(i,1);persist();draw();}}))));
    update();
  }
  function update(){
    const a=reference(p.gpu,p.game,p.res),b=reference(p.next,p.game,p.res);
    const tips={
      met:s('Sua medição já atinge a meta. Confira a estabilidade antes de gastar.','Target met. Check stability before spending.','Objectif atteint. Vérifiez la stabilité.'),
      gpu:s('Provável limite da GPU. Teste reduzir efeitos ou priorize a placa de vídeo.','Likely GPU limit. Reduce effects or prioritize graphics.','Limite GPU probable. Réduisez les effets.'),
      cpu:s('Pouca resposta à resolução. Verifique CPU por núcleo, RAM e limites do jogo antes de trocar a GPU.','Little resolution scaling. Check per-core CPU load, memory and engine limits.','Vérifiez les cœurs CPU, la RAM et les limites du jeu.'),
      unknown:s('Informe os três valores válidos para investigar o gargalo.','Enter three valid readings to assess limits.','Saisissez les trois mesures valides.'),
      mixed:s('Indícios mistos. Repita e confira temperaturas e processos em segundo plano.','Mixed signals. Check thermals and background tasks.','Indices mixtes. Vérifiez températures et tâches.')
    };
    function row(title,x,y){
      const n=delta(x,y);
      return h('div',{class:'benchRow'},h('b',null,title),h('span',null,x??'—',' → ',y??'—',n===null?'':' · '+(n>0?'+':'')+n+'%'),
        n!==null&&h('div',null,[x,y].map(v=>h('i',{style:'width:'+100*v/Math.max(x,y)+'%'}))));
    }
    const offers=[p.price,p.alt].filter(n=>n>0),best=Math.min(...offers);
    const unit=offers.length?quote(a,b,best):null;
    clear(results,h('h3',null,p.game||'Tom’s Hardware · Raster Ultra',' · ',resolutions[p.res]),
      row('CPU · 1080p / 100',cpuIndex[p.cpu],cpuIndex[p.nextCPU]),
      row('GPU · FPS',a,b),
      (!a||!b)&&h('p',null,s('Sem medição publicada nesta seleção.','No measurement for this selection.','Mesure indisponible.')),
      h('p',null,s('Referências de bancadas diferentes. O índice da CPU é independente dos FPS da GPU. O resultado do seu PC pode variar.','Different test systems. CPU index and GPU FPS are independent. Your results may vary.','Bancs différents. Indice CPU indépendant des FPS GPU. Résultats variables.')),
      h('p',null,socket(p.cpu),' → ',socket(p.nextCPU),' · ',socket(p.cpu)!==socket(p.nextCPU)?
        s('Inclua outra placa-mãe e confira a RAM.','Include a new board and check RAM.','Changez de carte mère et vérifiez la RAM.'):
        s('Confira BIOS, fonte e espaço físico.','Check BIOS, PSU and clearance.','Vérifiez BIOS, alimentation et dimensions.')),
      h('b',null,tips[diagnose(p)]),
      offers.length>0&&h('p',null,s('Menor preço','Lowest quote','Meilleur prix'),' · ',p.price===best?'A':'B',' · R$ ',best,
        offers.length===2?' · Δ R$ '+Math.abs(p.price-p.alt).toFixed(2):'',
        p.budget>0?' · '+s('Saldo','Balance','Solde')+' R$ '+(p.budget-best).toFixed(2):'',
        unit!==null&&p.cpu===p.nextCPU?' · R$ '+unit+'/FPS '+s('adicional de referência','extra reference','de référence supplémentaire'):''),
      h('p',null,'2026-12-12 · ',link('Tom’s Hardware CPU',tom+'cpu-hierarchy,4312.html'),' · ',
        !p.game?link('Tom’s Hardware GPU',tom+'gpu-hierarchy,4388.html'):
          [...new Set([p.gpu,p.next])].filter(k=>gameTests[k]).map(k=>link('Notebookcheck · '+k+' ',notebook+gameTests[k][0]))));
  }
  const detect=btn(s('Detectar dispositivo','Detect device','Détecter'),()=>{
    let model='';
    try{
      const gl=h('canvas').getContext('webgl'),ext=gl?.getExtension('WEBGL_debug_renderer_info');
      if(ext)model=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    }catch{}
    device.textContent='CPU · '+(navigator.hardwareConcurrency||'—')+' threads · RAM ≈ '+(navigator.deviceMemory||'—')+' GB · GPU · '+(model||'—');
  });
  const device=h('p',{role:'status'});
  function print(){
    const page=h('section',{id:'printAtlas'},h('h1',null,'Repair Atlas · ',p.name||heading),
      h('p',null,new Date().toLocaleDateString(),' · RAM ',p.ram||'—',' GB · ',p.disk||'—'),
      h('p',null,p.cpu,' → ',p.nextCPU),h('p',null,p.gpu,' → ',p.next),
      h('p',null,'A / B · R$ ',p.price||'—',' / ',p.alt||'—',' · FPS ',p.fps||'—',' → ',p.lower||'—',' · GPU ',p.load||'—','%'),
      results.cloneNode(true));
    document.body.append(page);
    try{window.print();}finally{page.remove();}
  }
  root.append(h('h2',null,heading),detect,device,h('small',null,s('Dados aproximados expostos pelo navegador. Confirme os modelos manualmente.','Approximate browser data. Confirm models manually.','Données approximatives. Confirmez les modèles.')),
    form,results,h('div',{class:'rowline'},btn(s('Salvar cópia','Save copy','Enregistrer une copie'),()=>{
      saved.unshift({...p,name:p.name.trim()||'PC '+(saved.length+1),date:new Date().toLocaleString()});persist();draw();
    }),btn(s('Novo PC','New PC','Nouveau PC'),()=>{p=empty();persist();draw();}),btn(s('Imprimir / PDF','Print / PDF','Imprimer / PDF'),print),message),history);
  draw();return root;
}
