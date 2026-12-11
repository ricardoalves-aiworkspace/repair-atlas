// Microsoft Surface Laptop 4, 13.5" (2021) — catalog entry.
// Service facts come from Microsoft's official service guide and parts list for Surface Laptop 3 and 4 (same chassis);
// product facts from Microsoft's support page. Anything not verified is labelled as such; nothing is guessed.
import { L } from '../../i18n/index.js';
import { geometry, buildSurfaceLaptop135 } from './surface-laptop-135.parts.js';
import { sharedInfo, sharedNotes, wifiNote, TOOLS, eggs as sharedEggs, procedures, faults as sharedFaults } from './surface-laptop-135.shared.js';

const { parts, system } = buildSurfaceLaptop135({
  label: 'Surface Laptop 4',
  rssdShape: 'rssd-ms-256',
  wlanLabel: 'Wi-Fi + Bluetooth',
  // [store] Microsoft's Surface Laptop 4 for Business page; the figure is not split by size or processor.
  battery: { name: L('Bateria 47,4 Wh (não é peça de serviço)', 'Battery 47.4 Wh (not a service part)', 'Batterie 47,4 Wh (pas une pièce de service)'), lines: ['Li-ion  47.4 Wh', '45.8 Wh min'], src: ['store'] },
});

const sources = {
  sg: { title: 'Microsoft Learn — Surface Laptop 3 and 4: component disassembly and reassembly', url: 'https://learn.microsoft.com/surface/service-guides/surface-laptop-3-and-4/surface-laptop-3-and-4-component-disassembly-and-reassembly', kind: 'official' },
  parts: { title: 'Microsoft Learn — Surface Laptop 3 and 4: device information and service parts', url: 'https://learn.microsoft.com/surface/service-guides/surface-laptop-3-and-4/surface-laptop-3-and-4-device-information-and-service-parts', kind: 'official' },
  feat: { title: 'Microsoft Support — Surface Laptop 4 features', url: 'https://support.microsoft.com/en-us/surface/models/surface-laptop-4-features', kind: 'official' },
  dim: { title: 'Dolby — Surface Laptop 4 (dimensions and weight)', url: 'https://www.dolby.com/experience/laptop/surface-laptop-4/', kind: 'reference' },
  sku: { title: 'Microsoft Learn — Surface System SKU reference', url: 'https://learn.microsoft.com/surface/surface-system-sku-reference', kind: 'official' },
  uefi: { title: 'Microsoft Learn — Manage Surface UEFI settings', url: 'https://learn.microsoft.com/surface/manage-surface-uefi-settings', kind: 'official' },
  semm: { title: 'Microsoft Learn — SEMM UEFI settings reference', url: 'https://learn.microsoft.com/surface/surface-it-toolkit-semm-uefi-settings', kind: 'official' },
  limit: { title: 'Microsoft Learn — Battery Limit setting', url: 'https://learn.microsoft.com/surface/battery-limit', kind: 'official' },
  tb4: { title: 'Microsoft Learn — Surface Thunderbolt 4 Dock overview (compatible devices)', url: 'https://learn.microsoft.com/surface/surface-thunderbolt4-dock', kind: 'official' },
  store: { title: 'Microsoft Store — Surface Laptop 4 for Business (tech specs: battery capacity)', url: 'https://www.microsoft.com/en-us/d/surface-laptop-4-for-business/929894rg3gd7', kind: 'official' },
};

