// Microsoft Surface Laptop 3 and 4, 13.5" (models 1867 / 1868 and 1950 / 1951 / 1958 / 1959) — geometry, parts,
// fasteners and dependencies. Microsoft publishes ONE service guide and ONE parts list for both generations: the
// chassis, fasteners, service parts and order are the same. What differs per model (battery data, Wi-Fi label,
// fitted rSSD, serial label) is passed to buildSurfaceLaptop135() by the model file.
//
// The service ORDER, fasteners and rules come from Microsoft's official service guide for Surface Laptop 3 and 4
// ("component disassembly and reassembly", source `sg`) and its parts list (source `parts`):
//   feet (adhesive, single use) → 4 Torx Plus 5IP screws under them → device upright, lid open → lift the
//   keyboard deck ("C-cover", held by magnets) no more than 45° from the edge nearest the display → disconnect
//   its flex cable → remove the deck → remove the rSSD (1 screw) — this ALSO disconnects the battery from every
//   logic component → display: left Wi-Fi antenna, 2 RF baffles, 2 RF shields, 4 display flex cables,
//   2 inner hinge screws, 4 outer hinge screws.
// Only feet, C-cover, rSSD and display are official service parts. Battery, mainboard, cooling and speakers are
// shown but NOT removable: Microsoft publishes no procedure or spare for them.
//
// Coordinate frames (millimetres):
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : upside-down (only the feet and the deck screws live here). service x = -top x; service y = FOOT_H - top y.
// Positions of internal parts were read from the guide's line drawings (top view) and are APPROXIMATIONS, not CAD data.
import { L } from '../../i18n/index.js';

const W = 308; const D = 223; const H = 14.5;          // [dim] 308 × 223 × 14.5 mm
const BASE_H = 9.6; const LID_T = H - BASE_H;          // base / lid split: approximation
const FOOT_H = 0.9;                                    // feet thickness: approximation
const CT = 1.2;                                        // keyboard-deck thickness: approximation
const FLOOR = FOOT_H + 1.0;                            // inner floor of the bottom shell
const BOARD_Y = FLOOR; const ON_BOARD = BOARD_Y + 1.0;
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const WALL_BOTTOM = FLOOR; const DECK_T = CT;
const PORT_Y = (WALL_BOTTOM + BASE_H - DECK_T) / 2 + 0.3;
const PIVOT_Z = D / 2 - 0.3;                           // the deck tilts about its front edge
const DEG45 = Math.PI / 4;

