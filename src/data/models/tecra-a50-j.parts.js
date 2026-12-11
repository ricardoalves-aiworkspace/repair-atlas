// Dynabook Tecra A50-J (PML10x) — geometry, parts, fasteners, connectors and dependencies.
//
// Coordinate frames (millimetres):
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : laptop upside-down with the hinge away from the technician — the view used by the
//                   Dynabook manual and teardown photos. X = right in that view, Y = towards the technician,
//                   Z = towards the technician's body. (service x = -top x; service y = ceilingY - top y)
//
// Confidence of every part is stated in `conf`:
//   confirmed — existence, count and fastening come from Dynabook documentation (see `src`)
//   approx    — real part, but count/shape is read from a drawing or photo
// Positions and outlines of ALL internal parts are approximations taken from teardown photos; they are
// not CAD data. Decorative SMD components on the boards are generated procedurally.
import { L } from '../../i18n/index.js';

const W = 358.2; const D = 236.9; const H = 19.9;       // [ds] 358.2 x 236.9 x 19.9 mm
const BASE_H = 13.6; const LID_T = H - BASE_H;           // split between base and lid: approximation
const CEILING = BASE_H - 3.6;                            // underside of the keyboard back-plate
const COVER_INNER = CEILING - 2.8;                       // inner face of the bottom cover (service y)
const COVER_T = 1.3;
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const BOARD_Y = 0.6; const ON_BOARD = BOARD_Y + 1.0;     // service y of the PCB underside / component side