const INTEL = { name: 'Intel Core 11th Gen (i5 / i7)', cores: '4C / 8T', gpuDual: 'Intel Xe (integrated)', gpuSingle: 'Intel Xe (integrated)' };
const AMD = { name: 'AMD Ryzen 5 4680U Surface Edition', cores: '6C / 12T', gpuDual: 'AMD Radeon (integrated)', gpuSingle: 'AMD Radeon (integrated)' };
const variants = [
  { id: 'sl4-1951', name: L('Intel · teclado de metal', 'Intel · metal keyboard', 'Intel · clavier métal'), code: '1951', market: L('13,5" · Intel · teclado metálico', '13.5" · Intel · metal keyboard', '13,5" · Intel · clavier métal'), conf: 'confirmed', src: ['parts', 'sku'], cpu: INTEL, ramGB: null, ssdGB: 256, keyboard: 'metal', fitted: { rssd: 'rssd-ms-256' } },
  { id: 'sl4-1950', name: L('Intel · teclado de tecido (Alcantara)', 'Intel · fabric keyboard (Alcantara)', 'Intel · clavier tissu (Alcantara)'), code: '1950', market: L('13,5" · Intel · teclado Alcantara', '13.5" · Intel · Alcantara keyboard', '13,5" · Intel · clavier Alcantara'), conf: 'confirmed', src: ['parts', 'sku'], cpu: INTEL, ramGB: null, ssdGB: 256, keyboard: 'fabric', fitted: { rssd: 'rssd-ms-256' } },
  { id: 'sl4-1959', name: L('AMD · teclado de metal', 'AMD · metal keyboard', 'AMD · clavier métal'), code: '1959', market: L('13,5" · AMD · teclado metálico', '13.5" · AMD · metal keyboard', '13,5" · AMD · clavier métal'), conf: 'confirmed', src: ['parts', 'sku'], cpu: AMD, ramGB: null, ssdGB: 256, keyboard: 'metal', fitted: { rssd: 'rssd-ms-256' } },
  { id: 'sl4-1958', name: L('AMD · teclado de tecido (Alcantara)', 'AMD · fabric keyboard (Alcantara)', 'AMD · clavier tissu (Alcantara)'), code: '1958', market: L('13,5" · AMD · teclado Alcantara', '13.5" · AMD · Alcantara keyboard', '13,5" · AMD · clavier Alcantara'), conf: 'confirmed', src: ['parts', 'sku'], cpu: AMD, ramGB: null, ssdGB: 256, keyboard: 'fabric', fitted: { rssd: 'rssd-ms-256' } },
];