const P = 18.2; // key pitch (approximation)
const k = (label, units = 1, opts = {}) => [label, units, opts];
const keyboard = {
  well: { x: 0, z: -38, w: 276, d: 104 }, x0: -136.5, pitch: P, pitchZ: 18.2, gap: 2.4, keyH: 1.2, keyRise: 0.2, noLed: true,
  rows: [
    { z: -83.4, h: 11, keys: [k('Esc'), ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map((f) => k(f)), k('Del'), k('⏻', 1, { code: 'Power' })] },
    { z: -67.8, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('Backspace', 2)] },
    { z: -49.6, keys: [k('Tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\', 1.5)] },
    { z: -31.4, keys: [k('Caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('Enter', 2.25)] },
    { z: -13.2, keys: [k('Shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('Shift', 2.75, { code: 'ShiftR' })] },
    { z: 5, keys: [k('Ctrl', 1, { code: 'CtrlL' }), k('Fn'), k('Win'), k('Alt', 1, { code: 'AltL' }), k('', 5.5, { code: 'Space' }), k('Alt', 1, { code: 'AltR' }), k('Ctrl', 1, { code: 'CtrlR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1.5, { code: 'UpDown' }), k('→', 1, { code: 'Right' })] },
  ],
};

export const geometry = {
  chassis: { w: W, d: D, r: 8, totalH: H, baseH: BASE_H, wallBottom: WALL_BOTTOM, deckT: DECK_T, ceilingY: FOOT_H, color: 0x24262a },
  keyboard,
  touchpad: { x: 0, z: 63, w: 115, d: 76 },
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (112 * Math.PI) / 180, maxAngleDeg: 135,
    screen: { w: 285.3, h: 190.2, dz: 4 }, camInset: 7, mics: [],
    hinges: [-118, 118], hingeLen: 22, bracketY: (BASE_H - CT - 1.5) - AXIS_Y,
    logo: { squares: 7, x: 0, z: 0 },
  },
  // [feat] sides and back-to-front order; exact z positions are approximations.
  ports: [
    { id: 'usba', side: 'left', type: 'usba', z: -62, name: L('USB-A', 'USB-A', 'USB-A') },
    { id: 'usbc', side: 'left', type: 'usbc', z: -44, name: L('USB-C (dados, vídeo e carga; sem Thunderbolt)', 'USB-C (data, video and charging; no Thunderbolt)', 'USB-C (données, vidéo et charge ; sans Thunderbolt)') },
    { id: 'audio', side: 'left', type: 'audio', z: -30, name: L('Fone de ouvido 3,5 mm', '3.5 mm headphone jack', 'Prise casque 3,5 mm') },
    { id: 'sc', side: 'right', type: 'surface', z: -52, name: L('Surface Connect (carga e dock)', 'Surface Connect (charging and dock)', 'Surface Connect (charge et dock)') },
  ],
};

// ---------- helpers ----------
const TOP = { frame: 'top', access: 'top' };
const BOTTOM = { frame: 'service', access: 'bottom' };
const T5 = { name: 'Torx Plus 5IP', head: 3.2, len: 3 };
const T6 = { name: 'Torx Plus 6IP', head: 3.6, len: 3.4 };
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const TILT = (rad) => [-rad, 0, 0];
const screw = (id, name, frame, x, y, z, retains, spec, extra = {}) => ({
  id, kind: 'screw', group: 'fastener', name, ...frame, pos: [x, y, z], retains,
  geo: { type: 'screw', head: spec.head, len: spec.len, black: true }, motion: { type: 'unscrew', rise: 6, turns: 4 },
  spec: spec.name, conf: 'confirmed', src: ['sg'], ...extra,
});

// Feet (top-frame x, z). Count, adhesive and "front feet have 3 posts" are from the guide; positions are approximations.
const FEET = [{ x: -112, z: 96, front: true }, { x: 112, z: 96, front: true }, { x: -112, z: -98 }, { x: 112, z: -98 }];
const footName = (f, i) => L(`Pé ${f.front ? 'dianteiro' : 'traseiro'} ${i < 2 ? (f.x < 0 ? 'esquerdo' : 'direito') : (f.x < 0 ? 'esquerdo' : 'direito')}`,
  `${f.front ? 'Front' : 'Rear'} ${f.x < 0 ? 'left' : 'right'} foot`, `Pied ${f.front ? 'avant' : 'arrière'} ${f.x < 0 ? 'gauche' : 'droit'}`);

// Display flex cables (4) under two RF shields along the hinge edge; positions are approximations.
const DFPC = [[-32, 'shield_l'], [-16, 'shield_l'], [16, 'shield_r'], [32, 'shield_r']];
const INNER_HINGE = [-104, 104];
const OUTER_HINGE = [-132, -120, 120, 132];

/**
 * opts: { label, battery: { name, lines, src }, rssdShape, wlanLabel }
 */
export function buildSurfaceLaptop135(opts) {
const parts = [
  // ===== enclosure =====
  { id: 'bucket', kind: 'frame', fixed: true, group: 'enclosure', frame: 'top', pos: [0, 0, 0],
    geo: { type: 'bucket', floorY: FOOT_H, floorT: 1.0, wallT: 1.6, wallTop: BASE_H - CT, portY: PORT_Y,
      ribs: [{ x: 0, z: 98, w: 240, h: 1.0, d: 9 }],
      labels: [{ x: 0, z: -96, w: 70, d: 5, text: `${opts.label} · S/N` }] },
    name: L('Carcaça inferior (com portas)', 'Bottom enclosure (with ports)', 'Coque inférieure (avec ports)'), info: 'bucket', conf: 'confirmed', src: ['sg'] },
  ...FEET.map((f, i) => ({
    id: `foot${i + 1}`, kind: 'component', group: 'enclosure', ...BOTTOM, consumable: true, bench: 'left',
    name: footName(f, i), pos: [-f.x, 0, f.z], geo: { type: 'foot', w: f.front ? 46 : 40, h: FOOT_H, d: 7, posts: f.front ? [-14, 0, 14] : [] },
    motion: { type: 'lift', lift: 18 }, info: 'feet', conf: 'approx', src: ['sg'],
  })),
  ...FEET.map((f, i) => screw(`cs${i + 1}`, n('Parafuso do teclado (sob o pé)', 'Keyboard deck screw (under foot)', 'Vis du clavier (sous le pied)', i + 1), BOTTOM,
    -f.x, -0.6, f.z, 'ccover', T5, { group: 'enclosure', blockedBy: [`foot${i + 1}`], safety: 'off', consumable: true, conf: 'confirmed' })),
  { id: 'cc_lift', kind: 'latch', group: 'enclosure', ...TOP, lidOpen: true, retains: 'ccover', follows: 'ccover', safety: 'off',
    requiresOut: FEET.map((_, i) => `cs${i + 1}`),
    name: L('Ímãs do teclado (levantar até 45°)', 'Keyboard deck magnets (lift to 45° max)', 'Aimants du clavier (soulever à 45° max)'),
    pos: [0, BASE_H, -100], geo: { type: 'suction', r: 9 }, showWhenLidOpen: true,
    outPose: { pos: [0, (PIVOT_Z + 100) * Math.sin(DEG45), (PIVOT_Z + 100) * (1 - Math.cos(DEG45))], rot: [DEG45, 0, 0] },
    info: 'cclift', conf: 'confirmed', src: ['sg'] },
  { id: 'cc_fpc', kind: 'connector', group: 'input', ...TOP, connects: ['ccover', 'board'], retains: 'ccover', blockedBy: ['cc_lift'], safety: 'off', follows: 'ccover',
    name: L('Cabo flex do teclado / touchpad', 'Keyboard / touchpad flex cable', 'Nappe clavier / pavé tactile'),
    pos: [-55, ON_BOARD + 0.2, -24], geo: { type: 'ribbon', w: 14, to: [0, 0, 16] }, outPose: { pos: [0, 2.2, 2], rot: [-0.45, 0, 0] },
    info: 'ccfpc', conf: 'confirmed', src: ['sg'] },
  { id: 'ccover', kind: 'panel', group: 'enclosure', ...TOP, lidOpen: true, safety: 'off', seatLatch: ['cc_lift'], bench: 'back',
    name: L('Conjunto do teclado (C-cover)', 'Keyboard assembly (C-cover)', 'Ensemble clavier (C-cover)'),
    pos: [0, BASE_H - CT, PIVOT_Z],
    geo: { type: 'cCover', t: CT, pivotZ: PIVOT_Z,
      steels: [{ x: -120, z: -104, w: 30, d: 4 }, { x: 120, z: -104, w: 30, d: 4 }, { x: 0, z: 106, w: 200, d: 3 }],
      posts: [{ x: -80, z: 106 }, { x: 0, z: 106 }, { x: 80, z: 106 }] },
    poses: [{ when: [['cc_lift', 'out']], rot: [DEG45, 0, 0] }], motion: { type: 'lift', lift: 40 },
    fit: [{ id: 'rssd', part: 'rssd', when: [['rssd', 'in'], ['rssd_screw', 'out']] }],
    info: 'ccover', conf: 'confirmed', src: ['sg', 'parts'] },

  // ===== storage (also the battery isolation point) =====
  screw('rssd_screw', L('Parafuso do rSSD', 'rSSD screw', 'Vis du rSSD'), TOP, -101, ON_BOARD + 2.0, -17.5, 'rssd', T5, { group: 'storage', blockedBy: ['ccover'], safety: 'off', src: ['sg', 'parts'] }),
  { id: 'rssd', kind: 'component', group: 'storage', ...TOP, host: 'board', blockedBy: ['ccover'], safety: 'off',
    name: L('rSSD M.2 2230 (desconecta a bateria)', 'rSSD M.2 2230 (disconnects the battery)', 'rSSD M.2 2230 (déconnecte la batterie)'),
    pos: [-101, ON_BOARD + 1.2, -47], geo: { type: 'm2ssd' }, slot: { type: 'rssd', forms: ['m2-2230-m'], shape: opts.rssdShape },
    poses: [{ when: [['rssd_screw', 'out']], rot: TILT(0.26) }], motion: { type: 'slide', dir: [0, 0.27, 0.96], dist: 14 }, bench: 'right',
    info: 'rssd', conf: 'confirmed', src: ['sg', 'parts'] },

  // ===== display =====
  { id: 'ant_l', kind: 'connector', group: 'wireless', ...TOP, connects: ['display', 'board'], blockedBy: ['ccover'], safety: 'isolated', follows: 'display',
    name: L('Cabo da antena Wi-Fi esquerda', 'Left Wi-Fi antenna cable', 'Câble d’antenne Wi-Fi gauche'),
    pos: [-125, ON_BOARD, -108], geo: { type: 'antenna', color: 'black', tipY: 1.6, path: [[0, 0], [1, 9], [3, 18], [4, 22]] }, outPose: { pos: [0, 2.4, 0], rot: [0, 0.08, 0] },
    info: 'antenna', conf: 'confirmed', src: ['sg'] },
  ...[['l', -24], ['r', 24]].map(([s, x]) => ({
    id: `baffle_${s}`, kind: 'component', group: 'display', ...TOP, blockedBy: ['ccover'], safety: 'isolated', consumable: true, bench: 'right',
    name: s === 'l' ? L('Baffle RF esquerdo', 'Left RF baffle', 'Déflecteur RF gauche') : L('Baffle RF direito', 'Right RF baffle', 'Déflecteur RF droit'),
    pos: [x, ON_BOARD + 2.0, -89], geo: { type: 'box', w: 42, h: 0.6, d: 15, mat: 'rubber', r: 0.2 }, motion: { type: 'lift', lift: 16 },
    info: 'rf', conf: 'confirmed', src: ['sg'] })),
  ...[['l', -24], ['r', 24]].map(([s, x]) => ({
    id: `shield_${s}`, kind: 'component', group: 'display', ...TOP, blockedBy: ['ccover', `baffle_${s}`], safety: 'isolated', consumable: true, bench: 'right',
    name: s === 'l' ? L('Blindagem RF esquerda', 'Left RF shield', 'Blindage RF gauche') : L('Blindagem RF direita', 'Right RF shield', 'Blindage RF droit'),
    pos: [x, ON_BOARD, -89], geo: { type: 'box', w: 40, h: 2.0, d: 13, mat: 'steel', r: 0.3 }, motion: { type: 'lift', lift: 14 },
    info: 'rf', conf: 'confirmed', src: ['sg'] })),
  ...DFPC.map(([x, sh], i) => ({
    id: `dfpc${i + 1}`, kind: 'connector', group: 'display', ...TOP, connects: ['display', 'board'], blockedBy: ['ccover', sh], safety: 'isolated', follows: 'display',
    name: n('Cabo flex da tela', 'Display flex cable', 'Nappe d’écran', i + 1),
    pos: [x, ON_BOARD + 0.2, -86], geo: { type: 'ribbon', w: 10, to: [0, 0, -20] }, outPose: { pos: [0, 1.8, -2], rot: [0.45, 0, 0] },
    info: 'dfpc', conf: 'confirmed', src: ['sg'] })),
  ...INNER_HINGE.map((x, i) => screw(`hinge_i${i + 1}`, n('Parafuso interno da dobradiça', 'Inner hinge screw', 'Vis intérieure de charnière', i + 1), TOP,
    x, BASE_H - CT - 1.4, -101, 'display', T6, { group: 'display', blockedBy: ['ccover'], safety: 'isolated', consumable: true })),
  ...OUTER_HINGE.map((x, i) => screw(`hinge_o${i + 1}`, n('Parafuso externo da dobradiça', 'Outer hinge screw', 'Vis extérieure de charnière', i + 1), TOP,
    x, BASE_H - CT - 1.4, -104, 'display', T6, { group: 'display', blockedBy: ['ccover'], requiresOut: ['hinge_i1', 'hinge_i2'], lidOpen: true, safety: 'isolated', consumable: true })),
  { id: 'display', kind: 'assembly', group: 'display', ...TOP, lidOpen: true, blockedBy: ['ccover'], safety: 'isolated', bench: 'back',
    name: L('Conjunto da tela (AB-cover)', 'Display assembly (AB-cover)', 'Ensemble écran (AB-cover)'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 60 },
    info: 'display', conf: 'confirmed', src: ['sg', 'parts'] },

  // ===== not service parts (shown, explained, never removed) =====
  { id: 'battery', kind: 'component', fixed: true, nonService: true, group: 'power', ...TOP, blockedBy: ['ccover'],
    name: opts.battery.name,
    pos: [0, FLOOR, 41.5], geo: { type: 'battery', w: 266, d: 86, h: 4.2, cells: 3, label: opts.battery.lines },
    info: 'battery', conf: 'confirmed', src: opts.battery.src },
  { id: 'board', kind: 'component', fixed: true, nonService: true, group: 'board', ...TOP, blockedBy: ['ccover'],
    name: L('Placa-mãe (não é peça de serviço)', 'Mainboard (not a service part)', 'Carte mère (pas une pièce de service)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 11, smd: 160,
      outline: [[-124, -96], [110, -96], [110, -4], [-112, -4], [-112, -56], [-124, -56]],
      keepouts: [{ x: -4, z: -50, w: 34, d: 28 }, { x: -101, z: -32, w: 26, d: 32 }, { x: 98, z: -69, w: 40, d: 40 }],
      features: [
        { type: 'shield', x: -86, z: -67, w: 50, d: 34, h: 1.4 }, { type: 'shield', x: 58, z: -26, w: 30, d: 38, h: 1.4 },
        { type: 'metal', x: -68, z: -12, w: 30, d: 14, h: 0.6 },
        { type: 'socket', x: -101, z: -48.5, w: 24, h: 2.2, d: 4, sub: 'm2-socket' },
        { type: 'conn', x: -55, z: -24, w: 16, h: 0.9, d: 3.4 }, { type: 'gold', x: -121, z: -86, w: 2.6, h: 0.8, d: 2.6 },
        ...DFPC.map(([x]) => ({ type: 'conn', x, z: -86, w: 11, h: 0.9, d: 3.2 })),
      ] },
    info: 'board', conf: 'confirmed', src: ['sg'] },
  { id: 'cpu', kind: 'soldered', soldered: true, group: 'board', ...TOP, host: 'board', blockedBy: ['ccover', 'heatsink'],
    name: L('Processador (BGA soldado)', 'Processor (soldered BGA)', 'Processeur (BGA soudé)'),
    pos: [-4, 1.0, -50], geo: { type: 'cpuPackage', w: 30, d: 22, dies: [{ x: -4, z: 0, w: 12, d: 9 }, { x: 8, z: 0, w: 6, d: 6 }] },
    info: 'cpu', conf: 'confirmed', src: ['feat'] },
  { id: 'ram', kind: 'soldered', soldered: true, group: 'memory', ...TOP, host: 'board', blockedBy: ['ccover'],
    name: L('Memória LPDDR4x (soldada)', 'LPDDR4x memory (soldered)', 'Mémoire LPDDR4x (soudée)'),
    pos: [-30, 1.0, -30], geo: { type: 'box', w: 14, h: 1.0, d: 12, mat: 'chip', r: 0.2 },
    info: 'ram', conf: 'confirmed', src: ['sg'] },
  { id: 'heatsink', kind: 'component', fixed: true, nonService: true, group: 'cooling', ...TOP, blockedBy: ['ccover'], thermalInterface: true,
    name: L('Heat pipe e aletas (não é peça de serviço)', 'Heat pipe and fins (not a service part)', 'Caloduc et ailettes (pas une pièce de service)'),
    pos: [0, ON_BOARD + 1.6, 0], geo: { type: 'heatsink', plate: { x: -4, z: -50, w: 32, d: 26 },
      pipes: [{ w: 6, pts: [[-4, -50], [40, -62], [76, -90], [122, -92]] }],
      fins: { x: 104, z: -93, w: 38, d: 7, h: 4, y0: -1.4, count: 24, axis: 'x' } },
    info: 'cooling', conf: 'approx', src: ['sg'] },
  { id: 'fan', kind: 'component', fixed: true, nonService: true, group: 'cooling', ...TOP, blockedBy: ['ccover'],
    name: L('Ventilador (não é peça de serviço)', 'Fan (not a service part)', 'Ventilateur (pas une pièce de service)'),
    pos: [98, ON_BOARD + 0.3, -69], geo: { type: 'fan', r: 16, h: 4.4, outletAngle: Math.PI },
    info: 'cooling', conf: 'approx', src: ['sg'] },
  { id: 'speakers', kind: 'component', fixed: true, nonService: true, group: 'audio', ...TOP, blockedBy: ['ccover'],
    name: L('Alto-falantes (não são peça de serviço)', 'Speakers (not a service part)', 'Haut-parleurs (pas une pièce de service)'),
    pos: [0, FLOOR, 0], geo: { type: 'speakerSet', w: 23, d: 44, h: 4, units: [{ x: -125.5, z: -32 }, { x: 121.5, z: -30.5 }] },
    info: 'speakers', conf: 'approx', src: ['sg'] },
];

const system = {
  // The rSSD is the isolation point: removing it disconnects the battery from all logic (official guide).
  // The guide does not say the clock is reset, so the simulator does not claim it (rtcLoss: false).
  isolation: { connector: 'rssd', battery: 'battery', rtcLoss: false },
  chargePort: 'sc',
  ramSoldered: true,
  ramType: 'LPDDR4x',
  ramMaxSpeed: null,
  ramOfficialMaxGB: null,
  roles: {
    frame: 'bucket', keys: 'ccover', cover: 'ccover', board: 'board', cpu: 'cpu',
    battery: 'battery', battConn: null, powerGate: ['rssd'],
    fans: [{ part: 'fan', conn: null, rotor: 0 }], heatsink: 'heatsink',
    ram: [],
    storage: [{ part: 'rssd', screw: 'rssd_screw' }],
    wlanBuiltIn: opts.wlanLabel, antennas: ['ant_l'],
    display: 'display', displayConns: DFPC.map((_, i) => `dfpc${i + 1}`), keyboardConn: 'cc_fpc',
    touchpad: 'ccover', touchpadConn: 'cc_fpc',
    speakers: [{ part: 'speakers' }],
  },
};
return { parts, system };
}
