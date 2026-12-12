// Virtual replacement parts that can be fitted to slot-type components (RAM, SSD, WLAN).
// They are generic parts described by their technical characteristics — not product recommendations.
// `status` drives the badge shown in the parts shelf:
//   official     — inside the range the manufacturer documents for this kind of slot
//   conditional  — works under a stated condition
//   experimental — outcome on the real machine is not verified; the simulator says so instead of guessing
//   incompatible — does not fit (form) or is not supported (unsupported/undetected); the reason is explained
//   diagnostic   — deliberately faulty part used by fault scenarios
// `models` (optional) restricts an item to the models whose official parts list names it; items without it are
// generic parts offered for any slot of that type.
import { L } from '../i18n/index.js';

const HP650 = 'hp-probook-650-g1';
const T14G5 = 'lenovo-thinkpad-t14-gen5';
const LAT5450 = 'dell-latitude-5450';
const TECRA = 'dynabook-tecra-a50-j';
const HP440 = 'hp-probook-440-g11';
const INS3520 = 'dell-inspiron-15-3520';

const ram = (id, sizeGB, speed, extra = {}) => ({
  id, slot: 'sodimm', form: 'ddr4-sodimm', sizeGB, speed, chips: sizeGB >= 16 ? 8 : 4,
  label: `${sizeGB}GB DDR4-${speed}`, spec: 'SO-DIMM 260-pin · 1.2 V',
  name: L(`SO-DIMM DDR4-${speed} de ${sizeGB} GB`, `${sizeGB} GB DDR4-${speed} SO-DIMM`, `SO-DIMM DDR4-${speed} ${sizeGB} Go`),
  status: 'official', ...extra,
});
const ssd = (id, sizeGB, extra = {}) => {
  const cap = sizeGB >= 1000 ? `${sizeGB / 1000}TB` : `${sizeGB}GB`;
  return {
    id, slot: 'm2', form: 'm2-2280-m', sizeGB, lengthMM: 80, label: `NVMe ${cap}`, spec: 'M.2 2280 · PCIe x4',
    name: L(`SSD M.2 2280 NVMe de ${cap.replace('GB', ' GB').replace('TB', ' TB')}`, `${cap.replace('GB', ' GB').replace('TB', ' TB')} M.2 2280 NVMe SSD`, `SSD M.2 2280 NVMe ${cap.replace('GB', ' Go').replace('TB', ' To')}`),
    note: L('Unidade nova: vem vazia, sem sistema operacional.', 'New drive: blank, no operating system.', 'Disque neuf : vide, sans système d’exploitation.'),
    status: 'official', ...extra,
  };
};

