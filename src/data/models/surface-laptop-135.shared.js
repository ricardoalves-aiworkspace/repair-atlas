// Surface Laptop 3 and 4, 13.5" — what both models share beyond the 3D parts: Microsoft's single service guide and
// parts list cover both generations, so access, procedures, faults and most Master Eggs are written once here.
// Each model file adds what differs (processor, battery data, Wi-Fi, rSSD part numbers, sources) and keeps its own
// sources object: every key cited here (sg, parts, limit, semm, tb4, feat) must exist in it.
import { L } from '../../i18n/index.js';

export const sharedInfo = {
  bucket: { role: L('Carcaça inferior: sustenta todas as peças e traz as portas nas laterais.', 'Bottom enclosure: carries every part and the side ports.', 'Coque inférieure : porte toutes les pièces et les ports latéraux.'),
    spec: L('Alumínio. O número de série fica embaixo, perto da dobradiça.', 'Aluminium. The serial number is on the bottom near the hinge.', 'Aluminium. Le numéro de série est dessous, près de la charnière.'),
    compat: L('É o que resta após a desmontagem completa.', 'It is what remains after a full teardown.', 'C’est ce qui reste après un démontage complet.') },
  feet: { role: L('Apoios de borracha que escondem os parafusos do teclado.', 'Rubber feet that hide the keyboard deck screws.', 'Pieds en caoutchouc qui cachent les vis du clavier.'),
    spec: L('4 pés adesivos; os 2 dianteiros têm 3 pinos.', '4 adhesive feet; the 2 front ones have 3 posts.', '4 pieds adhésifs ; les 2 avant ont 3 picots.'),
    compat: L('Não reutilize pés removidos. Pé novo: pressionar por 4 minutos; folga final menor que 0,05 mm.', 'Do not reuse removed feet. New foot: clamp for 4 minutes; final gap under 0.05 mm.', 'Ne réutilisez pas un pied déposé. Pied neuf : presser 4 minutes ; jeu final inférieur à 0,05 mm.') },
  cclift: { role: L('Ímãs que ainda seguram o teclado depois de tirados os 4 parafusos.', 'Magnets that still hold the deck once the 4 screws are out.', 'Aimants qui retiennent encore le clavier une fois les 4 vis retirées.'),
    spec: L('Equipamento em pé, tela aberta. Levante pela borda mais próxima da tela, nunca acima de 45°; versão Alcantara: ventosa e puxar para a frente (gancho).', 'Device upright, lid open. Lift from the edge nearest the display, never above 45°; Alcantara version: suction cup and pull forward (hook).', 'Appareil à l’endroit, écran ouvert. Soulever par le bord côté écran, jamais au-delà de 45° ; version Alcantara : ventouse et tirer vers l’avant (crochet).'),
    compat: L('Com o teclado levantado, o cabo flex ainda está conectado: não puxe.', 'With the deck lifted, its flex cable is still connected: do not pull.', 'Clavier soulevé, la nappe est encore branchée : ne tirez pas.') },
  ccfpc: { role: L('Liga teclado e touchpad à placa-mãe.', 'Connects keyboard and touchpad to the mainboard.', 'Relie clavier et pavé tactile à la carte mère.'),
    spec: L('Conector de pressão: levante a cabeça metálica na vertical.', 'Press-fit connector: lift the metal head straight up.', 'Connecteur à pression : soulevez la tête métallique verticalement.'),
    compat: L('Ao remontar, conecte com o teclado ainda inclinado e só depois assente o teclado.', 'When refitting, connect it while the deck still hovers, then seat the deck.', 'Au remontage, branchez-la clavier encore incliné, puis mettez le clavier en place.') },
  ccover: { role: L('Teclado, touchpad e apoio de mãos em uma peça; dá acesso ao interior.', 'Keyboard, touchpad and palm rest in one part; it gives access to the inside.', 'Clavier, pavé tactile et repose-mains d’un seul tenant ; il donne accès à l’intérieur.'),
    spec: L('Preso por 4 parafusos Torx Plus 5IP (sob os pés) e ímãs; versão Alcantara também por um gancho.', 'Held by 4 Torx Plus 5IP screws (under the feet) and magnets; the Alcantara version also by a hook.', 'Tenu par 4 vis Torx Plus 5IP (sous les pieds) et des aimants ; la version Alcantara aussi par un crochet.'),
    compat: L('Peça oficial. Remontagem: alinhar nos pinos da frente, encaixar, fechar a tela, virar e usar 4 parafusos novos (apertar + 1/8 de volta).', 'Official part. Refit: align on the front posts, snap down, close the lid, flip and fit 4 new screws (snug + 1/8 turn).', 'Pièce officielle. Remontage : aligner sur les picots avant, clipser, fermer l’écran, retourner et poser 4 vis neuves (serrer + 1/8 de tour).') },
  rssd: { role: L('Armazenamento do sistema e ponto de isolamento: tirá-lo desconecta a bateria de toda a lógica.', 'System storage and isolation point: removing it disconnects the battery from all logic.', 'Stockage système et point d’isolement : le retirer déconnecte la batterie de toute la logique.'),
    spec: L('M.2 2230 NVMe, 1 parafuso Torx Plus 5IP (peça CII-00001). Sem o parafuso, sobe a ~15°; retirar e inserir nesse ângulo.', 'M.2 2230 NVMe, 1 Torx Plus 5IP screw (part CII-00001). With the screw out it rises to ~15°; remove and insert at that angle.', 'M.2 2230 NVMe, 1 vis Torx Plus 5IP (pièce CII-00001). Sans la vis, il se relève à ~15° ; retirer et insérer sous cet angle.'),
    compat: L('Sempre que o teclado sair, tire o rSSD. O equipamento não liga sem ele. Oficial: rSSD Microsoft de mesma capacidade; unidade nova é restaurada (BMR).', 'Remove it whenever the deck comes off. The device will not power on without it. Official: Microsoft rSSD of like capacity; a new drive is restored (BMR).', 'Retirez-le dès que le clavier est déposé. L’appareil ne démarre pas sans lui. Officiel : rSSD Microsoft de même capacité ; un disque neuf est restauré (BMR).') },
  antenna: { role: L('Leva o sinal Wi-Fi da placa-mãe até a antena na tela.', 'Carries the Wi-Fi signal from the mainboard to the antenna in the display.', 'Transporte le signal Wi-Fi de la carte mère jusqu’à l’antenne de l’écran.'),
    spec: L('Cabo coaxial com conector de pressão, à esquerda da blindagem.', 'Coaxial lead with a snap-on connector, left of the shield.', 'Câble coaxial à connecteur à pression, à gauche du blindage.'),
    compat: L('Primeiro item a soltar na remoção da tela.', 'First item to release when removing the display.', 'Premier élément à libérer pour déposer l’écran.') },
  rf: { role: L('Blindagens e baffles que cobrem os conectores da tela contra interferência.', 'Shields and baffles covering the display connectors against interference.', 'Blindages et déflecteurs qui couvrent les connecteurs d’écran contre les interférences.'),
    spec: L('2 baffles e 2 blindagens; a esquerda tem 2 relevos de conector, a direita 3.', '2 baffles and 2 shields; the left one has 2 connector embosses, the right one 3.', '2 déflecteurs et 2 blindages ; le gauche a 2 bossages de connecteur, le droit 3.'),
    compat: L('A Microsoft fornece baffles e blindagens novos com a tela de reposição.', 'Microsoft supplies new baffles and shields with the replacement display.', 'Microsoft fournit des déflecteurs et blindages neufs avec l’écran de rechange.') },
  dfpc: { role: L('Cabos flex entre a tela e a placa-mãe.', 'Flex cables between the display and the mainboard.', 'Nappes entre l’écran et la carte mère.'),
    spec: L('4 cabos sob as blindagens RF, ao longo da dobradiça.', '4 cables under the RF shields, along the hinge.', '4 nappes sous les blindages RF, le long de la charnière.'),
    compat: L('Sinais de cada cabo não documentados: no simulador, qualquer um solto apaga a tela (simplificação).', 'Signals per cable not documented: in the simulator any loose one blanks the screen (simplification).', 'Signaux par nappe non documentés : dans le simulateur, une seule débranchée éteint l’écran (simplification).') },
  display: { role: L('Conjunto completo da tela com dobradiças.', 'Complete display assembly with hinges.', 'Ensemble écran complet avec charnières.'),
    spec: L('6 parafusos 6IP: 2 internos, depois a tela a 90° e 4 externos (2 por dobradiça). Levantar na vertical.', '6 × 6IP screws: 2 inner, then the display at 90° and 4 outer (2 per hinge). Lift straight up.', '6 vis 6IP : 2 intérieures, puis l’écran à 90° et 4 extérieures (2 par charnière). Soulever verticalement.'),
    compat: L('Peça oficial. Exige preparação por software antes e calibração do touch depois (não simuladas).', 'Official part. Needs software preparation before and touch calibration after (not simulated).', 'Pièce officielle. Exige une préparation logicielle avant et une calibration tactile après (non simulées).') },
  board: { role: L('Placa principal com processador e memória soldados e o Wi-Fi integrado.', 'Main board with soldered processor and memory and the built-in Wi-Fi.', 'Carte principale avec processeur et mémoire soudés et le Wi-Fi intégré.'),
    spec: L('Contorno e blindagens aproximados a partir dos desenhos do guia.', 'Outline and shields approximated from the guide’s drawings.', 'Contour et blindages approximés d’après les dessins du guide.'),
    compat: L('Não é peça de serviço: sem procedimento publicado.', 'Not a service part: no published procedure.', 'Pas une pièce de service : aucune procédure publiée.') },
  ram: { role: L('Memória de trabalho.', 'Working memory.', 'Mémoire de travail.'),
    spec: L('LPDDR4x soldada; posição dos chips no 3D é ilustrativa.', 'Soldered LPDDR4x; chip position in 3D is illustrative.', 'LPDDR4x soudée ; position des puces en 3D illustrative.'),
    compat: L('Não há upgrade: escolha a capacidade na compra.', 'No upgrade: capacity is chosen at purchase.', 'Pas de mise à niveau : la capacité se choisit à l’achat.') },
  cooling: { role: L('Um ventilador e um heat pipe levam o calor do processador para fora.', 'One fan and a heat pipe take the processor’s heat out.', 'Un ventilateur et un caloduc évacuent la chaleur du processeur.'),
    spec: L('Posição lida do desenho do guia; formato aproximado.', 'Position read from the guide’s drawing; shape approximate.', 'Position lue sur le dessin du guide ; forme approximative.'),
    compat: L('Não é peça de serviço: pasta térmica não é acessível pelo procedimento oficial.', 'Not a service part: thermal paste is not reachable through the official procedure.', 'Pas une pièce de service : la pâte thermique n’est pas accessible par la procédure officielle.') },
  speakers: { role: L('Alto-falantes estéreo Omnisonic, sob o teclado.', 'Omnisonic stereo speakers, under the keyboard.', 'Haut-parleurs stéréo Omnisonic, sous le clavier.'),
    spec: L('Posição lida do desenho do guia.', 'Position read from the guide’s drawing.', 'Position lue sur le dessin du guide.'),
    compat: L('Não é peça de serviço.', 'Not a service part.', 'Pas une pièce de service.') },
};

