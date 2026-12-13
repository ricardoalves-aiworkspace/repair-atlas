import {targetsFor,savedRepair,repairKey} from '../core/repairProgress.js';
import {component,course} from '../core/course.js';
import {encyclopedia,atlasTitle,roadmap,pathTitle,interview,tutor,manipulate} from './tutor.js';
import {useTool,lessons} from './learn.js';
import {modal} from './workshop.js';
import {historyFile,mergeHistory} from '../core/offline.js';
import { h, clear } from './dom.js';
import { t,tl } from '../i18n/index.js';
import { trainingScene } from '../engine/trainer.js';
import { say as s, cases, titles, tools, tasks, handling, basicTools, trayAfter, corrections, verification, evaluate, points, qualified } from '../core/training.js';

const key='atlas:academy:1';
let data = { name:'', results:[], assignment:null };
try { const saved=JSON.parse(localStorage.getItem(key)); if(Array.isArray(saved?.results))data=saved; } catch {}
const button=(text,onclick,cls='')=>h('button',{class:'btn '+cls,onclick},text);
export const labTitle=()=>s('Laboratório','Lab','Labo');
const levels=()=>[s('Fundamentos','Basics','Bases'),s('Intermediário','Intermediate','Intermédiaire'),s('Avançado','Advanced','Avancé')];
const results=()=>data.results.filter(r=>r.name===data.name);
const title=c=>tl(titles[c.type])+' · '+tl(c.symptom);
function save(){
  try{localStorage.setItem(key,JSON.stringify(data));}
  catch{alert(t('lab.unsaved'));}
}
function report(rows) {
  return h('div',{class:'report'},[...rows].reverse().map(r=>h('div',null,
    h('b',null,r.name,' · ',title(cases[r.id])),h('small',null,new Date(r.at).toLocaleDateString(),' · ',t('lab.points',{n:r.score})))));
}
function printPage(content){
  const div=h('section',{id:'printAtlas'},content);
  document.body.append(div);
  try{window.print();}finally{div.remove();}
}
export const profile=()=>data;
export function academy(sound,start=null,finish=null){
  const dlg=h('dialog',{class:'dlg academy','aria-label':labTitle()});
  document.body.append(dlg);
  const area=h('div',{class:'academyBody'});
  let view,teacher=false,beginner=true;
  try{beginner=localStorage.getItem('atlas:guided')!=='off';}catch{}
  function switchMode(){
    beginner=!beginner;
    try{localStorage.setItem('atlas:guided',beginner?'on':'off');}catch{}
  }
  const closeScene=()=>{view?.close();view=null;};
  dlg.onclose=()=>{closeScene();dlg.remove();document.dispatchEvent(new Event('atlas-results'));};
  dlg.append(h('div',{class:'dlg-head'},h('h3',null,labTitle()+' · Repair Atlas'),button('×',()=>dlg.close())),area);
  dlg.showModal();
  function home(){
    closeScene();
    const rows=results();
    const profile=h('input',{placeholder:s('Nome ou apelido','Name or nickname','Nom ou pseudo'),value:data.name,maxLength:60,
      onkeydown:e=>{if(e.key==='Enter'){data.name=profile.value.trim();save();home();}}});
    const done=cases.filter(c=>rows.some(r=>r.id===c.id&&r.score>=70)).length;
    const certificate=s('Certificado de conclusão','Certificate of completion','Certificat de réussite');
    clear(area,
      h('div',{class:'rowline'},...[
        s('Aluno','Student','Élève'),s('Professor','Teacher','Enseignant')
      ].map((name,i)=>button(name,()=>{teacher=!!i;home();},teacher===!!i?'primary':''))),
      h('p',{class:'hint'},s('Modelos genéricos e medições fictícias. Atividades e perfis ficam neste navegador.','Generic models and fictional readings. Activities and profiles stay in this browser.','Modèles génériques et mesures fictives. Activités et profils restent dans ce navigateur.')),
      !teacher&&h('div',{class:'rowline'},profile,button(s('Aplicar','Apply','Appliquer'),()=>{data.name=profile.value.trim();save();home();}),h('strong',null,'★ ',done,' / ',cases.length),h('progress',{max:cases.length,value:done})),
      !teacher&&h('small',null,s('Obtenha 70 pontos em cada caso e informe o nome para imprimir o certificado de prática.','Earn 70 points in each case and enter a name to print the practice certificate.','Obtenez 70 points par cas et entrez un nom pour imprimer le certificat de pratique.')),
      teacher&&h('p',null,s('Escolha um exercício para destacar no modo aluno desta máquina.','Select a case to highlight for students on this device.','Choisissez un cas à mettre en avant sur cet appareil.')),
      data.assignment!=null&&h('div',{class:'rowline'},h('b',null,'★ ',title(cases[data.assignment])),
        teacher?button('×',()=>{data.assignment=null;save();home();}):button(t('guided.start'),()=>run(cases[data.assignment]),'primary')),
      !teacher&&h('div',{class:'rowline'},button(pathTitle(),()=>roadmap(rows,run),'primary'),button(atlasTitle(),()=>encyclopedia('power',run))),
      !teacher&&cases.map(c=>{
        const pending=savedRepair(data.name,c);
        return pending&&button(s('Retomar','Resume','Reprendre')+' · '+title(c)+' · '+(pending.index+1)+'/'+c.steps.length,()=>run(c));
      }),
      !teacher&&data.name&&qualified(rows)&&button(certificate,()=>printPage([
        h('h1',null,certificate),h('h2',null,data.name),h('p',null,'Repair Atlas · ',labTitle(),' · ',cases.length,'/',cases.length,' · ',new Date().toLocaleDateString()),
        h('p',null,s('Prática simulada sem acreditação profissional.','Simulated practice without professional accreditation.','Simulation sans accréditation professionnelle.'))
      ]),'primary'),
      levels().map((name,i)=>[h('h4',null,name),h('div',{class:'lessons'},cases.filter(c=>c.level===i).map(c=>{
        const best=Math.max(0,...rows.filter(r=>r.id===c.id).map(r=>r.score));
        return h('button',{class:'choice',onclick:()=>{if(teacher){data.assignment=c.id;save();home();}else run(c);}},
          h('b',null,tl(titles[c.type]),' →'),h('small',null,tl(c.symptom)),
          !teacher&&best>0&&h('strong',null,best>=70?'★ ':'',t('lab.points',{n:best})));
      }))]),
      h('h4',null,t('tab.history')),teacher&&button(s('Imprimir relatório','Print report','Imprimer le rapport'),()=>printPage(report(data.results))),
      report(teacher?data.results:rows));
    dlg.scrollTop=0;
  }
  function run(c){
    const canvas=h('canvas',{class:'practice3d'});
    const panel=h('div',{class:'exercise'});
    const bar=h('progress',{value:0,max:c.steps.length});
    const message=h('p',{role:'status',class:'actionNote'});
    const stage=h('div',{class:'repairStage'},canvas),markers=h('div',{class:'targets'});
    const log=h('div',{class:'repairLog'}),route=h('div',{class:'repairRoute'});
    const readout=h('div',{class:'repairState','aria-live':'polite'},tl(c.symptom));
    const help=useTool(),lesson=lessons()[c.id];
    Object.keys(handling).forEach(id=>help[id]=tl(tasks[id]));
    help.meter=s('Encaixe a ponta preta em COM e a vermelha em TP. O visor libera a medição e o relatório virtual quando ambas estiverem conectadas.','Place black on COM and red on TP to unlock the reading and virtual report.','Placez le noir sur COM et le rouge sur TP pour obtenir le rapport.');
    const trayBox=h('div',{class:'partsTray','aria-live':'polite'});
    let tray=[];
    function transfer(action,i){
      tray=trayAfter(tray,action,i);
      const names={cover:s('Tampa','Cover','Capot'),cable:s('Cabo','Cable','Nappe'),shield:s('Proteção','Shield','Protection')};
      clear(trayBox,h('b',null,s('Bandeja','Tray','Plateau'),' · ',tray.length),
        tray.map(k=>h('span',null,names[k]||((c.type==='mobile'?s('Presilha','Clip','Clip'):s('Parafuso','Screw','Vis'))+' '+(1+Number(k.at(-1)))))));
    }
    transfer('init');
    const phases=[s('Preparar','Prepare','Préparer'),s('Medir','Measure','Mesurer'),s('Diagnosticar','Diagnose','Diagnostic'),s('Reparar','Repair','Réparer'),s('Remontar','Reassemble','Remonter'),s('Verificar','Verify','Vérifier')];
    const focus=[s('Fonte','PSU','Alimentation'),'CPU','RAM B2','SSD NVMe',s('Bateria','Battery','Batterie'),'HDMI',s('Sensor','Sensor','Capteur'),s('Placa','Board','Carte'),'UEFI','SO-DIMM B'][c.id];
    stage.append(markers);
    const key=repairKey(data.name,c.id),pending=savedRepair(data.name,c);
    const status=h('small',{class:'resumeState',role:'status'});
    const misses=pending?.misses||[];
    let index=0,errors=misses.length,restoring=!!pending,active=false,partial=[];
    function persist(){
      if(restoring)return;
      try{
        if(index===c.steps.length){localStorage.removeItem(key);status.textContent='';return;}
        localStorage.setItem(key,JSON.stringify({plan:c.steps.join('/'),index,active,hits:partial,misses,risk:risk.checked}));
        status.textContent=s('Salvo neste navegador','Saved in this browser','Enregistré ici');
      }catch{status.textContent=s('Não foi possível salvar','Save unavailable','Sauvegarde impossible');}
    }
    function reset(){
      if(!confirm(s('Reiniciar esta missão e apagar a tentativa em andamento?','Restart and clear this attempt?','Recommencer et effacer cette tentative ?')))return;
      try{localStorage.removeItem(key);}catch{}
      closeScene();run(c);
    }
    function review({index:i,choice}){
      const step=c.steps[i];
      const label=typeof choice==='number'?tl(cases[choice]?.cause||c.cause):
        choice.startsWith('fix-')?tl(corrections[Number(choice.slice(4))]||corrections[c.id]):tools[choice]?tl(tools[choice]):'—';
      const expected=step==='diagnosis'?tl(c.cause):step==='correction'?tl(corrections[c.id]):tl(tools[step]);
      return h('div',{class:'reviewRow'},h('b',null,i+1,' · ',label,' → ',expected),h('p',null,help[step]||lesson));
    }
    const lens=h('canvas',{class:'inspectionLens',width:280,height:280,hidden:true});
    stage.append(lens);
    const inspect=(name,fn)=>{
      const b=button(name,()=>{
        const on=b.getAttribute('aria-pressed')!=='true';
        b.setAttribute('aria-pressed',String(on));b.classList.toggle('primary',on);fn(on);
      });
      b.setAttribute('aria-pressed','false');return b;
    };
    const xray=inspect(s('Raio-X','X-ray','Rayons X'),on=>view?.xray(on));
    const magnify=inspect(s('Lupa ×3','Lens ×3','Loupe ×3'),on=>{lens.hidden=!on;view?.inspect(lens);});
    stage.addEventListener('pointermove',e=>{
      if(!lens.hidden)view?.inspect(lens,e.clientX,e.clientY);
    });
    const risk=h('input',{type:'checkbox',checked:!!pending?.risk,onchange:persist});
    const consequences=[
      s('Descarga eletrostática · trocar a memória','Static discharge · replace memory','Décharge électrostatique · remplacer la mémoire'),
      s('Fixação danificada · substituir a placa','Damaged mounting · replace board','Fixation endommagée · remplacer la carte'),
      s('Conector partido · substituir conector','Broken connector · replace connector','Connecteur cassé · remplacer le connecteur'),
      s('Cabo rompido · trocar o cabo','Torn cable · replace cable','Nappe déchirée · changer la nappe'),
      s('Sobreaquecimento · renovar a pasta','Overheating · renew paste','Surchauffe · renouveler la pâte')
    ];
    const relay=()=>document.dispatchEvent(new CustomEvent('atlas-live',{detail:{id:c.id,step:index,score:points(errors)}}));
    const choices=cases.map(x=>x.id);
    for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
    const coach=h('div'),guided=h('input',{type:'checkbox',checked:beginner,onchange:()=>{switchMode();explain();}});
    function explain(){
      const step=c.steps[index];
      clear(coach,step&&beginner&&tutor(step,help,lesson));
      stage.classList.toggle('guidedBench',beginner);
    }
    clear(area,h('label',{class:'check',style:'float:right'},risk,s('Simular danos','Simulate damage','Simuler les dégâts')),button('← '+labTitle(),()=>{finish=null;home();}),h('h2',null,title(c)),bar,
      h('div',{class:'rowline'},h('label',{class:'check'},guided,s('Modo iniciante','Beginner mode','Mode débutant')),
        component[c.id]&&button(atlasTitle(),()=>encyclopedia(component[c.id])),button(s('Centralizar 3D','Center 3D','Recentrer 3D'),()=>view?.center())),
      h('div',{class:'rowline'},xray,magnify,button(s('Reiniciar','Restart','Recommencer'),reset),status),
      h('details',{class:'inspectionHelp'},h('summary',null,s('Como inspecionar e retomar','Inspect and resume','Inspecter et reprendre')),
        h('p',null,s('Raio-X deixa a tampa e a proteção transparentes. Com a lupa ligada, passe o ponteiro ou o dedo sobre a peça. Cada ação fica salva neste navegador. Abra o mesmo caso com o mesmo perfil para continuar.','X-ray reveals the interior. Move over a part to magnify. Reopen the case in this browser with the same profile to continue.','La vue X révèle l’intérieur. Déplacez la loupe sur la pièce. Rouvrez le cas avec le même profil et navigateur.'))),
      interview(c),
      h('p',{class:'missionGoal'},s('Objetivo · Corrija o sintoma e confirme no autoteste.','Goal · Fix the symptom and verify it.','But · Corrigez et vérifiez.'),' ',s('Resultado esperado','Expected result','Résultat attendu'),' · ',verification[c.id]),route,
      h('div',{class:'practice'},h('div',null,stage,readout,trayBox,coach),h('div',null,message,panel)),log,
      h('small',null,s('Simulação simplificada. Cada erro custa 10 pontos.','Simplified simulation. Each error costs 10 points.','Simulation simplifiée. Chaque erreur coûte 10 points.')));
    dlg.scrollTop=0;
    try{view=trainingScene(canvas,c.type,c.id);}catch{xray.disabled=magnify.disabled=true;canvas.replaceWith(h('p',null,t('home.error')));}
    function choose(choice,applied=false){
      const step=c.steps[index];
      if(step==='test'&&tray.length)return;
      if(!evaluate(c,index,choice)){
        misses.push({index,choice});errors++;persist();relay();
        const fault={esd:0,driver:1,pry:2,pin:3,paste:4}[c.steps[index]];
        if(risk.checked&&fault!==undefined){
          clear(panel,h('h3',{class:'broken'},consequences[fault]),h('p',null,t('lab.points',{n:points(errors)})),
            button(s('Reparar e retomar','Repair and resume','Réparer et reprendre'),draw,'primary'));
          return;
        }
        message.textContent='−10 · '+(help[choice]||lesson)+' '+(help[step]?tl(tasks[step]):'');
        panel.querySelector('small').textContent=(index+1)+' / '+c.steps.length+' · '+t('lab.points',{n:points(errors)});
        return;
      }
      if(help[step]&&!applied){
        const meter=step==='meter';
        const count=targetsFor(step);
        active=true;persist();
        const location=step==='close'?s('Tampa','Cover','Capot'):step==='esd'?s('Proteção ESD','ESD protection','Protection ESD'):count===4?s('Tampa','Cover','Capot'):step==='test'?s('Autoteste','Self-test','Autotest'):focus;
        const counter=h('b',null,'0 / ',count);
        let hits=0,handle;const probes=[];
        const targets=Array.from({length:count},(_,i)=>{
          const b=button(meter?(i?'TP':'COM'):String(i+1),()=>{
            if(b.disabled)return;
            partial.push(i);
            if(partial.length<count)persist();
            if(step==='sodimm')view?.clip(i);
            b.disabled=true;b.textContent='✓';counter.textContent=++hits+' / '+count;
            if(count===4){view?.drag(null);if(!restoring)sound('screw');view?.release(i,step==='tighten'||step==='snap');transfer(step,i);}
            if(meter){
              view?.probe(i);probes[i].disabled=true;
              readout.textContent=hits===1?'1 / 2 · '+(i?'TP ✓ · COM …':'COM ✓ · TP …'):tl(c.reading);
            }
            if(hits===count){probes.forEach(el=>el.remove());handle?.remove();clear(markers);view?.mark('',[]);choose(choice,true);}
          },'repairTarget');
          if(meter)b.classList.add(i?'positive':'negative');
          b.setAttribute('aria-label',meter?(i?'TP':'COM'):location+' '+(i+1));
          return b;
        });
        clear(markers,targets);view?.mark(step,targets);
        if(meter){
          readout.textContent='COM … · TP …';
          for(const i of [0,1])probes.push(manipulate(stage,targets,step,view,i));
          handle=h('div',{class:'probeDock'},probes);stage.after(handle);
        }else if(!['test','service','snap'].includes(step))handle=manipulate(stage,targets,step,view);
        message.textContent=tl(tools[step])+' · '+location;
        clear(panel,h('small',null,index+1,' / ',c.steps.length),h('h3',null,s('Toque nos círculos do modelo','Tap the circles on the model','Touchez les cercles du modèle'),' · ',counter),
          meter&&h('p',null,help.meter),
          handle&&!meter&&step!=='tighten'&&h('p',null,step==='driver'?s('Arraste a chave até um parafuso e gire o círculo para a esquerda ou toque para soltá-lo.','Drag the driver to a screw and turn left or tap to release.','Glissez le tournevis et tournez à gauche ou touchez.'):s('Arraste a ferramenta até o círculo para encaixar. Também é possível tocar no alvo.','Drag the tool to snap into the circle or tap it.','Glissez l’outil vers le cercle ou touchez-le.')),
          !beginner&&!meter&&h('p',null,help[step]),step==='service'&&h('b',null,tl(corrections[c.id])));
        targets[0].focus({preventScroll:true});
        stage.scrollIntoView({block:'nearest'});
        return;
      }
      if(['driver','pry'].includes(step))transfer('open');
      else if(!['tighten','snap'].includes(step))transfer(step);
      const effect={
        esd:s('Proteção ativa','Protection active','Protection active'),
        driver:s('Tampa removida','Cover removed','Capot retiré'),pry:s('Travas liberadas','Clips released','Clips libérés'),
        supply:s('Plugue ATX liberado','ATX plug released','Prise ATX libérée'),battery:s('Bateria desconectada','Battery disconnected','Batterie débranchée'),
        hdmi:s('Porta HDMI alinhada','HDMI port aligned','Port HDMI aligné'),sodimm:s('Grampos abertos','Clips released','Clips ouverts'),
        insert:s('Memória encaixada','Memory seated','Mémoire insérée'),
        unlock:s('Trava aberta','Latch opened','Verrou ouvert'),unplug:s('Cabo retirado','Cable removed','Nappe retirée'),
        lift:s('Proteção retirada','Shield removed','Protection retirée'),seat:s('Proteção instalada','Shield fitted','Protection installée'),
        plug:s('Cabo encaixado','Cable seated','Nappe insérée'),lock:s('Cabo travado','Cable secured','Nappe verrouillée'),
        close:s('Tampa alinhada','Cover aligned','Capot aligné'),tighten:s('Quatro parafusos apertados','Four screws tightened','Quatre vis serrées'),
        snap:s('Quatro presilhas fechadas','Four clips closed','Quatre clips fermés'),
        meter:tl(c.reading),diagnosis:tl(c.cause),correction:tl(corrections[c.id]),
        brush:s('Poeira removida','Dust removed','Poussière retirée'),paste:s('Pasta aplicada','Paste applied','Pâte appliquée'),
        pin:s('Sinal reconectado','Signal restored','Signal rétabli'),service:tl(corrections[c.id])+' ✓',test:verification[c.id]
      }[step]||tl(tools[step]);
      message.textContent='✓ '+effect;
      readout.textContent=effect;
      log.prepend(h('div',null,'✓ ',index+1,' · ',effect));
      if(!restoring)sound(choice==='driver'?'screw':'click');
      if(Object.hasOwn(tools,choice))view?.animate(choice,restoring);
      active=false;partial=[];
      bar.value=++index;persist();
      if(restoring)return;
      relay();
      if(index===c.steps.length){
        clear(coach);guided.disabled=true;
        const score=points(errors);
        data.results.push({name:data.name,id:c.id,score,at:Date.now()});save();
        const {next}=course(results());
        if(finish){finish(score);finish=null;}
        route.querySelectorAll('span').forEach(el=>el.className='passed');
        clear(panel,h('h2',null,score>=70?'★ ':'',t('lab.points',{n:score})),
          h('p',null,lesson),h('p',null,s('Antes','Before','Avant'),' · ',tl(c.reading)),
          h('strong',null,tl(corrections[c.id])),h('div',{class:'reading'},s('Depois','After','Après'),' · ',verification[c.id]),
          h('p',null,score>=70?s('Aprovado','Passed','Réussi'):s('Repita para alcançar 70 pontos.','Retry to earn 70 points.','Réessayez pour obtenir 70 points.')),
          h('h3',null,s('Revisão da tentativa','Attempt review','Bilan'),' · ',misses.length,s(' erros',' errors',' erreurs')),
          misses.length?misses.map(review):h('p',null,s('Todas as escolhas corretas na primeira tentativa.','All choices correct first time.','Tous les choix corrects au premier essai.')),
          score>=70&&next&&button(s('Próxima missão','Next mission','Mission suivante')+' · '+title(next),()=>{closeScene();run(next);},'primary'),
          button(s('Repetir','Retry','Refaire'),()=>{closeScene();run(c);}),
          button(labTitle(),home,'primary'));
      } else draw();
    }
    function draw(){
      explain();
      const step=c.steps[index];
      const phase=index<c.steps.indexOf('meter')?0:step==='meter'?1:step==='diagnosis'?2:step==='test'?5:index>=c.steps.indexOf('seat')?4:3;
      view?.focus(step);
      clear(route,phases.map((name,i)=>h('span',{class:i===phase?'current':i<phase?'passed':''},i<phase?'✓ ':i+1+' ',name)));
      const shortList=list=>list.filter(id=>id!==c.id).slice(0,2);
      const options=shortList(choices);options.splice((c.id+index)%3,0,c.id);
      const available=basicTools.filter(id=>id!==step);
      const toolsHere=[available[(index+c.id)%8],available[(index+c.id+3)%8]];
      toolsHere.splice((index+1)%3,0,step);
      clear(panel,h('small',null,index+1,' / ',c.steps.length,' · ',t('lab.points',{n:points(errors)})),
        index>c.steps.indexOf('meter')&&step!=='test'&&phase<4&&h('div',{class:'reading'},tl(c.reading)),
        h('h3',null,step==='correction'?s('Qual correção testar?','Which repair would you test?','Quelle correction tester ?'):step==='diagnosis'?s('Qual é a falha?','What failed?','Quelle est la panne ?'):tl(tasks[step])),
        step==='diagnosis'&&h('details',{class:'learnEntry'},h('summary',null,s('O que observar na peça?','What should I look for?','Que faut-il observer ?')),h('p',null,[
          s('Marcas escuras no módulo.','Dark marks on the module.','Traces sombres sur le module.'),
          s('Poeira bloqueando o dissipador.','Dust blocking the heat sink.','Poussière sur le radiateur.'),
          s('Contato desalinhado e oxidado.','Misaligned oxidized contact.','Contact oxydé et décalé.'),
          s('Encaixe desalinhado.','Misaligned socket.','Connecteur décalé.'),
          s('A faixa vermelha é um alerta virtual. Confira a capacidade no relatório.','The red stripe is a virtual alert. Check the capacity report.','La bande rouge est une alerte virtuelle. Vérifiez la capacité.'),
          s('Pino torto com oxidação.','Bent oxidized pin.','Broche tordue et oxydée.'),
          s('Sensor coberto de poeira.','Dusty sensor.','Capteur poussiéreux.'),
          s('Escurecimento na placa.','Scorching on the board.','Traces de brûlure.'),
          s('Sem sinal físico evidente. Consulte a verificação da UEFI.','No visible damage. Check UEFI validation.','Aucun dégât visible. Vérifiez l’UEFI.'),
          s('Um lado do SO-DIMM está elevado. Compare os grampos.','One side of the SO-DIMM is raised. Compare the clips.','Un côté du module est relevé. Comparez les clips.')
        ][c.id])),
        !handling[step]&&help[step]&&h('p',null,s('Escolha a ferramenta. Depois toque no ponto indicado no aparelho.','Pick a tool, then tap the marked spot.','Choisissez un outil puis touchez le repère.')),
        h('div',{class:'toolGrid repairOptions'},handling[step]?button(tl(tools[step])+' →',()=>choose(step),'primary'):step==='correction'?
          options.map(id=>button(tl(corrections[id]),()=>choose('fix-'+id))):step==='diagnosis'?
          options.map(id=>button(tl(cases[id].cause),()=>choose(id))):
          toolsHere.map(id=>button(tl(tools[id]),()=>choose(id)))),
        !handling[step]&&h('details',{class:'learnEntry'},h('summary',null,help[step]?s('Para que serve cada ferramenta?','What does each tool do?','À quoi sert chaque outil ?'):s('Como interpretar a leitura?','How to read this result?','Comment interpréter ?')),
          help[step]?toolsHere.map(k=>h('p',null,h('b',null,tl(tools[k])+' · '),help[k])):h('p',null,lesson)));
    }
    if(pending){
      while(index<pending.index){
        const step=c.steps[index];
        if(targetsFor(step)===4)for(let i=0;i<4;i++){
          transfer(step,i);view?.release(i,step==='tighten'||step==='snap');
        }
        if(step==='meter')for(const i of [0,1])view?.probe(i);
        if(step==='sodimm')for(const i of [0,1])view?.clip(i);
        choose(step==='diagnosis'?c.id:step==='correction'?'fix-'+c.id:step,true);
      }
    }
    draw();
    if(pending?.active){
      choose(c.steps[index]);
      for(const i of pending.hits)markers.children[i].click();
    }
    restoring=false;relay();
    if(pending)status.textContent=s('Retomado nesta etapa','Resumed here','Repris ici')+' · '+(index+1);
  }
  if(start)run(start);else home();
}