export const ITEMS = Object.fromEntries([
  ram('ram-ddr4-4g-3200', 4, 3200),
  ram('ram-ddr4-8g-3200', 8, 3200),
  ram('ram-ddr4-16g-3200', 16, 3200),
  ram('ram-ddr4-32g-3200', 32, 3200, {
    status: 'experimental',
    note: L('Acima do módulo máximo documentado pela Dynabook (16 GB). Nenhum teste publicado neste modelo: o resultado real não é verificado.', 'Above the largest module Dynabook documents (16 GB). No published test on this model: the real outcome is unverified.', 'Au-delà de la barrette maximale documentée par Dynabook (16 Go). Aucun test publié sur ce modèle : résultat réel non vérifié.'),
  }),
  ram('ram-ddr4-8g-2666', 8, 2666, {
    status: 'conditional',
    note: L('Funciona, mas toda a memória passa a operar em 2666 MT/s.', 'Works, but all memory then runs at 2666 MT/s.', 'Fonctionne, mais toute la mémoire passe à 2666 MT/s.'),
  }),
  ram('ram-ddr4-8g-faulty', 8, 3200, {
    faulty: true, status: 'diagnostic', label: '8GB DDR4-3200 ⚠',
    name: L('SO-DIMM DDR4 de 8 GB com defeito', 'Faulty 8 GB DDR4 SO-DIMM', 'SO-DIMM DDR4 8 Go défectueuse'),
    note: L('Módulo com defeito para exercícios de diagnóstico: impede o POST.', 'Defective module for diagnostic exercises: prevents POST.', 'Barrette défectueuse pour exercices de diagnostic : empêche le POST.'),
  }),
  {
    id: 'ram-ddr3l-8g', slot: 'sodimm', form: 'ddr3-sodimm', sizeGB: 8, speed: 1600, chips: 8, label: '8GB DDR3L-1600', spec: 'SO-DIMM 204-pin · 1.35 V', status: 'incompatible',
    name: L('SO-DIMM DDR3L de 8 GB', '8 GB DDR3L SO-DIMM', 'SO-DIMM DDR3L 8 Go'),
    why: L('DDR3L tem 204 pinos e o chanfro em outra posição: o módulo não entra no slot DDR4 de 260 pinos, e a tensão (1,35 V) é diferente.', 'DDR3L has 204 pins and its notch is elsewhere: it cannot enter the 260-pin DDR4 slot, and its voltage (1.35 V) differs.', 'La DDR3L a 204 broches et un détrompeur placé ailleurs : elle n’entre pas dans l’emplacement DDR4 260 broches, et sa tension (1,35 V) diffère.'),
  },
  {
    id: 'ram-ddr5-16g', slot: 'sodimm', form: 'ddr5-sodimm', sizeGB: 16, speed: 4800, chips: 8, label: '16GB DDR5-4800', spec: 'SO-DIMM 262-pin · 1.1 V', status: 'incompatible',
    name: L('SO-DIMM DDR5 de 16 GB', '16 GB DDR5 SO-DIMM', 'SO-DIMM DDR5 16 Go'),
    why: L('DDR5 tem 262 pinos, chanfro deslocado e regulador de tensão no próprio módulo: não encaixa nem funciona em um slot DDR4.', 'DDR5 has 262 pins, a shifted notch and on-module power management: it neither fits nor works in a DDR4 slot.', 'La DDR5 a 262 broches, un détrompeur décalé et sa régulation de tension intégrée : elle n’entre pas et ne fonctionne pas dans un emplacement DDR4.'),
  },
  ssd('ssd-nvme-256', 256),
  ssd('ssd-nvme-512', 512),
  ssd('ssd-nvme-1tb', 1000),
  ssd('ssd-nvme-2tb', 2000, {
    models: ['dynabook-tecra-a50-j'], status: 'conditional',
    note: L('Acima do máximo de fábrica (1 TB). Um fabricante de memória lista 2 TB para este modelo, exigindo unidade de face única. Vem vazia.', 'Above the factory maximum (1 TB). One memory vendor lists 2 TB for this model, requiring a single-sided drive. Ships blank.', 'Au-delà du maximum d’usine (1 To). Un fabricant liste 2 To pour ce modèle, en exigeant un disque simple face. Livré vide.'),
  }),
  ssd('ssd-nvme-2tb-t14', 2000, { models: [T14G5] }),   // Lenovo PSREF: one drive, up to 2 TB M.2 2280
  ssd('ssd-nvme-2tb-ins', 2000, { models: [INS3520] }), // Dell specifications: M.2 2280 PCIe NVMe up to 2 TB
  {
    id: 'ssd-sata-25', slot: 'm2', form: 'sata-2.5', sizeGB: 1000, lengthMM: 100, label: 'SATA 2.5" 1TB', spec: '2.5" · SATA III', status: 'incompatible',
    name: L('SSD SATA de 2,5" de 1 TB', '1 TB 2.5" SATA SSD', 'SSD SATA 2,5" 1 To'),
    why: L('Este chassi não possui baia de 2,5" nem conector SATA de cabo: o único armazenamento interno é o slot M.2 2280.', 'This chassis has no 2.5" bay and no cabled SATA connector: the only internal storage is the M.2 2280 slot.', 'Ce châssis n’a ni baie 2,5" ni connecteur SATA câblé : le seul stockage interne est l’emplacement M.2 2280.'),
  },
  {
    id: 'wlan-ax201', models: [TECRA], slot: 'm2e', form: 'm2-2230-e', label: 'AX201', spec: 'Wi-Fi 6 · BT 5', status: 'official',
    name: L('Intel Wi-Fi 6 AX201 (CNVi) — original', 'Intel Wi-Fi 6 AX201 (CNVi) — stock', 'Intel Wi-Fi 6 AX201 (CNVi) — d’origine'),
  },
  {
    id: 'wlan-ax210', models: [TECRA], slot: 'm2e', form: 'm2-2230-e', label: 'AX210', spec: 'Wi-Fi 6E · BT 5.3', status: 'experimental', unverified: true,
    name: L('Intel Wi-Fi 6E AX210 (PCIe + USB)', 'Intel Wi-Fi 6E AX210 (PCIe + USB)', 'Intel Wi-Fi 6E AX210 (PCIe + USB)'),
    note: L('Interface padrão PCIe/USB. Sem relato de teste neste modelo e sem informação sobre lista branca de BIOS.', 'Standard PCIe/USB interface. No test report on this model and no information about a BIOS whitelist.', 'Interface standard PCIe/USB. Aucun test rapporté sur ce modèle, aucune information sur une liste blanche BIOS.'),
  },
  {
    id: 'wlan-ax211', models: [TECRA], slot: 'm2e', form: 'm2-2230-e', label: 'AX211', spec: 'Wi-Fi 6E · CNVio2', status: 'incompatible', unsupported: true,
    name: L('Intel Wi-Fi 6E AX211 (CNVio2)', 'Intel Wi-Fi 6E AX211 (CNVio2)', 'Intel Wi-Fi 6E AX211 (CNVio2)'),
    why: L('Encaixa fisicamente, mas usa a interface CNVio2. A plataforma Tiger Lake deste laptop fornece CNVio (v1): a placa não é reconhecida.', 'It fits physically but uses the CNVio2 interface. This laptop’s Tiger Lake platform provides CNVio (v1): the card is not recognised.', 'Elle s’insère physiquement mais utilise l’interface CNVio2. La plateforme Tiger Lake de ce portable fournit CNVio (v1) : la carte n’est pas reconnue.'),
  },
  // ---- Surface rSSD bay (M.2 2230 only). Microsoft lists a different part number per model: each set is scoped. ----
  ...[
    ['rssd-ms', 'microsoft-surface-laptop-4', [[128, '8LT-00002 (AMD)'], [256, '8LV-00002 (Intel) / 8LV-00003 (AMD)'], [512, '8LX-00002 (Intel) / 8LX-00003 (AMD)'], [1000, '8LU-00002 (Intel)']]],
    ['rssd-sp9', 'microsoft-surface-pro-9', [[128, 'TGB-00001 / TIC-00001'], [256, 'TGI-00001 / TID-00001'], [512, 'TH1-00001 / TIF-00001'], [1000, 'TH8-00001 / TIG-00001']]],
    ['rssd-sl3', 'microsoft-surface-laptop-3', [[128, '8LT-00006'], [256, '8LV-00009'], [512, '8LX-00009'], [1000, '8LU-00005']]],
  ].flatMap(([prefix, model, list]) => list.map(([gb, pn]) => {
    const cap = gb >= 1000 ? '1 TB' : `${gb} GB`;
    return {
      id: `${prefix}-${gb >= 1000 ? '1tb' : gb}`, models: [model], slot: 'rssd', form: 'm2-2230-m', sizeGB: gb, lengthMM: 30, label: `rSSD ${cap}`, spec: 'M.2 2230 · NVMe', status: 'official', pn,
      name: L(`rSSD Microsoft de ${cap} (${pn})`, `Microsoft ${cap} rSSD (${pn})`, `rSSD Microsoft ${cap.replace('GB', 'Go').replace('TB', 'To')} (${pn})`),
      note: L('Peça oficial. A Microsoft orienta trocar por outra de mesma capacidade; a unidade nova vem vazia e é restaurada pela imagem de recuperação (BMR).', 'Official part. Microsoft says to replace it with one of like capacity; a new drive ships blank and is restored with the recovery image (BMR).', 'Pièce officielle. Microsoft demande une capacité identique ; le disque neuf est vide et se restaure avec l’image de récupération (BMR).'),
    };
  })),
  {
    id: 'rssd-2230-2tb', slot: 'rssd', form: 'm2-2230-m', sizeGB: 2000, lengthMM: 30, label: 'NVMe 2TB 2230', spec: 'M.2 2230 · NVMe', status: 'conditional',
    name: L('SSD NVMe M.2 2230 de 2 TB (não Microsoft)', '2 TB M.2 2230 NVMe SSD (non-Microsoft)', 'SSD NVMe M.2 2230 2 To (non Microsoft)'),
    note: L('Mesmo formato do slot, mas fora da orientação da Microsoft: consumo e aquecimento não validados. Vem vazio.', 'Same form factor as the slot, but outside Microsoft’s guidance: power and heat not validated. Ships blank.', 'Même format que l’emplacement, mais hors recommandations Microsoft : consommation et chauffe non validées. Livré vide.'),
  },
  {
    id: 'ssd-2242-512', slot: 'rssd', form: 'm2-2242-m', sizeGB: 512, lengthMM: 42, label: 'NVMe 512GB 2242', spec: 'M.2 2242 · NVMe', status: 'incompatible',
    name: L('SSD NVMe M.2 2242 de 512 GB', '512 GB M.2 2242 NVMe SSD', 'SSD NVMe M.2 2242 512 Go'),
    why: L('O compartimento do rSSD só aceita 30 mm (2230): uma unidade de 42 mm não alcança o parafuso nem cabe no espaço.', 'The rSSD bay only takes 30 mm (2230): a 42 mm drive neither reaches the screw nor fits the space.', 'Le logement rSSD n’accepte que 30 mm (2230) : un disque de 42 mm n’atteint pas la vis et ne tient pas dans l’espace.'),
  },
  {
    id: 'ssd-2280-in-rssd', slot: 'rssd', form: 'm2-2280-m', sizeGB: 1000, lengthMM: 80, label: 'NVMe 1TB 2280', spec: 'M.2 2280 · NVMe', status: 'incompatible',
    name: L('SSD NVMe M.2 2280 de 1 TB', '1 TB M.2 2280 NVMe SSD', 'SSD NVMe M.2 2280 1 To'),
    why: L('O compartimento do rSSD só aceita 30 mm (2230): uma unidade de 80 mm não cabe.', 'The rSSD bay only takes 30 mm (2230): an 80 mm drive does not fit.', 'Le logement rSSD n’accepte que 30 mm (2230) : un disque de 80 mm ne rentre pas.'),
  },
  // ---- HP ProBook 650 G1 (Haswell, 2013–2014). Slot types are its own: DDR3L SO-DIMM, 2.5" SATA bay, mSATA, HP Wi-Fi
  //      module. Part numbers come from HP's Maintenance and Service Guide (c04823617). ----
  ...[[2, '691739-001'], [4, '691740-001'], [8, '693374-001']].map(([gb, pn]) => ({
    id: `ram-ddr3l-${gb}g-hp`, models: [HP650], slot: 'sodimm3', form: 'ddr3-sodimm', sizeGB: gb, speed: 1600, chips: gb >= 8 ? 8 : 4, pn,
    label: `${gb}GB DDR3L-1600`, spec: 'SO-DIMM 204-pin · 1.35 V', status: 'official',
    name: L(`SO-DIMM DDR3L-1600 de ${gb} GB (HP ${pn})`, `${gb} GB DDR3L-1600 SO-DIMM (HP ${pn})`, `SO-DIMM DDR3L-1600 ${gb} Go (HP ${pn})`),
  })),
  {
    id: 'ram-ddr3l-4g-faulty', models: [HP650], slot: 'sodimm3', form: 'ddr3-sodimm', sizeGB: 4, speed: 1600, chips: 4, faulty: true, status: 'diagnostic',
    label: '4GB DDR3L-1600 ⚠', spec: 'SO-DIMM 204-pin · 1.35 V',
    name: L('SO-DIMM DDR3L de 4 GB com defeito', 'Faulty 4 GB DDR3L SO-DIMM', 'SO-DIMM DDR3L 4 Go défectueuse'),
    note: L('Módulo com defeito para exercícios de diagnóstico: impede o POST.', 'Defective module for diagnostic exercises: prevents POST.', 'Barrette défectueuse pour exercices de diagnostic : empêche le POST.'),
  },
  {
    id: 'ram-ddr4-in-ddr3', slot: 'sodimm3', form: 'ddr4-sodimm', sizeGB: 8, speed: 2666, chips: 4, label: '8GB DDR4-2666', spec: 'SO-DIMM 260-pin · 1.2 V', status: 'incompatible',
    name: L('SO-DIMM DDR4 de 8 GB', '8 GB DDR4 SO-DIMM', 'SO-DIMM DDR4 8 Go'),
    why: L('DDR4 tem 260 pinos e o chanfro em outra posição: não entra no slot DDR3L de 204 pinos. A plataforma de 4ª geração Intel só trabalha com DDR3L.', 'DDR4 has 260 pins and its notch is elsewhere: it cannot enter the 204-pin DDR3L slot. The 4th-generation Intel platform only works with DDR3L.', 'La DDR4 a 260 broches et un détrompeur placé ailleurs : elle n’entre pas dans l’emplacement DDR3L 204 broches. La plateforme Intel de 4e génération ne fonctionne qu’en DDR3L.'),
  },
  {
    id: 'hdd-500-7200-hp', models: [HP650], slot: 'sata25', form: 'sata-2.5', kind: 'hdd', sizeGB: 500, heightMM: 7, pn: '703267-001', label: 'HDD 500GB 7200', spec: '2.5" · SATA · 7 mm', status: 'official',
    name: L('Disco rígido de 500 GB, 7200 rpm, 7 mm (HP 703267-001)', '500 GB 7200 rpm 7 mm hard drive (HP 703267-001)', 'Disque dur 500 Go, 7200 tr/min, 7 mm (HP 703267-001)'),
    note: L('Unidade nova: vem vazia, sem sistema operacional.', 'New drive: blank, no operating system.', 'Disque neuf : vide, sans système d’exploitation.'),
  },
  {
    id: 'hdd-1tb-5400-hp', models: [HP650], slot: 'sata25', form: 'sata-2.5', kind: 'hdd', sizeGB: 1000, heightMM: 9.5, pn: '778192-001', label: 'HDD 1TB 5400', spec: '2.5" · SATA · 9.5 mm', status: 'official',
    name: L('Disco rígido de 1 TB, 5400 rpm, 9,5 mm (HP 778192-001)', '1 TB 5400 rpm 9.5 mm hard drive (HP 778192-001)', 'Disque dur 1 To, 5400 tr/min, 9,5 mm (HP 778192-001)'),
    note: L('Unidade nova: vem vazia, sem sistema operacional.', 'New drive: blank, no operating system.', 'Disque neuf : vide, sans système d’exploitation.'),
  },
  {
    id: 'ssd25-256-hp', models: [HP650], slot: 'sata25', form: 'sata-2.5', kind: 'ssd', sizeGB: 256, heightMM: 7, pn: '806234-001 / 806235-001', label: 'SSD 256GB SATA', spec: '2.5" · SATA-3 · 7 mm', status: 'official',
    name: L('SSD SATA-3 de 256 GB (HP 806234-001 / 806235-001)', '256 GB SATA-3 SSD (HP 806234-001 / 806235-001)', 'SSD SATA-3 256 Go (HP 806234-001 / 806235-001)'),
    note: L('Unidade nova: vem vazia, sem sistema operacional.', 'New drive: blank, no operating system.', 'Disque neuf : vide, sans système d’exploitation.'),
  },
  {
    id: 'ssd25-1tb', slot: 'sata25', form: 'sata-2.5', kind: 'ssd', sizeGB: 1000, heightMM: 7, label: 'SSD 1TB SATA', spec: '2.5" · SATA III · 7 mm', status: 'conditional',
    name: L('SSD SATA de 2,5" e 1 TB (de outro fabricante)', '1 TB 2.5" SATA SSD (third-party)', 'SSD SATA 2,5" 1 To (autre fabricant)'),
    note: L('Mesmo formato (2,5", 7 mm) e interface (SATA) que a HP documenta para esta baia, mas acima do maior SSD da lista HP (512 GB). Vem vazia.', 'Same form factor (2.5", 7 mm) and interface (SATA) HP documents for this bay, but above the largest SSD on HP’s list (512 GB). Ships blank.', 'Même format (2,5", 7 mm) et interface (SATA) que HP documente pour cette baie, mais au-delà du plus gros SSD de la liste HP (512 Go). Livré vide.'),
  },
  {
    id: 'nvme-in-sata25', slot: 'sata25', form: 'm2-2280-m', sizeGB: 1000, label: 'NVMe 1TB M.2', spec: 'M.2 2280 · PCIe', status: 'incompatible',
    name: L('SSD NVMe M.2 2280 de 1 TB', '1 TB M.2 2280 NVMe SSD', 'SSD NVMe M.2 2280 1 To'),
    why: L('A baia é de 2,5" com conector SATA. Uma unidade M.2 NVMe precisa de um slot M.2 com PCIe, que este modelo não tem.', 'The bay is a 2.5" one with a SATA connector. An M.2 NVMe drive needs an M.2 slot with PCIe, which this model does not have.', 'La baie est une baie 2,5" à connecteur SATA. Un disque M.2 NVMe exige un emplacement M.2 PCIe, absent sur ce modèle.'),
  },
  {
    id: 'msata-128', models: [HP650], slot: 'msata', form: 'msata', kind: 'ssd', sizeGB: 128, label: 'mSATA 128GB', spec: 'mSATA · SATA-3', status: 'official',
    name: L('SSD mSATA de 128 GB (opção listada pela HP)', '128 GB mSATA SSD (option listed by HP)', 'SSD mSATA 128 Go (option listée par HP)'),
    note: L('Unidade nova: vem vazia. A HP lista esta opção; o número de peça não aparece no guia.', 'New drive: ships blank. HP lists this option; its part number is not in the guide.', 'Disque neuf : livré vide. HP liste cette option ; sa référence n’apparaît pas dans le guide.'),
  },
  {
    id: 'msata-512', slot: 'msata', form: 'msata', kind: 'ssd', sizeGB: 512, label: 'mSATA 512GB', spec: 'mSATA · SATA III', status: 'conditional',
    name: L('SSD mSATA de 512 GB (de outro fabricante)', '512 GB mSATA SSD (third-party)', 'SSD mSATA 512 Go (autre fabricant)'),
    note: L('Mesmo formato e interface do slot, mas acima da opção listada pela HP (128 GB): não documentado. Vem vazio.', 'Same form factor and interface as the slot, but above the option HP lists (128 GB): not documented. Ships blank.', 'Même format et interface que l’emplacement, mais au-delà de l’option listée par HP (128 Go) : non documenté. Livré vide.'),
  },
  {
    id: 'wlan-hp-7265', models: [HP650], slot: 'wlan650', form: 'hp-wlan', label: 'AC 7265', spec: 'Wi-Fi 5 · BT 4.0', status: 'official', pn: '712639-201',
    name: L('Intel Dual Band Wireless-AC 7265 + BT 4.0 (HP 712639-201, Brasil)', 'Intel Dual Band Wireless-AC 7265 + BT 4.0 (HP 712639-201, Brazil)', 'Intel Dual Band Wireless-AC 7265 + BT 4.0 (HP 712639-201, Brésil)'),
  },
  {
    id: 'wlan-hp-ar9485', models: [HP650], slot: 'wlan650', form: 'hp-wlan', label: 'AR9485', spec: 'Wi-Fi 4 · 1×1', status: 'official', pn: '675794-001',
    name: L('Qualcomm Atheros AR9485 802.11b/g/n 1×1 (HP 675794-001)', 'Qualcomm Atheros AR9485 802.11b/g/n 1×1 (HP 675794-001)', 'Qualcomm Atheros AR9485 802.11b/g/n 1×1 (HP 675794-001)'),
  },
  // ---- DDR5 SO-DIMM (262-pin): Lenovo ThinkPad T14 Gen 5 (PSREF: DDR5-5600, 64 GB) and Dell Latitude 5450 (owner's manual:
  //      DDR5-5600 with Core Ultra, 5200 with 13th Gen Core, 64 GB). Generic modules described by their characteristics;
  //      no manufacturer part numbers. ----
  ...[8, 16, 32].map((gb) => ({
    id: `ram-ddr5-${gb}g-5600`, models: gb === 32 ? [T14G5, LAT5450] : [T14G5, LAT5450, HP440], slot: 'sodimm5', form: 'ddr5-sodimm', sizeGB: gb, speed: 5600, chips: gb >= 16 ? 8 : 4,
    label: `${gb}GB DDR5-5600`, spec: 'SO-DIMM 262-pin · 1.1 V', status: 'official',
    name: L(`SO-DIMM DDR5-5600 de ${gb} GB`, `${gb} GB DDR5-5600 SO-DIMM`, `SO-DIMM DDR5-5600 ${gb} Go`),
  })),
  {
    id: 'ram-ddr5-16g-4800', models: [T14G5, LAT5450, HP440], slot: 'sodimm5', form: 'ddr5-sodimm', sizeGB: 16, speed: 4800, chips: 8,
    label: '16GB DDR5-4800', spec: 'SO-DIMM 262-pin · 1.1 V', status: 'conditional',
    name: L('SO-DIMM DDR5-4800 de 16 GB', '16 GB DDR5-4800 SO-DIMM', 'SO-DIMM DDR5-4800 16 Go'),
    note: L('Encaixa e funciona, mas a memória passa a operar a 4800 MT/s, abaixo do máximo do equipamento.', 'Fits and works, but the memory then runs at 4800 MT/s, below the machine’s maximum.', 'Se monte et fonctionne, mais la mémoire tourne alors à 4800 MT/s, sous le maximum de la machine.'),
  },
  {
    id: 'ram-ddr5-16g-faulty', models: [T14G5, LAT5450, HP440], slot: 'sodimm5', form: 'ddr5-sodimm', sizeGB: 16, speed: 5600, chips: 8, faulty: true, status: 'diagnostic',
    label: '16GB DDR5-5600 ⚠', spec: 'SO-DIMM 262-pin · 1.1 V',
    name: L('SO-DIMM DDR5 de 16 GB com defeito', 'Faulty 16 GB DDR5 SO-DIMM', 'SO-DIMM DDR5 16 Go défectueuse'),
    note: L('Módulo com defeito para exercícios de diagnóstico: impede o POST.', 'Defective module for diagnostic exercises: prevents POST.', 'Barrette défectueuse pour exercices de diagnostic : empêche le POST.'),
  },
  {
    id: 'ram-ddr4-in-ddr5', slot: 'sodimm5', form: 'ddr4-sodimm', sizeGB: 16, speed: 3200, chips: 8, label: '16GB DDR4-3200', spec: 'SO-DIMM 260-pin · 1.2 V', status: 'incompatible',
    name: L('SO-DIMM DDR4 de 16 GB', '16 GB DDR4 SO-DIMM', 'SO-DIMM DDR4 16 Go'),
    why: L('DDR4 tem 260 pinos e o chanfro em outra posição: não entra no slot DDR5 de 262 pinos. Além disso, o DDR5 leva o regulador de tensão no próprio módulo, o DDR4 não.', 'DDR4 has 260 pins and its notch elsewhere: it cannot enter the 262-pin DDR5 slot. DDR5 also carries its voltage regulator on the module; DDR4 does not.', 'La DDR4 a 260 broches et son détrompeur ailleurs : elle n’entre pas dans l’emplacement DDR5 de 262 broches. La DDR5 porte en outre son régulateur de tension sur la barrette, pas la DDR4.'),
  },
  // ---- Dell Latitude 5450: DDR5-5200 (13th Gen Core configurations), its own Wi-Fi options and the M.2 2230 drive slot. ----
  ...[8, 16].map((gb) => ({
    id: `ram-ddr5-${gb}g-5200`, models: [LAT5450], slot: 'sodimm5', form: 'ddr5-sodimm', sizeGB: gb, speed: 5200, chips: gb >= 16 ? 8 : 4,
    label: `${gb}GB DDR5-5200`, spec: 'SO-DIMM 262-pin · 1.1 V', status: 'official',
    name: L(`SO-DIMM DDR5-5200 de ${gb} GB`, `${gb} GB DDR5-5200 SO-DIMM`, `SO-DIMM DDR5-5200 ${gb} Go`),
    note: L('Velocidade que o manual da Dell lista para os processadores Intel Core de 13ª geração. Com Core Ultra a memória fica limitada a 5200.', 'The speed Dell’s manual lists for 13th Gen Intel Core processors. With Core Ultra the memory is limited to 5200.', 'Vitesse listée par le manuel Dell pour les processeurs Intel Core de 13e génération. Avec un Core Ultra la mémoire est limitée à 5200.'),
  })),
  {
    id: 'wlan-ax211-lat', models: [LAT5450, HP440], slot: 'm2e', form: 'm2-2230-e', label: 'AX211', spec: 'Wi-Fi 6E · BT 5.3', status: 'official',
    name: L('Intel Wi-Fi 6E AX211 (até 2400 Mbps)', 'Intel Wi-Fi 6E AX211 (up to 2400 Mbps)', 'Intel Wi-Fi 6E AX211 (jusqu’à 2400 Mbit/s)'),
  },
  {
    id: 'wlan-rtl8852be', models: [LAT5450], slot: 'm2e', form: 'm2-2230-e', label: 'RTL8852BE', spec: 'Wi-Fi 6 · BT 5.3', status: 'official',
    name: L('Realtek RTL8852BE Wi-Fi 6 (até 1201 Mbps, sem 6 GHz)', 'Realtek RTL8852BE Wi-Fi 6 (up to 1201 Mbps, no 6 GHz)', 'Realtek RTL8852BE Wi-Fi 6 (jusqu’à 1201 Mbit/s, sans 6 GHz)'),
  },
  ...[256, 512, 1000, 2000].map((gb) => {
    const cap = gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`;
    return {
      id: `ssd-2230-${gb >= 1000 ? `${gb / 1000}tb` : gb}-lat`, models: [LAT5450], slot: 'm2s', form: 'm2-2230-m', sizeGB: gb, lengthMM: 30,
      label: `NVMe ${cap.replace(' ', '')} 2230`, spec: 'M.2 2230 · PCIe 4.0 NVMe', status: 'official',
      name: L(`SSD M.2 2230 NVMe de ${cap}`, `${cap} M.2 2230 NVMe SSD`, `SSD M.2 2230 NVMe ${cap.replace('GB', 'Go').replace('TB', 'To')}`),
      note: L('Unidade nova: vem vazia, sem sistema operacional.', 'New drive: blank, no operating system.', 'Disque neuf : vide, sans système d’exploitation.'),
    };
  }),
  {
    id: 'ssd-2280-in-2230', models: [LAT5450], slot: 'm2s', form: 'm2-2280-m', sizeGB: 1000, lengthMM: 80, label: 'NVMe 1TB 2280', spec: 'M.2 2280 · NVMe', status: 'incompatible',
    name: L('SSD NVMe M.2 2280 de 1 TB', '1 TB M.2 2280 NVMe SSD', 'SSD NVMe M.2 2280 1 To'),
    why: L('O manual da Dell lista um único slot M.2 2230 para o SSD, coberto por uma blindagem térmica de 30 mm: uma unidade de 80 mm não cabe no espaço.', 'Dell’s manual lists a single M.2 2230 slot for the SSD, under a 30 mm thermal shield: an 80 mm drive does not fit the space.', 'Le manuel Dell liste un seul emplacement M.2 2230 pour le SSD, sous un blindage thermique de 30 mm : un disque de 80 mm ne tient pas dans l’espace.'),
  },
  // ---- HP ProBook 440 G11 (HP Maintenance and Service Guide): its second Wi-Fi option and the M.2 2230 drive the guide
  //      shows fitted in the 2280 slot with a screw holder. ----
  {
    id: 'wlan-rtl8852ce', models: [HP440], slot: 'm2e', form: 'm2-2230-e', label: 'RTL8852CE', spec: 'Wi-Fi 6E · BT 5.3', status: 'official',
    name: L('Realtek RTL8852CE Wi-Fi 6E + Bluetooth 5.3', 'Realtek RTL8852CE Wi-Fi 6E + Bluetooth 5.3', 'Realtek RTL8852CE Wi-Fi 6E + Bluetooth 5.3'),
  },
  {
    id: 'ssd-2230-512-hp', models: [HP440], slot: 'm2', form: 'm2-2230-m', sizeGB: 512, lengthMM: 30, label: 'NVMe 512GB 2230', spec: 'M.2 2230 · PCIe 4.0 NVMe', status: 'official',
    name: L('SSD M.2 2230 NVMe de 512 GB', '512 GB M.2 2230 NVMe SSD', 'SSD M.2 2230 NVMe 512 Go'),
    note: L('O guia da HP mostra como instalar um SSD 2230 no slot de 2280: usa outro furo e um suporte de parafuso. Unidade nova: vem vazia.', 'HP’s guide shows how to fit a 2230 SSD in the 2280 slot: another screw hole and a screw holder. New drive: blank.', 'Le guide HP montre comment monter un SSD 2230 dans l’emplacement 2280 : autre trou et support de vis. Disque neuf : vide.'),
  },
  // ----- Dell Inspiron 15 3520 (Dell Setup and Specifications manual) -----
  ram('ram-ddr4-8g-2666-ins', 8, 2666, { models: [INS3520] }),   // 2666 MT/s in the configurations without USB-C
  {
    id: 'wlan-rtl8821ce', models: [INS3520], slot: 'm2e', form: 'm2-2230-e', label: 'RTL8821CE', spec: 'Wi-Fi 5 · BT 5.0', status: 'official',
    name: L('Realtek RTL8821CE (Wi-Fi 5, Bluetooth 5.0)', 'Realtek RTL8821CE (Wi-Fi 5, Bluetooth 5.0)', 'Realtek RTL8821CE (Wi-Fi 5, Bluetooth 5.0)'),
  },
  {
    id: 'wlan-ax201-ins', models: [INS3520], slot: 'm2e', form: 'm2-2230-e', label: 'AX201', spec: 'Wi-Fi 6 · BT 5.2', status: 'official',
    name: L('Intel Wi-Fi 6 AX201 (opção da Dell)', 'Intel Wi-Fi 6 AX201 (Dell option)', 'Intel Wi-Fi 6 AX201 (option Dell)'),
  },
  {
    id: 'ssd-2230-512-ins', models: [INS3520], slot: 'm2', form: 'm2-2230-m', sizeGB: 512, lengthMM: 30, label: 'NVMe 512GB 2230', spec: 'M.2 2230 · PCIe NVMe', status: 'official',
    name: L('SSD M.2 2230 NVMe de 512 GB', '512 GB M.2 2230 NVMe SSD', 'SSD M.2 2230 NVMe 512 Go'),
    note: L('A Dell lista SSD 2230 e 2280 para o mesmo slot, sob a mesma placa térmica. Unidade nova: vem vazia.', 'Dell lists 2230 and 2280 SSDs for the same slot, under the same thermal plate. New drive: blank.', 'Dell liste des SSD 2230 et 2280 pour le même emplacement, sous la même plaque thermique. Disque neuf : vide.'),
  },
  {
    id: 'hdd-1tb-5400-ins', models: [INS3520], slot: 'sata25', form: 'sata-2.5', kind: 'hdd', sizeGB: 1000, label: 'HDD 1TB 5400', spec: '2.5" · SATA · 5400 rpm', status: 'official',
    name: L('Disco rígido de 2,5", 1 TB, 5400 rpm', '1 TB 5400 rpm 2.5" hard drive', 'Disque dur 2,5", 1 To, 5400 tr/min'),
    note: L('A Dell lista HD de 2,5" (5400 rpm, até 2 TB) só nas configurações com bateria de 3 células. Unidade nova: vem vazia.', 'Dell lists a 2.5" hard drive (5400 rpm, up to 2 TB) only in configurations with the 3-cell battery. New drive: blank.', 'Dell liste un disque dur 2,5" (5400 tr/min, jusqu’à 2 To) seulement avec la batterie 3 cellules. Disque neuf : vide.'),
  },
  {
    id: 'ssd25-1tb-ins', models: [INS3520], slot: 'sata25', form: 'sata-2.5', kind: 'ssd', sizeGB: 1000, heightMM: 7, label: 'SSD 1TB SATA', spec: '2.5" · SATA III · 7 mm', status: 'conditional',
    name: L('SSD SATA de 2,5" e 1 TB (de outro fabricante)', '1 TB 2.5" SATA SSD (third-party)', 'SSD SATA 2,5" 1 To (autre fabricant)'),
    note: L('Mesmo formato e interface (2,5", SATA) do HD que a Dell lista para esta baia, mas a Dell não lista SSD SATA. Vem vazio.', 'Same form factor and interface (2.5", SATA) as the hard drive Dell lists for this bay, but Dell lists no SATA SSD. Ships blank.', 'Même format et interface (2,5", SATA) que le disque dur listé par Dell pour cette baie, mais Dell ne liste pas de SSD SATA. Livré vide.'),
  },
].map((item) => [item.id, item]));

/** Items that fit a slot type and are offered for this model (generic items, or ones scoped to it). */
export const itemAllowed = (item, modelId) => !item.models || item.models.includes(modelId);
export const itemsForSlot = (type, modelId) => Object.values(ITEMS).filter((i) => i.slot === type && itemAllowed(i, modelId));
