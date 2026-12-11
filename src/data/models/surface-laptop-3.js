// Microsoft Surface Laptop 3, 13.5" (2019) — catalog entry.
// Same chassis, service guide and parts list as Surface Laptop 4 13.5": the 3D parts and the rules come from the
// shared builder. What is specific to this model was checked against Microsoft's Surface Laptop 3 specs page and the
// parts list (rSSD part numbers per model). Anything not published there is labelled as not verified.
import { L } from '../../i18n/index.js';
import { geometry, buildSurfaceLaptop135 } from './surface-laptop-135.parts.js';
import { sharedInfo, sharedNotes, wifiNote, TOOLS, eggs as sharedEggs, procedures, faults as sharedFaults } from './surface-laptop-135.shared.js';

const { parts, system } = buildSurfaceLaptop135({
  label: 'Surface Laptop 3',
  rssdShape: 'rssd-sl3-256',
  // [feat] 13.5": Wi-Fi 6 (802.11ax) and Bluetooth 5.0
  wlanLabel: 'Wi-Fi 6 (802.11ax) + Bluetooth 5.0',
  // Microsoft does not publish the 13.5" battery capacity: none is drawn or stated.
  battery: { name: L('Bateria (não é peça de serviço)', 'Battery (not a service part)', 'Batterie (pas une pièce de service)'), lines: ['Li-ion'], src: ['sg', 'parts'] },
});

const sources = {
  sg: { title: 'Microsoft Learn — Surface Laptop 3 and 4: component disassembly and reassembly', url: 'https://learn.microsoft.com/surface/service-guides/surface-laptop-3-and-4/surface-laptop-3-and-4-component-disassembly-and-reassembly', kind: 'official' },
  parts: { title: 'Microsoft Learn — Surface Laptop 3 and 4: device information and service parts', url: 'https://learn.microsoft.com/surface/service-guides/surface-laptop-3-and-4/surface-laptop-3-and-4-device-information-and-service-parts', kind: 'official' },
  feat: { title: 'Microsoft Support — Surface Laptop 3 specs and features', url: 'https://support.microsoft.com/en-us/surface/models/surface-laptop-3-specs-and-features', kind: 'official' },
  sku: { title: 'Microsoft Learn — Surface System SKU reference', url: 'https://learn.microsoft.com/surface/surface-system-sku-reference', kind: 'official' },
  uefi: { title: 'Microsoft Learn — Manage Surface UEFI settings', url: 'https://learn.microsoft.com/surface/manage-surface-uefi-settings', kind: 'official' },
  semm: { title: 'Microsoft Learn — SEMM UEFI settings reference', url: 'https://learn.microsoft.com/surface/surface-it-toolkit-semm-uefi-settings', kind: 'official' },
  limit: { title: 'Microsoft Learn — Battery Limit setting ("Surface Laptop 3 and later")', url: 'https://learn.microsoft.com/surface/battery-limit', kind: 'official' },
  tb4: { title: 'Microsoft Learn — Surface Thunderbolt 4 Dock overview (compatible devices)', url: 'https://learn.microsoft.com/surface/surface-thunderbolt4-dock', kind: 'official' },
  ifixit: { title: 'iFixit — Surface Laptop 3 13.5" battery replacement (third-party guide)', url: 'https://www.ifixit.com/Guide/Microsoft+Surface+Laptop+3+13.5-Inch+Battery+Replacement/144779', kind: 'community' },
  linux: { title: 'linux-surface — supported devices and features', url: 'https://github.com/linux-surface/linux-surface/wiki/Supported-Devices-and-Features', kind: 'community' },
};

