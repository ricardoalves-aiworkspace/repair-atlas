import {devices,compatible,level} from '../core/directory.js';
import { h,clear } from './dom.js';
import { say as s } from '../core/training.js';
import { t,tl,getLang } from '../i18n/index.js';
import { itemsForSlot } from '../data/items.js';
import { evaluateBoot } from '../core/boot.js';

export function modal(title){
  const dlg=h('dialog',{class:'dlg studio','aria-label':title});
  const content=h('div',{class:'studioContent'});
  dlg.append(h('div',{class:'dlg-head'},h('h3',null,title),h('button',{class:'btn',onclick:()=>dlg.close(),'aria-label':t('ui.close')},'×')),content);
  dlg.onclose=()=>dlg.remove();
  document.body.append(dlg);dlg.showModal();
  return content;
}

export const compareTitle=()=>s('Comparar','Compare','Comparer');
export function compare(){
  const root=modal(compareTitle());
  const table=h('div',{class:'compareTable'});
  const selects=[0,1].map(i=>h('select',{'aria-label':compareTitle()+' '+(i+1),onchange:draw},
    devices.map((m,j)=>h('option',{value:j,selected:i===j},[m.manufacturer||m.brand,m.name,m.code].filter(Boolean).join(' ')))));
  function draw(){
    const models=selects.map(select=>devices[+select.value]);
    const rows=[
      [s('Nível do exercício','Exercise level','Niveau'),m=>level(m)+'/3'],
      [s('Ano','Year','Année'),m=>m.year||'—'],
      [t('tree.title'),m=>m.parts?.length||s('Estudo 3D','3D study','Étude 3D')],
      [t('sheet.variants'),m=>m.variants?.length||'—'],
      [t('mode.diagnostic'),m=>m.faults?.length??'—'],
      [t('mode.upgrade'),m=>(m.upgrades||[]).map(id=>tl(m.parts.find(p=>p.id===id)?.name)).filter(Boolean).join(', ')||'—'],
      [s('Peças oficiais cadastradas · confira a variante','Listed OEM parts · verify variant','Pièces officielles · vérifier la variante'),
        m=>compatible(m).map(i=>i.label+' · '+i.spec).join(' / ')||s('Sem confirmação','Unverified','Non confirmé')],
      [s('Tela do estudo','Study display','Écran du modèle'),m=>m.size&&m.size!=='—'?m.size+'″':'—']
    ];
    const keys=new Set(models.flatMap(m=>(m.specs||[]).map(spec=>tl(spec.k))));
    for(const key of keys)rows.push([key,m=>tl(m.specs?.find(spec=>tl(spec.k)===key)?.v)||'—']);
    clear(table,rows.map(([label,get])=>h('div',null,h('b',null,label),models.map(m=>h('span',null,get(m))))));
  }
  root.append(h('div',{class:'pair'},selects),table);draw();
}