export const sharedNotes = [
  { id: 'nonservice', k: L('Peças não removíveis no simulador', 'Parts the simulator does not remove', 'Pièces que le simulateur ne dépose pas'), v: L('Bateria, placa-mãe, ventilador, heat pipe e alto-falantes: a Microsoft não publica procedimento nem peça. Aparecem no 3D e explicam o motivo.', 'Battery, mainboard, fan, heat pipe and speakers: Microsoft publishes no procedure or spare. They are shown in 3D and explain why.', 'Batterie, carte mère, ventilateur, caloduc et haut-parleurs : Microsoft ne publie ni procédure ni pièce. Visibles en 3D avec la raison.'), src: ['sg', 'parts'] },
  { id: 'display', k: L('Tela', 'Display', 'Écran'), v: L('Câmeras e microfones ficam no conjunto da tela; sua subdesmontagem não é simulada. A função de cada um dos 4 cabos flex não está documentada: o simulador considera que qualquer um desconectado apaga a imagem (simplificação).', 'Cameras and microphones live in the display assembly; its sub-disassembly is not simulated. What each of the 4 flex cables carries is not documented: the simulator treats any one unplugged as no image (simplification).', 'Caméras et micros sont dans l’ensemble écran ; son sous-démontage n’est pas simulé. Le rôle de chacune des 4 nappes n’est pas documenté : le simulateur considère qu’une seule débranchée coupe l’image (simplification).'), src: ['sg'] },
  { id: 'software', k: L('Preparação por software', 'Software preparation', 'Préparation logicielle'), v: L('A troca da tela exige o "Replacement Mode" (passo 1) antes e a calibração do touch (passo 2) depois, com ferramentas de assistência técnica. Não é simulado.', 'Replacing the display needs "Replacement Mode" (step 1) before and touch calibration (step 2) after, with service tools. Not simulated.', 'Le remplacement de l’écran exige le « Replacement Mode » (étape 1) avant et la calibration tactile (étape 2) après, avec des outils SAV. Non simulé.'), src: ['sg'] },
  { id: 'pillow', k: L('Almofada térmica do rSSD', 'rSSD thermal pillow', 'Coussin thermique du rSSD'), v: L('O guia manda inspecionar a almofada sob o rSSD; ela não é modelada.', 'The guide says to inspect the pillow under the rSSD; it is not modelled.', 'Le guide demande d’inspecter le coussin sous le rSSD ; il n’est pas modélisé.'), src: ['sg'] },
  { id: 'rtc', k: L('Relógio (RTC)', 'Clock (RTC)', 'Horloge (RTC)'), v: L('O guia não diz se remover o rSSD zera data e hora; o simulador não afirma isso.', 'The guide does not say whether removing the rSSD resets date and time; the simulator does not claim it.', 'Le guide ne dit pas si retirer le rSSD réinitialise date et heure ; le simulateur ne l’affirme pas.'), src: ['sg'] },
  { id: 'look', k: L('Aparência', 'Appearance', 'Apparence'), v: L('Cor, layout do teclado, botão liga/desliga e posições internas são aproximados; acabamento Alcantara não é desenhado.', 'Colour, keyboard layout, power key and internal positions are approximate; the Alcantara finish is not drawn.', 'Couleur, disposition du clavier, touche d’alimentation et positions internes sont approximatives ; la finition Alcantara n’est pas dessinée.'), src: ['sg'] },
];

