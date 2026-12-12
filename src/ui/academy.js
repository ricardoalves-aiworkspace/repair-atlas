import {modal} from './workshop.js';
import {historyFile,mergeHistory} from '../core/offline.js';
import { h, clear } from './dom.js';
import { t,tl } from '../i18n/index.js';
import { trainingScene } from '../engine/trainer.js';
import { say as s, cases, titles, tools, tasks, corrections, verification, evaluate, points, qualified } from '../core/training.js';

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
  let view,teacher=false;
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
      !teacher&&data.name&&qualified(rows)&&button(certificate,()=>printPage([
        h('h1',null,certificate),h('h2',null,data.name),h('p',null,'Repair Atlas · ',labTitle(),' · 9/9 · ',new Date().toLocaleDateString()),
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
    const message=h('p',{role:'status'});
    let index=0,errors=0;
    const risk=h('input',{type:'checkbox'});
    const consequences=[
      s('Descarga eletrostática · trocar a memória','Static discharge · replace memory','Décharge électrostatique · remplacer la mémoire'),
      s('Fixação danificada · substituir a placa','Damaged mounting · replace board','Fixation endommagée · remplacer la carte'),
      s('Conector partido · substituir conector','Broken connector · replace connector','Connecteur cassé · remplacer le connecteur'),
      s('Cabo rompido · trocar o cabo','Torn cable · replace cable','Nappe déchirée · changer la nappe'),
      s('Sobreaquecimento · renovar a pasta','Overheating · renew paste','Surchauffe · renouveler la pâte')
    ];
    const relay=()=>document.dispatchEvent(new CustomEvent('atlas-live',{detail:{id:c.id,step:index,score:points(errors)}}));
    relay();
    const choices=cases.map(x=>x.id);
    for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
    clear(area,h('label',{class:'check',style:'float:right'},risk,s('Simular danos','Simulate damage','Simuler les dégâts')),button('← '+labTitle(),()=>{finish=null;home();}),h('h2',null,title(c)),bar,
      h('div',{class:'practice'},canvas,panel),message,
      h('small',null,s('Simulação simplificada. Cada erro custa 10 pontos.','Simplified simulation. Each error costs 10 points.','Simulation simplifiée. Chaque erreur coûte 10 points.')));
    dlg.scrollTop=0;
    try{view=trainingScene(canvas,c.type);}catch{canvas.replaceWith(h('p',null,t('home.error')));}
    function choose(choice){
      if(!evaluate(c,index,choice)){
        errors++;relay();
        const fault={esd:0,driver:1,pry:2,pin:3,paste:4}[c.steps[index]];
        if(risk.checked&&fault!==undefined){
          clear(panel,h('h3',{class:'broken'},consequences[fault]),h('p',null,t('lab.points',{n:points(errors)})),
            button(s('Reparar e retomar','Repair and resume','Réparer et reprendre'),draw,'primary'));
          return;
        }
        message.textContent=s('Revise a tarefa e tente novamente.','Review the task and try again.','Relisez la tâche et réessayez.')+' · '+t('lab.points',{n:points(errors)});
        return;
      }
      message.textContent='';
      sound(choice==='driver'?'screw':'click');
      if(Object.hasOwn(tools,choice))view?.animate(choice);
      bar.value=++index;relay();
      if(index===c.steps.length){
        const score=points(errors);
        data.results.push({name:data.name,id:c.id,score,at:Date.now()});save();
        if(finish){finish(score);finish=null;}
        clear(panel,h('h2',null,score>=70?'★ ':'',t('lab.points',{n:score})),
          h('p',null,tl(c.cause)),h('p',null,tl(c.reading)),
          h('strong',null,tl(corrections[c.id])),h('div',{class:'reading'},verification[c.id]),
          button(labTitle(),home,'primary'));
      } else draw();
    }
    function draw(){
      const step=c.steps[index];
      if(step==='correction')choices.push(choices.shift());
      clear(panel,h('small',null,index+1,' / ',c.steps.length,' · ',t('lab.points',{n:points(errors)})),
        index>=3&&h('div',{class:'reading'},tl(c.reading)),
        h('h3',null,step==='correction'?s('Qual correção testar?','Which repair would you test?','Quelle correction tester ?'):step==='diagnosis'?s('Qual é a falha?','What failed?','Quelle est la panne ?'):tl(tasks[step])),
        h('div',{class:'toolGrid'},step==='correction'?
          choices.map(id=>button(tl(corrections[id]),()=>choose('fix-'+id))):step==='diagnosis'?
          choices.map(id=>button(tl(cases[id].cause),()=>choose(id))):
          Object.keys(tools).map(id=>button(tl(tools[id]),()=>choose(id)))));
    }
    draw();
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