// [feat] 13.5" is Intel only; the AMD Surface Laptop 3 is the 15" (not simulated).
const INTEL10 = { name: 'Intel Core i5-1035G7 / i7-1065G7 (10th Gen)', cores: '4C', gpuDual: 'Intel Iris Plus (integrated)', gpuSingle: 'Intel Iris Plus (integrated)' };
const variants = [
  { id: 'sl3-1868', name: L('Intel · teclado de metal', 'Intel · metal keyboard', 'Intel · clavier métal'), code: '1868', market: L('13,5" · Intel · teclado metálico', '13.5" · Intel · metal keyboard', '13,5" · Intel · clavier métal'), conf: 'confirmed', src: ['parts', 'sku'], cpu: INTEL10, ramGB: null, ssdGB: 256, keyboard: 'metal', fitted: { rssd: 'rssd-sl3-256' } },
  { id: 'sl3-1867', name: L('Intel · teclado de tecido (Alcantara)', 'Intel · fabric keyboard (Alcantara)', 'Intel · clavier tissu (Alcantara)'), code: '1867', market: L('13,5" · Intel · teclado Alcantara', '13.5" · Intel · Alcantara keyboard', '13,5" · Intel · clavier Alcantara'), conf: 'confirmed', src: ['parts', 'sku'], cpu: INTEL10, ramGB: null, ssdGB: 256, keyboard: 'fabric', fitted: { rssd: 'rssd-sl3-256' } },
];