export const backupTitle=()=>s('Meu histórico','My history','Mon historique');
export function backup(imported=false){
  const root=modal(backupTitle());
  const note=h('p',{role:'status'},imported?s('✓ Histórico importado','✓ History imported','✓ Historique importé'):'');
  const field=h('textarea',{rows:6,'aria-label':'JSON',spellcheck:false,value:JSON.stringify(historyFile(data))});
  const download=button(s('Baixar JSON','Download JSON','Télécharger JSON'),()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(historyFile(data))],{type:'application/json'}));
    h('a',{href:url,download:'atlas-history.json'}).click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  const invalid=()=>{note.textContent=s('Confira o arquivo de histórico.','Check your history file.','Vérifiez le fichier.');};
  const input=h('input',{type:'file',accept:'.json',onchange:async()=>{
    const f=input.files[0];if(!f)return;
    if(f.size>1000000)return invalid();
    try{field.value=await f.text();note.textContent='';}catch{invalid();}
  }});
  root.append(h('h3',null,data.name||s('Visitante','Guest','Invité'),' · ',results().length),
    h('p',null,s('Leve os resultados do laboratório para outro dispositivo. Baixe ou copie o texto. Para restaurar, abra o arquivo ou cole o texto e importe. O perfil importado será ativado e os resultados serão combinados.',
      'Save lab scores to a file or copy the text. To restore, open the file or paste the text and import. Activates that profile and merges scores.',
      'Enregistrez les notes du labo ou copiez le texte. Ouvrez le fichier ou collez le texte puis importez pour activer le profil et fusionner les résultats.')),
    download,h('hr'),input,field,button(s('Importar histórico','Import history','Importer'),()=>{
      let next;
      try{next=mergeHistory(data,JSON.parse(field.value));}catch{return invalid();}
      try{localStorage.setItem(key,JSON.stringify(next));}catch{note.textContent=t('lab.unsaved');return;}
      data=next;document.dispatchEvent(new Event('atlas-results'));root.closest('dialog').close();
      backup(true);
    },'primary'),note);
}