export const assistTitle=()=>s('Assistente técnico','Technical assistant','Assistant technique');
export function assist(app,whyInfo){
  const root=modal(assistTitle());
  const {model,sim}=app;
  const part=h('select',{'aria-label':t('tree.title')},model.parts.map(p=>h('option',{value:p.id,selected:app.selected===p.id},tl(p.name))));
  const answer=h('div',{class:'answer',role:'status'});
  const prompt=h('input',{placeholder:s('Pergunte sobre a peça selecionada','Ask about the selected part','Question sur la pièce sélectionnée'),maxLength:400});
  const ai=h('input',{type:'checkbox'});
  const form=h('form',{class:'ask'},prompt,h('button',{class:'btn primary'},s('Perguntar','Ask','Demander')));
  let sequence=0;
  const blocker=h('button',{class:'btn',hidden:true});
  async function ask(question){
    const token=++sequence;
    const p=sim.part(part.value), info=model.info[p.info];
    const check=sim.isRemovable(p.id)?sim.canToggle(p.id):sim.canRemove(p.id);
    blocker.hidden=!check.part||check.part===p.id;
    if(!blocker.hidden){
      blocker.textContent=s('Ver impedimento','Locate blocker','Voir l’obstacle')+' · '+tl(sim.part(check.part)?.name);
      blocker.onclick=()=>{dialog.close();app.showLayer('xray');app.select(check.part,true);};
    }
    const boot=evaluateBoot(sim);
    const matches=p.slot?itemsForSlot(p.slot.type,model.id).map(i=>tl(i.name)+' · '+t(`cls.${i.status}`)):[];
    const facts=[
      [t('details.role'),tl(info?.role)||tl(p.name)],
      [t('details.spec'),tl(info?.spec)||p.spec||'—'],
      [t('details.compat'),[tl(info?.compat),...matches].filter(Boolean).join('\n')||t('details.noInfo')],
      [t('mode.diagnostic'),t(`boot.${boot.code}`)+ (boot.video?'':' · '+s('Sem vídeo','No video','Sans vidéo'))],
      [t('mode.guided'),check.ok?t('details.canAct'):whyInfo(check).text]
    ];
    const q=question.toLowerCase();
    const i=/compat|upgrade|ddr|encaix/.test(q)?2:/test|diag|ligar|boot|power|panne/.test(q)?3:/spec|espec|capaci/.test(q)?1:/funç|serve|role|rôle|function/.test(q)?0:4;
    const result=facts[i];
    clear(answer,h('b',null,result[0]),h('p',null,result[1]),h('small',null,model.name+' · '+tl(p.name)));
    if(!ai.checked)return;
    const note=h('p',{class:'hint'},'…');answer.append(note);
    let session;
    try {
      if(!globalThis.LanguageModel || await LanguageModel.availability()!=='available')throw Error();
      session=await LanguageModel.create();
      const response=await session.prompt('Reply briefly in '+getLang()+'. Use only these simulator facts. Admit unknowns. '+model.name+' '+tl(p.name)+' '+JSON.stringify(facts)+'\n'+question);
      if(token===sequence)note.textContent=response;
    }catch{note.textContent=s('IA local indisponível. Resposta do simulador acima.','Local AI unavailable. Simulator answer above.','IA locale indisponible. Réponse du simulateur ci-dessus.');}
    finally{session?.destroy();}
  }
  form.onsubmit=e=>{e.preventDefault();ask(prompt.value);};
  part.onchange=()=>ask(prompt.value);
  root.append(part,form,h('label',{class:'check'},ai,s('Usar IA do navegador, se instalada','Use browser AI if installed','Utiliser l’IA locale si installée')),
    h('div',{class:'chips'},[t('details.role'),t('details.compat'),t('mode.diagnostic'),s('Por que está bloqueado?','Why blocked?','Pourquoi ce blocage ?')].map((q,i)=>
      h('button',{class:'chip',onclick:()=>{prompt.value=q;ask(['role','compat','diagnostic','blocked'][i]+' '+q);}},q))),answer);
  const dialog=root.closest('dialog');
  const lang={pt:'pt-BR',en:'en-US',fr:'fr-FR'}[getLang()];
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  const status=h('small',{role:'status'});
  const voice=h('div',{class:'rowline'});
  let mic;
  const locate=h('button',{class:'btn primary',onclick:()=>{
    dialog.close();app.showLayer('xray');app.select(part.value,true);
  }},s('Localizar no 3D','Locate in 3D','Voir en 3D'));
  voice.append(locate,blocker);
  if(window.speechSynthesis)voice.append(h('button',{class:'btn',onclick:()=>{
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(answer.innerText);
    utterance.lang=lang;speechSynthesis.speak(utterance);
  }},s('Ouvir resposta','Listen','Écouter')));
  const notice=s('O navegador pode enviar áudio ao serviço de voz.','Your browser may send audio to its speech service.','Le navigateur peut transmettre votre voix à son service vocal.');
  const error=()=>{status.textContent=s('Microfone indisponível. Digite a pergunta.','Microphone unavailable. Type the question.','Micro indisponible. Saisissez votre question.');};
  if(Speech){
    const talk=h('button',{class:'btn',onclick:()=>{
      if(mic){mic.abort();return;}
      try{
        mic=new Speech();mic.lang=lang;
        mic.onresult=e=>{if(dialog.open){prompt.value=e.results[0][0].transcript;ask(prompt.value);}};
        mic.onerror=error;
        mic.onend=()=>{mic=null;talk.textContent=s('Falar','Speak','Parler');};
        mic.start();status.textContent=notice;talk.textContent=s('Parar','Stop','Arrêter');
      }catch{mic=null;error();}
    }},s('Falar','Speak','Parler'));
    voice.append(talk);status.textContent=notice;
  }
  dialog.addEventListener('close',()=>{sequence++;mic?.abort();window.speechSynthesis?.cancel();});
  root.append(voice,status);
  ask('');
}

let audio;
export function cue(kind){
  if(!globalThis.AudioContext)return;
  try {
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume();
    const times=kind==='screw'?5:2;
    for(let i=0;i<times;i++){
      const at=audio.currentTime+i*(times===5 ? .07 : .035);
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.type=times===5?'triangle':'sine';
      osc.frequency.setValueAtTime(times===5?320+i*32:900-i*370,at);
      osc.frequency.exponentialRampToValueAtTime(110,at+.038);
      gain.gain.setValueAtTime(.045,at);gain.gain.exponentialRampToValueAtTime(.0001,at+.043);
      osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+.05);
    }
  } catch { /* Audio is optional. */ }
}