/** Processor and memory are soldered; the Wi-Fi is not a service part, but whether it is soldered was not verified. */
export const wifiNote = { id: 'soldered', k: L('Soldados e integrados', 'Soldered and built-in', 'Soudés et intégrés'),
  v: L('Processador e memória são soldados à placa-mãe. O Wi-Fi não é peça de serviço e o guia não mostra módulo removível; se o chip é soldado ou não, não foi verificado.', 'Processor and memory are soldered to the mainboard. The Wi-Fi is not a service part and the guide shows no removable module; whether the chip is soldered was not verified.', 'Processeur et mémoire sont soudés à la carte mère. Le Wi-Fi n’est pas une pièce de service et le guide ne montre aucun module amovible ; qu’il soit soudé ou non n’a pas été vérifié.'), src: ['sg', 'parts'] };

export const ACCESS = L('Desligar e desconectar o carregador; tirar os 4 pés e os 4 parafusos 5IP; em pé com a tela aberta, levantar o teclado até 45°, soltar o cabo flex e retirar o teclado; tirar o rSSD.', 'Shut down and unplug; remove the 4 feet and 4 × 5IP screws; upright with the lid open, lift the deck to 45°, release its flex cable and remove it; remove the rSSD.', 'Éteindre et débrancher ; retirer les 4 pieds et les 4 vis 5IP ; à l’endroit écran ouvert, soulever le clavier à 45°, libérer sa nappe et le déposer ; retirer le rSSD.');
export const TOOLS = L('Chaves Torx Plus 5IP e 6IP, ventosa (teclado Alcantara), espátula plástica, pinça, pulseira e manta antiestáticas, pés e parafusos novos.', 'Torx Plus 5IP and 6IP drivers, suction cup (Alcantara deck), plastic spudger, tweezers, ESD strap and mat, new feet and screws.', 'Tournevis Torx Plus 5IP et 6IP, ventouse (clavier Alcantara), spatule plastique, pince, bracelet et tapis antistatiques, pieds et vis neufs.');