const specs = [
  { k: L('Modelos (13,5")', 'Models (13.5")', 'Modèles (13,5")'), v: L('1950 Alcantara / 1951 metálico (Intel); 1958 Alcantara / 1959 metálico (AMD). 15" (1953, 1979) não é simulado.', '1950 Alcantara / 1951 metal (Intel); 1958 Alcantara / 1959 metal (AMD). 15" (1953, 1979) is not simulated.', '1950 Alcantara / 1951 métal (Intel) ; 1958 Alcantara / 1959 métal (AMD). Le 15" (1953, 1979) n’est pas simulé.'), conf: 'confirmed', src: ['parts'] },
  { k: L('Dimensões', 'Dimensions', 'Dimensions'), v: '308 × 223 × 14.5 mm', conf: 'confirmed', src: ['dim'] },
  { k: L('Peso', 'Weight', 'Poids'), v: L('1.265 g (Alcantara) / 1.288 g (metálico)', '1,265 g (Alcantara) / 1,288 g (metal)', '1 265 g (Alcantara) / 1 288 g (métal)'), conf: 'confirmed', src: ['dim'] },
  { k: L('Tela', 'Display', 'Écran'), v: L('13,5" 2256 × 1504 (3:2), touch', '13.5" 2256 × 1504 (3:2), touch', '13,5" 2256 × 1504 (3:2), tactile'), conf: 'confirmed', src: ['dim'] },
  { k: L('Processadores', 'Processors', 'Processeurs'), v: L('Intel Core de 11ª geração ou AMD Ryzen 5 4680U Surface Edition (soldados). O modelo Intel exato de cada unidade não foi verificado.', '11th Gen Intel Core or AMD Ryzen 5 4680U Surface Edition (soldered). The exact Intel model of each unit was not verified.', 'Intel Core 11e génération ou AMD Ryzen 5 4680U Surface Edition (soudés). Le modèle Intel exact de chaque unité n’a pas été vérifié.'), conf: 'confirmed', src: ['feat'] },
  { k: L('Memória', 'Memory', 'Mémoire'), v: L('LPDDR4x soldada à placa; capacidade e velocidade por configuração não verificadas aqui.', 'LPDDR4x soldered to the board; capacity and speed per configuration not verified here.', 'LPDDR4x soudée ; capacité et fréquence par configuration non vérifiées ici.'), conf: 'confirmed', src: ['sg'] },
  { k: L('Armazenamento', 'Storage', 'Stockage'), v: L('rSSD removível M.2 2230. Peças oficiais: Intel 256 GB / 512 GB / 1 TB; AMD 128 / 256 / 512 GB.', 'Removable M.2 2230 rSSD. Official parts: Intel 256 GB / 512 GB / 1 TB; AMD 128 / 256 / 512 GB.', 'rSSD amovible M.2 2230. Pièces officielles : Intel 256 Go / 512 Go / 1 To ; AMD 128 / 256 / 512 Go.'), conf: 'confirmed', src: ['parts'] },
  { k: L('Bateria', 'Battery', 'Batterie'), v: L('47,4 Wh nominal / 45,8 Wh mínimo. Não é peça de serviço.', '47.4 Wh nominal / 45.8 Wh minimum. Not a service part.', '47,4 Wh nominal / 45,8 Wh minimum. Pas une pièce de service.'), conf: 'confirmed', src: ['store', 'parts'] },
  { k: L('Portas', 'Ports', 'Ports'), v: L('Esquerda: USB-A, USB-C, fone 3,5 mm. Direita: Surface Connect. Carga por USB-C ou Surface Connect.', 'Left: USB-A, USB-C, 3.5 mm headphone. Right: Surface Connect. Charging via USB-C or Surface Connect.', 'Gauche : USB-A, USB-C, casque 3,5 mm. Droite : Surface Connect. Charge par USB-C ou Surface Connect.'), conf: 'confirmed', src: ['feat'] },
  { k: L('Câmeras / áudio', 'Cameras / audio', 'Caméras / audio'), v: L('Câmera frontal 720p, câmera Windows Hello, Studio Mics, alto-falantes Omnisonic.', '720p front camera, Windows Hello camera, Studio Mics, Omnisonic speakers.', 'Caméra avant 720p, caméra Windows Hello, Studio Mics, haut-parleurs Omnisonic.'), conf: 'confirmed', src: ['feat'] },
  { k: L('Firmware', 'Firmware', 'Micrologiciel'), v: L('Surface UEFI: segure Volume + e pressione Power.', 'Surface UEFI: hold Volume-Up and press Power.', 'Surface UEFI : maintenez Volume + et appuyez sur Power.'), conf: 'confirmed', src: ['uefi'] },
  { k: L('Peças de serviço oficiais', 'Official service parts', 'Pièces de service officielles'), v: L('Pés, conjunto do teclado (C-cover), rSSD e tela (AB-cover).', 'Feet, keyboard assembly (C-cover), rSSD and display (AB-cover).', 'Pieds, ensemble clavier (C-cover), rSSD et écran (AB-cover).'), conf: 'confirmed', src: ['sg', 'parts'] },
];

const notes = [
  wifiNote,
  ...sharedNotes,
];

const info = {
  ...sharedInfo,
  cpu: { role: L('Processador com gráficos integrados.', 'Processor with integrated graphics.', 'Processeur avec graphiques intégrés.'),
    spec: L('Intel Core de 11ª geração ou AMD Ryzen 5 4680U, soldado (BGA).', '11th Gen Intel Core or AMD Ryzen 5 4680U, soldered (BGA).', 'Intel Core 11e génération ou AMD Ryzen 5 4680U, soudé (BGA).'),
    compat: L('Não existe soquete nem troca.', 'There is no socket and no swap.', 'Pas de socket ni d’échange.') },
  battery: { role: L('Alimenta o equipamento fora da tomada.', 'Powers the device away from the mains.', 'Alimente l’appareil hors secteur.'),
    spec: L('47,4 Wh nominal / 45,8 Wh mínimo, 3 blocos de células.', '47.4 Wh nominal / 45.8 Wh minimum, 3 cell blocks.', '47,4 Wh nominal / 45,8 Wh minimum, 3 blocs de cellules.'),
    compat: L('Não é peça de reposição oficial. Isolamento elétrico é feito pelo rSSD, não por um conector de bateria.', 'Not an official spare. Electrical isolation is done through the rSSD, not a battery connector.', 'Pas une pièce de rechange officielle. L’isolement électrique se fait par le rSSD, pas par un connecteur de batterie.') },
};

