import {say as s} from './training.js';

// Each index is a selectable mesh group. Soldered Pi components have no
// individual removal step and travel with the main PCB.
export function studyParts(pi){
  return pi?[
    'PCB','BCM2712 · Cortex-A76 2.4 GHz','RP1 · I/O','LPDDR4X','GPIO · 40',
    'USB 3 / USB 2 / Gigabit Ethernet','USB-C / 2 × micro HDMI','microSD',
    s('Tampa','Lid','Couvercle'),s('Cabo da ventoinha','Fan cable','Câble du ventilateur'),
    s('Ventoinha','Fan','Ventilateur'),s('Moldura','Frame','Cadre'),
    s('Base','Base','Base'),s('Dissipador','Heatsink','Dissipateur')]:
    [s('Base','Base','Base'),s('Teclado e touchpad','Input cover','Clavier et pavé tactile'),
      'RAM · A','SSD · M.2',s('Cartões de expansão ×4','Expansion cards ×4','Cartes d’extension ×4'),
      s('Fixadores da tampa ×5','Cover fasteners ×5','Vis du capot ×5'),
      s('Cabo do touchpad','Touchpad cable','Nappe du pavé tactile'),s('Conector da bateria','Battery connector','Connecteur batterie'),
      'RAM · B','T5 · SSD',s('Alto-falantes · cabo','Speaker cable','Câble haut-parleurs'),
      s('Áudio · cabo','Audio cable','Nappe audio'),'eDP','Webcam · FPC',
      s('Antenas','Antennas','Antennes'),'T5 · Wi-Fi','Wi-Fi · M.2',
      s('Placa · T5 ×5','Mainboard · T5 ×5','Carte · T5 ×5'),
      s('Placa e refrigeração','Mainboard & cooling','Carte et refroidissement'),
      s('Bateria','Battery','Batterie'),s('Alto-falantes','Speakers','Haut-parleurs'),
      s('Placa de áudio','Audio board','Carte audio'),s('Tela e dobradiças','Display & hinges','Écran et charnières'),
      s('Fixadores da bateria','Battery fasteners','Vis batterie'),s('Fixadores da tela','Display fasteners','Vis écran')];
}
export const sequence=pi=>pi?[7,8,9,10,11,0]:[4,5,6,1,7,2,8,9,3,10,11,12,13,14,15,16,17,18,23,19,20,21,24,22];
export function assemblyGroup(pi,id){
  if(pi&&(id<=6||id===13))return 0;
  return id;
}
export function nextStep(pi,index,id,reverse){
  const order=sequence(pi);
  if(!Number.isInteger(index)||index<0||index>order.length||id==null)return index;
  return order[reverse?index-1:index]===id?index+(reverse?-1:1):index;
}