const P = 17.6; // key pitch (approximation)
const k = (label, units = 1, opts = {}) => [label, units, opts];
const keyboard = {
  well: { x: 0, z: -47.5, w: 342, d: 106 },
  x0: -170, pitch: P, pitchZ: 18.2, gap: 2.2,
  rows: [
    { z: -93.5, h: 13, keys: [k('Esc', 0.9375), ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map((f) => k(f, 0.9375)), k('PrtSc', 0.9375), k('Ins', 0.9375), k('Del', 0.9375), k(null, 0.3), k('Home'), k('PgUp'), k('PgDn'), k('⏻', 1, { code: 'Power' })] },
    { z: -77.9, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('Backspace', 2), k(null, 0.3), k('Num', 1, { code: 'NumLock' }), k('/', 1, { code: 'Num/' }), k('*', 1, { code: 'Num*' }), k('-', 1, { code: 'Num-' })] },
    { z: -59.7, keys: [k('Tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\', 1.5), k(null, 0.3), k('7', 1, { code: 'Num7' }), k('8', 1, { code: 'Num8' }), k('9', 1, { code: 'Num9' })] },
    { z: -41.5, keys: [k('Caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('Enter', 2.25), k(null, 0.3), k('4', 1, { code: 'Num4' }), k('5', 1, { code: 'Num5' }), k('6', 1, { code: 'Num6' })] },
    { z: -23.3, keys: [k('Shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('Shift', 2.75, { code: 'ShiftR' }), k(null, 0.3), k('1', 1, { code: 'Num1' }), k('2', 1, { code: 'Num2' }), k('3', 1, { code: 'Num3' })] },
    { z: -5.1, keys: [k('Ctrl', 1.25, { code: 'CtrlL' }), k('Fn'), k('Win'), k('Alt', 1, { code: 'AltL' }), k('', 5.25, { code: 'Space' }), k('Alt', 1, { code: 'AltR' }), k('Ctrl', 1, { code: 'CtrlR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1.5, { code: 'UpDown' }), k('→', 1, { code: 'Right' }), k(null, 0.3), k('0', 2, { code: 'Num0' }), k('.', 1, { code: 'Num.' })] },
  ],
  extra: [ // tall numeric-pad keys
    { label: '+', code: 'Num+', x: -170 + 15.3 * P + 3.5 * P, z: -50.6, w: P - 2.2, d: 2 * 18.2 - 2.2 },
    { label: 'Ent', code: 'NumEnter', x: -170 + 15.3 * P + 3.5 * P, z: -14.2, w: P - 2.2, d: 2 * 18.2 - 2.2 },
  ],
};

export const geometry = {
  chassis: { w: W, d: D, r: 9, totalH: H, baseH: BASE_H, wallBottom: CEILING - COVER_INNER + 1.7, deckT: 1.2, ceilingY: CEILING },
  keyboard,
  touchpad: { x: -38, z: 62, w: 116, d: 72 },
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (112 * Math.PI) / 180, maxAngleDeg: 180,
    screen: { w: 345.4, h: 194.3, dz: 7 }, camInset: 7.5, mics: [-14, 14],
    hinges: [-141, 141], hingeLen: 30, bracketY: (CEILING - 2.0) - AXIS_Y,
    logo: { text: 'dynabook', w: 62, h: 11, x: -128, z: -86 },
    bezelLogo: { text: 'dynabook', w: 30, h: 6, inset: 11 },
  },
  // Sides are confirmed by a review; the front-to-back order is read from a teardown photo (approximation).
  ports: [
    { id: 'dcin', side: 'left', type: 'dc', z: -96, name: L('Entrada DC 19 V', 'DC-in 19 V', 'Entrée DC 19 V') },
    { id: 'tb1', side: 'left', type: 'usbc', z: -80, name: L('USB-C / Thunderbolt 4', 'USB-C / Thunderbolt 4', 'USB-C / Thunderbolt 4') },
    { id: 'tb2', side: 'left', type: 'usbc', z: -66, name: L('USB-C / Thunderbolt 4', 'USB-C / Thunderbolt 4', 'USB-C / Thunderbolt 4') },
    { id: 'hdmi', side: 'left', type: 'hdmi', z: -46, name: L('HDMI 2.0', 'HDMI 2.0', 'HDMI 2.0') },
    { id: 'usba1', side: 'left', type: 'usba', blue: true, z: -24, name: L('USB-A 3.2 Gen 1', 'USB-A 3.2 Gen 1', 'USB-A 3.2 Gen 1') },
    { id: 'audio', side: 'left', type: 'audio', z: -6, name: L('Áudio combo 3,5 mm', '3.5 mm combo audio jack', 'Prise audio combinée 3,5 mm') },
    { id: 'lock', side: 'right', type: 'lock', z: -103, name: L('Trava de segurança', 'Security lock slot', 'Fente antivol') },
    { id: 'rj45', side: 'right', type: 'rj45', z: -83, dy: -0.4, name: L('Rede Gigabit RJ-45', 'Gigabit LAN RJ-45', 'Réseau Gigabit RJ-45') },
    { id: 'usba2', side: 'right', type: 'usba', blue: true, z: -58, name: L('USB-A 3.2 Gen 1', 'USB-A 3.2 Gen 1', 'USB-A 3.2 Gen 1') },
    { id: 'microsd', side: 'right', type: 'microsd', z: -38, name: L('Leitor microSD', 'microSD reader', 'Lecteur microSD') },
  ],
};

// ---------- part helpers ----------
const SERVICE = { frame: 'service', access: 'bottom' };
const screw = (id, name, x, y, z, retains, spec, extra = {}) => ({
  id, kind: 'screw', group: 'fastener', name, ...SERVICE, pos: [x, y, z], retains, blockedBy: ['cover'], safety: 'isolated',
  geo: { type: 'screw', head: spec.head, len: spec.len, black: spec.black }, motion: { type: 'unscrew', rise: 7, turns: 4 },
  spec: spec.name, conf: 'confirmed', src: ['st'], ...extra,
});
const F25 = { name: 'F2.5×5BT', head: 4.6, len: 4.2, black: true };
const S24 = { name: 'S2×4CT', head: 3.6, len: 3.2 };
const S223 = { name: 'S2×2.3CT', head: 3.4, len: 2 };
const S235 = { name: 'S2×3.5BT', head: 3.6, len: 2.8 };
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const TILT = (rad) => [-rad, 0, 0];

// Bottom-cover screw positions: mapped from the numbered CRU illustration (approximate).
const COVER_SCREWS = [[-160, -104], [160, -104], [48, 106], [-48, 106], [-164, 0], [164, 0], [160, 106], [-160, 106], [0, 6]];
const FAN_SCREWS = [[-136, -36], [-79, -93], [-79, -31], [-22, -92]];
const HS_SCREWS = [[12, -67], [48, -67], [30, -38]];
const MB_SCREWS = [[-128, -18], [-66, 14], [-10, -70], [-8, -34], [56, -22], [163, 8], [158, -52]];

const ramSlot = (i, zContact) => {
  const id = `ram${i}`; const x = 100;
  const latch = (side, sx) => ({
    id: `${id}_l${side}`, kind: 'latch', group: 'memory', ...SERVICE, retains: id, blockedBy: ['cover'], safety: 'isolated',
    name: L(`Trava ${side.toUpperCase()} do slot ${i}`, `Slot ${i} latch ${side.toUpperCase()}`, `Clip ${side.toUpperCase()} de l’emplacement ${i}`),
    pos: [x + sx * 36.4, ON_BOARD + 1.6, zContact + 23], geo: { type: 'box', w: 2.2, h: 3.2, d: 11, mat: 'steel', r: 0.3 }, outPose: { pos: [sx * 2.4, 0, 0] },
    conf: 'confirmed', src: ['st'],
  });
  return [latch('a', -1), latch('b', 1), {
    id, kind: 'component', group: 'memory', ...SERVICE, host: 'board', blockedBy: ['cover'], safety: 'isolated',
    name: L(`Memória RAM · slot ${i}`, `RAM module · slot ${i}`, `Barrette RAM · emplacement ${i}`),
    pos: [x, ON_BOARD + 2.0, zContact], geo: { type: 'sodimm' }, slot: { type: 'sodimm', forms: ['ddr4-sodimm'], shape: 'ram-ddr4-8g-3200' },
    seatLatch: [`${id}_la`, `${id}_lb`], poses: [{ when: [[`${id}_la`, 'out'], [`${id}_lb`, 'out']], rot: TILT(0.44) }],
    motion: { type: 'slide', dir: [0, 0, 1], dist: 16 }, bench: 'right',
    info: 'ram', conf: 'confirmed', src: ['mm', 'st', 'ds'],
  }];
};

export const parts = [
  // ===== enclosure =====
  { id: 'topcover', kind: 'frame', fixed: true, group: 'enclosure', frame: 'top', pos: [0, 0, 0], geo: { type: 'topCover', ribs: [{ x: 0, z: 22, w: 300, h: 1.2, d: 1.6 }] },
    name: L('Carcaça superior com teclado', 'Top cover with keyboard', 'Capot supérieur avec clavier'), info: 'topcover', conf: 'confirmed', src: ['st', 'pl'] },
  { id: 'cover', kind: 'panel', group: 'enclosure', ...SERVICE, pos: [0, COVER_INNER, 0], safety: 'off', bench: 'back',
    geo: { type: 'bottomCover', t: COVER_T, lip: 1.7,
      vents: [{ x: -79, z: -62, w: 126, d: 52, count: 26 }, { x: -158, z: 98, w: 22, d: 24, count: 7 }, { x: 158, z: 98, w: 22, d: 24, count: 7 }],
      feet: [{ x: 0, z: -101, w: 300, h: 1.5, d: 6 }, { x: 0, z: 103, w: 300, h: 1.5, d: 6 }],
      labels: [{ x: 0, z: 34, w: 74, d: 22, lines: ['dynabook', 'Tecra A50-J  ·  PML10x', 'DC 19V ⎓ 3.42A'] }] },
    name: L('Tampa inferior (base)', 'Bottom cover (base assembly)', 'Capot inférieur (base)'),
    poses: [{ when: [['cover_clips', 'out']], pos: [0, 1.1, 0], rot: [0.012, 0, 0] }], motion: { type: 'lift', lift: 46 },
    fit: [
      { id: 'ram1', part: 'ram1', when: [['ram1', 'in'], ['ram1_la', 'out'], ['ram1_lb', 'out']] },
      { id: 'ram2', part: 'ram2', when: [['ram2', 'in'], ['ram2_la', 'out'], ['ram2_lb', 'out']] },
      { id: 'ssd', part: 'ssd', when: [['ssd', 'in'], ['ssd_screw', 'out']] },
      { id: 'wlan', part: 'wlan', when: [['wlan', 'in'], ['wlan_screw', 'out']] },
    ],
    info: 'cover', conf: 'confirmed', src: ['st', 'cru'] },
  ...COVER_SCREWS.map(([x, z], i) => screw(`cs${i + 1}`, n('Parafuso da tampa', 'Cover screw', 'Vis du capot', i + 1), x, COVER_INNER + COVER_T, z, 'cover', F25, { group: 'enclosure', blockedBy: [], safety: 'off', src: ['st', 'cru', 'pl'] })),
  { id: 'cover_clips', kind: 'latch', group: 'enclosure', ...SERVICE, retains: 'cover', safety: 'off', follows: 'cover', requiresOut: COVER_SCREWS.map((_, i) => `cs${i + 1}`),
    name: L('Encaixes da tampa (palheta)', 'Cover latches (plectrum)', 'Clips du capot (médiator)'),
    pos: [70, COVER_INNER + COVER_T, 96], geo: { type: 'plectrum', w: 24, h: 0.9, d: 27, mat: 'pick' }, outPose: { pos: [0, -1.2, 24], rot: [0.42, 0, 0] },
    info: 'clips', conf: 'confirmed', src: ['st'] },

  // ===== power =====
  { id: 'batt_conn', kind: 'connector', group: 'power', ...SERVICE, connects: ['battery', 'board'], retains: 'battery', blockedBy: ['cover'], safety: 'off', follows: 'battery',
    name: L('Conector da bateria (CN8021)', 'Battery connector (CN8021)', 'Connecteur batterie (CN8021)'),
    pos: [-14, ON_BOARD, 18], geo: { type: 'plug', w: 20, d: 3.6, h: 1.8, color: 'black', wires: ['red', 'red', 'black', 'black', 'white', 'yellow', 'blue'], to: [0, -0.2, 11] }, outPose: { pos: [0, 2.4, 3.5], rot: [-0.25, 0, 0] },
    info: 'battconn', conf: 'confirmed', src: ['st', 'mm'] },
  screw('batt_s1', n('Parafuso da bateria', 'Battery screw', 'Vis de batterie', 1), -139, 2.1, 27, 'battery', S24, { group: 'power', src: ['st', 'cru'] }),
  screw('batt_s2', n('Parafuso da bateria', 'Battery screw', 'Vis de batterie', 2), 111, 2.1, 27, 'battery', S24, { group: 'power', src: ['st', 'cru'] }),
  { id: 'battery', kind: 'component', group: 'power', ...SERVICE, blockedBy: ['cover'], safety: 'off', bench: 'left',
    name: L('Bateria 53 Wh', 'Battery pack 53 Wh', 'Batterie 53 Wh'),
    pos: [-14, 0.3, 68], geo: { type: 'battery', w: 262, d: 78, h: 6, cells: 4, tabs: [[-125, -41], [125, -41]], label: ['Li-ion 15.4 V  53 Wh', '4 cells · 3450 mAh', 'PS0104UA1BRS'] },
    motion: { type: 'lift', lift: 30 }, info: 'battery', conf: 'confirmed', src: ['mm', 'pl', 'lmt'] },
  { id: 'dc_conn', kind: 'connector', group: 'power', ...SERVICE, connects: ['dcjack', 'board'], retains: 'dcjack', blockedBy: ['cover'], safety: 'isolated', follows: 'dcjack',
    name: L('Conector da entrada DC (CN8001)', 'DC-in harness connector (CN8001)', 'Connecteur DC-in (CN8001)'),
    pos: [140, ON_BOARD, -89], geo: { type: 'plug', w: 9, d: 3.4, h: 1.8, wires: ['red', 'red', 'black', 'black'], to: [22, -0.4, -6] }, outPose: { pos: [0, 2.2, 3] },
    conf: 'confirmed', src: ['st'] },
  { id: 'dcjack', kind: 'component', group: 'power', ...SERVICE, blockedBy: ['cover', 'hinge_r1', 'hinge_r2', 'hinge_r3'], safety: 'isolated',
    name: L('Conector de alimentação (DC-in)', 'DC-in jack', 'Prise d’alimentation DC-in'),
    pos: [169, 0.4, -96], geo: { type: 'box', w: 13, h: 6, d: 10, mat: 'plasticBlack', r: 0.6 }, info: 'dcjack', conf: 'confirmed', src: ['st'] },

  // ===== memory =====
  ...ramSlot(1, -76),
  ...ramSlot(2, -40),

  // ===== storage =====
  screw('ssd_screw', L('Parafuso do SSD', 'SSD screw', 'Vis du SSD'), 140, 4.75, 76.5, 'ssd', S235, { group: 'storage', src: ['st'] }),
  { id: 'ssd', kind: 'component', group: 'storage', ...SERVICE, host: 'board', blockedBy: ['cover'], safety: 'isolated',
    name: L('SSD M.2 2280 NVMe', 'M.2 2280 NVMe SSD', 'SSD M.2 2280 NVMe'),
    pos: [140, ON_BOARD + 1.4, -2], geo: { type: 'm2ssd' }, slot: { type: 'm2', forms: ['m2-2280-m'], shape: 'ssd-nvme-256' },
    poses: [{ when: [['ssd_screw', 'out']], rot: TILT(0.26) }], motion: { type: 'slide', dir: [0, 0, 1], dist: 12 }, bench: 'right',
    info: 'ssd', conf: 'confirmed', src: ['st', 'mm', 'lmt'] },

  // ===== wireless =====
  screw('wlan_screw', L('Parafuso da placa Wi-Fi', 'WLAN card screw', 'Vis de la carte Wi-Fi'), -100, 4.6, 6.5, 'wlan', S223, { group: 'wireless', src: ['st'] }),
  { id: 'ant_main', kind: 'connector', group: 'wireless', ...SERVICE, connects: ['wlan', 'display'], blockedBy: ['cover'], safety: 'isolated', follows: 'display',
    name: L('Antena Wi-Fi principal (branca)', 'Wi-Fi main antenna (white)', 'Antenne Wi-Fi principale (blanche)'),
    pos: [-141, 2.0, -108], geo: { type: 'antenna', color: 'white', tipY: 2.3, path: [[0, 0], [-3, 62], [16, 96], [46.5, 111.5]] }, outPose: { pos: [0, 2.2, 0], rot: [0, 0.07, 0] },
    info: 'antenna', conf: 'confirmed', src: ['st'] },
  { id: 'ant_aux', kind: 'connector', group: 'wireless', ...SERVICE, connects: ['wlan', 'display'], blockedBy: ['cover'], safety: 'isolated', follows: 'display',
    name: L('Antena Wi-Fi auxiliar (preta)', 'Wi-Fi aux antenna (black)', 'Antenne Wi-Fi auxiliaire (noire)'),
    pos: [-141, 2.0, -108], geo: { type: 'antenna', color: 'black', tipY: 2.3, path: [[2, 0], [0, 60], [13, 100], [35.5, 111.5]] }, outPose: { pos: [0, 2.2, 0], rot: [0, -0.07, 0] },
    info: 'antenna', conf: 'confirmed', src: ['st'] },
  { id: 'wlan', kind: 'component', group: 'wireless', ...SERVICE, host: 'board', blockedBy: ['cover'], safety: 'isolated',
    name: L('Placa Wi-Fi / Bluetooth', 'Wi-Fi / Bluetooth card', 'Carte Wi-Fi / Bluetooth'),
    pos: [-100, ON_BOARD + 1.3, -22], geo: { type: 'm2card' }, slot: { type: 'm2e', forms: ['m2-2230-e'], shape: 'wlan-ax201' },
    poses: [{ when: [['wlan_screw', 'out']], rot: TILT(0.3) }], motion: { type: 'slide', dir: [0, 0, 1], dist: 10 }, bench: 'right',
    info: 'wlan', conf: 'confirmed', src: ['st', 'mm', 'us'] },

  // ===== cooling =====
  { id: 'fan_conn1', kind: 'connector', group: 'cooling', ...SERVICE, connects: ['fans', 'board'], retains: 'fans', blockedBy: ['cover'], safety: 'isolated', follows: 'fans',
    name: L('Conector do ventilador 1 (CN3380)', 'Fan 1 connector (CN3380)', 'Connecteur ventilateur 1 (CN3380)'),
    pos: [-13, ON_BOARD, -86], geo: { type: 'plug', w: 6, d: 3, h: 1.6, exit: 'x', wires: ['red', 'black', 'yellow', 'blue'], to: [-12, -0.6, 6] }, outPose: { pos: [0, 2.2, 0] }, conf: 'confirmed', src: ['st', 'mm'] },
  { id: 'fan_conn2', kind: 'connector', group: 'cooling', ...SERVICE, connects: ['fans', 'board'], retains: 'fans', blockedBy: ['cover'], safety: 'isolated', follows: 'fans',
    name: L('Conector do ventilador 2 (CN3390)', 'Fan 2 connector (CN3390)', 'Connecteur ventilateur 2 (CN3390)'),
    pos: [-13, ON_BOARD, -40], geo: { type: 'plug', w: 6, d: 3, h: 1.6, exit: 'x', wires: ['red', 'black', 'yellow', 'blue'], to: [-12, -0.6, -6] }, outPose: { pos: [0, 2.2, 0] }, conf: 'confirmed', src: ['st', 'mm'] },
  ...FAN_SCREWS.map(([x, z], i) => screw(`fan_s${i + 1}`, n('Parafuso dos ventiladores', 'Fan screw', 'Vis des ventilateurs', i + 1), x, 1.9, z, 'fans', S24, { group: 'cooling', conf: 'approx' })),
  { id: 'fans', kind: 'component', group: 'cooling', ...SERVICE, blockedBy: ['cover'], safety: 'isolated',
    name: L('Ventiladores (conjunto duplo)', 'Cooling fans (twin assembly)', 'Ventilateurs (ensemble double)'),
    pos: [0, 0.4, 0], geo: { type: 'fanPair', r: 27.5, h: 5.8, units: [{ x: -108, z: -62 }, { x: -50, z: -62 }], ears: FAN_SCREWS },
    info: 'fans', conf: 'confirmed', src: ['st', 'pl', 'lmt'] },
  ...HS_SCREWS.map(([x, z], i) => screw(`hs_s${i + 1}`, n('Parafuso do dissipador', 'Heatsink screw', 'Vis du dissipateur', i + 1), x, 4.7, z, 'heatsink', S223, { group: 'cooling' })),
  { id: 'heatsink', kind: 'component', group: 'cooling', ...SERVICE, host: 'board', blockedBy: ['cover'], safety: 'isolated', thermalInterface: true,
    name: L('Dissipador (heat pipes + aletas)', 'Heatsink (heat pipes + fins)', 'Dissipateur (caloducs + ailettes)'),
    pos: [0, 3.2, 0], geo: { type: 'heatsink', plate: { x: 30, z: -53, w: 44, d: 34 }, arms: HS_SCREWS.map(([x, z]) => ({ x, z, w: 8, d: 8 })),
      pipes: [{ w: 7, pts: [[22, -56], [0, -92], [-12, -103], [-114, -103]] }, { w: 7, pts: [[40, -50], [10, -98], [-2, -111], [-114, -111]] }],
      fins: { x: -55, z: -107, w: 130, d: 15, h: 6.2, y0: -2.7, count: 54, axis: 'x' } },
    info: 'heatsink', conf: 'confirmed', src: ['st', 'lmt'] },

  // ===== input / audio =====
  { id: 'tp_conn', kind: 'connector', group: 'input', ...SERVICE, connects: ['touchpad', 'board'], retains: 'touchpad', blockedBy: ['cover'], safety: 'isolated', follows: 'touchpad',
    name: L('Cabo flat do touchpad (CN9510)', 'Click pad flat cable (CN9510)', 'Nappe du pavé tactile (CN9510)'),
    pos: [14, ON_BOARD + 0.2, 16], geo: { type: 'ribbon', w: 8, to: [5, 0, 11] }, outPose: { pos: [0, 1.6, 3.5], rot: [-0.3, 0, 0] }, conf: 'confirmed', src: ['st', 'mm'] },
  { id: 'touchpad', kind: 'component', group: 'input', ...SERVICE, blockedBy: ['cover', 'battery'], safety: 'isolated',
    name: L('Touchpad (ClickPad)', 'Click pad', 'Pavé tactile (ClickPad)'),
    pos: [38, 0, 62], geo: { type: 'touchpad', depth: 3.6 }, motion: { type: 'lift', lift: 24 }, info: 'touchpad', conf: 'confirmed', src: ['st', 'ds'] },
  { id: 'kb_conn', kind: 'connector', group: 'input', ...SERVICE, connects: ['board'], blockedBy: ['cover'], safety: 'isolated',
    name: L('Cabo flat do teclado (CN3240)', 'Keyboard flat cable (CN3240)', 'Nappe du clavier (CN3240)'),
    pos: [45, ON_BOARD + 0.2, 16], geo: { type: 'ribbon', w: 24, to: [0, 0, 10] }, outPose: { pos: [0, 1.6, 3.5], rot: [-0.3, 0, 0] }, conf: 'confirmed', src: ['st', 'mm'] },
  { id: 'kbl_conn', kind: 'connector', group: 'input', ...SERVICE, connects: ['board'], blockedBy: ['cover'], safety: 'isolated',
    name: L('Cabo da iluminação do teclado (CN3270)', 'Keyboard backlight harness (CN3270)', 'Câble du rétroéclairage clavier (CN3270)'),
    pos: [72, ON_BOARD, 16], geo: { type: 'plug', w: 7, d: 3, h: 1.5, wires: ['white', 'white', 'black', 'black'], to: [0, -0.6, 9] }, outPose: { pos: [0, 2, 2.5] }, conf: 'confirmed', src: ['st', 'mm'] },
  { id: 'spk_conn', kind: 'connector', group: 'audio', ...SERVICE, connects: ['speakers', 'board'], retains: 'speakers', blockedBy: ['cover'], safety: 'isolated', follows: 'speakers',
    name: L('Conector dos alto-falantes (CN6290)', 'Speaker connector (CN6290)', 'Connecteur haut-parleurs (CN6290)'),
    pos: [106, ON_BOARD, 16], geo: { type: 'plug', w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'white', 'black'], to: [6, -1, 9] }, outPose: { pos: [0, 2, 2.5] }, conf: 'confirmed', src: ['st'] },
  { id: 'speakers', kind: 'component', group: 'audio', ...SERVICE, blockedBy: ['cover', 'battery'], safety: 'isolated',
    name: L('Alto-falantes estéreo (conjunto)', 'Stereo speakers (assembly)', 'Haut-parleurs stéréo (ensemble)'),
    pos: [0, -2, 0], geo: { type: 'speakerSet', w: 24, d: 30, h: 6, units: [{ x: -160, z: 98 }, { x: 160, z: 98 }], lead: [116, 26] },
    info: 'speakers', conf: 'confirmed', src: ['st', 'lmt'] },

  // ===== display =====
  { id: 'lcd_conn', kind: 'connector', group: 'display', ...SERVICE, connects: ['display', 'board'], blockedBy: ['cover'], safety: 'isolated', follows: 'display',
    name: L('Cabo da tela/webcam (CN5390)', 'LCD/webcam harness (CN5390)', 'Câble écran/webcam (CN5390)'),
    pos: [100, ON_BOARD, -89], geo: { type: 'plug', w: 22, d: 4, h: 1.4, color: 'black', wires: ['grey', 'grey', 'black', 'grey', 'grey', 'black'], to: [36, 0.6, -17] }, outPose: { pos: [0, 2.2, 3] },
    info: 'lcdconn', conf: 'confirmed', src: ['st', 'mm'] },
  ...[-153, -141, -129].map((x, i) => screw(`hinge_l${i + 1}`, n('Parafuso da dobradiça esquerda', 'Left hinge screw', 'Vis de charnière gauche', i + 1), x, 3.3, -106, 'display', F25, { group: 'display' })),
  ...[129, 141, 153].map((x, i) => screw(`hinge_r${i + 1}`, n('Parafuso da dobradiça direita', 'Right hinge screw', 'Vis de charnière droite', i + 1), x, 3.3, -106, 'display', F25, { group: 'display' })),
  { id: 'display', kind: 'assembly', group: 'display', frame: 'top', access: 'top', lidClosed: true, safety: 'isolated', bench: 'back',
    name: L('Conjunto da tela (LCD, dobradiças, webcam, antenas)', 'Display assembly (LCD, hinges, webcam, antennas)', 'Ensemble écran (LCD, charnières, webcam, antennes)'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 70 }, info: 'display', conf: 'confirmed', src: ['st', 'ds'] },

  // ===== boards =====
  { id: 'usb_cable1', kind: 'connector', group: 'board', ...SERVICE, connects: ['usbboard', 'board'], retains: 'usbboard', blockedBy: ['cover'], safety: 'isolated', follows: 'usbboard',
    name: L('Cabo flat placa USB 76 vias (CN9600)', 'USB board flat cable, 76-pin (CN9600)', 'Nappe carte USB 76 broches (CN9600)'),
    pos: [-132, ON_BOARD + 0.2, -12], geo: { type: 'ribbon', w: 14, blue: true, to: [-17, 0, -13] }, outPose: { pos: [0, 1.8, 0], rot: [0, 0, -0.25] }, conf: 'confirmed', src: ['st', 'mm'] },
  { id: 'usb_cable2', kind: 'connector', group: 'board', ...SERVICE, connects: ['usbboard', 'board'], retains: 'usbboard', blockedBy: ['cover'], safety: 'isolated', follows: 'usbboard',
    name: L('Cabo flat placa USB 50 vias (CN9601)', 'USB board flat cable, 50-pin (CN9601)', 'Nappe carte USB 50 broches (CN9601)'),
    pos: [-132, ON_BOARD + 0.2, 8], geo: { type: 'ribbon', w: 10, blue: true, to: [-19, 0, -31] }, outPose: { pos: [0, 1.8, 0], rot: [0, 0, -0.25] }, conf: 'confirmed', src: ['st', 'mm'] },
  screw('usb_s1', n('Parafuso da placa USB', 'USB board screw', 'Vis de la carte USB', 1), -168, 2.5, -101, 'usbboard', S24, { group: 'board', conf: 'approx' }),
  screw('usb_s2', n('Parafuso da placa USB', 'USB board screw', 'Vis de la carte USB', 2), -160, 2.5, -27, 'usbboard', S24, { group: 'board', conf: 'approx' }),
  { id: 'usbboard', kind: 'component', group: 'board', ...SERVICE, blockedBy: ['cover', 'hinge_l1', 'hinge_l2', 'hinge_l3'], safety: 'isolated',
    name: L('Placa USB / LAN / microSD', 'USB / LAN / microSD board', 'Carte USB / LAN / microSD'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 7, smd: 46, outline: [[-175, -108], [-146, -108], [-146, -22], [-175, -22]],
      features: [{ type: 'port', x: -167, z: -83, w: 16, h: 5.2, d: 20, sub: 'port:rj45' }, { type: 'port', x: -168, z: -58, w: 14, h: 5.2, d: 13, sub: 'port:usba2' }, { type: 'port', x: -167, z: -38, w: 14, h: 1.6, d: 12, sub: 'port:microsd' },
        { type: 'socket', x: -160, z: -100, w: 22, h: 2.2, d: 4, sub: 'wwan' }, { type: 'connBlack', x: -150, z: -27, w: 4, h: 1.2, d: 9 }] },
    info: 'usbboard', conf: 'confirmed', src: ['mm', 'pl', 'st'] },
  ...MB_SCREWS.map(([x, z], i) => screw(`mb_s${i + 1}`, n('Parafuso da placa-mãe', 'System board screw', 'Vis de la carte mère', i + 1), x, 2.5, z, 'board', S24, { group: 'board', conf: 'approx' })),
  { id: 'board', kind: 'component', group: 'board', ...SERVICE, blockedBy: ['cover'], safety: 'isolated', bench: 'back',
    name: L('Placa-mãe (FMERSY)', 'System board (FMERSY)', 'Carte mère (FMERSY)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 42, smd: 300, outline: [[-20, -94], [175, -94], [175, 22], [-140, 22], [-140, -26], [-20, -26]],
      keepouts: [{ x: 30, z: -53, w: 50, d: 40 }, { x: 100, z: -43, w: 76, d: 70 }, { x: 140, z: 8, w: 24, d: 28 }, { x: -100, z: -8, w: 24, d: 34 }],
      features: [
        { type: 'socket', x: 100, z: -77.5, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' }, { type: 'socket', x: 100, z: -41.5, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' },
        { type: 'socket', x: 140, z: -4.5, w: 24, h: 2.6, d: 5, sub: 'm2-socket' }, { type: 'socket', x: -100, z: -24, w: 24, h: 2.4, d: 4, sub: 'm2e-socket' },
        { type: 'port', x: 169, z: -80, w: 10, h: 3.2, d: 9, sub: 'port:tb1' }, { type: 'port', x: 169, z: -66, w: 10, h: 3.2, d: 9, sub: 'port:tb2' },
        { type: 'port', x: 168, z: -46, w: 12, h: 5.2, d: 15, sub: 'port:hdmi' }, { type: 'port', x: 168, z: -24, w: 13, h: 5.2, d: 13.5, sub: 'port:usba1' }, { type: 'connBlack', x: 169, z: -6, w: 11, h: 5, d: 6.5, sub: 'port:audio' },
        { type: 'connBlack', x: -14, z: 18, w: 22, h: 1.0, d: 4.5 }, { type: 'conn', x: 14, z: 16, w: 10, h: 1.0, d: 3.6 }, { type: 'conn', x: 45, z: 16, w: 27, h: 1.0, d: 3.6 }, { type: 'conn', x: 72, z: 16, w: 8.5, h: 0.9, d: 3.4 }, { type: 'conn', x: 106, z: 16, w: 7.5, h: 0.9, d: 3.4 },
        { type: 'conn', x: 100, z: -89, w: 24, h: 0.9, d: 4.4 }, { type: 'conn', x: 140, z: -89, w: 10.5, h: 0.9, d: 3.8 }, { type: 'conn', x: -13, z: -86, w: 7.5, h: 0.9, d: 3.4 }, { type: 'conn', x: -13, z: -40, w: 7.5, h: 0.9, d: 3.4 },
        { type: 'conn', x: -132, z: -12, w: 4, h: 1.0, d: 15 }, { type: 'conn', x: -132, z: 8, w: 4, h: 1.0, d: 11 },
        { type: 'chip', x: 62, z: 0, w: 10, h: 1.0, d: 10, sub: 'ec' }, { type: 'chip', x: -60, z: -2, w: 12, h: 1.0, d: 12 }, { type: 'chip', x: 150, z: -30, w: 7, h: 0.9, d: 7 },
        { type: 'coil', x: -4, z: -84, w: 7, h: 3, d: 7 }, { type: 'coil', x: 6, z: -84, w: 7, h: 3, d: 7 }, { type: 'coil', x: 62, z: -84, w: 7, h: 3, d: 7 }, { type: 'coil', x: 52, z: -84, w: 7, h: 3, d: 7 },
      ] },
    motion: { type: 'lift', lift: 34 }, info: 'board', conf: 'confirmed', src: ['mm', 'st', 'pl'] },
  { id: 'cpu', kind: 'soldered', soldered: true, group: 'board', ...SERVICE, host: 'board', blockedBy: ['cover', 'heatsink'],
    name: L('Processador + PCH (BGA soldado)', 'Processor + PCH (soldered BGA)', 'Processeur + PCH (BGA soudé)'),
    pos: [30, 1.0, -53], geo: { type: 'cpuPackage', w: 46.5, d: 25, dies: [{ x: -9, z: 0, w: 12.5, d: 10.5 }, { x: 12, z: 0, w: 8.5, d: 8.5 }] },
    info: 'cpu', conf: 'confirmed', src: ['mm', 'intel'] },
];

export const system = {
  isolation: { connector: 'batt_conn', battery: 'battery' },
  chargePort: 'dcin',
  ramMaxSpeed: 3200,
  ramOfficialMaxGB: 32,
  roles: {
    frame: 'topcover', cover: 'cover', board: 'board', cpu: 'cpu',
    battery: 'battery', battConn: 'batt_conn', dcin: 'dcjack', dcinConn: 'dc_conn',
    fans: [{ part: 'fans', conn: 'fan_conn1', rotor: 0 }, { part: 'fans', conn: 'fan_conn2', rotor: 1 }], heatsink: 'heatsink',
    ram: [{ part: 'ram1', latches: ['ram1_la', 'ram1_lb'] }, { part: 'ram2', latches: ['ram2_la', 'ram2_lb'] }],
    storage: [{ part: 'ssd', screw: 'ssd_screw' }],
    wlan: 'wlan', antennas: ['ant_main', 'ant_aux'],
    display: 'display', displayConn: 'lcd_conn', keyboardConn: 'kb_conn', backlightConn: 'kbl_conn',
    touchpad: 'touchpad', touchpadConn: 'tp_conn',
    speakers: [{ part: 'speakers', conn: 'spk_conn' }],
    ioBoard: { part: 'usbboard', conns: ['usb_cable1', 'usb_cable2'] },
  },
};
