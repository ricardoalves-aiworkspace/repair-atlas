// Fictional measurements and exercises, independent of the documented device catalog.
import { L, tl } from '../i18n/index.js';
export const say = (pt,en,fr) => tl(L(pt,en,fr));
export const titles = {
  laptop:L('Notebook','Laptop','Portable'),desktop:L('Desktop','Desktop','PC de bureau'), gaming:L('PC gamer','Gaming PC','PC de jeu'),
  server:L('Servidor','Server','Serveur'), mini:L('Mini PC','Mini PC','Mini PC'),
  mobile:L('Smartphone','Smartphone','Smartphone'), console:L('Console','Console','Console'),
  printer:L('Impressora','Printer','Imprimante'),
};
// Stages on the generic training rig, independent of model-specific teardown guides.
export const handling={
  supply:[L('Liberar plugue ATX','Release ATX plug','Libérer la prise ATX'),L('Solte a presilha do plugue de alimentação da placa. A troca virtual inclui a reconexão.','Release the board power plug. Virtual replacement includes reconnection.','Libérez la prise. Le remplacement virtuel inclut la reconnexion.')],
  battery:[L('Desconectar bateria','Disconnect battery','Débrancher la batterie'),L('Levante o conector da bateria pela extremidade rígida. A substituição virtual reconecta a nova bateria.','Lift the battery connector by its rigid end. Replacement reconnects the new battery.','Soulevez le connecteur rigide. Le remplacement reconnecte la batterie.')],
  hdmi:[L('Alinhar porta HDMI','Align HDMI port','Aligner le port HDMI'),L('Alinhe o suporte da saída de vídeo antes de reposicionar o conector com a pinça.','Align the port bracket before using tweezers to reseat the connector.','Alignez le support avant de repositionner le connecteur avec la pince.')],
  sodimm:[L('Abrir grampos da RAM','Open RAM clips','Ouvrir les clips RAM'),L('Libere os dois grampos laterais do módulo SO-DIMM. Cada grampo tem um ponto marcado.','Release both side clips on the SO-DIMM. Each has its own target.','Libérez les deux clips latéraux du module SO-DIMM.')],
  insert:[L('Reencaixar SO-DIMM','Reseat SO-DIMM','Réinsérer la SO-DIMM'),L('Alinhe o recorte da memória com a guia do encaixe e pressione até os grampos fecharem.','Align the notch with the slot and press until the clips close.','Alignez l’encoche et appuyez pour fermer les clips.')],
  unlock:[L('Abrir trava','Open latch','Ouvrir le verrou'),L('Levante a trava do cabo da proteção. O cabo ainda está encaixado.','Lift the retaining latch. The cable is still connected.','Relevez le verrou. La nappe reste branchée.')],
  unplug:[L('Retirar cabo','Remove cable','Retirer la nappe'),L('Desencaixe o cabo pela ponta reforçada para liberar a proteção interna.','Pull the reinforced tab to free the shield.','Tirez sur la languette renforcée pour libérer la protection.')],
  lift:[L('Retirar proteção','Lift shield','Retirer la protection'),L('Retire a proteção para revelar os pontos de teste da bancada.','Lift the shield to expose the test pads.','Retirez la protection pour exposer les points de mesure.')],
  seat:[L('Repor proteção','Refit shield','Reposer la protection'),L('Alinhe a proteção da bandeja com o suporte sobre o módulo.','Align the shield from the tray with the module.','Alignez la protection avec le module.')],
  plug:[L('Encaixar cabo','Insert cable','Insérer la nappe'),L('Encaixe a ponta reforçada no conector aberto antes de travar.','Insert the reinforced end into the open socket.','Insérez la languette dans le connecteur ouvert.')],
  lock:[L('Fechar trava','Close latch','Fermer le verrou'),L('Abaixe a trava para manter o cabo no conector.','Lower the latch to secure the cable.','Abaissez le verrou pour bloquer la nappe.')],
  close:[L('Repor tampa','Refit cover','Reposer le capot'),L('Confira a bandeja e alinhe a tampa com os quatro cantos.','Check the tray and align all four corners.','Vérifiez le plateau et alignez les quatre coins.')],
  tighten:[L('Chave de precisão','Precision driver','Tournevis'),L('Recoloque os quatro parafusos. Gire para a direita ou toque em cada canto.','Refit four screws. Turn right or tap each corner.','Replacez les quatre vis. Tournez à droite ou touchez chaque coin.')],
  snap:[L('Encaixar presilhas','Snap clips','Enclencher les clips'),L('Pressione os quatro cantos para encaixar as presilhas.','Press all four corners to snap the clips into place.','Appuyez sur chaque coin pour fermer les clips.')]
};
export const tools = {
  esd:L('Pulseira ESD','ESD strap','Bracelet ESD'), driver:L('Chave de precisão','Precision driver','Tournevis'),
  pry:L('Espátula','Spudger','Spatule'), meter:L('Multímetro','Multimeter','Multimètre'),
  pin:L('Pinça','Tweezers','Pince'), brush:L('Pincel','Brush','Brosse'), paste:L('Pasta térmica','Thermal paste','Pâte thermique'),
  test:L('Autoteste','Self-test','Autotest'), service:L('Utilitário de serviço','Service utility','Outil de service')
};
export const tasks = {
  esd:L('Ative a proteção antiestática.','Enable static protection.','Activez la protection antistatique.'),
  driver:L('Solte os parafusos da tampa.','Release the cover screws.','Dévissez le capot.'),
  pry:L('Libere as travas da tampa.','Release the clips.','Libérez les clips.'),
  meter:L('Leia os pontos de teste virtuais.','Read the virtual test points.','Relevez les points de test virtuels.'),
  pin:L('Reposicione o conector de sinal.','Reseat the signal connector.','Repositionnez le connecteur.'),
  brush:L('Retire o acúmulo de poeira.','Remove dust buildup.','Retirez la poussière.'),
  paste:L('Renove a interface térmica.','Renew the thermal interface.','Renouvelez l’interface thermique.'),
  test:L('Execute o autoteste final.','Run the final self-test.','Lancez le test final.'),
  service:L('Execute a correção virtual indicada.','Run the indicated virtual repair.','Exécutez la correction virtuelle indiquée.')
};
export const basicTools=Object.keys(tools);
for(const [id,[name,instruction]] of Object.entries(handling)){
  tools[id]=name;
  tasks[id]=instruction;
}
export const cases = [
  ['desktop',0,L('Sem sinal de energia','No power','Pas d’alimentation'),L('Entrada 0 V · fonte inativa','Input 0 V · supply inactive','Entrée 0 V · alimentation inactive'),L('Fonte inoperante','Failed supply','Alimentation défaillante'),'supply service'],
  ['gaming',0,L('Desliga sob carga','Shuts down under load','Arrêt en charge'),L('12 V · CPU 99 °C · dissipador obstruído','12 V · CPU 99 °C · blocked heatsink','12 V · CPU 99 °C · radiateur obstrué'),L('Superaquecimento','Overheating','Surchauffe'),'brush paste'],
  ['server',1,L('Falha no POST','POST failure','Échec du POST'),L('12 V · ECC DIMM B2 · 38 erros','12 V · ECC DIMM B2 · 38 errors','12 V · ECC DIMM B2 · 38 erreurs'),L('Memória defeituosa','Faulty memory','Mémoire défectueuse'),'service'],
  ['mini',1,L('Sistema não encontrado','System not found','Système introuvable'),L('3,3 V · NVMe ausente no inventário','3.3 V · NVMe absent from inventory','3,3 V · NVMe absent de l’inventaire'),L('SSD não reconhecido','SSD not detected','SSD non détecté'),'service'],
  ['mobile',0,L('Desliga com 40%','Shuts down at 40%','Arrêt à 40 %'),L('3,1 V · capacidade residual 48%','3.1 V · remaining capacity 48%','3,1 V · capacité résiduelle 48 %'),L('Bateria degradada','Worn battery','Batterie usée'),'battery service'],
  ['console',1,L('Som sem imagem','Audio without video','Son sans image'),L('5 V · sinal de vídeo interrompido no conector','5 V · video signal lost at connector','5 V · perte vidéo au connecteur'),L('Falha de conexão de vídeo','Video connection fault','Connexion vidéo défaillante'),'hdmi pin'],
  ['printer',1,L('Folha presa','Paper jam','Bourrage papier'),L('24 V · sensor óptico coberto de pó','24 V · dusty optical sensor','24 V · capteur optique poussiéreux'),L('Sensor obstruído','Blocked sensor','Capteur obstrué'),'brush'],
  ['desktop',2,L('Proteção da fonte ativada','Supply protection triggered','Protection activée'),L('Linha isolada · 0,02 Ω · referência 80 Ω','Isolated rail · 0.02 Ω · expected 80 Ω','Ligne isolée · 0,02 Ω · référence 80 Ω'),L('Curto na placa','Board short','Court-circuit sur carte'),'service'],
  ['mini',2,L('Reinicia antes do POST','Restarts before POST','Redémarrage avant POST'),L('3,3 V · checksum UEFI inválido','3.3 V · invalid UEFI checksum','3,3 V · somme UEFI incorrecte'),L('Firmware corrompido','Corrupt firmware','Micrologiciel corrompu'),'service'],
  ['laptop',1,L('Só reconhece metade da RAM','Only half the RAM detected','Moitié de la RAM détectée'),L('1,2 V · SO-DIMM B ausente · 8/16 GB','1.2 V · SO-DIMM B missing · 8/16 GB','1,2 V · SO-DIMM B absente · 8/16 Go'),L('Memória mal encaixada','Poorly seated memory','Mémoire mal insérée'),'sodimm insert']
].map(([type,level,symptom,reading,cause,repair],id)=>({
  id,type,level,symptom,reading,cause,
  steps:['esd',type==='mobile' ? 'pry':'driver','unlock','unplug','lift','meter','diagnosis','correction',...repair.split(' '),'seat','plug','lock','close',type==='mobile'?'snap':'tighten','test']
}));