/** o: { same, needsSame, battery } — battery is the model-specific battery egg */
export const eggs = (o) => [
  { id: 'ssd-same', cls: 'official', try: { part: 'rssd', item: o.same }, title: L('Troca do rSSD por outro de mesma capacidade', 'Swapping the rSSD for one of like capacity', 'Remplacement du rSSD à capacité identique'),
    summary: L('Procedimento oficial com peça Microsoft. A unidade nova vem vazia e é restaurada pela imagem de recuperação (BMR).', 'Official procedure with a Microsoft part. The new drive ships blank and is restored with the recovery image (BMR).', 'Procédure officielle avec pièce Microsoft. Le disque neuf est vide et se restaure avec l’image de récupération (BMR).'),
    needs: o.needsSame, procedure: ACCESS,
    benefits: L('Recupera um equipamento com SSD defeituoso.', 'Recovers a device with a failed drive.', 'Remet en état un appareil au SSD défaillant.'),
    limits: L('Dados não são transferidos; guarde a chave do BitLocker.', 'Data is not carried over; keep the BitLocker key.', 'Les données ne sont pas transférées ; conservez la clé BitLocker.'),
    risks: L('Pés reutilizados descolam; parafusos reutilizados podem espanar.', 'Reused feet come loose; reused screws can strip.', 'Des pieds réutilisés se décollent ; des vis réutilisées peuvent foirer.'), src: ['sg', 'parts'] },
  { id: 'ssd-big', cls: 'conditional', try: { part: 'rssd', item: 'rssd-2230-2tb' }, title: L('rSSD M.2 2230 de maior capacidade', 'Larger-capacity M.2 2230 rSSD', 'rSSD M.2 2230 de plus grande capacité'),
    summary: L('O compartimento é M.2 2230: uma unidade maior cabe fisicamente, mas fica fora da orientação da Microsoft (mesma capacidade).', 'The bay is M.2 2230: a larger drive fits physically but is outside Microsoft’s like-capacity guidance.', 'Le logement est M.2 2230 : un disque plus grand rentre physiquement mais sort de la consigne Microsoft (même capacité).'),
    needs: L('SSD NVMe M.2 2230; imagem de recuperação do modelo.', 'M.2 2230 NVMe SSD; the model’s recovery image.', 'SSD NVMe M.2 2230 ; image de récupération du modèle.'), procedure: ACCESS,
    benefits: L('Mais armazenamento.', 'More storage.', 'Plus de stockage.'),
    limits: L('Consumo e aquecimento não validados pela Microsoft; nenhum teste neste modelo foi verificado aqui.', 'Power and heat not validated by Microsoft; no test on this model was verified here.', 'Consommation et chauffe non validées par Microsoft ; aucun test sur ce modèle vérifié ici.'),
    risks: L('Pode afetar a garantia; exige reinstalar o sistema.', 'May affect warranty; requires reinstalling the system.', 'Peut affecter la garantie ; exige de réinstaller le système.'), src: ['sg', 'parts'] },
  { id: 'ssd-long', cls: 'incompatible', try: { part: 'rssd', item: 'ssd-2242-512' }, title: L('SSD M.2 2242 ou 2280', 'M.2 2242 or 2280 SSD', 'SSD M.2 2242 ou 2280'),
    summary: L('Não cabe.', 'Does not fit.', 'Ne rentre pas.'), why: L('O compartimento do rSSD aceita somente 2230 (30 mm).', 'The rSSD bay only takes 2230 (30 mm).', 'Le logement rSSD n’accepte que le 2230 (30 mm).'), src: ['parts'] },
  { id: 'ram', cls: 'incompatible', title: L('Upgrade de memória', 'Memory upgrade', 'Mise à niveau mémoire'),
    summary: L('Não é possível.', 'Not possible.', 'Impossible.'), why: L('A memória LPDDR4x é soldada à placa-mãe: não há slot.', 'The LPDDR4x memory is soldered to the mainboard: there is no slot.', 'La mémoire LPDDR4x est soudée à la carte mère : pas d’emplacement.'), src: ['sg'] },
  { id: 'egpu', cls: 'incompatible', title: L('GPU externa', 'External GPU', 'GPU externe'),
    summary: L('Não é possível.', 'Not possible.', 'Impossible.'), why: L('A Microsoft lista este modelo entre os aparelhos com USB-C, não USB4/Thunderbolt 4: a porta não transporta PCIe para um gabinete de GPU.', 'Microsoft lists this model among devices with USB-C, not USB4/Thunderbolt 4: the port carries no PCIe to a GPU enclosure.', 'Microsoft classe ce modèle parmi les appareils USB-C, pas USB4/Thunderbolt 4 : le port ne transporte pas de PCIe vers un boîtier GPU.'), src: ['tb4'] },
  { id: 'usbc', cls: 'official', title: L('Carregar pelo USB-C', 'Charging over USB-C', 'Charger par l’USB-C'),
    summary: L('Além do Surface Connect, a porta USB-C também carrega o equipamento.', 'Besides Surface Connect, the USB-C port also charges the device.', 'En plus du Surface Connect, le port USB-C charge aussi l’appareil.'),
    needs: L('Carregador USB-C Power Delivery.', 'A USB-C Power Delivery charger.', 'Un chargeur USB-C Power Delivery.'), procedure: L('Sem desmontagem.', 'No disassembly.', 'Sans démontage.'),
    benefits: L('Um carregador comum serve em viagem.', 'A common charger works when travelling.', 'Un chargeur courant suffit en voyage.'),
    limits: L('Potência mínima não verificada aqui: carregadores fracos podem carregar devagar.', 'Minimum wattage not verified here: weak chargers may charge slowly.', 'Puissance minimale non vérifiée ici : un chargeur faible peut charger lentement.'),
    risks: L('Nenhum além de carga lenta.', 'None beyond slow charging.', 'Aucun au-delà d’une charge lente.'), src: ['feat'] },
  { id: 'battlimit', cls: 'official', title: L('Battery Limit (carga máxima de 50 %)', 'Battery Limit (50 % maximum charge)', 'Battery Limit (charge maximale de 50 %)'),
    summary: L('Opção do UEFI Surface para equipamentos que ficam sempre na tomada.', 'A Surface UEFI option for devices that stay plugged in.', 'Option de l’UEFI Surface pour les appareils toujours branchés.'),
    needs: L('Acesso ao UEFI Surface.', 'Access to the Surface UEFI.', 'Accès à l’UEFI Surface.'), procedure: L('UEFI → Boot configuration → Advanced Options → Enable Battery Limit Mode.', 'UEFI → Boot configuration → Advanced Options → Enable Battery Limit Mode.', 'UEFI → Boot configuration → Advanced Options → Enable Battery Limit Mode.'),
    benefits: L('Reduz o desgaste da bateria.', 'Reduces battery wear.', 'Réduit l’usure de la batterie.'), limits: L('Metade da autonomia fora da tomada.', 'Half the runtime on battery.', 'Moitié de l’autonomie sur batterie.'), risks: L('Nenhum.', 'None.', 'Aucun.'), src: ['limit', 'semm'] },
  o.battery,
];