const specs = [
  { k: L('Modelos (13,5")', 'Models (13.5")', 'Modèles (13,5")'), v: L('1867 Alcantara / 1868 metálico. 15" (1872 Intel, 1873 AMD) não é simulado.', '1867 Alcantara / 1868 metal. 15" (1872 Intel, 1873 AMD) is not simulated.', '1867 Alcantara / 1868 métal. Le 15" (1872 Intel, 1873 AMD) n’est pas simulé.'), conf: 'confirmed', src: ['parts', 'sku'] },
  { k: L('Dimensões', 'Dimensions', 'Dimensions'), v: '308 × 223 × 14.5 mm', conf: 'confirmed', src: ['feat'] },
  { k: L('Peso', 'Weight', 'Poids'), v: L('1.288 g (Sandstone, Matte Black, metálico) / 1.265 g (Platinum, Cobalt Blue, Alcantara)', '1,288 g (Sandstone, Matte Black, metal) / 1,265 g (Platinum, Cobalt Blue, Alcantara)', '1 288 g (Sandstone, Matte Black, métal) / 1 265 g (Platinum, Cobalt Blue, Alcantara)'), conf: 'confirmed', src: ['feat'] },
  { k: L('Tela', 'Display', 'Écran'), v: L('13,5" PixelSense 2256 × 1504 (201 PPI, 3:2), touch 10 pontos, compatível com Surface Pen', '13.5" PixelSense 2256 × 1504 (201 PPI, 3:2), 10-point touch, Surface Pen enabled', '13,5" PixelSense 2256 × 1504 (201 PPI, 3:2), tactile 10 points, compatible Surface Pen'), conf: 'confirmed', src: ['feat'] },
  { k: L('Processador', 'Processor', 'Processeur'), v: L('Intel Core i5-1035G7 ou i7-1065G7 (10ª geração, 4 núcleos), soldado; gráficos Intel Iris Plus.', 'Intel Core i5-1035G7 or i7-1065G7 (10th Gen, quad-core), soldered; Intel Iris Plus graphics.', 'Intel Core i5-1035G7 ou i7-1065G7 (10e génération, 4 cœurs), soudé ; graphiques Intel Iris Plus.'), conf: 'confirmed', src: ['feat'] },
  { k: L('Memória', 'Memory', 'Mémoire'), v: L('8 ou 16 GB LPDDR4x, soldada. A velocidade não é publicada na página da Microsoft.', '8 or 16 GB LPDDR4x, soldered. Speed is not published on Microsoft’s page.', '8 ou 16 Go LPDDR4x, soudée. La fréquence n’est pas publiée par Microsoft.'), conf: 'confirmed', src: ['feat'] },
  { k: L('Armazenamento', 'Storage', 'Stockage'), v: L('rSSD M.2 2230 de 128 GB, 256 GB, 512 GB ou 1 TB. Peças oficiais: 8LT-00006 / 8LV-00009 / 8LX-00009 / 8LU-00005.', 'M.2 2230 rSSD, 128 GB, 256 GB, 512 GB or 1 TB. Official parts: 8LT-00006 / 8LV-00009 / 8LX-00009 / 8LU-00005.', 'rSSD M.2 2230 de 128 Go, 256 Go, 512 Go ou 1 To. Pièces officielles : 8LT-00006 / 8LV-00009 / 8LX-00009 / 8LU-00005.'), conf: 'confirmed', src: ['feat', 'parts'] },
  { k: L('Bateria', 'Battery', 'Batterie'), v: L('Até 11,5 h de uso típico (dado da Microsoft). A capacidade em Wh do 13,5" não é publicada pela Microsoft e não é afirmada aqui. Não é peça de serviço.', 'Up to 11.5 h of typical use (Microsoft figure). Microsoft does not publish the 13.5" capacity in Wh and it is not stated here. Not a service part.', 'Jusqu’à 11,5 h d’usage typique (donnée Microsoft). La capacité en Wh du 13,5" n’est pas publiée par Microsoft et n’est pas indiquée ici. Pas une pièce de service.'), conf: 'confirmed', src: ['feat', 'parts'] },
  { k: L('Portas', 'Ports', 'Ports'), v: L('USB-C, USB-A, fone 3,5 mm, Surface Connect. Carga por USB-C ou Surface Connect.', 'USB-C, USB-A, 3.5 mm headphone jack, Surface Connect. Charging via USB-C or Surface Connect.', 'USB-C, USB-A, casque 3,5 mm, Surface Connect. Charge par USB-C ou Surface Connect.'), conf: 'confirmed', src: ['feat'] },
  { k: L('Sem fio', 'Wireless', 'Sans fil'), v: 'Wi-Fi 6 (802.11ax), Bluetooth 5.0', conf: 'confirmed', src: ['feat'] },
  { k: L('Câmeras / áudio', 'Cameras / audio', 'Caméras / audio'), v: L('Câmera Windows Hello, câmera 720p f2.0, Studio Mics de campo distante, alto-falantes Omnisonic com Dolby Audio.', 'Windows Hello camera, 720p f2.0 camera, dual far-field Studio Mics, Omnisonic speakers with Dolby Audio.', 'Caméra Windows Hello, caméra 720p f2.0, deux Studio Mics longue portée, haut-parleurs Omnisonic avec Dolby Audio.'), conf: 'confirmed', src: ['feat'] },
  { k: L('Firmware', 'Firmware', 'Micrologiciel'), v: L('Surface UEFI: segure Volume + e pressione Power.', 'Surface UEFI: hold Volume-Up and press Power.', 'Surface UEFI : maintenez Volume + et appuyez sur Power.'), conf: 'confirmed', src: ['uefi', 'limit'] },
  { k: L('Peças de serviço oficiais', 'Official service parts', 'Pièces de service officielles'), v: L('Pés, conjunto do teclado (C-cover), rSSD e tela (AB-cover) — a mesma lista do Laptop 4.', 'Feet, keyboard assembly (C-cover), rSSD and display (AB-cover) — the same list as the Laptop 4.', 'Pieds, ensemble clavier (C-cover), rSSD et écran (AB-cover) — la même liste que le Laptop 4.'), conf: 'confirmed', src: ['sg', 'parts'] },
];

const notes = [
  wifiNote,
  { id: 'same-chassis', k: L('Mesmo chassi do Laptop 4', 'Same chassis as the Laptop 4', 'Même châssis que le Laptop 4'), v: L('A Microsoft publica um único guia de serviço e uma única lista de peças para o Laptop 3 e o Laptop 4. As peças 3D e as regras são as mesmas; o que muda aqui é processador, Wi-Fi e números de peça do rSSD.', 'Microsoft publishes one service guide and one parts list for the Laptop 3 and Laptop 4. The 3D parts and rules are the same; what changes here is processor, Wi-Fi and rSSD part numbers.', 'Microsoft publie un seul guide de service et une seule liste de pièces pour le Laptop 3 et le Laptop 4. Les pièces 3D et les règles sont identiques ; changent ici le processeur, le Wi-Fi et les références du rSSD.'), src: ['sg', 'parts'] },
  ...sharedNotes,
];