export function trayAfter(tray,action,corner){
  const fastener='corner'+corner;
  const transfer={driver:fastener,pry:fastener,unplug:'cable',lift:'shield',open:'cover',
    tighten:fastener,snap:fastener,plug:'cable',seat:'shield',close:'cover'};
  const part=transfer[action];
  if(!part)return tray;
  if(['tighten','snap','plug','seat','close'].includes(action))return tray.filter(x=>x!==part);
  return tray.includes(part)?tray:[...tray,part];
}
export function evaluate(exercise, index, choice) {
  const expected = exercise.steps[index];
  if (!expected) return false;
  return expected === 'diagnosis' ? choice === exercise.id : expected === 'correction' ? choice === 'fix-'+exercise.id : choice === expected;
}
export const points = errors => Math.max(0,100-10*errors);
export const qualified = results => cases.every(c => results.some(r => r.id===c.id && r.score>=70));

// The simulator accepts a corrective decision separately from recognizing the symptom.
export const corrections = [
  L('Substituir a fonte virtual','Replace virtual supply','Remplacer l’alimentation virtuelle'),
  L('Restabelecer a dissipação de calor','Restore cooling','Rétablir le refroidissement'),
  L('Substituir o DIMM B2','Replace DIMM B2','Remplacer la barrette B2'),
  L('Restaurar a conexão NVMe','Restore NVMe connection','Rétablir la connexion NVMe'),
  L('Substituir a bateria virtual','Replace virtual battery','Remplacer la batterie virtuelle'),
  L('Reconectar a saída de vídeo','Reconnect video output','Reconnecter la sortie vidéo'),
  L('Limpar o sensor óptico','Clean optical sensor','Nettoyer le capteur optique'),
  L('Isolar e substituir a placa virtual','Isolate and replace virtual board','Isoler et remplacer la carte virtuelle'),
  L('Recuperar o firmware do modelo','Recover model firmware','Restaurer le micrologiciel du modèle'),
  L('Reinstalar a RAM do notebook','Refit laptop RAM','Réinstaller la RAM du portable')
];
export const verification = [
  '12 V · POST OK','CPU 68 °C · OK','ECC B2 · 0 · OK','NVMe · OK',
  '4,1 V · 100% · OK','HDMI · OK','PAPER · OK','80 Ω · OK','UEFI · POST OK','SO-DIMM A+B · 16 GB · OK'
];
