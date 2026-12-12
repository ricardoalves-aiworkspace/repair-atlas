import {planner} from './planner.js';
import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {say as s} from '../core/training.js';
import {fresh,options,faults,metrics} from '../core/pc.js';
import {profile,workload,delta,measure,prices,suggestions} from '../core/benchmark.js';

const key='atlas:bench:1';
const button=(text,onclick)=>h('button',{class:'btn',onclick},text);
const pct=n=>n===null?'—':(n>0?'+':'')+n+'%';
export const uses=()=>[s('Jogos','Games','Jeux'),s('Edição','Editing','Montage vidéo'),s('Escritório','Office','Bureau')];
export function benchmark(parts){
  const root=modal('Benchmark · '+s('Planejar upgrade','Plan upgrade','Planifier une mise à niveau'));
  let data={pcs:[fresh().parts,fresh().parts],names:[{},{}],results:[{},{}],kind:0};
  try{data=JSON.parse(localStorage.getItem(key))||data;}catch{}
  const status=h('small',{role:'status'});
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data));status.textContent=s('Salvo neste dispositivo','Saved locally','Enregistré ici');}
    catch{status.textContent=s('Não salvo','Unsaved','Non enregistré');}
  }
  const form=h('div',{class:'benchPair'}),report=h('section',{'aria-live':'polite'});
  const now=s('Meu PC','My PC','Mon PC'),future=s('Upgrade planejado','Planned upgrade','Projet');
  const labels={cpu:'CPU',gpu:'GPU',ram:'RAM',disk:'SSD',board:s('Placa-mãe','Board','Carte mère'),psu:s('Fonte','PSU','Alimentation'),chassis:s('Gabinete','Case','Boîtier'),cooler:'Cooler'};
  const tasks=uses();
  function draw(){
    clear(form);
    data.pcs.forEach((p,i)=>{
      const col=h('section',{class:'card'},h('h3',null,i?future:now));
      for(const [k,label] of Object.entries(labels)){
        const input=h('input',{placeholder:s('Modelo opcional','Optional model','Modèle facultatif'),value:data.names[i][k]||'',maxLength:70,
          'aria-label':label+' '+(i?future:now),oninput:()=>{data.names[i][k]=input.value;save();}});
        const select=h('select',{onchange:()=>{p[k]=+select.value;data.results[i]={};save();update();}},
          options[k].map((v,j)=>h('option',{value:j,selected:p[k]===j},v)));
        col.append(h('label',null,label,select),['cpu','gpu','disk'].includes(k)&&input);
      }
      col.append(h('b',null,s('Resultados próprios','Your measurements','Vos mesures')));
      for(const k of ['FPS','Render (s)','SSD (MB/s)']){
        const field=h('input',{type:'number',min:0,step:'any',placeholder:'—',value:data.results[i][k]||'',oninput:()=>{
          data.results[i][k]=field.valueAsNumber>0?field.valueAsNumber:null;save();update();
        }});
        col.append(h('label',null,k,field));
      }
      form.append(col);
    });
    update();
  }
  function update(){
    const [a,b]=data.pcs,A=profile(a),B=profile(b);
    clear(report,h('h3',null,s('Impacto estimado','Estimated impact','Impact estimé')));
    const errors=data.pcs.map(faults);
    errors.forEach((e,i)=>{
      if(e.length)report.append(h('p',{class:'pcFault'},i?future:now,' · ',s('Revise','Check','Vérifiez'),' ',e.map(k=>labels[k]||'PCIe ×2').join(', ')));
    });
    function row(label,x,y,bar=false){
      const d=delta(x,y);
      report.append(h('div',{class:'benchRow'},h('b',null,label),h('span',null,x,' → ',y,'  ·  ',pct(d)),
        bar&&h('div',null,[x,y].map(n=>h('i',{style:'width:'+100*n/Math.max(x,y)+'%'})))));
    }
    if(!errors.some(e=>e.length)){
      tasks.forEach((t,k)=>row(t,workload(A,k),workload(B,k),true));
      for(const k of Object.keys(A))row(k.toUpperCase()+(['cpu','gpu'].includes(k)?'':' GB'),A[k],B[k]);
      row('W',metrics(a).watts,metrics(b).watts);
      const cost=Object.entries(prices(b)).reduce((n,[k,v])=>n+(a[k]===b[k]?0:v),0);
      report.append(h('p',null,s('Peças trocadas · custo fictício','Changed parts · simulated cost','Pièces changées · coût fictif'),' R$ ',cost));
      const gain=p=>workload(p,data.kind);
      const rank=['cpu','gpu','ram'].map(k=>[k,gain({...A,[k]:B[k],...(k==='gpu'?{vram:B.vram}:{})})-gain(A)]).sort((a,b)=>b[1]-a[1]);
      const [best,extra]=rank[0];
      report.append(h('strong',null,tasks[data.kind],' · ',extra>0?s('Maior ganho isolado no modelo','Largest isolated model gain','Gain isolé maximal')+' → '+best.toUpperCase()+' (+'+extra+')':
        s('Sem ganho isolado previsto. Priorize capacidade apenas se faltar espaço ou memória.','No isolated gain predicted. Add capacity only if needed.','Aucun gain isolé prévu. Vérifiez vos besoins en capacité.')));
      if(gain(B)<gain(A))report.append(h('p',{class:'pcFault'},s('O plano reduz o desempenho estimado.','The plan reduces estimated performance.','Le projet réduit la performance estimée.')));
      if(B.ram<[16,32,16][data.kind])report.append(h('p',null,s('Considere 32 GB para edição.','Consider 32 GB for editing.','Envisagez 32 Go pour le montage.')));
      if(metrics(b).watts>.8*metrics(b).capacity)report.append(h('p',null,s('Pouca margem na fonte. Confira os picos de consumo.','Low PSU margin. Check peak draw.','Vérifiez les pics de puissance.')));
    }
    if(!errors[0].length){
      const picks=suggestions(a,data.kind,data.limit??3000);
      report.append(h('h3',null,s('Trocas individuais por custo-benefício','Single upgrades by value','Améliorations par rendement')));
      if(!picks.length)report.append(h('p',null,s('Sem troca individual compatível com ganho neste orçamento.','No compatible single upgrade within budget.','Aucun gain individuel compatible dans ce budget.')));
      for(const pick of picks.slice(0,3)){
        report.append(h('p',null,pick.id.toUpperCase(),' · ',pick.name,' · R$ ',pick.cost,' · +',pick.gain,' ',
          button(s('Planejar só esta troca','Plan only this swap','Planifier ce seul changement'),()=>{
            data.pcs[1]=pick.parts;data.names[1]={...data.names[0],[pick.id]:''};data.results[1]={};save();draw();
          })));
      }
    }
    report.append(h('h3',null,s('Medições informadas','Entered measurements','Mesures saisies')));
    let count=0;
    for(const [k,x] of Object.entries(data.results[0])){
      const y=data.results[1][k];
      if(x&&y){
        row(k,x,y);count++;
        const change=k==='Render (s)'?x-y:y-x;
        report.append(h('small',null,change===0?s('Sem mudança','Unchanged','Inchangé'):change>0?s('Melhor','Better','Mieux'):s('Pior','Worse','Moins bien'),
          ' · ',Math.round(Math.abs(change)*100)/100,' ',k==='Render (s)'?'s':k==='FPS'?'FPS':'MB/s'));
      }
    }
    if(!count)report.append(h('p',null,s('Preencha a mesma métrica nos dois PCs.','Enter matching measurements.','Saisissez deux mesures identiques en unité.')));
  }
  const test=h('div',{class:'card'}),output=h('p',{role:'status'});
  function display(){
    output.textContent=data.rate?data.rate+' M iter/s'+(data.base?' · '+data.base+' → '+data.rate+' ('+pct(delta(data.base,data.rate))+')':''):'';
  }
  const run=button(s('Testar este dispositivo','Test this device','Tester cet appareil'),async()=>{
    run.disabled=true;output.textContent='…';
    try{data.rate=(await measure()).rate;save();display();}finally{run.disabled=false;}
  });
  test.append(h('b',null,'CPU · JavaScript'),h('p',null,s('Mediana de 5 amostras em uma thread. Salve antes da troca e repita no mesmo navegador após o upgrade. Não mede GPU ou disco.','Median of 5 single-thread samples. Save before upgrading and repeat in the same browser. GPU and disk excluded.','Médiane de 5 essais sur un fil. Répétez sur le même navigateur après modification. GPU et disque exclus.')),run,output,
    button(s('Fixar resultado atual','Set baseline','Mémoriser'),()=>{if(data.rate){data.base=data.rate;save();display();}}));
  display();
  const real=planner(),sim=h('section');
  const tabs=h('div',{class:'rowline'}),intro=h('p',{class:'benchIntro'});
  const pages=[real,test,sim];
  const tabLabels=[s('Hardware real','Real hardware','Matériel réel'),s('Testar CPU','Test CPU','Tester le CPU'),s('Simular montagem','Simulate build','Simuler le montage')];
  const instructions=[
    s('Escolha seu processador e sua placa de vídeo em Atual. Em Upgrade, altere uma peça por vez. As barras mostram referências publicadas. Ofertas e medições são opcionais.','Choose current parts and change one at a time. Bars show published results. Prices and measurements are optional.','Sélectionnez les composants actuels puis changez une pièce. Prix et mesures facultatifs.'),
    s('Este teste mede quantos milhões de operações por segundo o navegador executa. Feche abas pesadas e repita nas mesmas condições.','Measures millions of iterations per second. Close busy tabs and repeat under matching conditions.','Mesure des millions d’itérations par seconde. Répétez à conditions identiques.'),
    s('Use os perfis fictícios da bancada para aprender como cada peça afeta uma tarefa.','Explore the simulated components of the workbench.','Explorez les composants simulés de l’atelier.')
  ];
  function show(i){
    pages.forEach((page,j)=>{page.hidden=i!==j;tabs.children[j].classList.toggle('primary',i===j);tabs.children[j].setAttribute('aria-pressed',String(i===j));});
    intro.textContent=instructions[i];
  }
  tabLabels.forEach((label,i)=>tabs.append(button(label,()=>show(i))));
  root.append(tabs,intro,...pages);show(parts?2:0);
  sim.append(h('h3',null,s('Comparar configurações','Compare configurations','Comparer les configurations')),
    h('p',null,s('Selecione o perfil mais próximo. Nomes são etiquetas. Índices didáticos usam CPU, GPU e limites de memória, sem prever FPS reais. Compare medições com a mesma cena, resolução e ajustes. Menos segundos é melhor. Alterar um perfil limpa suas medições.','Select the closest profile. Names are labels. Scores model CPU, GPU and memory thresholds, not actual FPS. Match scenes and settings. Lower seconds are better. Profile changes clear measurements.','Choisissez le profil proche. Noms indicatifs. Indices simulés selon CPU, GPU et mémoire. Comparez à réglages identiques. Moins de secondes est préférable. Changer de profil efface les mesures.')),
    h('div',{class:'rowline'},button(s('Copiar meu PC para o plano','Copy PC to plan','Copier vers le projet'),()=>{data.pcs[1]={...data.pcs[0]};data.names[1]={...data.names[0]};data.results[1]={};save();draw();}),
    parts&&button(s('Usar montagem no plano','Use build in plan','Utiliser le montage'),()=>{data.pcs[1]={...parts};data.names[1]={};data.results[1]={};save();draw();}),status),
    form,h('label',null,s('Prioridade','Priority','Priorité'),h('select',{onchange:e=>{data.kind=+e.target.value;save();update();}},tasks.map((v,i)=>h('option',{value:i,selected:data.kind===i},v)  ))),
    h('label',null,s('Orçamento para sugestões · R$','Suggestion budget · R$','Budget · R$'),
      h('input',{type:'number',min:0,value:data.limit??3000,oninput:e=>{data.limit=Math.max(0,+e.target.value);save();update();}})),report);
  draw();
}
