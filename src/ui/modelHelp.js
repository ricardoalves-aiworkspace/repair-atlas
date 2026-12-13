import {h} from './dom.js';
import {say as s} from '../core/training.js';
export function modelHelp(){
  const tips=[
    ['Android',s('Configurações → Sobre o telefone → Número do modelo.','Settings → About phone → Model number.','Paramètres → À propos du téléphone → Numéro du modèle.')],
    ['iPhone',s('Ajustes → Geral → Sobre. Toque no número do modelo para ver o código Axxxx.','Settings → General → About. Tap Model Number for the Axxxx code.','Réglages → Général → Informations. Touchez le numéro du modèle pour afficher le code Axxxx.')],
    ['Windows',s('Pressione Win + R, digite msinfo32 e procure Modelo do sistema. Em PCs montados, confira também o modelo do gabinete.','Press Win + R, type msinfo32 and find System Model. For custom PCs check the case model too.','Win + R, saisissez msinfo32 et cherchez Modèle. Vérifiez aussi le boîtier des PC assemblés.')],
    ['Mac',s('Menu Apple → Sobre Este Mac. Confira também o código na base.','Apple menu → About This Mac. Check the code on the base too.','Menu Apple → À propos de ce Mac. Vérifiez aussi le code sous la base.')],
    [s('Consoles','Consoles','Consoles'),s('Confira a etiqueta traseira ou inferior e a edição do console.','Check the rear or bottom label and console edition.','Vérifiez l’étiquette arrière ou inférieure et la version de la console.')]
  ];
  return h('details',{class:'modelHelp'},h('summary',null,s('Onde encontro o modelo?','Where do I find the model?','Où trouver le modèle ?')),
    h('p',null,s('Use o modelo da etiqueta ou da caixa. Evite informar IMEI e número de série.','Use the model on the label or box. Keep IMEI and serial numbers private.','Utilisez le modèle indiqué sur l’étiquette ou la boîte. Gardez votre IMEI et numéro de série privés.')),
    tips.map(([name,tip])=>h('div',null,h('b',null,name),' · ',tip)));
}
