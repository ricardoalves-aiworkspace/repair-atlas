// Dell Inspiron 15 3520 (Intel, 2022) — geometry, parts, fasteners, connectors and dependencies.
//
// Service ORDER, prerequisites, screw sizes and counts and the system-board cable list come from Dell's online
// Service Manual (rev. A06, July 2026, source `sm`); dimensions, ports, memory, storage, battery and display from the
// online Setup and Specifications manual (source `ss`). Both are paraphrased, never copied, and linked.
//   base cover (6 × M2x5 + 2 captive, pry at the U-shaped indents near the hinges) → battery cable is disconnected
//   as part of the cover removal (isolation), then flea power is drained
//   memory (2 SO-DIMM, clips) · SSD (thermal plate, 1 × M2x2) · wireless card (bracket, 1 × M2x3.5, 2 antennas)
//   hard drive (optional, 3-cell configurations only: cable latch, 4 × M2x3.5) · speakers (cable, routing guides)
//   heat sink (4 captive, reverse order) · fan (cable, 2 × M2x5) · 3-cell battery (3 × M2x3)
//   touchpad (battery out, hard-drive cable off, bracket 3 × M2x2, FFC latch, 2 × M2x2)
//   display (wireless card out, 4 × M2.5x5, display and speaker cables, antenna routing; open to 90°)
//   I/O board (hinge on its side unscrewed and lifted, cable latch, 3 × M2x3.5) · I/O cable (fan out)
//   power button (wireless card, I/O board and display out, 1 × M2x2) · power-adapter port (display out)
//   system board (battery, SSD, memory, wireless card, fan, heat sink, display out; 8 cables, 3 × M2x3.5 + 1 × M2x2)
//   palm-rest and keyboard assembly is what remains.
// The 4-cell battery (no hard drive), the aluminium chassis, the USB-C configuration and the fingerprint-reader
// power button are not modelled; the notes list them.
//
// Coordinate frames (millimetres), as in the other models:
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : upside-down. service x = -top x; service y = CEILING - top y.
// Positions and outlines of ALL internal parts are approximations: the manual's drawings were not measured and there
// is no CAD data. Only the order, the fasteners, the connectors and the battery and touchpad sizes are Dell's.
import { L } from '../../i18n/index.js';

const W = 358.5; const D = 235.56; const H = 18.99;      // [ss] plastic chassis: 358.50 × 235.56 mm; height 16.96 front, 18.99 rear
const BASE_H = 13.4; const LID_T = H - BASE_H;           // base / lid split: approximation
const CEILING = BASE_H - 3.6;                            // underside of the keyboard deck (top y)
const COVER_T = 1.2; const COVER_INNER = CEILING - 1.4;  // base cover: inner face (service y)
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const BOARD_Y = 0.5; const ON_BOARD = BOARD_Y + 1.0;     // service y of the system board underside / component side
const PI = Math.PI;
const sv = (x, z) => [-x, z];                            // top (x, z) → service (x, z)
const at = (x, y, z) => { const [sx, sz] = sv(x, z); return [sx, y, sz]; };
const TILT = (rad) => [-rad, 0, 0];

