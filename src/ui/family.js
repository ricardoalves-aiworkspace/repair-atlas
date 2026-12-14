import {chassis} from '../data/chassis.js';
import {benchHeader} from './benchHeader.js';
import {hardware} from './hardware.js';
import {validHardware} from '../core/hardware.js';
import {familyTools} from './familyTools.js';
import {symptomGuide} from './symptomGuide.js';
import {photoGuide,openGuide} from './photoGuide.js';
import {simulatorGoals,partLabel,routesFor} from '../core/repairs.js';
import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {familyLink} from './familyLink.js';
import {familyRoute,familyPlan} from '../core/familyPlan.js';
import {devices,extras} from '../core/directory.js';
import {seriesScene} from '../engine/series.js';
import {studyScene} from '../engine/studies.js';
import {AtlasScene} from '../engine/scene.js';
import {deviceGuide,labels,instruction} from './deviceGuide.js';
import {tl} from '../i18n/index.js';

export function openInvite(hash,describe){
  const [route,offer]=hash.slice(1).split('~');
  const [key,variant]=route.split(':');
  const model=devices.find(m=>familyRoute(m)===key);
  if(model)assist3D(model,describe,model.variants?.find(v=>v.id===variant)?.id,offer);
}

export async function assist3D(model,describe,variant,offer,issue,follow=true){
  const root=modal(model.name+' · Assistência 3D');
  const dialog=root.closest('dialog');
  dialog.classList.add('familyDialog','hwDialog');
  benchHeader(dialog,model.name);
  const {steps,sim,end}=familyPlan(model,variant);
  const study=extras.indexOf(model);
  const names=sim?model.parts.map(p=>tl(p.name)):labels(model);
  if(!sim&&study<0){
    names[0]='Estrutura';
    names.length=model.type==='desktop'?(model.layout==='office'?7:8):5;
  }
  const index=id=>sim?model.parts.findIndex(p=>p.id===id):id;
  const canvas=h('canvas',{'aria-label':'Toque em uma peça para apontar'});
  const stage=h('div',{class:'familyStage'},canvas);
  const info=h('div',{class:'familyInfo','aria-live':'polite'});
  const select=h('select',{'aria-label':'Apontar peça',onchange:()=>point(Number(select.value))},
    h('option',{value:-1},'Escolha uma peça'),names.map((name,i)=>h('option',{value:i},name)));
  let view,position=0,selected=-1,ready=false;
  let assembled=true,loaded=false;
  const unit=hardware(model,dialog,state=>link.publish([-3,state]));
  const link=familyLink(dialog,familyRoute(model)+(variant?':'+variant:''),offer,value=>{
    if(!Array.isArray(value))return false;
    if(value[0]===-3&&validHardware(value[1])){
      mode(true,false);unit.update(value[1]);return;
    }
    if(!value.every(Number.isInteger))return false;
    if(value.length===4){
      if(value[0]!==-2||value[1]!==0)return false;
      diagnosis.open=true;
      return triage.follow(value[2],value[3]);
    }
    if(value.length!==2)return false;
    diagnosis.open=false;
    const [p,i]=value;
    if(p<0||p>steps.length||i< -1||i>=names.length)return false;
    mode(false,false);draw(p,i,false);
  });
  const btn=(text,onclick)=>h('button',{class:'btn',onclick},text);
  const back=btn('← Voltar',()=>draw(position-1));
  const next=btn('Avançar →',()=>draw(position+1));
  next.classList.add('primary');
  const jump=h('input',{type:'range',min:0,max:steps.length,value:0,'aria-label':'Etapa da simulação',onchange:()=>draw(Number(jump.value))});
  const goals=simulatorGoals(model,sim);
  const options=Object.keys(goals).map(kind=>({kind,label:partLabel(kind)+' · 3D'}));
  const photos=routesFor(model);
  for(const {kind} of photos)if(goals[kind]==null)options.push({kind,label:partLabel(kind)+' · Fotos neste aparelho'});
  const diagnosis=h('details',{class:'familyBoard'},h('summary',null,'Diagnóstico por sintoma'));
  const triage=symptomGuide(model,options,kind=>{
    const target=goals[kind];
    if(target==null)return openGuide(model,photos.find(route=>route.kind===kind).id);
    const step=steps.findIndex(s=>s.id===target&&s.kind==='out');
    diagnosis.open=false;
    mode(false,false);draw(step<0?position:step,index(target));
    stage.scrollIntoView({block:'center'});
  },null,(check,answer)=>link.publish([-2,0,check,answer]));
  diagnosis.append(h('small',null,model.name,' · ',model.code||sim?.variant?.code||model.brand),triage);
  const tools=familyTools(dialog,link,()=>{
    if(assembled)return unit.snapshot();
    if(!ready)return;
    if(!sim)return view.snapshot();
    view.withLayers(view.drawScene);
    return canvas;
  },()=>model.name+'. '+(diagnosis.open?triage.innerText:assembled?unit.status.innerText:info.innerText));
  const use=btn('Usar aparelho',()=>mode(true));
  const dismantle=btn('Desmontar e montar',()=>mode(false));
  const controls=h('div',{class:'hwSteps'},select,info,jump,h('div',{class:'rowline'},back,btn('Ver etapa',()=>draw(position)),next));
  const rail=h('aside',{class:'hwRail'},controls,model.shell&&h('p',null,'Estudo 3D esquemático · ',model.code,'. ',chassis[model.shell].note,' ',h('a',{href:model.url,target:'_blank',rel:'noopener'},'Fonte do fabricante ↗')),diagnosis,link.panel,tools,
    h('small',null,'Simulação ilustrativa · ',sim?sim.variant?.code||model.name:'Modelo por família','. Confira a revisão no aparelho real.'));
  const guide=!sim&&btn(issue?'Ver reparo':'Guia passo a passo',()=>{
    if(issue)photoGuide(model,goals,target=>deviceGuide(model,follow,target),issue).click();
    else deviceGuide(model,follow);
  });
  root.classList.add('hwLayout');
  root.append(h('section',{class:'hwStage'},h('div',{class:'hwTabs'},use,dismantle,guide),unit.panel,stage,
    h('small',null,'Arraste para girar · Toque nas peças · A simulação não controla seu aparelho real')),rail);
  function mode(external,publish=true){
    assembled=external;
    unit.panel.hidden=!external;
    stage.hidden=controls.hidden=external;
    use.setAttribute('aria-pressed',String(external));
    dismantle.setAttribute('aria-pressed',String(!external));
    if(!external)rail.scrollTop=0;
    if(!external&&!loaded){loaded=true;load();}
    if(publish)link.publish(external?[-3,unit.state()]:[position,selected]);
  }
  function point(i){
    if(Number.isInteger(i)&&i>=0&&i<names.length)draw(position,i);
  }
  function draw(p,i=-1,publish=true){
    if(p<0||p>steps.length)return;
    position=p;selected=i;
    const step=steps[p],reverse=step?.kind==='in';
    const focus=i>=0?i:index(step?.id);
    const hint=step&&!sim?instruction(model,step.id,reverse):null;
    const title=!step?'Simulação concluída':sim?describe(step,sim):hint.verb+' · '+names[step.id];
    select.value=String(i);
    back.disabled=!p;next.disabled=!step;jump.value=p;
    const destinations=i<0?[]:steps.flatMap((s,n)=>s.id!=null&&index(s.id)===i&&['out','in'].includes(s.kind)
      ?[btn(s.kind==='out'?'Ver retirada':'Ver remontagem',()=>draw(n))]:[]);
    clear(info,h('small',null,'Progresso · ',p,' / ',steps.length),h('b',null,title),
      i>=0&&h('strong',null,'Peça indicada · ',names[i]),
      i>=0&&(destinations.length?h('div',{class:'rowline'},destinations):h('small',null,'Sem etapa individual de retirada neste guia.')),
      i<0&&hint&&h('span',null,hint.hint));
    if(publish)link.publish([p,i]);
    if(!view||!ready)return;
    if(sim){
      sim.seek(step?.count??end);
      const id=model.parts[focus]?.id;
      view.sync({animate:false}).then(()=>{
        if(position!==p||selected!==i||!dialog.open)return;
        view.setGuide(id?[id]:[]);
        if(id&&i>=0)view.focusPart(id);
        else view.setView('persp',false);
      });
    }else if(study>=0)view.update(focus??0,0,false,step?.count??0,reverse,!step);
    else{
      const removed=steps.slice(0,step?.count??0).map(s=>s.id);
      view.guide(.52,removed.filter(id=>id!==i),focus,reverse,true);
    }
  }
  dialog.addEventListener('close',()=>{
    if(sim&&view){
      cancelAnimationFrame(view.raf);view.resizeObserver.disconnect();view.controls.dispose();
      view.scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose?.();});
      view.scene.environment?.dispose();view.renderer.dispose();view.renderer.forceContextLoss();
    }else view?.close();
  });
  draw(0,-1,false);
  mode(true);
  unit.start();
  async function load(){
  try{
    if(sim){
      view=new AtlasScene(canvas,{onPick:hit=>point(index(hit.id))});
      await view.loadModel(model,sim);
    }else view=study>=0?studyScene(canvas,study===0,point):seriesScene(canvas,model,point);
    ready=true;
    if(dialog.open)draw(position,selected,false);
  }catch(error){
    console.warn(error);ready=false;
    stage.replaceChildren(h('p',null,'3D indisponível neste navegador. Use o seletor de peças e as etapas.'));
  }
}
}
