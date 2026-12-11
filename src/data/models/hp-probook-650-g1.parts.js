// HP ProBook 650 G1 (15.6", Intel 4th generation "Haswell", 2013–2014) — geometry, parts, fasteners, connectors
// and dependencies.
//
// The service ORDER, fastener counts and rules come from HP's Maintenance and Service Guide for the ProBook
// 640 G1 / 645 G1 / 650 G1 / 655 G1 (document c04823617, source `msg`). The text is paraphrased, never copied:
//   battery (release latch) → service cover (optional screw + release latch) → memory, hard drive, WLAN, mSATA,
//   RTC battery → optical drive (1 captive screw + tab) → keyboard (2 captive screws from below, then from above:
//   rear tabs, swing forward, ZIF cable) → fan (cable + 2 captive screws) → heat sink (4 captive screws in the
//   stamped 1–4 order) → top cover (14 T8 + 2 T8 in the optical bay + 3 T8 in the battery bay + 2 Phillips) →
//   display (cables + hinge screws) → USB board (4 screws) → speakers → power connector cable → processor
//   (T8 locking screw, half a turn) → system board (5 Torx + 1 Phillips).
// Where the guide contradicts itself the simulator follows one reading and says so in the model notes.
//
// Coordinate frames (millimetres):
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : upside-down. service x = -top x; service y = BOARD_Y - top y (so the underside of the system
//                   board is service y = 0 and the bottom face is service y = BOARD_Y).
// Positions and outlines of internal parts are APPROXIMATIONS laid out from the guide's drawings, not CAD data.
import { L } from '../../i18n/index.js';

const W = 378; const D = 257; const H = 25.3;          // [msg] 37.8 × 25.7 × 2.53 cm
const BASE_H = 20.5; const LID_T = H - BASE_H;          // base / lid split: approximation
const FLOOR_T = 1.4;                                    // base enclosure floor
const DECK_T = 1.5;                                     // top cover (palm rest) thickness: approximation
const BOARD_Y = 8.5;                                    // underside of the system board (top frame)
const ON_TOP = BOARD_Y + 1.0;                           // component side facing the keyboard
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const KB_Y = BASE_H - 4.2;                              // keyboard backplate in its well
const PIVOT_Z = 13;                                     // front edge of the keyboard well (it swings about it)
const PI = Math.PI;

// top → service frame
const sv = (x, yTop, z) => [-x, BOARD_Y - yTop, z];

const P = 17.6; // key pitch (approximation)
const k = (label, units = 1, opts = {}) => [label, units, opts];
const keyboard = {
  well: { x: 0, z: -40, w: 342, d: 106 }, x0: -170, pitch: P, pitchZ: 18.2, gap: 2.2, noLed: true,
  rows: [
    { z: -86, h: 13, keys: [k('Esc', 0.9375), ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map((f) => k(f, 0.9375)), k('PrtSc', 0.9375), k('Ins', 0.9375), k('Del', 0.9375), k(null, 0.3), k('Home'), k('End'), k('PgUp'), k('PgDn')] },
    { z: -70.4, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('Backspace', 2), k(null, 0.3), k('Num', 1, { code: 'NumLock' }), k('/', 1, { code: 'Num/' }), k('*', 1, { code: 'Num*' }), k('-', 1, { code: 'Num-' })] },
    { z: -52.2, keys: [k('Tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\', 1.5), k(null, 0.3), k('7', 1, { code: 'Num7' }), k('8', 1, { code: 'Num8' }), k('9', 1, { code: 'Num9' })] },
    { z: -34, keys: [k('Caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('Enter', 2.25), k(null, 0.3), k('4', 1, { code: 'Num4' }), k('5', 1, { code: 'Num5' }), k('6', 1, { code: 'Num6' })] },
    { z: -15.8, keys: [k('Shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('Shift', 2.75, { code: 'ShiftR' }), k(null, 0.3), k('1', 1, { code: 'Num1' }), k('2', 1, { code: 'Num2' }), k('3', 1, { code: 'Num3' })] },
    { z: 2.4, keys: [k('Ctrl', 1.25, { code: 'CtrlL' }), k('Fn'), k('Win'), k('Alt', 1, { code: 'AltL' }), k('', 5.25, { code: 'Space' }), k('Alt', 1, { code: 'AltR' }), k('Ctrl', 1, { code: 'CtrlR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1.5, { code: 'UpDown' }), k('→', 1, { code: 'Right' }), k(null, 0.3), k('0', 2, { code: 'Num0' }), k('.', 1, { code: 'Num.' })] },
  ],
  extra: [ // tall numeric-pad keys
    { label: '+', code: 'Num+', x: -170 + 15.3 * P + 3.5 * P, z: -43.1, w: P - 2.2, d: 2 * 18.2 - 2.2 },
    { label: 'Ent', code: 'NumEnter', x: -170 + 15.3 * P + 3.5 * P, z: -6.7, w: P - 2.2, d: 2 * 18.2 - 2.2 },
  ],
};

// Floor openings of the base enclosure (top frame): service-cover door and battery bay.
const DOOR = { x: 55, z: 37.5, w: 240, d: 125 };
const BAY = { x: 0, z: -98, w: 232, d: 50 };

export const geometry = {
  chassis: { w: W, d: D, r: 7, totalH: H, baseH: BASE_H, wallBottom: FLOOR_T, deckT: DECK_T, ceilingY: BOARD_Y, color: 0x2b2f34 },
  keyboard,
  touchpad: { x: -30, z: 72, w: 100, d: 56 },
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (110 * PI) / 180, maxAngleDeg: 135,
    screen: { w: 344.2, h: 193.6, dz: 6 }, camInset: 8, mics: [-12, 12],
    hinges: [-150, 150], hingeLen: 28, bracketY: (BASE_H - DECK_T - 2) - AXIS_Y,
  },
  // [msg] left / right / rear component lists. Order along each side follows the guide's drawings; exact z values
  // are approximations.
  ports: [
    { id: 'dc', side: 'left', type: 'dc', z: -112, name: L('Conector de alimentação', 'Power connector', 'Connecteur d’alimentation') },
    { id: 'rj45', side: 'left', type: 'rj45', z: -92, dy: -0.4, name: L('Rede RJ-45', 'RJ-45 network jack', 'Prise réseau RJ-45') },
    { id: 'usbchg', side: 'left', type: 'usba', blue: true, z: -72, name: L('USB 3.0 com carga (também desligado)', 'USB 3.0 charging port (also when off)', 'USB 3.0 de charge (même éteint)') },
    { id: 'sd', side: 'left', type: 'sd', z: -56, name: L('Leitor de cartão de memória (SD)', 'Memory card reader (SD)', 'Lecteur de carte mémoire (SD)') },
    { id: 'usbl', side: 'left', type: 'usba', blue: true, z: -42, name: L('USB 3.0', 'USB 3.0', 'USB 3.0') },
    { id: 'scr', side: 'left', type: 'smartcard', z: 106, name: L('Leitor de smart card ou ExpressCard (conforme a configuração)', 'Smart card reader or ExpressCard slot (depending on configuration)', 'Lecteur de carte à puce ou ExpressCard (selon la configuration)') },
    { id: 'audio', side: 'right', type: 'audio', z: 72, name: L('Áudio combo (fone / microfone)', 'Combo audio jack (headphone / microphone)', 'Prise audio combinée (casque / micro)') },
    { id: 'usbr1', side: 'right', type: 'usba', blue: true, z: 52, name: L('USB 3.0', 'USB 3.0', 'USB 3.0') },
    { id: 'usbr2', side: 'right', type: 'usba', blue: true, z: 36, name: L('USB 3.0', 'USB 3.0', 'USB 3.0') },
    { id: 'dp', side: 'right', type: 'dp', z: 12, name: L('DisplayPort (modo duplo)', 'Dual-Mode DisplayPort', 'DisplayPort (double mode)') },
    { id: 'vga', side: 'right', type: 'vga', z: -14, name: L('Monitor externo (VGA)', 'External monitor port (VGA)', 'Port moniteur externe (VGA)') },
    { id: 'vent', side: 'right', type: 'vent', z: -62, name: L('Saída de ar do ventilador', 'Fan exhaust vent', 'Sortie d’air du ventilateur') },
    { id: 'lock', side: 'right', type: 'lock', z: -108, name: L('Trava de segurança', 'Security cable slot', 'Fente antivol') },
  ],
};

// ---------- helpers ----------
const TOP = { frame: 'top', access: 'top' };
const BOTTOM = { frame: 'service', access: 'bottom' };
const T8 = { name: 'Torx T8', head: 4.4, len: 4, black: true };
const PH = { name: 'Phillips', head: 4.2, len: 3.5 };
const PH_CAP = { name: 'Phillips', head: 4.4, len: 4 };   // captive: the name of each part says so
const PM2 = { name: 'Phillips PM2.0×3.0', head: 3.8, len: 3 };
const TORX = { name: 'Torx', head: 4.2, len: 3.5, black: true };
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const TILT = (rad) => [-rad, 0, 0];
const screw = (id, name, frame, pos, retains, spec, extra = {}) => ({
  id, kind: 'screw', group: 'fastener', name, ...frame, pos, retains, safety: 'isolated',
  geo: { type: 'screw', head: spec.head, len: spec.len, black: spec.black }, motion: { type: 'unscrew', rise: 7, turns: 4 },
  spec: spec.name, conf: 'confirmed', src: ['msg'], ...extra,   // count and type: guide; position: approximation
});
// Internal parts under the service cover: battery out (isolation) and cover off.
const UNDER_COVER = { blockedBy: ['svc_cover'], safety: 'isolated' };

// Memory: two stacked SO-DIMM sockets under the service cover. The guide calls the primary slot the "bottom" one
// and the expansion slot the "top" one; the simulator reads that as the expansion module sitting over the primary.
const RAM_X = 10; const RAM_Z = 10;
const ramSlot = (i, yService, over = []) => {
  const blocked = { blockedBy: ['svc_cover', ...over] };
  const id = `ram${i}`;
  const latch = (side, sx) => ({
    id: `${id}_l${side}`, kind: 'latch', group: 'memory', ...BOTTOM, retains: id, ...UNDER_COVER, ...blocked,
    name: L(`Trava ${side.toUpperCase()} do slot ${i === 1 ? 'principal' : 'de expansão'}`, `${i === 1 ? 'Primary' : 'Expansion'} slot latch ${side.toUpperCase()}`, `Clip ${side.toUpperCase()} de l’emplacement ${i === 1 ? 'principal' : 'd’extension'}`),
    pos: [-RAM_X + sx * 36.4, yService + 0.6, RAM_Z + 23], geo: { type: 'box', w: 2.2, h: 3.2, d: 11, mat: 'steel', r: 0.3 }, outPose: { pos: [sx * 2.4, 0, 0] },
    conf: 'confirmed', src: ['msg'],
  });
  return [latch('a', -1), latch('b', 1), {
    id, kind: 'component', group: 'memory', ...BOTTOM, host: 'board', ...UNDER_COVER, ...blocked,
    name: i === 1 ? L('Memória · slot principal (inferior)', 'Memory · primary slot (bottom)', 'Mémoire · emplacement principal (inférieur)')
      : L('Memória · slot de expansão (superior)', 'Memory · expansion slot (top)', 'Mémoire · emplacement d’extension (supérieur)'),
    pos: [-RAM_X, yService, RAM_Z], geo: { type: 'sodimm' }, slot: { type: 'sodimm3', forms: ['ddr3-sodimm'], shape: 'ram-ddr3l-4g-hp' },
    seatLatch: [`${id}_la`, `${id}_lb`], poses: [{ when: [[`${id}_la`, 'out'], [`${id}_lb`, 'out']], rot: TILT(0.44) }],
    motion: { type: 'slide', dir: [0, 0, 1], dist: 16 }, bench: 'right',
    info: 'ram', conf: over.length ? 'approx' : 'confirmed', src: ['msg'],   // stacking order: interpretation (see notes)
  }];
};

// Bottom T8 screws that hold the top cover (14, under rubber covers). Positions: approximations along the outline.
const BASE_T8 = [[-176, -110], [-176, -40], [-176, 40], [-176, 110], [-120, 118], [-60, 118], [0, 118], [60, 118], [176, 110], [176, 40], [176, -40], [176, -110], [-150, -122], [150, -122]];
const ODD_T8 = [[-150, 30], [-90, -20]];
const BAY_T8 = [[-80, -100], [0, -100], [80, -100]];
const BASE_PH = [[-40, -12], [172, -20]];
const KB_SCREWS = [[-20, -14], [92, -14]];
const HDD = { x: 135, z: 35 };
const HDD_SCREWS = [[HDD.x - 31, HDD.z - 44], [HDD.x + 31, HDD.z - 44], [HDD.x - 31, HDD.z + 44], [HDD.x + 31, HDD.z + 44]];
const ODD = { x: -125, z: 30, w: 126, d: 128, h: 9.5 };
const CPU = { x: 10, z: -45 };
const HS_SCREWS = [[CPU.x - 22, CPU.z - 22], [CPU.x + 22, CPU.z + 22], [CPU.x + 22, CPU.z - 22], [CPU.x - 22, CPU.z + 22]]; // stamped 1-4 order (layout approximate)
const FAN = { x: 150, z: -60 };
const HINGE_SCREWS = [[-158, -116], [-150, -108], [-142, -116], [142, -116], [150, -108], [158, -116], [-150, -124], [150, -124]];
const MB_SCREWS = [[-50, -60], [80, -66], [-52, 92], [88, 92], [40, 10], [-20, 40]];
const USB_SCREWS = [[-180, -98], [-130, -98], [-180, -48], [-130, -48]];

export const parts = [
  // ===== enclosure =====
  { id: 'base', kind: 'frame', fixed: true, group: 'enclosure', frame: 'top', pos: [0, 0, 0],
    geo: { type: 'bucket', floorY: 0, floorT: FLOOR_T, wallT: 2, wallTop: BASE_H - DECK_T, portY: 9.5, openings: [DOOR, BAY],
      vents: [{ x: 150, z: -60, w: 60, d: 40, count: 14 }] },
    name: L('Base inferior (base enclosure)', 'Base enclosure', 'Coque inférieure (base enclosure)'), info: 'base', conf: 'confirmed', src: ['msg'] },

  // ===== battery (outside: the isolation point) =====
  { id: 'batt_latch', kind: 'latch', group: 'power', ...BOTTOM, retains: 'battery', safety: 'off',
    name: L('Trava de liberação da bateria', 'Battery release latch', 'Loquet de libération de la batterie'),
    pos: sv(60, 0, -70), geo: { type: 'box', w: 14, h: 1.2, d: 5, mat: 'plasticGrey', r: 0.4 }, outPose: { pos: [8, 0, 0] },
    info: 'battlatch', conf: 'confirmed', src: ['msg'] },
  { id: 'battery', kind: 'component', group: 'power', ...BOTTOM, safety: 'off', bench: 'left',
    name: L('Bateria removível', 'Removable battery', 'Batterie amovible'),
    pos: sv(BAY.x, 17, BAY.z), geo: { type: 'battery', w: BAY.w - 4, d: BAY.d - 4, h: 17, cells: 6, label: ['Li-ion', '6 cells · 55 Wh', '718756-001'] },
    motion: { type: 'lift', lift: 34 }, info: 'battery', conf: 'confirmed', src: ['msg'] },

  // ===== service cover =====
  screw('svc_screw', L('Parafuso opcional da tampa de serviço', 'Service cover optional screw', 'Vis optionnelle du capot de service'), BOTTOM, sv(DOOR.x, 0, DOOR.z + DOOR.d / 2 - 8), 'svc_cover', PH,
    { group: 'enclosure', blockedBy: ['battery'], safety: 'off', conf: 'confirmed' }),
  { id: 'svc_latch', kind: 'latch', group: 'enclosure', ...BOTTOM, retains: 'svc_cover', requiresOut: ['svc_screw'], blockedBy: ['battery'], safety: 'off',
    name: L('Trava de liberação da tampa de serviço', 'Service cover release latch', 'Loquet du capot de service'),
    pos: sv(DOOR.x - 40, 0, DOOR.z + DOOR.d / 2 + 6), geo: { type: 'box', w: 16, h: 1.2, d: 5, mat: 'plasticGrey', r: 0.4 }, outPose: { pos: [10, 0, 0] },
    info: 'svccover', conf: 'confirmed', src: ['msg'] },
  { id: 'svc_cover', kind: 'panel', group: 'enclosure', ...BOTTOM, blockedBy: ['battery'], safety: 'isolated', bench: 'back',
    name: L('Tampa de serviço', 'Service cover', 'Capot de service'),
    pos: sv(DOOR.x, FLOOR_T, DOOR.z), geo: { type: 'box', w: DOOR.w - 1, h: FLOOR_T, d: DOOR.d - 1, mat: 'shell', r: 1.5 },
    motion: { type: 'lift', lift: 40 },
    fit: [
      { id: 'ram1', part: 'ram1', when: [['ram1', 'in'], ['ram1_la', 'out'], ['ram1_lb', 'out']] },
      { id: 'ram2', part: 'ram2', when: [['ram2', 'in'], ['ram2_la', 'out'], ['ram2_lb', 'out']] },
      { id: 'wlan', part: 'wlan', when: [['wlan', 'in'], ['wlan_bkt', 'out']] },
      { id: 'msata', part: 'msata', when: [['msata', 'in'], ['msata_s1', 'out']] },
    ],
    info: 'svccover', conf: 'confirmed', src: ['msg'] },

  // ===== memory (stacked: the expansion module covers the primary one) =====
  ...ramSlot(1, 1.0, ['ram2']),
  ...ramSlot(2, 4.0),

  // ===== storage =====
  { id: 'hdd_conn', kind: 'connector', group: 'storage', ...BOTTOM, connects: ['hdd', 'board'], retains: 'hdd', ...UNDER_COVER, follows: 'hdd',
    name: L('Cabo do disco rígido', 'Hard drive cable', 'Câble du disque dur'),
    pos: sv(HDD.x - 18, 2.2, HDD.z - 54), geo: { type: 'ribbon', w: 14, to: [0, 0, -14] }, outPose: { pos: [0, 2, -3], rot: [0.4, 0, 0] },
    info: 'hdd', conf: 'confirmed', src: ['msg'] },
  ...HDD_SCREWS.map(([x, z], i) => screw(`hdd_s${i + 1}`, n('Parafuso cativo do disco rígido', 'Hard drive captive screw', 'Vis imperdable du disque dur', i + 1), BOTTOM, sv(x, FLOOR_T + 0.2, z), 'hdd', PH_CAP,
    { group: 'storage', blockedBy: ['svc_cover'] })),
  { id: 'hdd', kind: 'component', group: 'storage', ...BOTTOM, ...UNDER_COVER,
    name: L('Disco rígido / SSD de 2,5"', '2.5" hard drive / SSD', 'Disque dur / SSD 2,5"'),
    pos: sv(HDD.x, 8.4, HDD.z), rot: [0, PI, 0], geo: { type: 'drive25', connX: 18 }, slot: { type: 'sata25', forms: ['sata-2.5'], shape: 'hdd-500-7200-hp' },
    motion: { type: 'slide', dir: [-1, 0, 0], dist: 14 }, bench: 'right',
    info: 'hdd', conf: 'confirmed', src: ['msg'] },
  ...[1, 2].map((i) => screw(`msata_s${i}`, n('Parafuso do SSD mSATA', 'mSATA SSD screw', 'Vis du SSD mSATA', i), BOTTOM, [-(20 + (i === 1 ? -10 : 10)), 2.1, 99.5], 'msata', PH,
    { group: 'storage', blockedBy: ['svc_cover'], conf: 'confirmed' })),
  { id: 'msata', kind: 'component', group: 'storage', ...BOTTOM, host: 'board', ...UNDER_COVER,
    name: L('SSD mSATA (slot MiniCard)', 'mSATA SSD (MiniCard slot)', 'SSD mSATA (emplacement MiniCard)'),
    pos: [-20, 1.0, 48], geo: { type: 'msata' }, slot: { type: 'msata', forms: ['msata'], shape: 'msata-128' },
    poses: [{ when: [['msata_s1', 'out'], ['msata_s2', 'out']], rot: TILT(0.3) }], motion: { type: 'slide', dir: [0, 0, 1], dist: 12 }, bench: 'right',
    info: 'msata', conf: 'confirmed', src: ['msg'] },

  // ===== wireless =====
  ...[1, 2].map((i) => screw(`wlan_s${i}`, n('Parafuso da placa WLAN', 'WLAN module screw', 'Vis du module WLAN', i), BOTTOM, [-(75 + (i === 1 ? -9 : 9)), 3.0, 82], 'wlan_bkt', PH,
    { group: 'wireless', blockedBy: ['svc_cover'], conf: 'confirmed' })),
  { id: 'wlan_bkt', kind: 'component', group: 'wireless', ...BOTTOM, retains: 'wlan', ...UNDER_COVER, bench: 'right',
    name: L('Suporte da placa WLAN', 'WLAN module bracket', 'Support du module WLAN'),
    pos: [-75, 2.6, 80], geo: { type: 'box', w: 26, h: 0.4, d: 6, mat: 'steel', r: 0.2 }, motion: { type: 'lift', lift: 12 },
    info: 'wlan', conf: 'confirmed', src: ['msg'] },
  ...[['1', 'white', -5, L('Main', 'Main', 'Main')], ['2', 'black', 5, L('Aux', 'Aux', 'Aux')]].map(([num, color, dx, term]) => ({
    id: `ant_${num}`, kind: 'connector', group: 'wireless', ...BOTTOM, connects: ['wlan', 'display'], ...UNDER_COVER, follows: 'display',
    name: L(`Cabo de antena WLAN "${num}" (terminal ${term.pt})`, `WLAN antenna cable "${num}" (${term.en} terminal)`, `Câble d’antenne WLAN « ${num} » (borne ${term.fr})`),
    pos: [-120, 2.0, -110], geo: { type: 'antenna', color, tipY: 2.4, path: [[0, 0], [8, 70], [30, 150], [45 + dx, 185]] }, outPose: { pos: [0, 2.4, 0], rot: [0, dx > 0 ? -0.06 : 0.06, 0] },
    info: 'antenna', conf: 'confirmed', src: ['msg'] })),
  { id: 'wlan', kind: 'component', group: 'wireless', ...BOTTOM, host: 'board', ...UNDER_COVER,
    name: L('Placa WLAN (Wi-Fi / Bluetooth)', 'WLAN module (Wi-Fi / Bluetooth)', 'Module WLAN (Wi-Fi / Bluetooth)'),
    pos: [-75, 1.0, 50], geo: { type: 'm2card' }, slot: { type: 'wlan650', forms: ['hp-wlan'], shape: 'wlan-hp-7265' },
    poses: [{ when: [['wlan_bkt', 'out']], rot: TILT(0.3) }], motion: { type: 'slide', dir: [0, 0, 1], dist: 10 }, bench: 'right',
    info: 'wlan', conf: 'confirmed', src: ['msg'] },

  // ===== RTC battery (coin cell on adhesive) =====
  { id: 'rtc_conn', kind: 'connector', group: 'power', ...BOTTOM, connects: ['rtc', 'board'], retains: 'rtc', ...UNDER_COVER, follows: 'rtc',
    name: L('Cabo da bateria RTC', 'RTC battery cable', 'Câble de la pile RTC'),
    pos: [35, 0.2, 54], geo: { type: 'plug', w: 5, d: 3, h: 1.6, wires: ['red', 'black'], to: [0, 3, 12] }, outPose: { pos: [0, 2.2, 2] },
    info: 'rtc', conf: 'confirmed', src: ['msg'] },
  { id: 'rtc', kind: 'component', group: 'power', ...BOTTOM, ...UNDER_COVER, bench: 'right',
    name: L('Bateria RTC (CMOS)', 'RTC battery (CMOS)', 'Pile RTC (CMOS)'),
    pos: [35, 3.8, 72], geo: { type: 'coinCell' }, motion: { type: 'lift', lift: 14 },
    info: 'rtc', conf: 'confirmed', src: ['msg'] },

  // ===== optical drive (upgrade bay) =====
  screw('odd_screw', L('Parafuso cativo do drive óptico', 'Optical drive captive screw', 'Vis imperdable du lecteur optique'), BOTTOM, sv(-58, FLOOR_T + 0.1, 80), 'odd', PH_CAP,
    { group: 'storage', blockedBy: ['svc_cover'], conf: 'confirmed' }),
  { id: 'odd_tab', kind: 'latch', group: 'storage', ...BOTTOM, retains: 'odd', requiresOut: ['odd_screw'], ...UNDER_COVER,
    name: L('Lingueta do drive óptico (ferramenta fina)', 'Optical drive tab (thin tool)', 'Languette du lecteur optique (outil fin)'),
    pos: sv(-64, FLOOR_T, 40), geo: { type: 'plectrum', w: 8, h: 0.8, d: 22, mat: 'pick' }, outPose: { pos: [-4, -1.5, 0], rot: [0, 0, 0.3] },
    info: 'odd', conf: 'confirmed', src: ['msg'] },
  { id: 'odd', kind: 'component', group: 'storage', ...BOTTOM, ...UNDER_COVER, bench: 'left',
    name: L('Drive óptico (upgrade bay)', 'Optical drive (upgrade bay)', 'Lecteur optique (baie évolutive)'),
    pos: sv(ODD.x, FLOOR_T + ODD.h, ODD.z), geo: { type: 'box', w: ODD.w, h: ODD.h, d: ODD.d, mat: 'plasticBlack', r: 0.6 },
    motion: { type: 'slide', dir: [1, 0, 0], dist: 150 },
    info: 'odd', conf: 'confirmed', src: ['msg'] },

  // ===== keyboard: 2 captive screws from below, then from above =====
  ...KB_SCREWS.map(([x, z], i) => screw(`kb_s${i + 1}`, n('Parafuso cativo do teclado', 'Keyboard captive screw', 'Vis imperdable du clavier', i + 1), BOTTOM, sv(x, FLOOR_T + 0.2, z), 'keyboard', PH_CAP,
    { group: 'input', blockedBy: ['svc_cover', 'odd'] })),
  { id: 'kb_tabs', kind: 'latch', group: 'input', ...TOP, lidOpen: true, retains: 'keyboard', requiresOut: ['kb_s1', 'kb_s2'], safety: 'isolated', follows: 'keyboard',
    name: L('Abas traseiras do teclado (ferramenta fina)', 'Keyboard rear-edge tabs (thin tool)', 'Pattes arrière du clavier (outil fin)'),
    pos: [0, BASE_H + 0.4, -109], geo: { type: 'plectrum', w: 22, h: 0.8, d: 16, mat: 'pick' }, outPose: { pos: [0, 4, 3], rot: [-0.5, 0, 0] },
    fit: [{ id: 'kbcable', part: 'kb_conn', code: 'needFirst', when: [['kb_conn', 'out'], ['keyboard', 'in']] }],
    info: 'keyboard', conf: 'confirmed', src: ['msg'] },
  { id: 'kb_conn', kind: 'connector', group: 'input', ...TOP, connects: ['keyboard', 'board'], retains: 'keyboard', blockedBy: ['kb_tabs'], safety: 'isolated',
    name: L('Cabo do teclado (conector ZIF)', 'Keyboard cable (ZIF connector)', 'Nappe du clavier (connecteur ZIF)'),
    pos: [-40, ON_TOP + 0.3, 10], geo: { type: 'ribbon', w: 24, to: [0, KB_Y - ON_TOP, 8] }, outPose: { pos: [0, 2, 3], rot: [-0.4, 0, 0] },
    info: 'keyboard', conf: 'confirmed', src: ['msg'] },
  { id: 'keyboard', kind: 'panel', group: 'input', ...TOP, lidOpen: true, safety: 'isolated', seatLatch: ['kb_tabs'], bench: 'back',
    name: L('Teclado', 'Keyboard', 'Clavier'),
    pos: [0, KB_Y, PIVOT_Z], geo: { type: 'keyboardPanel', t: 1.2, pivotZ: PIVOT_Z, tabs: [{ x: -120, w: 14 }, { x: 0, w: 14 }, { x: 120, w: 14 }] },
    poses: [{ when: [['kb_tabs', 'out']], pos: [0, 4.2 + 3.6, 0], rot: [PI - 0.04, 0, 0] }], motion: { type: 'lift', lift: 40 },
    info: 'keyboard', conf: 'confirmed', src: ['msg'] },

  // ===== cooling (top side, through the keyboard opening) =====
  { id: 'fan_conn', kind: 'connector', group: 'cooling', ...TOP, connects: ['fan', 'board'], retains: 'fan', blockedBy: ['keyboard'], safety: 'isolated', follows: 'fan',
    name: L('Cabo do ventilador', 'Fan cable', 'Câble du ventilateur'),
    pos: [112, ON_TOP, -40], geo: { type: 'plug', w: 6, d: 3, h: 1.6, wires: ['red', 'black', 'yellow', 'blue'], to: [18, 0.6, -8] }, outPose: { pos: [0, 2.2, 0] },
    info: 'fan', conf: 'confirmed', src: ['msg'] },
  ...[[FAN.x - 20, FAN.z - 22], [FAN.x + 20, FAN.z + 22]].map(([x, z], i) => screw(`fan_s${i + 1}`, n('Parafuso cativo do ventilador', 'Fan captive screw', 'Vis imperdable du ventilateur', i + 1), TOP, [x, ON_TOP + 7, z], 'fan', PH_CAP,
    { group: 'cooling', blockedBy: ['keyboard'], conf: 'confirmed' })),
  { id: 'fan', kind: 'component', group: 'cooling', ...TOP, blockedBy: ['keyboard'], requiresOut: ['hdd'], safety: 'isolated', bench: 'right',
    name: L('Ventilador', 'Fan', 'Ventilateur'),
    pos: [FAN.x, ON_TOP, FAN.z], geo: { type: 'fan', r: 24, h: 6.4, outletAngle: PI / 2, ears: [[-20, -22], [20, 22]] }, motion: { type: 'lift', lift: 28 },
    info: 'fan', conf: 'confirmed', src: ['msg'] },
  ...HS_SCREWS.map(([x, z], i) => screw(`hs_s${i + 1}`, n('Parafuso cativo do dissipador (ordem estampada)', 'Heat sink captive screw (stamped order)', 'Vis imperdable du dissipateur (ordre estampé)', i + 1), TOP, [x, ON_TOP + 4.6, z], 'heatsink', PH_CAP,
    { group: 'cooling', blockedBy: ['keyboard'], requiresOut: i ? [`hs_s${i}`] : [], conf: 'confirmed' })),
  { id: 'heatsink', kind: 'component', group: 'cooling', ...TOP, blockedBy: ['keyboard', 'fan'], safety: 'isolated', thermalInterface: true,
    name: L('Dissipador (heat pipe)', 'Heat sink (heat pipe)', 'Dissipateur (caloduc)'),
    pos: [0, ON_TOP + 3.8, 0], geo: { type: 'heatsink', plate: { x: CPU.x, z: CPU.z, w: 34, d: 34 }, arms: HS_SCREWS.map(([x, z]) => ({ x, z, w: 9, d: 9 })),
      pipes: [{ w: 8, pts: [[CPU.x, CPU.z], [70, -50], [120, -64], [176, -64]] }],
      fins: { x: 178, z: -62, w: 10, d: 44, h: 7, y0: -2.5, count: 26, axis: 'z' } },
    motion: { type: 'lift', lift: 30 }, info: 'heatsink', conf: 'confirmed', src: ['msg'] },

  // ===== processor (socketed: T8 locking screw, half a turn) =====
  { id: 'cpu_lock', kind: 'latch', group: 'board', ...TOP, retains: 'cpu', blockedBy: ['heatsink'], safety: 'isolated',
    name: L('Parafuso de travamento do soquete (T8, meia volta)', 'Socket locking screw (T8, half a turn)', 'Vis de verrouillage du socket (T8, un demi-tour)'),
    pos: [CPU.x, ON_TOP + 2.6, CPU.z - 22], geo: { type: 'screw', head: 5, len: 1.5 }, outPose: { rot: [0, PI, 0] },
    info: 'cpulock', conf: 'confirmed', src: ['msg'] },
  { id: 'cpu', kind: 'component', group: 'board', ...TOP, host: 'board', blockedBy: ['heatsink'], safety: 'isolated', bench: 'right',
    name: L('Processador (soquete, removível)', 'Processor (socketed, removable)', 'Processeur (sur socket, amovible)'),
    pos: [CPU.x, ON_TOP + 2.4, CPU.z], geo: { type: 'cpuPackage', w: 37.5, d: 37.5, dies: [{ x: 0, z: 0, w: 14, d: 12 }] },
    motion: { type: 'lift', lift: 20 }, info: 'cpu', conf: 'confirmed', src: ['msg'] },

  // ===== top cover (palm rest + TouchPad): 21 screws from below, then lifted from above =====
  ...BASE_T8.map(([x, z], i) => screw(`tc_s${i + 1}`, n('Parafuso T8 da carcaça superior (sob a borracha)', 'Top cover T8 screw (under rubber cover)', 'Vis T8 du capot supérieur (sous le cache)', i + 1), BOTTOM, sv(x, 0, z), 'topcover', T8,
    { group: 'enclosure' })),
  ...ODD_T8.map(([x, z], i) => screw(`tc_odd${i + 1}`, n('Parafuso T8 na baia do drive óptico', 'T8 screw in the optical drive bay', 'Vis T8 dans la baie optique', i + 1), BOTTOM, sv(x, FLOOR_T + ODD.h, z), 'topcover', T8,
    { group: 'enclosure', blockedBy: ['odd'] })),
  ...BAY_T8.map(([x, z], i) => screw(`tc_bay${i + 1}`, n('Parafuso T8 na baia da bateria', 'T8 screw in the battery bay', 'Vis T8 dans la baie batterie', i + 1), BOTTOM, sv(x, 17, z), 'topcover', T8,
    { group: 'enclosure', blockedBy: ['battery'] })),
  ...BASE_PH.map(([x, z], i) => screw(`tc_ph${i + 1}`, n('Parafuso Phillips da carcaça superior', 'Top cover Phillips screw', 'Vis Phillips du capot supérieur', i + 1), BOTTOM, sv(x, FLOOR_T + 0.2, z), 'topcover', PH,
    { group: 'enclosure', blockedBy: ['svc_cover'] })),
  { id: 'topcover', kind: 'panel', group: 'enclosure', ...TOP, lidOpen: true, blockedBy: ['keyboard'], requiresOut: ['fan', 'heatsink', 'hdd', 'odd'], safety: 'isolated', bench: 'back',
    name: L('Carcaça superior (apoio de mãos + TouchPad)', 'Top cover (palm rest + TouchPad)', 'Capot supérieur (repose-poignets + TouchPad)'),
    pos: [0, BASE_H - DECK_T, D / 2 - 0.3], geo: { type: 'cCover', t: DECK_T, pivotZ: D / 2 - 0.3, noKeys: true },
    motion: { type: 'lift', lift: 46 }, info: 'topcover', conf: 'approx', src: ['msg'] },

  // ===== display =====
  { id: 'disp_conn', kind: 'connector', group: 'display', ...TOP, connects: ['display', 'board'], blockedBy: ['topcover'], safety: 'isolated', follows: 'display',
    name: L('Cabo da tela (eDP + webcam)', 'Display panel cable (eDP + webcam)', 'Câble de l’écran (eDP + webcam)'),
    pos: [-40, ON_TOP, -64], geo: { type: 'plug', w: 20, d: 4, h: 1.4, color: 'black', wires: ['grey', 'grey', 'black', 'grey', 'grey'], to: [-20, 2, -50] }, outPose: { pos: [0, 2.2, -3] },
    info: 'dispconn', conf: 'confirmed', src: ['msg'] },
  ...HINGE_SCREWS.map(([x, z], i) => screw(`hinge_s${i + 1}`, i < 6 ? n('Parafuso T8 da dobradiça', 'Hinge T8 screw', 'Vis T8 de charnière', i + 1) : n('Parafuso Torx do suporte da dobradiça', 'Hinge bracket Torx screw', 'Vis Torx du support de charnière', i - 5),
    TOP, [x, BASE_H - DECK_T - 1.5, z], 'display', i < 6 ? T8 : TORX, { group: 'display', blockedBy: ['topcover'] })),
  { id: 'display', kind: 'assembly', group: 'display', ...TOP, lidOpen: true, safety: 'isolated', bench: 'back',
    name: L('Conjunto da tela (painel, webcam, antenas)', 'Display assembly (panel, webcam, antennas)', 'Ensemble écran (dalle, webcam, antennes)'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 60 },
    info: 'display', conf: 'approx', src: ['msg'] },

  // ===== audio =====
  ...[['l', -60], ['r', 100]].map(([s, x]) => ({
    id: `spk_conn_${s}`, kind: 'connector', group: 'audio', ...TOP, connects: ['speakers', 'board'], retains: 'speakers', blockedBy: ['topcover'], safety: 'isolated', follows: 'speakers',
    name: s === 'l' ? L('Cabo do alto-falante esquerdo', 'Left speaker cable', 'Câble du haut-parleur gauche') : L('Cabo do alto-falante direito', 'Right speaker cable', 'Câble du haut-parleur droit'),
    pos: [x, ON_TOP, 94], geo: { type: 'plug', w: 5, d: 3, h: 1.4, wires: ['red', 'black'], to: [0, -2, 14] }, outPose: { pos: [0, 2, 2] },
    info: 'speakers', conf: 'confirmed', src: ['msg'] })),
  ...[['l', -100], ['r', 140]].map(([s, x], i) => screw(`spk_s${i + 1}`, n('Parafuso do alto-falante (PM2.0×3.0)', 'Speaker screw (PM2.0×3.0)', 'Vis de haut-parleur (PM2.0×3.0)', i + 1), TOP, [x, 10, 112], 'speakers', PM2,
    { group: 'audio', blockedBy: ['topcover'], conf: 'confirmed' })),
  { id: 'speakers', kind: 'component', group: 'audio', ...TOP, blockedBy: ['topcover'], safety: 'isolated',
    name: L('Alto-falantes (par, com cabos)', 'Speakers (pair, with cables)', 'Haut-parleurs (paire, avec câbles)'),
    pos: [0, FLOOR_T, 0], geo: { type: 'speakerSet', w: 40, d: 16, h: 7, units: [{ x: -80, z: 112 }, { x: 120, z: 112 }] },
    motion: { type: 'lift', lift: 24 }, info: 'speakers', conf: 'confirmed', src: ['msg'] },

  // ===== USB board =====
  ...USB_SCREWS.map(([x, z], i) => screw(`usb_s${i + 1}`, n('Parafuso da placa USB', 'USB board screw', 'Vis de la carte USB', i + 1), TOP, [x + 2, ON_TOP, z], 'usbboard', PH,
    { group: 'board', blockedBy: ['topcover'] })),
  { id: 'usbboard', kind: 'component', group: 'board', ...TOP, blockedBy: ['topcover'], safety: 'isolated',
    name: L('Placa USB', 'USB board', 'Carte USB'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 7, smd: 50, outline: [[-187, -104], [-122, -104], [-122, -42], [-187, -42]],
      features: [{ type: 'port', x: -178, z: -72, w: 14, h: 5.2, d: 13, sub: 'port:usbchg' }, { type: 'port', x: -178, z: -56, w: 16, h: 2, d: 20, sub: 'port:sd' }, { type: 'port', x: -178, z: -48, w: 14, h: 5.2, d: 10, sub: 'port:usbl' },
        { type: 'connBlack', x: -126, z: -78, w: 4, h: 3, d: 22 }] },
    motion: { type: 'lift', lift: 26 }, info: 'usbboard', conf: 'confirmed', src: ['msg'] },

  // ===== power connector (DC-in) =====
  { id: 'dc_conn', kind: 'connector', group: 'power', ...TOP, connects: ['dcjack', 'board'], retains: 'dcjack', blockedBy: ['topcover'], safety: 'isolated', follows: 'dcjack',
    name: L('Cabo do conector de alimentação', 'Power connector cable', 'Câble du connecteur d’alimentation'),
    pos: [-50, ON_TOP, -40], geo: { type: 'plug', w: 8, d: 3.4, h: 1.8, wires: ['red', 'red', 'black', 'black'], to: [-124, -2, -72] }, outPose: { pos: [0, 2.2, 3] },
    info: 'dcjack', conf: 'confirmed', src: ['msg'] },
  { id: 'dcjack', kind: 'component', group: 'power', ...TOP, blockedBy: ['topcover', 'usbboard', 'speakers', 'fan', 'heatsink'], safety: 'isolated',
    name: L('Conector de alimentação (DC-in)', 'Power connector (DC-in)', 'Connecteur d’alimentation (DC-in)'),
    pos: [-180, FLOOR_T, -114], geo: { type: 'box', w: 12, h: 8, d: 12, mat: 'plasticBlack', r: 0.6 }, motion: { type: 'lift', lift: 20 },
    info: 'dcjack', conf: 'confirmed', src: ['msg'] },

  // ===== system board =====
  ...MB_SCREWS.map(([x, z], i) => screw(`mb_s${i + 1}`, i < 5 ? n('Parafuso Torx da placa-mãe', 'System board Torx screw', 'Vis Torx de la carte mère', i + 1) : L('Parafuso Phillips da placa-mãe', 'System board Phillips screw', 'Vis Phillips de la carte mère'),
    TOP, [x, ON_TOP, z], 'board', i < 5 ? TORX : PH, { group: 'board', blockedBy: ['topcover'] })),
  { id: 'board', kind: 'component', group: 'board', ...TOP, blockedBy: ['topcover'], requiresOut: ['display', 'usbboard', 'fan', 'heatsink', 'hdd', 'odd'], safety: 'isolated', bench: 'back',
    name: L('Placa-mãe (system board)', 'System board', 'Carte mère (system board)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 650, smd: 320, outline: [[-58, -70], [185, -70], [185, -20], [97, -20], [97, 104], [-58, 104]],
      keepouts: [{ x: CPU.x, z: CPU.z, w: 44, d: 44 }, { x: FAN.x, z: FAN.z, w: 52, d: 52 }],
      features: [
        { type: 'socket', x: CPU.x, z: CPU.z, w: 37, h: 2.4, d: 37, sub: 'cpu-socket' },
        { type: 'chip', x: 60, z: 30, w: 20, h: 1.4, d: 20, sub: 'pch' }, { type: 'chip', x: 40, z: 60, w: 10, h: 1, d: 10, sub: 'ec' },
        { type: 'conn', x: -40, z: -64, w: 22, h: 1, d: 4.4 }, { type: 'conn', x: 112, z: -40, w: 7, h: 1, d: 3.4 }, { type: 'conn', x: -40, z: 10, w: 26, h: 1, d: 3.6 },
        { type: 'conn', x: -60, z: 94, w: 6, h: 1, d: 3.4 }, { type: 'conn', x: 100, z: 94, w: 6, h: 1, d: 3.4 }, { type: 'connBlack', x: -50, z: -40, w: 9, h: 1.6, d: 4 },
        { type: 'coil', x: 40, z: -30, w: 7, h: 3, d: 7 }, { type: 'coil', x: 50, z: -30, w: 7, h: 3, d: 7 }, { type: 'coil', x: -30, z: -30, w: 7, h: 3, d: 7 },
        { type: 'port', x: 178, z: -62, w: 10, h: 1, d: 40 },
      ] },
    motion: { type: 'lift', lift: 34 }, info: 'board', conf: 'confirmed', src: ['msg'] },
  { id: 'tpm', kind: 'soldered', soldered: true, group: 'board', ...TOP, host: 'board',
    name: L('Chip TPM 1.2 (soldado)', 'TPM 1.2 chip (soldered)', 'Puce TPM 1.2 (soudée)'),
    pos: [-20, 1.0, 70], geo: { type: 'box', w: 8, h: 1.0, d: 8, mat: 'chip', r: 0.2 },
    info: 'tpm', conf: 'confirmed', src: ['msg'] },
];

export const system = {
  // The battery slides out from below: removing it is the isolation step (no internal battery connector).
  // A separate RTC coin cell keeps the clock, so removing the main battery does not reset date and time.
  isolation: { connector: 'battery', battery: 'battery', rtcLoss: false },
  chargePort: 'dc',
  ramType: 'DDR3L',
  ramMaxSpeed: 1600,
  ramOfficialMaxGB: 16,
  roles: {
    frame: 'base', keys: 'keyboard', cover: 'svc_cover', board: 'board', cpu: 'cpu',
    battery: 'battery', battConn: null, dcin: 'dcjack', dcinConn: 'dc_conn',
    powerButton: ['topcover'],                       // the power button board is mounted on the top cover
    fans: [{ part: 'fan', conn: 'fan_conn', rotor: 0 }], heatsink: 'heatsink',
    ram: [{ part: 'ram1', latches: ['ram1_la', 'ram1_lb'] }, { part: 'ram2', latches: ['ram2_la', 'ram2_lb'] }],
    storage: [{ part: 'hdd', screw: 'hdd_s1' }, { part: 'msata', screw: 'msata_s1' }],
    wlan: 'wlan', antennas: ['ant_1', 'ant_2'],
    display: 'display', displayConn: 'disp_conn', keyboardConn: 'kb_conn',
    touchpad: 'topcover', touchpadConn: null,
    speakers: [{ part: 'speakers', conn: 'spk_conn_l' }, { part: 'speakers', conn: 'spk_conn_r' }],
    ioBoard: { part: 'usbboard', conns: [] },
    rtc: 'rtc', rtcConn: 'rtc_conn',
  },
};