// Keyboard: [ss] US layout of 99 keys with numeric keypad, key pitch 18.70 × 18.05 mm. The numeric keys are drawn
// narrower than the main keys (approximation) so the keyboard fits the deck.
const P = 18.7; const PZ = 18.05; const NP = 0.8; const X0 = -172;
const k = (label, units = 1, opts = {}) => [label, units, opts];
const num = (label, code, units = NP) => k(label, units, { code });
const GAP = k(null, 0.2);
const keyboard = {
  well: { x: 0, z: -50, w: 348, d: 110 }, x0: X0, pitch: P, pitchZ: PZ, gap: 2.2, noLed: true,
  rows: [
    { z: -95.2, h: 10, keys: [k('esc'), ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map((f) => k(f)), k('ins', 1.08), k('del', 1.08), k('home', 1.08), k('end', 1.08), k('⏻', 1.08, { code: 'Power' })] },
    { z: -78.5, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('Backspace', 2), GAP, num('num', 'NumLock'), num('/', 'Num/'), num('*', 'Num*'), num('-', 'Num-')] },
    { z: -60.45, keys: [k('Tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\', 1.5), GAP, num('7', 'Num7'), num('8', 'Num8'), num('9', 'Num9')] },
    { z: -42.4, keys: [k('Caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('Enter', 2.25), GAP, num('4', 'Num4'), num('5', 'Num5'), num('6', 'Num6')] },
    { z: -24.35, keys: [k('Shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('Shift', 2.75, { code: 'ShiftR' }), GAP, num('1', 'Num1'), num('2', 'Num2'), num('3', 'Num3')] },
    { z: -6.3, keys: [k('ctrl', 1, { code: 'CtrlL' }), k('fn'), k('Win'), k('alt', 1, { code: 'AltL' }), k('', 5, { code: 'Space' }), k('alt', 1, { code: 'AltR' }), k('ctrl', 1, { code: 'CtrlR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1, { code: 'UpDown' }), k('→', 1, { code: 'Right' }), k(null, 1.2), num('0', 'Num0', 1.6), num('.', 'Num.')] },
  ],
  extra: [ // tall numeric-pad keys
    { label: '+', code: 'Num+', x: X0 + (15.2 + 3.5 * NP) * P, z: -51.4, w: NP * P - 2.2, d: 2 * PZ - 2.2 },
    { label: 'Ent', code: 'NumEnter', x: X0 + (15.2 + 3.5 * NP) * P, z: -15.3, w: NP * P - 2.2, d: 2 * PZ - 2.2 },
  ],
};
const TP = { x: -36, z: 74, w: 115, d: 80 };              // [ss] touchpad 115 × 80 mm; position approximate

export const geometry = {
  chassis: { w: W, d: D, r: 8, totalH: H, baseH: BASE_H, wallBottom: CEILING - COVER_INNER + 1.4, deckT: 1.2, ceilingY: CEILING, color: 0x2b2e33, metal: 0.05, rough: 0.7 },
  keyboard,
  touchpad: TP,
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (110 * PI) / 180, maxAngleDeg: 135,   // [sm] maximum hinge angle 135°
    screen: { w: 344.16, h: 193.59, dz: 7 }, camInset: 7.5, mics: [0],                  // [ss] FHD active area; one microphone (plastic)
    hinges: [-150, 150], hingeLen: 30, bracketY: (CEILING - 2.0) - AXIS_Y,
  },
  // [ss] Left: power-adapter port, power/battery light, HDMI 1.4, USB 3.2 Gen 1, second USB 3.2 Gen 1 (configurations
  // without USB-C). Right: SD-card slot, USB 2.0, headset jack. Exact z values are approximations.
  ports: [
    { id: 'dcin', side: 'left', type: 'dc', z: -88, name: L('Conector do carregador (65 W, plugue de 4,5 mm)', 'Power-adapter port (65 W, 4.5 mm barrel)', 'Connecteur d’alimentation (65 W, fiche 4,5 mm)') },
    { id: 'hdmi', side: 'left', type: 'hdmi', z: -66, name: L('HDMI 1.4 (até 1920 × 1080 a 60 Hz)', 'HDMI 1.4 (up to 1920 × 1080 at 60 Hz)', 'HDMI 1.4 (jusqu’à 1920 × 1080 à 60 Hz)') },
    { id: 'usba1', side: 'left', type: 'usba', z: -48, name: L('USB 3.2 Gen 1 (5 Gbps)', 'USB 3.2 Gen 1 (5 Gbps)', 'USB 3.2 Gen 1 (5 Gbit/s)') },
    { id: 'usba2', side: 'left', type: 'usba', z: -30, name: L('USB 3.2 Gen 1 (5 Gbps; nas configurações sem USB-C)', 'USB 3.2 Gen 1 (5 Gbps; configurations without USB-C)', 'USB 3.2 Gen 1 (5 Gbit/s ; configurations sans USB-C)') },
    { id: 'sd', side: 'right', type: 'sd', z: -80, name: L('Leitor de cartão SD', 'SD-card slot', 'Lecteur de carte SD') },
    { id: 'usb2', side: 'right', type: 'usba', z: -58, name: L('USB 2.0 (480 Mbps)', 'USB 2.0 (480 Mbps)', 'USB 2.0 (480 Mbit/s)') },
    { id: 'audio', side: 'right', type: 'audio', z: -38, name: L('Áudio combinado (fone / microfone)', 'Headset jack (headphone / microphone)', 'Prise casque (écouteurs / micro)') },
  ],
};

// ---------- helpers ----------
const SV = { frame: 'service', access: 'bottom' };
const IN = { blockedBy: ['cover'], safety: 'isolated' };
const scr = (name, head, len, black = true) => ({ name, head, len, black });
const M2x5 = scr('M2x5', 3.8, 5);
const M2x3 = scr('M2x3', 3.6, 3);
const M2x35 = scr('M2x3.5', 3.6, 3.5);
const M2x2 = scr('M2x2 (OD=5)', 5.0, 2);
const M2x2B = scr('M2x2 (OD=5, cabeça grande · big head)', 5.0, 2);
const M25x5 = scr('M2.5x5', 4.6, 5);
const CAPTIVE = scr('cativo · captive', 4.4, 3.5);
const HS_CAP = scr('M2x3 (cativo · captive)', 4.0, 3);
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const screw = (id, name, x, y, z, retains, spec, extra = {}) => ({
  id, kind: 'screw', group: 'board', name, ...SV, pos: at(x, y, z), retains, ...IN,
  geo: { type: 'screw', head: spec.head, len: spec.len, black: spec.black }, motion: { type: 'unscrew', rise: 6, turns: 4 },
  spec: spec.name, conf: 'confirmed', src: ['sm'], ...extra,   // count and size: manual; position: approximation
});
const screws = (prefix, pts, retains, spec, name, extra = {}) => pts.map(([x, z], i) => screw(`${prefix}${i + 1}`, n(...name, i + 1), x, ON_BOARD + 0.8, z, retains, spec, extra));
const cable = (id, name, x, z, w, connects, extra = {}) => ({
  id, kind: 'connector', group: extra.group || 'board', ...SV, ...IN, connects, name,
  pos: at(x, ON_BOARD, z), geo: extra.plug ? { type: 'plug', ...extra.plug } : { type: 'ribbon', w, to: extra.to || [0, -0.6, 10] },
  outPose: { pos: [0, 2, 0], rot: [0.5, 0, 0] }, info: extra.info, conf: extra.conf || 'confirmed', src: ['sm'], ...(extra.more || {}),
});

const COVER_SCREWS = [[-160, -108], [160, -108], [-170, 0], [170, 0], [-120, 110], [120, 110]];
const COVER_CAPTIVE = [[-60, 112], [60, 112]];
const CPU = { x: -40, z: -62 };
const FAN = { x: -122, z: -78 };
const HS_SCREWS = [[CPU.x - 20, CPU.z - 16], [CPU.x + 20, CPU.z - 16], [CPU.x + 20, CPU.z + 16], [CPU.x - 20, CPU.z + 16]];
const RAM_X = 46;
const SSD = { x: -104, z: -12 };
const WLAN = { x: 96, z: 4 };
const IO = { x: 146, z: -62 };
const BATT = { x: -47, z: 72 };
const HDD = { x: 112, z: 72 };
const PWR = { x: 160, z: -98 };

// Memory: two SO-DIMM slots, each with two securing clips; no shield. Stacking them front/back is an approximation.
const ramSlot = (i, z) => {
  const id = `ram${i}`; const tag = String(i);
  const latch = (side, sx) => ({
    id: `${id}_l${side}`, kind: 'latch', group: 'memory', ...SV, retains: id, ...IN,
    name: L(`Presilha ${side.toUpperCase()} do slot ${tag}`, `Slot ${tag} securing clip ${side.toUpperCase()}`, `Clip ${side.toUpperCase()} de l’emplacement ${tag}`),
    pos: at(RAM_X + sx * 36.4, ON_BOARD + 1.6, z + 12), geo: { type: 'box', w: 2.2, h: 3.2, d: 11, mat: 'steel', r: 0.3 }, outPose: { pos: [-sx * 2.4, 0, 0] },
    conf: 'confirmed', src: ['sm'],
  });
  return [latch('a', -1), latch('b', 1), {
    id, kind: 'component', group: 'memory', ...SV, host: 'board', ...IN,
    name: L(`Memória DDR4 · slot ${tag}`, `DDR4 memory · slot ${tag}`, `Mémoire DDR4 · emplacement ${tag}`),
    pos: at(RAM_X, ON_BOARD + 2.0, z), geo: { type: 'sodimm' }, slot: { type: 'sodimm', forms: ['ddr4-sodimm'], shape: 'ram-ddr4-8g-2666-ins' },
    seatLatch: [`${id}_la`, `${id}_lb`], poses: [{ when: [[`${id}_la`, 'out'], [`${id}_lb`, 'out']], rot: TILT(0.6) }],
    motion: { type: 'slide', dir: [0, 0, 1], dist: 16 }, bench: 'right',
    info: 'ram', conf: 'confirmed', src: ['sm', 'ss'],
  }];
};

export const parts = [
  // ===== palm-rest and keyboard assembly: what remains at the end =====
  { id: 'palmrest', kind: 'frame', fixed: true, group: 'enclosure', frame: 'top', pos: [0, 0, 0], geo: { type: 'topCover' },
    name: L('Apoio de mãos com teclado', 'Palm-rest and keyboard assembly', 'Repose-mains et clavier'),
    info: 'palmrest', conf: 'confirmed', src: ['sm'] },

  // ===== base cover: 6 × M2x5, 2 captive screws, pry at the U-shaped indents near the hinges =====
  ...COVER_SCREWS.map(([x, z], i) => screw(`cs${i + 1}`, n('Parafuso da tampa inferior (M2x5)', 'Base cover screw (M2x5)', 'Vis du capot inférieur (M2x5)', i + 1),
    x, COVER_INNER + COVER_T, z, 'cover', M2x5, { group: 'enclosure', blockedBy: [], safety: 'off', info: 'cover' })),
  ...COVER_CAPTIVE.map(([x, z], i) => screw(`cc${i + 1}`, n('Parafuso cativo da tampa inferior', 'Base cover captive screw', 'Vis imperdable du capot inférieur', i + 1),
    x, COVER_INNER + COVER_T, z, 'cover', CAPTIVE, { group: 'enclosure', blockedBy: [], safety: 'off', info: 'cover' })),
  { id: 'cover_pry', kind: 'latch', group: 'enclosure', ...SV, retains: 'cover', safety: 'off', follows: 'cover',
    requiresOut: [...COVER_SCREWS.map((_, i) => `cs${i + 1}`), 'cc1', 'cc2'],
    name: L('Encaixes da tampa (alavancar com espátula plástica nos recortes em U perto das dobradiças)', 'Cover clips (pry with a plastic scribe at the U-shaped indents near the hinges)', 'Clips du capot (soulever avec une spatule plastique aux encoches en U près des charnières)'),
    pos: at(0, COVER_INNER + COVER_T, -112), geo: { type: 'plectrum', w: 20, h: 0.8, d: 16, mat: 'pick' }, outPose: { pos: [0, 4, -4], rot: [-0.5, 0, 0] },
    info: 'cover', conf: 'confirmed', src: ['sm'] },
  { id: 'cover', kind: 'panel', group: 'enclosure', ...SV, pos: [0, COVER_INNER, 0], safety: 'off', bench: 'back',
    geo: { type: 'bottomCover', t: COVER_T, lip: 1.6,
      vents: [{ x: -FAN.x, z: FAN.z, w: 56, d: 40, count: 16 }, { x: 40, z: -104, w: 140, d: 8, count: 26 }],
      feet: [{ x: 0, z: -102, w: 290, h: 1.8, d: 7 }, { x: 0, z: 104, w: 290, h: 1.6, d: 6 }] },
    name: L('Tampa inferior', 'Base cover', 'Capot inférieur'),
    poses: [{ when: [['cover_pry', 'out']], pos: [0, 1.1, 0], rot: [-0.012, 0, 0] }], motion: { type: 'lift', lift: 44 },
    fit: [
      { id: 'ram1', part: 'ram1', when: [['ram1', 'in'], ['ram1_la', 'out'], ['ram1_lb', 'out']] },
      { id: 'ram2', part: 'ram2', when: [['ram2', 'in'], ['ram2_la', 'out'], ['ram2_lb', 'out']] },
    ],
    info: 'cover', conf: 'confirmed', src: ['sm'] },

  // ===== battery cable: disconnected as the last step of the base cover removal (isolation), then flea power drained =====
  { id: 'batt_conn', kind: 'connector', group: 'power', ...SV, connects: ['battery', 'board'], blockedBy: ['cover'], safety: 'off',
    name: L('Cabo da bateria (na placa-mãe)', 'Battery cable (at the system board)', 'Câble de batterie (sur la carte mère)'),
    pos: at(BATT.x + 60, ON_BOARD, 24), geo: { type: 'plug', w: 14, d: 3.6, h: 1.8, color: 'black', wires: ['red', 'red', 'black', 'black', 'white', 'yellow'], to: [0, -0.4, 10] },
    outPose: { pos: [0, 2.4, 3.5], rot: [-0.25, 0, 0] }, info: 'battconn', conf: 'confirmed', src: ['sm'] },

  // ===== memory: two SO-DIMM, clips only =====
  ...ramSlot(1, -78),
  ...ramSlot(2, -50),

  // ===== M.2 SSD: thermal plate held by 1 screw; the drive slides out of the slot =====
  screw('ssd_s', L('Parafuso da placa térmica do SSD (M2x2)', 'SSD thermal plate screw (M2x2)', 'Vis de la plaque thermique du SSD (M2x2)'), SSD.x, ON_BOARD + 3.2, SSD.z + 44, 'ssd_plate', M2x2, { group: 'storage', info: 'ssd' }),
  { id: 'ssd_plate', kind: 'component', group: 'storage', ...SV, ...IN, retains: 'ssd', bench: 'right',
    name: L('Placa térmica do SSD', 'SSD thermal plate', 'Plaque thermique du SSD'),
    pos: at(SSD.x, ON_BOARD + 2.8, SSD.z), geo: { type: 'box', w: 24, h: 0.4, d: 84, mat: 'aluminium', r: 1 }, motion: { type: 'slide', dir: [0, 1, 0.3], dist: 14 },
    info: 'ssd', conf: 'confirmed', src: ['sm'] },
  { id: 'ssd', kind: 'component', group: 'storage', ...SV, ...IN, host: 'board',
    name: L('SSD M.2 NVMe (2230 ou 2280)', 'M.2 NVMe SSD (2230 or 2280)', 'SSD M.2 NVMe (2230 ou 2280)'),
    pos: at(SSD.x, ON_BOARD + 1.4, SSD.z), geo: { type: 'm2ssd' }, slot: { type: 'm2', forms: ['m2-2280-m', 'm2-2230-m'], shape: 'ssd-nvme-512' },
    motion: { type: 'slide', dir: [0, 0, -1], dist: 12 }, bench: 'right',
    info: 'ssd', conf: 'confirmed', src: ['sm', 'ss'] },

  // ===== wireless card: bracket screw, bracket, 2 antenna cables, card =====
  screw('wlan_s', L('Parafuso do suporte da placa sem fio (M2x3.5)', 'Wireless-card bracket screw (M2x3.5)', 'Vis du support de la carte sans fil (M2x3.5)'), WLAN.x, ON_BOARD + 2.8, WLAN.z + 12, 'wlan_bkt', M2x35, { group: 'wireless', info: 'wlan' }),
  { id: 'wlan_bkt', kind: 'component', group: 'wireless', ...SV, ...IN, retains: 'wlan', bench: 'right',
    name: L('Suporte da placa sem fio', 'Wireless-card bracket', 'Support de la carte sans fil'),
    pos: at(WLAN.x, ON_BOARD + 2.6, WLAN.z + 6), geo: { type: 'box', w: 16, h: 0.3, d: 12, mat: 'steel', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'wlan', conf: 'confirmed', src: ['sm'] },
  ...[['ant_main', L('Cabo de antena principal (branco)', 'Main antenna cable (white)', 'Câble d’antenne principal (blanc)'), 'white', -5],
    ['ant_aux', L('Cabo de antena auxiliar (preto)', 'Auxiliary antenna cable (black)', 'Câble d’antenne auxiliaire (noir)'), 'black', 5]].map(([id, name, color, dx]) => ({
    id, kind: 'connector', group: 'wireless', ...SV, connects: ['wlan', 'display'], blockedBy: ['cover', 'wlan_bkt'], safety: 'isolated', name, follows: 'display',
    pos: at(WLAN.x + dx, 2.0, WLAN.z + 4), geo: { type: 'antenna', color, tipY: ON_BOARD + 0.6, path: [[0, 0], [-4, -30], [-20, -70], [-40, -104]] }, outPose: { pos: [0, 2.2, 0] },
    info: 'antenna', conf: 'approx', src: ['sm'] })),
  { id: 'wlan', kind: 'component', group: 'wireless', ...SV, host: 'board', ...IN, bench: 'right',
    name: L('Placa sem fio (Wi-Fi + Bluetooth, M.2 2230)', 'Wireless card (Wi-Fi + Bluetooth, M.2 2230)', 'Carte sans fil (Wi-Fi + Bluetooth, M.2 2230)'),
    pos: at(WLAN.x, ON_BOARD + 1.3, WLAN.z - 15), geo: { type: 'm2card' }, slot: { type: 'm2e', forms: ['m2-2230-e'], shape: 'wlan-rtl8821ce' },
    motion: { type: 'slide', dir: [0, 0, -1], dist: 10 }, info: 'wlan', conf: 'confirmed', src: ['sm', 'ss'] },
  { id: 'ant_route', kind: 'latch', group: 'wireless', ...SV, ...IN, retains: 'display', follows: 'display',
    name: L('Cabos de antena nas guias do apoio de mãos', 'Antenna cables in the palm-rest routing guides', 'Câbles d’antenne dans les guides du repose-mains'),
    pos: at(WLAN.x - 30, ON_BOARD + 1.0, -60), geo: { type: 'box', w: 4, h: 1.2, d: 60, mat: 'plasticBlack', r: 0.3 }, outPose: { pos: [0, 3, 0] },
    info: 'antenna', conf: 'confirmed', src: ['sm'] },

  // ===== 2.5" hard drive (optional; only with the 3-cell battery): cable latch at the board, 4 screws =====
  cable('hdd_conn', L('Cabo do disco rígido (trava na placa-mãe)', 'Hard-drive cable (latch at the system board)', 'Nappe du disque dur (verrou sur la carte mère)'), HDD.x - 40, 30, 16, ['hdd', 'board'],
    { group: 'storage', info: 'hdd', to: [40, -0.6, 10], more: { withItem: 'hdd', follows: 'hdd' } }),
  ...screws('hdd_s', [[HDD.x - 46, HDD.z - 30], [HDD.x + 46, HDD.z - 30], [HDD.x - 46, HDD.z + 30], [HDD.x + 46, HDD.z + 30]], 'hdd', M2x35,
    ['Parafuso do conjunto do disco rígido (M2x3.5)', 'Hard-drive assembly screw (M2x3.5)', 'Vis de l’ensemble disque dur (M2x3.5)'], { group: 'storage', info: 'hdd' })
    .map((s) => ({ ...s, pos: [s.pos[0], 7.4, s.pos[2]] })),
  { id: 'hdd', kind: 'component', group: 'storage', ...SV, ...IN, bench: 'left',
    name: L('Disco rígido de 2,5" com suporte (opcional)', '2.5" hard drive with bracket (optional)', 'Disque dur 2,5" avec support (optionnel)'),
    pos: at(HDD.x, 7.2, HDD.z), rot: [0, PI / 2, 0], geo: { type: 'drive25', connX: 18 }, slot: { type: 'sata25', forms: ['sata-2.5'], shape: 'hdd-1tb-5400-ins' },
    motion: { type: 'lift', lift: 30 }, info: 'hdd', conf: 'confirmed', src: ['sm', 'ss'] },

  // ===== speakers: cable at the board, routing guides, no screws =====
  cable('spk_conn', L('Cabo dos alto-falantes (na placa-mãe)', 'Speaker cable (at the system board)', 'Câble des haut-parleurs (sur la carte mère)'), -20, 22, 6, ['speakers', 'board'],
    { group: 'audio', info: 'speakers', plug: { w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'white', 'black'], to: [-40, -1, 60] }, more: { follows: 'speakers' } }),
  { id: 'spk_route', kind: 'latch', group: 'audio', ...SV, ...IN, retains: 'speakers', follows: 'speakers',
    name: L('Cabo dos alto-falantes nas guias do apoio de mãos', 'Speaker cable in the palm-rest routing guides', 'Câble des haut-parleurs dans les guides du repose-mains'),
    pos: at(0, 7.0, 114), geo: { type: 'box', w: 320, h: 0.1, d: 3, mat: 'mylar', r: 0.2 }, outPose: { pos: [0, 3, 3] },
    info: 'speakers', conf: 'confirmed', src: ['sm'] },
  { id: 'speakers', kind: 'component', group: 'audio', ...SV, ...IN,
    name: L('Alto-falantes esquerdo e direito', 'Left and right speakers', 'Haut-parleurs gauche et droit'),
    pos: [0, 0.6, 0], geo: { type: 'speakerSet', w: 14, d: 40, h: 5, units: [{ x: 168, z: 80 }, { x: -168, z: 80 }] },
    motion: { type: 'lift', lift: 24 }, info: 'speakers', conf: 'confirmed', src: ['sm'] },

  // ===== heat sink: 4 captive screws, loosened in reverse order (4 > 3 > 2 > 1) =====
  ...HS_SCREWS.map(([x, z], i) => screw(`hs_s${i + 1}`, n('Parafuso cativo do dissipador', 'Heat sink captive screw', 'Vis imperdable du dissipateur', i + 1),
    x, ON_BOARD + 3.4, z, 'heatsink', HS_CAP, { group: 'cooling', info: 'heatsink' })),
  { id: 'heatsink', kind: 'component', group: 'cooling', ...SV, ...IN, host: 'board', thermalInterface: true, bench: 'right',
    name: L('Dissipador (gráficos integrados)', 'Heat sink (integrated graphics)', 'Dissipateur (graphiques intégrés)'),
    pos: [0, ON_BOARD + 2.6, 0], info: 'heatsink', conf: 'confirmed', src: ['sm'],
    geo: { type: 'heatsink', plate: { x: -CPU.x, z: CPU.z, w: 40, d: 34 }, arms: HS_SCREWS.map(([x, z]) => ({ x: -x, z, w: 8, d: 8 })),
      pipes: [{ w: 7, pts: [[-CPU.x, CPU.z], [-CPU.x + 40, CPU.z - 30], [-FAN.x, -104]] }],
      fins: { x: -FAN.x, z: -106, w: 54, d: 7, h: 4.6, y0: -1.2, count: 28, axis: 'x' } } },

  // ===== fan: cable, 2 × M2x5 =====
  cable('fan_conn', L('Cabo do ventilador (na placa-mãe)', 'Fan cable (at the system board)', 'Câble du ventilateur (sur la carte mère)'), FAN.x + 34, -100, 6, ['fan', 'board'],
    { group: 'cooling', info: 'fan', plug: { w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'blue', 'yellow'], to: [-10, 0.4, 8] }, more: { follows: 'fan' } }),
  ...screws('fan_s', [[FAN.x - 24, FAN.z + 22], [FAN.x + 24, FAN.z - 22]], 'fan', M2x5, ['Parafuso do ventilador (M2x5)', 'Fan screw (M2x5)', 'Vis du ventilateur (M2x5)'], { group: 'cooling', info: 'fan' }),
  { id: 'fan', kind: 'component', group: 'cooling', ...SV, ...IN, bench: 'right',
    name: L('Ventilador', 'Fan', 'Ventilateur'),
    pos: at(FAN.x, ON_BOARD, FAN.z), geo: { type: 'fan', r: 25, h: 5.5, outletAngle: 0, ears: [[24, 22], [-24, -22]] }, motion: { type: 'lift', lift: 28 },
    info: 'fan', conf: 'confirmed', src: ['sm'] },

  // ===== 3-cell battery: cable already disconnected, 3 × M2x3 =====
  ...screws('batt_s', [[BATT.x - 96, BATT.z - 34], [BATT.x + 96, BATT.z - 34], [BATT.x + 96, BATT.z + 34]], 'battery', M2x3,
    ['Parafuso da bateria (M2x3)', 'Battery screw (M2x3)', 'Vis de la batterie (M2x3)'], { group: 'power', info: 'battery' })
    .map((s) => ({ ...s, pos: [s.pos[0], 6.6, s.pos[2]] })),
  { id: 'battery', kind: 'component', group: 'power', ...SV, ...IN, bench: 'left',
    name: L('Bateria de 3 células, 41 Wh', '3-cell 41 Wh battery', 'Batterie 3 cellules, 41 Wh'),
    pos: at(BATT.x, 0.4, BATT.z), geo: { type: 'battery', w: 206.4, d: 82, h: 5.75, cells: 3, label: ['Li-polymer 11.25 V', '3-cell · 41 Wh'] },   // [ss] 206.40 × 82.00 × 5.75 mm
    motion: { type: 'lift', lift: 30 }, info: 'battery', conf: 'confirmed', src: ['sm', 'ss'] },

  // ===== touchpad: battery out, hard-drive cable off, bracket (3 × M2x2), FFC latch, 2 × M2x2 =====
  cable('tp_conn', L('Cabo do touchpad (trava na placa-mãe)', 'Touchpad FFC (latch at the system board)', 'Nappe du pavé tactile (verrou sur la carte mère)'), -36, 24, 12, ['touchpad', 'board'],
    { group: 'input', info: 'touchpad', to: [0, -0.4, 16] }),
  ...screws('tpb_s', [[TP.x - 50, 44], [TP.x + 50, 44], [TP.x, 108]], 'tp_bkt', M2x2B, ['Parafuso do suporte do touchpad (M2x2)', 'Touchpad bracket screw (M2x2)', 'Vis du support du pavé tactile (M2x2)'], { group: 'input', info: 'touchpad' })
    .map((s) => ({ ...s, pos: [s.pos[0], 7.2, s.pos[2]] })),
  { id: 'tp_bkt', kind: 'component', group: 'input', ...SV, ...IN, retains: 'touchpad', requiresOut: ['battery'], bench: 'right',
    name: L('Suporte do touchpad', 'Touchpad bracket', 'Support du pavé tactile'),
    pos: at(TP.x, 7.0, TP.z), geo: { type: 'box', w: 110, h: 0.4, d: 74, mat: 'steel', r: 2 }, motion: { type: 'lift', lift: 16 },
    info: 'touchpad', conf: 'confirmed', src: ['sm'] },
  ...screws('tp_s', [[TP.x - 54, 74], [TP.x + 54, 74]], 'touchpad', M2x2B, ['Parafuso do touchpad (M2x2)', 'Touchpad screw (M2x2)', 'Vis du pavé tactile (M2x2)'], { group: 'input', info: 'touchpad' })
    .map((s) => ({ ...s, pos: [s.pos[0], 7.2, s.pos[2]] })),
  { id: 'touchpad', kind: 'component', group: 'input', frame: 'top', access: 'bottom', ...IN, requiresOut: ['battery', 'hdd_conn'], bench: 'right',
    name: L('Touchpad', 'Touchpad', 'Pavé tactile'),
    pos: [TP.x, BASE_H - 2.6, TP.z], rot: [PI, 0, 0], geo: { type: 'touchpad', depth: 2.6 }, motion: { type: 'lift', lift: -22 },
    info: 'touchpad', conf: 'confirmed', src: ['sm', 'ss'] },

  // ===== display: wireless card out, 4 hinge screws, display and speaker cables, antenna routing; open to 90° =====
  cable('disp_conn', L('Cabo da tela (eDP, na placa-mãe)', 'Display cable (eDP, at the system board)', 'Câble d’écran (eDP, sur la carte mère)'), 10, -104, 20, ['display', 'board'],
    { group: 'display', info: 'dispconn', to: [10, -0.6, -10] }),
  ...[[136, -106], [164, -106]].map(([x, z], i) => screw(`hinge_s${i + 1}`,
    n('Parafuso da dobradiça do lado da placa de E/S (M2.5x5)', 'Hinge screw, I/O board side (M2.5x5)', 'Vis de charnière, côté carte E/S (M2.5x5)', i + 1), x, ON_BOARD + 1.6, z, 'display', M25x5, { group: 'display', info: 'display' })),
  ...[[-164, -106], [-136, -106]].map(([x, z], i) => screw(`hinge_s${i + 3}`,
    n('Parafuso da dobradiça do lado do carregador (M2.5x5)', 'Hinge screw, power-adapter side (M2.5x5)', 'Vis de charnière, côté alimentation (M2.5x5)', i + 3), x, ON_BOARD + 1.6, z, 'display', M25x5, { group: 'display', info: 'display' })),
  { id: 'hinge_io', kind: 'latch', group: 'display', ...SV, ...IN, retains: 'io', follows: 'display', requiresOut: ['hinge_s1', 'hinge_s2'],
    name: L('Dobradiça do lado da placa de E/S levantada', 'Hinge on the I/O board side lifted', 'Charnière côté carte E/S soulevée'),
    pos: at(150, ON_BOARD + 3.0, -104), geo: { type: 'box', w: 36, h: 1.6, d: 10, mat: 'steel', r: 0.4 }, outPose: { pos: [0, 6, 0], rot: [0.5, 0, 0] },
    info: 'io', conf: 'confirmed', src: ['sm'] },
  { id: 'display', kind: 'assembly', group: 'display', frame: 'top', access: 'top', lidOpen: true, safety: 'isolated', bench: 'back',
    requiresOut: ['wlan', 'spk_conn', 'disp_conn', 'ant_route'],
    name: L('Tela completa (painel, moldura, câmera, antenas, dobradiças)', 'Display assembly (panel, bezel, camera, antennas, hinges)', 'Écran complet (dalle, cadre, caméra, antennes, charnières)'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 70 },
    info: 'display', conf: 'confirmed', src: ['sm'] },

  // ===== I/O board (SD, USB 2.0, headset): hinge lifted, cable latch, 3 × M2x3.5 =====
  cable('io_conn', L('Cabo da placa de E/S (trava na placa de E/S)', 'I/O board cable (latch at the I/O board)', 'Nappe de la carte E/S (verrou sur la carte E/S)'), IO.x - 22, IO.z + 26, 12, ['io', 'io_ffc'],
    { group: 'board', info: 'io', to: [-20, -0.6, 0] }),
  ...screws('io_s', [[IO.x - 14, IO.z - 28], [IO.x + 18, IO.z - 28], [IO.x + 18, IO.z + 28]], 'io', M2x35, ['Parafuso da placa de E/S (M2x3.5)', 'I/O board screw (M2x3.5)', 'Vis de la carte E/S (M2x3.5)'], { group: 'board', info: 'io' }),
  { id: 'io', kind: 'component', group: 'board', ...SV, ...IN, bench: 'right',
    name: L('Placa de E/S (cartão SD, USB 2.0, áudio)', 'I/O board (SD card, USB 2.0, audio)', 'Carte E/S (carte SD, USB 2.0, audio)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 3521, smd: 50, outline: [[-W / 2 + 4, IO.z - 36], [-IO.x + 34, IO.z - 36], [-IO.x + 34, IO.z + 34], [-W / 2 + 4, IO.z + 34]],
      features: [
        { type: 'port', x: -164, z: -80, w: 16, h: 2.6, d: 25, sub: 'port:sd' }, { type: 'port', x: -165, z: -58, w: 13, h: 5.2, d: 13.5, sub: 'port:usb2' },
        { type: 'connBlack', x: -166, z: -38, w: 11, h: 5, d: 6.5, sub: 'port:audio' },
        { type: 'conn', x: -IO.x + 22, z: IO.z + 26, w: 12, h: 1.0, d: 3.6 },
      ] },
    motion: { type: 'lift', lift: 26 }, info: 'io', conf: 'confirmed', src: ['sm'] },
  // I/O board FFC: from the I/O board to the system board; the manual removes the fan first
  cable('io_ffc_mb', L('Cabo de E/S na placa-mãe (trava)', 'I/O cable at the system board (latch)', 'Nappe E/S sur la carte mère (verrou)'), 60, -20, 12, ['io_ffc', 'board'],
    { group: 'board', info: 'io', to: [20, -0.6, 0], more: { follows: 'io_ffc' } }),
  { id: 'io_ffc', kind: 'component', group: 'board', ...SV, ...IN, requiresOut: ['fan'], bench: 'right',
    name: L('Cabo flexível da placa de E/S', 'I/O board flexible flat cable', 'Nappe de la carte E/S'),
    pos: at(104, ON_BOARD + 0.4, -22), geo: { type: 'box', w: 80, h: 0.2, d: 12, mat: 'ribbon', r: 0.4 }, motion: { type: 'lift', lift: 12 },
    info: 'io', conf: 'confirmed', src: ['sm'] },

  // ===== power button (no fingerprint reader): wireless card, I/O board and display out; 1 × M2x2 =====
  screw('pwr_s', L('Parafuso do botão liga/desliga (M2x2)', 'Power button screw (M2x2)', 'Vis du bouton d’alimentation (M2x2)'), PWR.x - 8, 7.0, PWR.z, 'pwrbtn', M2x2, { group: 'input', info: 'pwrbtn' }),
  { id: 'pwrbtn', kind: 'component', group: 'input', ...SV, ...IN, requiresOut: ['wlan', 'io', 'display'], bench: 'right',
    name: L('Botão liga/desliga', 'Power button', 'Bouton d’alimentation'),
    pos: at(PWR.x, 6.8, PWR.z), geo: { type: 'box', w: 16, h: 1.2, d: 10, mat: 'pcbDark', r: 0.5 }, motion: { type: 'lift', lift: 12 },
    info: 'pwrbtn', conf: 'confirmed', src: ['sm'] },

  // ===== power-adapter port: display out (its hinge screws), cable at the board =====
  cable('dcin_conn', L('Cabo do conector do carregador (na placa-mãe)', 'Power-adapter port cable (at the system board)', 'Câble du connecteur d’alimentation (sur la carte mère)'), -150, -66, 6, ['dcin', 'board'],
    { group: 'power', info: 'dcin', plug: { w: 6, d: 3, h: 1.5, wires: ['yellow', 'yellow', 'black', 'black'], to: [-18, 0, -20] }, more: { follows: 'dcin' } }),
  { id: 'dcin', kind: 'component', group: 'power', ...SV, ...IN, requiresOut: ['display'], bench: 'left',
    name: L('Conector do carregador (DC-in)', 'Power-adapter port (DC-in)', 'Connecteur d’alimentation (DC-in)'),
    pos: at(-170, ON_BOARD + 3.0, -88), geo: { type: 'box', w: 14, h: 8, d: 10, mat: 'plasticBlack', r: 1 }, motion: { type: 'lift', lift: 16 },
    info: 'dcin', conf: 'confirmed', src: ['sm'] },

  // ===== system board: 8 cables, 3 × M2x3.5 + 1 × M2x2 =====
  ...[['kb_conn', L('Cabo do teclado (na placa-mãe)', 'Keyboard flexible printed cable (at the system board)', 'Nappe du clavier (sur la carte mère)'), -70],
    ['kbl_conn', L('Cabo da iluminação do teclado (modelos com luz)', 'Keyboard-backlight cable (backlit models)', 'Nappe du rétroéclairage (modèles rétroéclairés)'), -100]].map(([id, name, x]) => cable(id, name, x, 18, 14, ['palmrest', 'board'],
    { group: 'input', info: 'keyboard', to: [0, -0.6, 10] })),
  ...screws('mb_s', [[-160, -104], [-20, 14], [70, -104]], 'board', M2x35, ['Parafuso da placa-mãe (M2x3.5)', 'System board screw (M2x3.5)', 'Vis de la carte mère (M2x3.5)'], { group: 'board', info: 'board' }),
  screw('mb_s4', L('Parafuso da placa-mãe 4 (M2x2)', 'System board screw 4 (M2x2)', 'Vis de la carte mère 4 (M2x2)'), 100, ON_BOARD + 0.8, -10, 'board', M2x2, { group: 'board', info: 'board' }),
  { id: 'board', kind: 'component', group: 'board', ...SV, ...IN, bench: 'back',
    requiresOut: ['battery', 'fan', 'display'],
    name: L('Placa-mãe (processador integrado)', 'System board (integrated processor)', 'Carte mère (processeur intégré)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 3520, smd: 260, outline: [[-110, -112], [174, -112], [174, 24], [-110, 24]],
      keepouts: [{ x: -CPU.x, z: CPU.z, w: 44, d: 36 }, { x: -RAM_X, z: -64, w: 76, d: 64 }, { x: -SSD.x, z: SSD.z, w: 26, d: 84 }, { x: -WLAN.x, z: WLAN.z - 4, w: 26, d: 34 }],
      features: [
        { type: 'socket', x: -RAM_X, z: -78, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' }, { type: 'socket', x: -RAM_X, z: -50, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' },
        { type: 'socket', x: -SSD.x, z: SSD.z - 42, w: 24, h: 2.6, d: 5, sub: 'm2-socket' }, { type: 'socket', x: -WLAN.x, z: WLAN.z - 16, w: 24, h: 2.6, d: 5, sub: 'm2-socket' },
        { type: 'port', x: 166, z: -66, w: 12, h: 5.2, d: 15, sub: 'port:hdmi' }, { type: 'port', x: 165, z: -48, w: 13, h: 5.2, d: 13.5, sub: 'port:usba1' },
        { type: 'port', x: 165, z: -30, w: 13, h: 5.2, d: 13.5, sub: 'port:usba2' },
        { type: 'conn', x: -10, z: -104, w: 20, h: 0.9, d: 4.4 }, { type: 'conn', x: 70, z: 18, w: 14, h: 1.0, d: 3.6 }, { type: 'conn', x: 100, z: 18, w: 14, h: 1.0, d: 3.6 },
        { type: 'conn', x: 36, z: 24, w: 12, h: 1.0, d: 3.6 }, { type: 'conn', x: -HDD.x + 40, z: 30, w: 16, h: 1.0, d: 3.6 }, { type: 'conn', x: -60, z: -20, w: 12, h: 1.0, d: 3.6 },
        { type: 'conn', x: 20, z: 22, w: 6, h: 0.9, d: 3.2 }, { type: 'conn', x: -FAN.x - 34, z: -100, w: 6, h: 0.9, d: 3.2 }, { type: 'conn', x: 150, z: -66, w: 6, h: 0.9, d: 3.2 },
        { type: 'coil', x: 10, z: -90, w: 7, h: 3, d: 7 }, { type: 'coil', x: 0, z: -90, w: 7, h: 3, d: 7 }, { type: 'coil', x: -10, z: -90, w: 7, h: 3, d: 7 },
      ] },
    motion: { type: 'lift', lift: 34 }, info: 'board', conf: 'confirmed', src: ['sm'] },
  { id: 'cpu', kind: 'soldered', soldered: true, group: 'board', ...SV, host: 'board', blockedBy: ['cover', 'heatsink'],
    name: L('Processador Intel (integrado à placa-mãe)', 'Intel processor (integrated on the system board)', 'Processeur Intel (intégré à la carte mère)'),
    pos: at(CPU.x, 1.0, CPU.z), geo: { type: 'cpuPackage', w: 50, d: 25, dies: [{ x: -8, z: 0, w: 18, d: 12 }, { x: 13, z: 0, w: 10, d: 9 }] },
    info: 'cpu', conf: 'confirmed', src: ['ss'] },
];

export const system = {
  // The base-cover procedure ends by disconnecting the battery cable and holding the power button 5 s (flea power).
  // The manual has no coin-cell topic, so no clock loss is simulated.
  isolation: { connector: 'batt_conn', battery: 'battery', rtcLoss: false },
  chargePort: 'dcin',
  ramType: 'DDR4',
  ramMaxSpeed: 2666,
  ramOfficialMaxGB: 16,
  roles: {
    frame: 'palmrest', keys: 'palmrest', cover: 'cover', board: 'board', cpu: 'cpu',
    battery: 'battery', battConn: 'batt_conn', dcin: 'dcin', dcinConn: 'dcin_conn',
    fans: [{ part: 'fan', conn: 'fan_conn', rotor: 0 }], heatsink: 'heatsink',
    ram: [{ part: 'ram1', latches: ['ram1_la', 'ram1_lb'] }, { part: 'ram2', latches: ['ram2_la', 'ram2_lb'] }],
    storage: [{ part: 'ssd', screw: 'ssd_s' }, { part: 'hdd', screw: 'hdd_s1', conn: 'hdd_conn' }],
    wlan: 'wlan', antennas: ['ant_main', 'ant_aux'],
    display: 'display', displayConn: 'disp_conn', keyboardConn: 'kb_conn', backlightConn: 'kbl_conn',
    cameras: [{ part: 'display', conn: 'disp_conn' }],
    touchpad: 'touchpad', touchpadConn: 'tp_conn',
    speakers: [{ part: 'speakers', conn: 'spk_conn' }],
    ioBoard: { part: 'io', conns: ['io_conn', 'io_ffc_mb'] },
  },
};