export const procedures = [
  { id: 'rssd-swap', title: L('Troca do rSSD', 'rSSD replacement', 'Remplacement du rSSD'),
    desc: L('Pés, 4 parafusos, teclado (com o cabo flex), parafuso do rSSD e o rSSD. Na volta: pés e parafusos novos.', 'Feet, 4 screws, deck (with its flex cable), rSSD screw and the rSSD. On the way back: new feet and screws.', 'Pieds, 4 vis, clavier (avec sa nappe), vis du rSSD et le rSSD. Au retour : pieds et vis neufs.'),
    remove: ['rssd'], actions: [], src: ['sg'] },
  { id: 'ccover-swap', title: L('Troca do conjunto do teclado (C-cover)', 'Keyboard assembly (C-cover) replacement', 'Remplacement de l’ensemble clavier (C-cover)'),
    desc: L('Retira o teclado levantando-o até 45° e soltando o cabo flex com ele ainda inclinado.', 'Removes the deck by lifting it to 45° and releasing the flex cable while it still hovers.', 'Dépose le clavier en le soulevant à 45° et en libérant la nappe pendant qu’il est incliné.'),
    remove: ['ccover'], actions: [], src: ['sg'] },
  { id: 'display-swap', title: L('Troca da tela (AB-cover)', 'Display (AB-cover) replacement', 'Remplacement de l’écran (AB-cover)'),
    desc: L('Exige o rSSD fora. Antena, baffles, blindagens, 4 cabos flex, 2 parafusos internos, tela a 90° e 4 externos.', 'Needs the rSSD out. Antenna, baffles, shields, 4 flex cables, 2 inner screws, display at 90° and 4 outer screws.', 'Exige le rSSD retiré. Antenne, déflecteurs, blindages, 4 nappes, 2 vis intérieures, écran à 90° et 4 vis extérieures.'),
    remove: ['display'], actions: [], src: ['sg'] },
  { id: 'feet', title: L('Substituição dos pés', 'Feet replacement', 'Remplacement des pieds'),
    desc: L('Tira os 4 pés; marque "Usar peça nova" em cada um antes de recolocar.', 'Removes the 4 feet; mark "Use a new part" on each before refitting.', 'Retire les 4 pieds ; cochez « Utiliser une pièce neuve » sur chacun avant de remonter.'),
    remove: ['foot1', 'foot2', 'foot3', 'foot4'], actions: [], src: ['sg'] },
];