const info = {
  ...sharedInfo,
  cpu: { role: L('Processador com gráficos integrados.', 'Processor with integrated graphics.', 'Processeur avec graphiques intégrés.'),
    spec: L('Intel Core i5-1035G7 ou i7-1065G7 (10ª geração), soldado; gráficos Iris Plus.', 'Intel Core i5-1035G7 or i7-1065G7 (10th Gen), soldered; Iris Plus graphics.', 'Intel Core i5-1035G7 ou i7-1065G7 (10e génération), soudé ; graphiques Iris Plus.'),
    compat: L('Não existe soquete nem troca.', 'There is no socket and no swap.', 'Pas de socket ni d’échange.') },
  battery: { role: L('Alimenta o equipamento fora da tomada.', 'Powers the device away from the mains.', 'Alimente l’appareil hors secteur.'),
    spec: L('Capacidade do 13,5" não publicada pela Microsoft. Forma no 3D aproximada.', '13.5" capacity not published by Microsoft. Shape in 3D approximate.', 'Capacité du 13,5" non publiée par Microsoft. Forme en 3D approximative.'),
    compat: L('Não é peça de reposição oficial. Isolamento elétrico é feito pelo rSSD, não por um conector de bateria. Há um guia de terceiros (iFixit) para a troca.', 'Not an official spare. Electrical isolation is done through the rSSD, not a battery connector. A third-party guide (iFixit) covers replacing it.', 'Pas une pièce de rechange officielle. L’isolement électrique se fait par le rSSD, pas par un connecteur de batterie. Un guide tiers (iFixit) couvre son remplacement.') },
};

const eggs = [
  ...sharedEggs({
    same: 'rssd-sl3-256',
    needsSame: L('rSSD Microsoft com o número de peça do 1867/1868 (8LT-00006, 8LV-00009, 8LX-00009 ou 8LU-00005) e a mesma capacidade; Torx Plus 5IP; pés e parafusos novos.', 'Microsoft rSSD with the 1867/1868 part number (8LT-00006, 8LV-00009, 8LX-00009 or 8LU-00005) and the same capacity; Torx Plus 5IP; new feet and screws.', 'rSSD Microsoft avec la référence du 1867/1868 (8LT-00006, 8LV-00009, 8LX-00009 ou 8LU-00005) et la même capacité ; Torx Plus 5IP ; pieds et vis neufs.'),
    battery: { id: 'battery', cls: 'conditional', title: L('Troca da bateria', 'Battery replacement', 'Remplacement de la batterie'),
      summary: L('Não é peça oficial, mas há um guia de terceiros para o 13,5". O simulador não a remove: a Microsoft não publica procedimento.', 'Not an official part, but a third-party guide exists for the 13.5". The simulator does not remove it: Microsoft publishes no procedure.', 'Pas une pièce officielle, mais un guide tiers existe pour le 13,5". Le simulateur ne la dépose pas : Microsoft ne publie aucune procédure.'),
      needs: L('Bateria de terceiros; solvente para adesivo; ferramentas do guia.', 'A third-party pack; adhesive remover; the guide’s tools.', 'Batterie tierce ; dissolvant d’adhésif ; outils du guide.'),
      procedure: L('Segundo o guia de terceiros, exige retirar placa-mãe e dissipador; a bateria é colada.', 'Per the third-party guide, the mainboard and heat sink must come out; the battery is glued.', 'Selon le guide tiers, il faut déposer carte mère et dissipateur ; la batterie est collée.'),
      benefits: L('Recupera autonomia.', 'Restores runtime.', 'Restaure l’autonomie.'), limits: L('Peça não original; fora do procedimento da Microsoft.', 'Non-genuine part; outside Microsoft’s procedure.', 'Pièce non d’origine ; hors procédure Microsoft.'),
      risks: L('Perfurar uma célula de lítio ao descolar; danificar a placa.', 'Puncturing a lithium cell while prying; damaging the board.', 'Percer une cellule lithium en décollant ; endommager la carte.'), src: ['ifixit', 'parts'] },
  }),
  { id: 'linux', cls: 'conditional', title: L('Linux', 'Linux', 'Linux'),
    summary: L('No modelo Intel, a tela sensível ao toque e a caneta dependem do kernel do projeto comunitário linux-surface; o resto funciona segundo o projeto.', 'On the Intel model, touchscreen and pen need the community linux-surface kernel; the rest works according to the project.', 'Sur le modèle Intel, l’écran tactile et le stylet exigent le noyau communautaire linux-surface ; le reste fonctionne selon le projet.'),
    needs: L('Kernel linux-surface.', 'The linux-surface kernel.', 'Le noyau linux-surface.'), procedure: L('Ver a tabela de recursos do projeto.', 'See the project’s feature matrix.', 'Voir la matrice de fonctions du projet.'),
    benefits: L('Sistema alternativo.', 'An alternative system.', 'Un système alternatif.'), limits: L('Suporte mantido pela comunidade, não pela Microsoft.', 'Support maintained by the community, not Microsoft.', 'Prise en charge par la communauté, pas par Microsoft.'),
    risks: L('Perda de dados ao reparticionar; BitLocker.', 'Data loss when repartitioning; BitLocker.', 'Perte de données au repartitionnement ; BitLocker.'), src: ['linux'] },
];

