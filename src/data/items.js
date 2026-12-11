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
    status: 'conditional',
    note: L('Acima do máximo de fábrica (1 TB). Um fabricante de memória lista 2 TB para este modelo, exigindo unidade de face única. Vem vazia.', 'Above the factory maximum (1 TB). One memory vendor lists 2 TB for this model, requiring a single-sided drive. Ships blank.', 'Au-delà du maximum d’usine (1 To). Un fabricant liste 2 To pour ce modèle, en exigeant un disque simple face. Livré vide.'),
  }),
  {
    id: 'ssd-sata-25', slot: 'm2', form: 'sata-2.5', sizeGB: 1000, lengthMM: 100, label: 'SATA 2.5" 1TB', spec: '2.5" · SATA III', status: 'incompatible',
    name: L('SSD SATA de 2,5" de 1 TB', '1 TB 2.5" SATA SSD', 'SSD SATA 2,5" 1 To'),
    why: L('Este chassi não possui baia de 2,5" nem conector SATA de cabo: o único armazenamento interno é o slot M.2 2280.', 'This chassis has no 2.5" bay and no cabled SATA connector: the only internal storage is the M.2 2280 slot.', 'Ce châssis n’a ni baie 2,5" ni connecteur SATA câblé : le seul stockage interne est l’emplacement M.2 2280.'),
  },
  {
    id: 'wlan-ax201', slot: 'm2e', form: 'm2-2230-e', label: 'AX201', spec: 'Wi-Fi 6 · BT 5', status: 'official',
    name: L('Intel Wi-Fi 6 AX201 (CNVi) — original', 'Intel Wi-Fi 6 AX201 (CNVi) — stock', 'Intel Wi-Fi 6 AX201 (CNVi) — d’origine'),
  },
  {
    id: 'wlan-ax210', slot: 'm2e', form: 'm2-2230-e', label: 'AX210', spec: 'Wi-Fi 6E · BT 5.3', status: 'experimental', unverified: true,
    name: L('Intel Wi-Fi 6E AX210 (PCIe + USB)', 'Intel Wi-Fi 6E AX210 (PCIe + USB)', 'Intel Wi-Fi 6E AX210 (PCIe + USB)'),
    note: L('Interface padrão PCIe/USB. Sem relato de teste neste modelo e sem informação sobre lista branca de BIOS.', 'Standard PCIe/USB interface. No test report on this model and no information about a BIOS whitelist.', 'Interface standard PCIe/USB. Aucun test rapporté sur ce modèle, aucune information sur une liste blanche BIOS.'),
  },
  {
    id: 'wlan-ax211', slot: 'm2e', form: 'm2-2230-e', label: 'AX211', spec: 'Wi-Fi 6E · CNVio2', status: 'incompatible', unsupported: true,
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
].map((item) => [item.id, item]));

/** Items that fit a slot type and are offered for this model (generic items, or ones scoped to it). */
export const itemAllowed = (item, modelId) => !item.models || item.models.includes(modelId);
export const itemsForSlot = (type, modelId) => Object.values(ITEMS).filter((i) => i.slot === type && itemAllowed(i, modelId));