export const faults = (blankRssd) => [
  { id: 'dead', title: L('Não liga, nem na tomada', 'Will not power on, even plugged in', 'Ne s’allume pas, même branché'),
    symptom: L('Depois de uma manutenção, nada acontece ao pressionar o botão, com ou sem carregador.', 'After a service, nothing happens when the button is pressed, with or without the charger.', 'Après une intervention, rien ne se passe à l’appui sur le bouton, avec ou sans chargeur.'),
    hint: L('Neste modelo, uma única peça liga a bateria e a energia à lógica. Ela foi reinstalada?', 'On this model a single part links battery and power to the logic. Was it refitted?', 'Sur ce modèle, une seule pièce relie batterie et alimentation à la logique. A-t-elle été remontée ?'),
    apply: { out: ['rssd', 'rssd_screw'] } },
  { id: 'kbd', title: L('Teclado e touchpad mortos', 'Dead keyboard and touchpad', 'Clavier et pavé tactile inertes'),
    symptom: L('O Windows inicia, mas teclado e touchpad não respondem. O teclado foi reinstalado há pouco.', 'Windows starts but keyboard and touchpad do not respond. The deck was refitted recently.', 'Windows démarre mais clavier et pavé ne répondent pas. Le clavier a été remonté récemment.'),
    hint: L('O cabo flex do teclado precisa ser conectado com o teclado ainda inclinado.', 'The deck flex cable must be connected while the deck still hovers.', 'La nappe du clavier se branche clavier encore incliné.'),
    apply: { out: ['cc_fpc'] } },
  { id: 'noboot', title: L('"Nenhum sistema operacional"', '"No operating system"', '« Aucun système d’exploitation »'),
    symptom: L('O rSSD foi trocado por uma peça nova da Microsoft e o equipamento não encontra o Windows.', 'The rSSD was replaced with a new Microsoft part and the device cannot find Windows.', 'Le rSSD a été remplacé par une pièce Microsoft neuve et l’appareil ne trouve pas Windows.'),
    hint: L('Unidade nova vem vazia: abra o UEFI e restaure a imagem (BMR).', 'A new drive is blank: open UEFI and restore the image (BMR).', 'Un disque neuf est vide : ouvrez l’UEFI et restaurez l’image (BMR).'),
    apply: { fitted: { rssd: blankRssd } } },
  { id: 'nodisplay', title: L('Sem imagem na tela', 'No image on the screen', 'Pas d’image à l’écran'),
    symptom: L('Ouve-se o som de inicialização, mas a tela continua apagada. A tela foi trocada recentemente.', 'The start-up sound plays but the screen stays dark. The display was replaced recently.', 'On entend le son de démarrage mais l’écran reste noir. L’écran a été remplacé récemment.'),
    hint: L('Confira os 4 cabos flex da tela sob as blindagens RF.', 'Check the 4 display flex cables under the RF shields.', 'Vérifiez les 4 nappes d’écran sous les blindages RF.'),
    apply: { out: ['dfpc2'] } },
  { id: 'wifi', title: L('Wi-Fi muito fraco', 'Very weak Wi-Fi', 'Wi-Fi très faible'),
    symptom: L('Redes só aparecem perto do roteador desde a troca da tela.', 'Networks only show up near the router since the display was replaced.', 'Les réseaux n’apparaissent que près du routeur depuis le remplacement de l’écran.'),
    hint: L('O primeiro cabo da remoção da tela é o da antena.', 'The first lead in the display removal is the antenna.', 'Le premier câble de la dépose de l’écran est celui de l’antenne.'),
    apply: { out: ['ant_l'] } },
];
