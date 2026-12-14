import {repairRoutes} from '../data/repairRoutes.js';
import {newRepairRoutes} from '../data/newRepairRoutes.js';
import {extras,devices} from './directory.js';
import {say as s} from './training.js';

const routes={...repairRoutes,...newRepairRoutes};
export const routesFor=m=>routes[m.name]??[];
export const procedureCount=devices.reduce((n,m)=>n+routesFor(m).length,0);
const labels={
  battery:['Bateria','Battery','Batterie'],screen:['Tela','Screen','Écran'],
  rearCamera:['Câmera traseira','Rear camera','Caméra arrière'],frontCamera:['Câmera frontal','Front camera','Caméra avant'],
  cover:['Tampa','Cover','Capot'],fan:['Ventoinha','Fan','Ventilateur'],power:['Fonte de alimentação','Power supply','Alimentation'],
  storage:['Armazenamento','Storage','Stockage'],speaker:['Alto-falante','Speaker','Haut-parleur'],
  charging:['Porta de carga','Charging port','Port de charge'],board:['Placa principal','Main board','Carte mère'],
  keyboard:['Teclado','Keyboard','Clavier'],ram:['Memória RAM','RAM','Mémoire vive'],cooling:['Dissipador','Heat sink','Dissipateur'],
  optical:['Leitor de discos','Disc drive','Lecteur de disques'],joystick:['Controle analógico','Joystick','Joystick'],
  connector:['Conector','Connector','Connecteur'],screw:['Parafuso','Screw','Vis'],adhesive:['Adesivo','Adhesive','Adhésif'],
  cable:['Cabo','Cable','Câble'],antenna:['Antena','Antenna','Antenne'],button:['Botão','Button','Bouton'],
  coil:['Bobina de carga','Charging coil','Bobine de charge'],stand:['Suporte','Stand','Support'],
  overview:['Visão geral','Overview','Vue générale'],touchpad:['Touchpad','Touchpad','Pavé tactile']
};
export const partLabel=kind=>s(...labels[kind]||labels.overview);

// Only offer physical modules the selected simulator can actually remove.
export function simulatorGoals(m,sim){
  if(m.id){
    const pairs={battery:['battery'],ram:['ram1','ram2','ram'],storage:['ssd','rssd','hdd','ssdb'],keyboard:['keyboard'],
      fan:['fan','fans','fan_l','fan_r'],cooling:['heatsink'],screen:['display'],speaker:['speakers'],cover:['cover','svc_cover','ccover']};
    const goals={};
    for(const [kind,ids] of Object.entries(pairs)){
      const id=ids.find(id=>sim.isRemovable(id)&&sim.exists(id)&&!sim.isOut(id));
      if(id)goals[kind]=id;
    }
    return goals;
  }
  if(m.shell==='sl15')return {cover:4,keyboard:2,storage:3,screen:1};
  if(m.shell==='air')return {cover:4,battery:2,cooling:3,board:1};
  if(m===extras[0])return {cover:8,fan:10,board:0,storage:7};
  if(m===extras[1])return {battery:19,screen:22,keyboard:1,storage:3,ram:2,speaker:20,board:18};
  if(m.type==='desktop')return {cover:4,storage:2,ram:5,fan:3,power:6,board:1};
  if(['phone','tablet'].includes(m.type))return {cover:4,battery:2,rearCamera:3,board:1};
  if(['gaming','laptop','handheld'].includes(m.type))return {cover:4,battery:2,fan:3,board:1};
  return {cover:4,storage:2,fan:3,board:1};
}

export function optionsFor(m,goals){
  const options=routesFor(m).map(route=>({...route,label:partLabel(route.kind)}));
  for(const [kind,target] of Object.entries(goals)){
    if(!options.some(route=>route.kind===kind))options.push({kind,target,label:partLabel(kind)});
  }
  return options;
}
export function savedRoute(route){
  try{return JSON.parse(localStorage.getItem('atlas:repair:'+route.id));}catch{return null;}
}
