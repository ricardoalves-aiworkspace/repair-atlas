import {h} from './dom.js';
import {modal} from './workshop.js';
import {chassis,chassisKey} from '../data/chassis.js';
import {tl} from '../i18n/index.js';
import {say} from '../core/training.js';

export function chassisCard(rows,art,launch,favorite){
  const first=rows[0].model;
  const group=chassis[chassisKey(first)];
  const choose=assist=>{
    const root=modal(group.title);
    const dialog=root.closest('dialog');
    root.append(h('p',null,group.note),h('b',null,say('Confira o código na base antes de escolher','Check the code on the base first','Vérifiez le code sous l’appareil')));
    for(const {model,variant} of rows){
      const manual=model.url||group.url||model.sources?.sm?.url||model.sources?.manual?.url;
      const section=h('section',{class:'shellOptions'},h('div',{class:'shellName'},h('strong',null,model.name),favorite(model)));
      section.append(h('small',null,model.id?say('Simulação detalhada','Detailed simulation','Simulation détaillée'):say('Estudo 3D esquemático','Schematic 3D study','Étude 3D schématique')));
      for(const v of variant?[variant]:model.variants||[null]){
        section.append(h('button',{class:'choice',onclick:()=>{
          dialog.close();launch(model,v,assist);
        }},h('b',null,v?.code||model.code),h('span',null,v?tl(v.name):model.name,' →')));
      }
      if(manual)section.append(h('a',{href:manual,target:'_blank',rel:'noopener'},say('Fonte do fabricante','Manufacturer source','Source du fabricant'),' ↗'));
      root.append(section);
    }
  };
  return h('article',{class:'tile'},
    h('button',{class:'device',onclick:()=>choose(false)},art,
      h('small',null,first.brand||first.manufacturer,' · ',rows.length,say(' modelos',' models',' modèles')),
      h('strong',null,group.title),
      h('span',{class:'metadata'},h('b',null,say('Escolher modelo','Choose model','Choisir le modèle'),' →'))),
    h('button',{class:'btn familyButton',onclick:()=>choose(true)},say('Assistência 3D','3D assistance','Assistance 3D')));
}