const eggs = sharedEggs({
  same: 'rssd-ms-256',
  needsSame: L('rSSD Microsoft com o número de peça do 1950/1951 (Intel) ou 1958/1959 (AMD) e a mesma capacidade; Torx Plus 5IP; pés e parafusos novos.', 'Microsoft rSSD with the part number for 1950/1951 (Intel) or 1958/1959 (AMD) and the same capacity; Torx Plus 5IP; new feet and screws.', 'rSSD Microsoft avec la référence du 1950/1951 (Intel) ou 1958/1959 (AMD) et la même capacité ; Torx Plus 5IP ; pieds et vis neufs.'),
  battery: { id: 'battery', cls: 'experimental', title: L('Troca da bateria', 'Battery replacement', 'Remplacement de la batterie'),
    summary: L('Sem peça oficial e sem procedimento verificado para este modelo; o simulador não a remove.', 'No official part and no verified procedure for this model; the simulator does not remove it.', 'Ni pièce officielle ni procédure vérifiée pour ce modèle ; le simulateur ne la dépose pas.'),
    needs: L('Bateria de terceiros.', 'A third-party pack.', 'Batterie tierce.'), procedure: L('Sem procedimento oficial.', 'No official procedure.', 'Pas de procédure officielle.'),
    benefits: L('Recupera autonomia.', 'Restores runtime.', 'Restaure l’autonomie.'), limits: L('Compatibilidade das peças não verificada.', 'Part compatibility not verified.', 'Compatibilité des pièces non vérifiée.'), risks: L('Dano à bateria ou à placa.', 'Damage to the pack or the board.', 'Dommage à la batterie ou à la carte.'), src: ['sg', 'parts'] },
});
const faults = sharedFaults('rssd-ms-256');

export default {
  id: 'microsoft-surface-laptop-4',
  manufacturer: 'Microsoft',
  name: 'Surface Laptop 4 13.5"',
  family: 'Surface',
  kind: 'laptop',
  year: 2021,
  codes: ['1950', '1951', '1958', '1959', '1952', '1953', '1978', '1979', 'Surface_Laptop_4', 'Surface Laptop 4', 'SL4'],
  status: 'modeled',
  confidence: L(
    'Ordem de desmontagem, fixações, peças de serviço e regras (rSSD isola a bateria, teclado até 45°, peças de uso único): confirmadas no guia oficial da Microsoft. Posições e formas internas: aproximadas a partir dos desenhos do guia — não são dados CAD. Só o 13,5" é simulado.',
    'Disassembly order, fasteners, service parts and rules (rSSD isolates the battery, deck to 45°, single-use parts): confirmed in Microsoft’s official guide. Internal positions and shapes: approximated from the guide’s drawings — not CAD data. Only the 13.5" is simulated.',
    'Ordre de démontage, fixations, pièces de service et règles (le rSSD isole la batterie, clavier à 45°, pièces à usage unique) : confirmés par le guide officiel Microsoft. Positions et formes internes : approximées d’après les dessins du guide — pas des données CAO. Seul le 13,5" est simulé.'),
  variantNote: L('Capacidade de memória e modelo exato do processador Intel variam por configuração e não foram verificados por número de modelo. O 3D usa o mesmo acabamento preto para todas as variantes.', 'Memory capacity and exact Intel processor vary by configuration and were not verified per model number. The 3D uses the same black finish for every variant.', 'La capacité mémoire et le processeur Intel exact varient selon la configuration et n’ont pas été vérifiés par numéro de modèle. La 3D utilise la même finition noire pour toutes les variantes.'),
  dimensions: { w: 308, d: 223, h: 14.5, weightKg: 1.288 },
  geometry, parts, system, variants, specs, notes, info, eggs, procedures, faults, sources,
  tools: TOOLS,
  firmware: { name: 'Surface UEFI', logo: 'Surface', tabs: ['Devices', 'Security', 'Boot configuration', 'Date and Time'], mainTab: 'Devices', bootTab: 'Boot configuration', setupKey: null,
    keyLabel: L('Volume + e Power', 'Volume-Up + Power', 'Volume + et Power') },
  upgrades: ['rssd'],
};