export default {
  id: 'microsoft-surface-laptop-3',
  manufacturer: 'Microsoft',
  name: 'Surface Laptop 3 13.5"',
  family: 'Surface',
  kind: 'laptop',
  year: 2019,
  codes: ['1867', '1868', '1872', '1873', 'Surface_Laptop_3', 'Surface_Laptop_3_1867:1868', 'Surface Laptop 3', 'SL3'],
  status: 'modeled',
  confidence: L(
    'Ordem de desmontagem, fixações, peças de serviço e regras: confirmadas no guia oficial da Microsoft, comum ao Laptop 3 e ao Laptop 4. Processador, memória, Wi-Fi e rSSD: página de especificações e lista de peças da Microsoft. Posições e formas internas: aproximadas a partir dos desenhos do guia — não são dados CAD. Só o 13,5" é simulado.',
    'Disassembly order, fasteners, service parts and rules: confirmed in Microsoft’s official guide, shared by the Laptop 3 and Laptop 4. Processor, memory, Wi-Fi and rSSD: Microsoft’s specs page and parts list. Internal positions and shapes: approximated from the guide’s drawings — not CAD data. Only the 13.5" is simulated.',
    'Ordre de démontage, fixations, pièces de service et règles : confirmés par le guide officiel Microsoft, commun aux Laptop 3 et Laptop 4. Processeur, mémoire, Wi-Fi et rSSD : page de caractéristiques et liste de pièces Microsoft. Positions et formes internes : approximées d’après les dessins du guide — pas des données CAO. Seul le 13,5" est simulé.'),
  variantNote: L('A capacidade de memória (8 ou 16 GB) e o processador (i5 ou i7) variam por configuração, não por número de modelo. O 3D usa o mesmo acabamento preto para todas as variantes.', 'Memory (8 or 16 GB) and processor (i5 or i7) vary by configuration, not by model number. The 3D uses the same black finish for every variant.', 'La mémoire (8 ou 16 Go) et le processeur (i5 ou i7) varient selon la configuration, pas selon le numéro de modèle. La 3D utilise la même finition noire pour toutes les variantes.'),
  dimensions: { w: 308, d: 223, h: 14.5, weightKg: 1.288 },
  geometry, parts, system, variants, specs, notes, info, eggs, procedures, faults: sharedFaults('rssd-sl3-256'), sources,
  tools: TOOLS,
  firmware: { name: 'Surface UEFI', logo: 'Surface', tabs: ['Devices', 'Security', 'Boot configuration', 'Date and Time'], mainTab: 'Devices', bootTab: 'Boot configuration', setupKey: null,
    keyLabel: L('Volume + e Power', 'Volume-Up + Power', 'Volume + et Power') },
  upgrades: ['rssd'],
};
