// HP ProBook 440 14 inch G11 (2024) — geometry, parts, fasteners, connectors and dependencies.
//
// Service ORDER, prerequisites, screw sizes and counts and the system-board cable list come from HP's Maintenance and
// Service Guide (first edition, April 2024, document N81605-001, source `msg`). The guide is paraphrased, never copied,
// and every part links it. HP splits the work into customer self-repair parts (bottom cover, memory, WLAN, WWAN, SSD)
// and parts for authorized service providers (everything else): the simulator shows the order and says so.
//   bottom cover (5 captive screws, pry from near the hinges) → battery cable is the isolation point
//   memory shield → 2 SO-DIMM · WLAN (antenna protector, 2 antennas, 1 × M2.0×3.0) · SSD (M2.0×2.5 + M2.0×4.0)
//   battery (cable, 2 rotating latches) · speakers (4 × M2.0×2.0, cable in clips and tape) · fan (cable, display cable
//   clip, 3 × M2.0×4.0) · heat sink (4 captive screws, in order) · fingerprint board (battery out, right speaker lifted,
//   bracket 2 × M2.0×2.5) · I/O board (battery and fan out, 5 screws on WLAN-only models, network jack door)
//   SSD board · touchpad (battery out, speaker cable moved, conductive tape, 4 × M2.0×2.0 + 3 × M1.6×2.0)
//   system board (battery and fan out, 8 cables, 3 × M2.0×1.8 + 3 × M2.0×4.0, plastic I/O bracket; heat sink may stay)
//   display (antennas, display cable, hinge clip, 6 × M2.5×4.0) · top cover with keyboard is what remains.
// Options the reference configurations do not carry (WWAN module and board, nano-SIM, discrete graphics, the metal
// bottom cover's SSD cover, the display's inner parts) are not modelled; the notes list them.
//
// Coordinate frames (millimetres), as in the other models:
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : upside-down. service x = -top x; service y = CEILING - top y.
// Positions and outlines of ALL internal parts are approximations: the guide's drawings were not measured and there is
// no CAD data. Only the order, the fasteners and the connectors are the guide's.
import { L } from '../../i18n/index.js';

const W = 318.6; const D = 224.4; const H = 17.0;        // [msg] 318.6 × 224.4 mm; height 10.9 front, 17.0 rear
const BASE_H = 12.2; const LID_T = H - BASE_H;           // base / lid split: approximation
const CEILING = BASE_H - 3.4;                            // underside of the keyboard deck (top y)
const COVER_T = 1.0; const COVER_INNER = CEILING - 1.3;  // bottom cover: inner face (service y)
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const BOARD_Y = 0.5; const ON_BOARD = BOARD_Y + 1.0;     // service y of the system board underside / component side
const PI = Math.PI;
const sv = (x, z) => [-x, z];                            // top (x, z) → service (x, z)
const at = (x, y, z) => { const [sx, sz] = sv(x, z); return [sx, y, sz]; };
const TILT = (rad) => [-rad, 0, 0];

// Keyboard: the guide names an action-key row, esc, fn, Windows and Copilot keys; the layout itself is approximate.
const P = 18.7;
const k = (label, units = 1, opts = {}) => [label, units, opts];
const FN = 15 / 14;
const keyboard = {
  well: { x: 0, z: -46, w: 284, d: 110 }, x0: -140.3, pitch: P, pitchZ: 17.8, gap: 2.4, noLed: true,
  rows: [
    { z: -92, h: 10, keys: [k('esc', FN), ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map((f) => k(f, FN)), k('del', FN)] },
    { z: -76, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('Backspace', 2)] },
    { z: -58, keys: [k('Tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\', 1.5)] },
    { z: -40, keys: [k('Caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('Enter', 2.25)] },
    { z: -22, keys: [k('Shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('Shift', 2.75, { code: 'ShiftR' })] },
    { z: -4, keys: [k('ctrl', 1, { code: 'CtrlL' }), k('fn'), k('Win'), k('alt', 1, { code: 'AltL' }), k('', 5, { code: 'Space' }), k('alt', 1, { code: 'AltR' }), k('Copilot'), k('ctrl', 1, { code: 'CtrlR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1, { code: 'UpDown' }), k('→', 1, { code: 'Right' })] },
  ],
};
const TP = { x: 0, z: 58, w: 120, d: 74 };                // touchpad: size and position approximate

export const geometry = {
  chassis: { w: W, d: D, r: 6, totalH: H, baseH: BASE_H, wallBottom: CEILING - COVER_INNER + 1.2, deckT: 1.1, ceilingY: CEILING, color: 0x9ea3a8, metal: 0.5, rough: 0.45 },
  keyboard,
  touchpad: TP,
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (110 * PI) / 180, maxAngleDeg: 180,
    screen: { w: 301.6, h: 188.5, dz: 6 }, camInset: 7, mics: [-14, 14],      // 14" 16:10: active area computed, approximate
    hinges: [-112, 112], hingeLen: 32, bracketY: (CEILING - 2.0) - AXIS_Y,
  },
  // [msg] side views. Left: HDMI, USB-A with Sleep and Charge, USB-C, power light, audio jack (the product table lists
  // two USB-C ports on the left; the side-view table draws one). Right: (SIM), USB-A, RJ-45, security slot.
  // Exact z values are approximations. The optional nano-SIM slot is left out.
  ports: [
    { id: 'hdmi', side: 'left', type: 'hdmi', z: -74, name: L('HDMI 2.1', 'HDMI 2.1', 'HDMI 2.1') },
    { id: 'usbal', side: 'left', type: 'usba', z: -54, name: L('USB-A 5 Gbps com HP Sleep and Charge', 'USB-A 5 Gbps with HP Sleep and Charge', 'USB-A 5 Gbit/s avec HP Sleep and Charge') },
    { id: 'usbc1', side: 'left', type: 'usbc', z: -38, name: L('USB-C (carga, DisplayPort 1.4, dados)', 'USB-C (charging, DisplayPort 1.4, data)', 'USB-C (charge, DisplayPort 1.4, données)') },
    { id: 'usbc2', side: 'left', type: 'usbc', z: -26, name: L('USB-C (carga, DisplayPort 1.4, dados)', 'USB-C (charging, DisplayPort 1.4, data)', 'USB-C (charge, DisplayPort 1.4, données)') },
    { id: 'audio', side: 'left', type: 'audio', z: -4, name: L('Áudio combinado (fone / microfone)', 'Audio combo jack (headphone / microphone)', 'Prise audio combinée (casque / micro)') },
    { id: 'usbar', side: 'right', type: 'usba', z: -24, name: L('USB-A 5 Gbps', 'USB-A 5 Gbps', 'USB-A 5 Gbit/s') },
    { id: 'rj45', side: 'right', type: 'rj45', z: -50, dy: -0.4, name: L('Rede RJ-45 (10/100/1000)', 'RJ-45 network jack (10/100/1000)', 'Prise réseau RJ-45 (10/100/1000)') },
    { id: 'lock', side: 'right', type: 'lock', z: -76, name: L('Trava de segurança (Nano)', 'Security cable slot (Nano)', 'Fente antivol (Nano)') },
  ],
};

// ---------- helpers ----------
const SV = { frame: 'service', access: 'bottom' };
const IN = { blockedBy: ['cover'], safety: 'isolated' };
const scr = (name, head, len, black = true) => ({ name, head, len, black });
const CAPTIVE = scr('Phillips cativo / captive', 4.4, 3.5);  // the guide gives no size for captive screws
const M16x2 = scr('M1.6×2.0', 3.0, 2);
const M2x18 = scr('M2.0×1.8', 3.4, 1.8);
const M2x2 = scr('M2.0×2.0', 3.4, 2);
const M2x25 = scr('M2.0×2.5', 3.6, 2.5);
const M2x3 = scr('M2.0×3.0', 3.6, 3);
const M2x4 = scr('M2.0×4.0', 3.6, 4);
const M25x4 = scr('M2.5×4.0', 4.4, 4);
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const screw = (id, name, x, y, z, retains, spec, extra = {}) => ({
  id, kind: 'screw', group: 'board', name, ...SV, pos: at(x, y, z), retains, ...IN,
  geo: { type: 'screw', head: spec.head, len: spec.len, black: spec.black }, motion: { type: 'unscrew', rise: 6, turns: 4 },
  spec: spec.name, conf: 'confirmed', src: ['msg'], ...extra,   // count and size: guide; position: approximation
});
const screws = (prefix, pts, retains, spec, name, extra = {}) => pts.map(([x, z], i) => screw(`${prefix}${i + 1}`, n(...name, i + 1), x, ON_BOARD + 0.8, z, retains, spec, extra));
const cable = (id, name, x, z, w, connects, extra = {}) => ({
  id, kind: 'connector', group: extra.group || 'board', ...SV, ...IN, connects, name,
  pos: at(x, ON_BOARD, z), geo: extra.plug ? { type: 'plug', ...extra.plug } : { type: 'ribbon', w, to: extra.to || [0, -0.6, 10] },
  outPose: { pos: [0, 2, 0], rot: [0.5, 0, 0] }, info: extra.info, conf: extra.conf || 'confirmed', src: ['msg'], ...(extra.more || {}),
});

const COVER_SCREWS = [[-140, -100], [0, -102], [140, -100], [-120, 98], [120, 98]];
const CPU = { x: -12, z: -64 };
const FAN = { x: 92, z: -70 };
const HS_SCREWS = [[CPU.x - 20, CPU.z - 16], [CPU.x + 20, CPU.z - 16], [CPU.x + 20, CPU.z + 16], [CPU.x - 20, CPU.z + 16]];
const RAM_X = -78;
const SSD = { x: -126, z: -20 };
const WLAN = { x: 46, z: -16 };
const IO = { x: 132, z: -42 };
const BATT = { z: 64 };
const FPR = { x: 112, z: 30 };

// Memory: two SO-DIMM slots under a shield, each with two retention clips. Stacking them front/back is an approximation.
const ramSlot = (i, z) => {
  const id = `ram${i}`; const tag = i === 1 ? '1' : '2';
  const latch = (side, sx) => ({
    id: `${id}_l${side}`, kind: 'latch', group: 'memory', ...SV, retains: id, blockedBy: ['cover', 'ram_shield'], safety: 'isolated',
    name: L(`Presilha ${side.toUpperCase()} do slot ${tag}`, `Slot ${tag} retention clip ${side.toUpperCase()}`, `Clip ${side.toUpperCase()} de l’emplacement ${tag}`),
    pos: at(RAM_X + sx * 36.4, ON_BOARD + 1.6, z + 12), geo: { type: 'box', w: 2.2, h: 3.2, d: 11, mat: 'steel', r: 0.3 }, outPose: { pos: [-sx * 2.4, 0, 0] },
    conf: 'confirmed', src: ['msg'],
  });
  return [latch('a', -1), latch('b', 1), {
    id, kind: 'component', group: 'memory', ...SV, host: 'board', blockedBy: ['cover', 'ram_shield'], safety: 'isolated',
    name: L(`Memória DDR5 · slot ${tag}`, `DDR5 memory · slot ${tag}`, `Mémoire DDR5 · emplacement ${tag}`),
    pos: at(RAM_X, ON_BOARD + 2.0, z), geo: { type: 'sodimm' }, slot: { type: 'sodimm5', forms: ['ddr5-sodimm'], shape: 'ram-ddr5-8g-5600' },
    seatLatch: [`${id}_la`, `${id}_lb`], poses: [{ when: [[`${id}_la`, 'out'], [`${id}_lb`, 'out']], rot: TILT(0.78) }],
    motion: { type: 'slide', dir: [0, 0, 1], dist: 16 }, bench: 'right',
    info: 'ram', conf: 'confirmed', src: ['msg'],
  }];
};

export const parts = [
  // ===== enclosure: the top cover with keyboard is what remains at the end =====
  { id: 'topcover', kind: 'frame', fixed: true, group: 'enclosure', frame: 'top', pos: [0, 0, 0], geo: { type: 'topCover' },
    name: L('Carcaça superior com teclado', 'Top cover with keyboard', 'Coque supérieure avec clavier'),
    info: 'topcover', conf: 'confirmed', src: ['msg'] },

  // ===== bottom cover: 5 captive screws, then pry starting near the hinges =====
  ...COVER_SCREWS.map(([x, z], i) => screw(`cs${i + 1}`, n('Parafuso cativo da tampa inferior', 'Bottom cover captive screw', 'Vis imperdable du capot inférieur', i + 1),
    x, COVER_INNER + COVER_T, z, 'cover', CAPTIVE, { group: 'enclosure', blockedBy: [], safety: 'off', info: 'cover' })),
  { id: 'cover_pry', kind: 'latch', group: 'enclosure', ...SV, retains: 'cover', safety: 'off', follows: 'cover', requiresOut: COVER_SCREWS.map((_, i) => `cs${i + 1}`),
    name: L('Encaixes da tampa (soltar com ferramenta plástica, começando perto das dobradiças)', 'Cover edges (release with a nonmarking plastic tool, starting near the hinges)', 'Bords du capot (libérer avec un outil plastique, en commençant près des charnières)'),
    pos: at(0, COVER_INNER + COVER_T, -108), geo: { type: 'plectrum', w: 20, h: 0.8, d: 16, mat: 'pick' }, outPose: { pos: [0, 4, -4], rot: [-0.5, 0, 0] },
    info: 'cover', conf: 'confirmed', src: ['msg'] },
  { id: 'cover', kind: 'panel', group: 'enclosure', ...SV, pos: [0, COVER_INNER, 0], safety: 'off', bench: 'back',
    geo: { type: 'bottomCover', t: COVER_T, lip: 1.4,
      vents: [{ x: -FAN.x, z: FAN.z, w: 54, d: 38, count: 16 }, { x: 0, z: -100, w: 150, d: 8, count: 28 }],
      feet: [{ x: 0, z: -98, w: 250, h: 1.6, d: 6 }, { x: 0, z: 100, w: 250, h: 1.4, d: 5 }] },
    name: L('Tampa inferior', 'Bottom cover', 'Capot inférieur'),
    poses: [{ when: [['cover_pry', 'out']], pos: [0, 1.1, 0], rot: [-0.012, 0, 0] }], motion: { type: 'lift', lift: 44 },
    fit: [
      { id: 'ram1', part: 'ram1', when: [['ram1', 'in'], ['ram1_la', 'out'], ['ram1_lb', 'out']] },
      { id: 'ram2', part: 'ram2', when: [['ram2', 'in'], ['ram2_la', 'out'], ['ram2_lb', 'out']] },
    ],
    info: 'cover', conf: 'confirmed', src: ['msg'] },

  // ===== battery cable: the isolation point (every internal procedure starts by disconnecting it) =====
  { id: 'batt_conn', kind: 'connector', group: 'power', ...SV, connects: ['battery', 'board'], blockedBy: ['cover'], safety: 'off',
    name: L('Cabo da bateria (na placa-mãe)', 'Battery cable (at the system board)', 'Câble de batterie (sur la carte mère)'),
    pos: at(0, ON_BOARD, 24), geo: { type: 'plug', w: 16, d: 3.6, h: 1.8, color: 'black', wires: ['red', 'red', 'black', 'black', 'white', 'yellow'], to: [0, -0.4, 10] },
    outPose: { pos: [0, 2.4, 3.5], rot: [-0.25, 0, 0] }, info: 'battconn', conf: 'confirmed', src: ['msg'] },

  // ===== memory: shield, then two SO-DIMM =====
  { id: 'ram_shield', kind: 'component', group: 'memory', ...SV, ...IN, bench: 'right',
    name: L('Blindagem da memória', 'Memory shield', 'Blindage de la mémoire'),
    pos: at(RAM_X, ON_BOARD + 4.6, -58), geo: { type: 'box', w: 74, h: 0.3, d: 58, mat: 'shield', r: 1 }, motion: { type: 'lift', lift: 14 },
    info: 'ram', conf: 'confirmed', src: ['msg'] },
  ...ramSlot(1, -72),
  ...ramSlot(2, -44),

  // ===== M.2 2280 SSD (plastic-bottom-cover version: drive assembly with top shielding, 2 screws) =====
  screw('ssd_s1', L('Parafuso do conjunto do SSD (M2.0×2.5)', 'SSD drive-assembly screw (M2.0×2.5)', 'Vis de l’ensemble SSD (M2.0×2.5)'), SSD.x, ON_BOARD + 3.0, SSD.z + 40, 'ssd', M2x25, { group: 'storage', info: 'ssd' }),
  screw('ssd_s2', L('Parafuso do conjunto do SSD (M2.0×4.0)', 'SSD drive-assembly screw (M2.0×4.0)', 'Vis de l’ensemble SSD (M2.0×4.0)'), SSD.x + 10, ON_BOARD + 3.0, SSD.z + 40, 'ssd', M2x4, { group: 'storage', info: 'ssd' }),
  { id: 'ssd', kind: 'component', group: 'storage', ...SV, ...IN, host: 'board',
    name: L('SSD M.2 2280 NVMe com blindagem superior', 'M.2 2280 NVMe SSD with top shielding', 'SSD M.2 2280 NVMe avec blindage supérieur'),
    pos: at(SSD.x, ON_BOARD + 1.4, SSD.z), geo: { type: 'm2ssd' }, slot: { type: 'm2', forms: ['m2-2280-m', 'm2-2230-m'], shape: 'ssd-nvme-512' },
    motion: { type: 'slide', dir: [0, 0, -1], dist: 12 }, bench: 'right',
    info: 'ssd', conf: 'confirmed', src: ['msg'] },

  // ===== WLAN module: antenna protector, 2 antenna cables, 1 screw =====
  { id: 'wlan_prot', kind: 'component', group: 'wireless', ...SV, ...IN, bench: 'right',
    name: L('Protetor plástico das antenas', 'Plastic antenna protector', 'Protection plastique des antennes'),
    pos: at(WLAN.x, ON_BOARD + 3.2, WLAN.z + 6), geo: { type: 'box', w: 18, h: 0.2, d: 10, mat: 'mylar', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'wlan', conf: 'confirmed', src: ['msg'] },
  ...[['ant_main', L('Cabo de antena nº 1, branco (Main)', 'Antenna cable #1, white (Main)', 'Câble d’antenne n° 1, blanc (Main)'), 'white', -5],
    ['ant_aux', L('Cabo de antena nº 2, preto (Aux)', 'Antenna cable #2, black (Aux)', 'Câble d’antenne n° 2, noir (Aux)'), 'black', 5]].map(([id, name, color, dx]) => ({
    id, kind: 'connector', group: 'wireless', ...SV, connects: ['wlan', 'display'], blockedBy: ['cover', 'wlan_prot'], safety: 'isolated', name, follows: 'display',
    pos: at(WLAN.x + dx, 2.0, WLAN.z + 4), geo: { type: 'antenna', color, tipY: ON_BOARD + 0.6, path: [[0, 0], [-4, -30], [-30, -70], [-60, -92]] }, outPose: { pos: [0, 2.2, 0] },
    info: 'antenna', conf: 'confirmed', src: ['msg'] })),
  screw('wlan_s', L('Parafuso do módulo WLAN (M2.0×3.0)', 'WLAN module screw (M2.0×3.0)', 'Vis du module WLAN (M2.0×3.0)'), WLAN.x, ON_BOARD + 2.6, WLAN.z + 12, 'wlan', M2x3, { group: 'wireless', info: 'wlan' }),
  { id: 'wlan', kind: 'component', group: 'wireless', ...SV, host: 'board', ...IN, bench: 'right',
    name: L('Módulo WLAN (Wi-Fi 6E + Bluetooth 5.3, M.2 2230)', 'WLAN module (Wi-Fi 6E + Bluetooth 5.3, M.2 2230)', 'Module WLAN (Wi-Fi 6E + Bluetooth 5.3, M.2 2230)'),
    pos: at(WLAN.x, ON_BOARD + 1.3, WLAN.z - 15), geo: { type: 'm2card' }, slot: { type: 'm2e', forms: ['m2-2230-e'], shape: 'wlan-ax211-lat' },
    motion: { type: 'slide', dir: [0, 0, -1], dist: 10 }, info: 'wlan', conf: 'confirmed', src: ['msg'] },

  // ===== battery: cable first, then two rotating latches =====
  ...[-60, 60].map((x, i) => ({
    id: `batt_l${i + 1}`, kind: 'latch', group: 'power', ...SV, ...IN, retains: 'battery',
    name: n('Trava giratória da bateria', 'Battery rotating latch', 'Loquet rotatif de la batterie', i + 1),
    pos: at(x, 6.2, 28), geo: { type: 'box', w: 8, h: 1.2, d: 5, mat: 'plasticBlack', r: 0.6 }, outPose: { pos: [0, 1, 0], rot: [0, PI / 2, 0] },
    info: 'battery', conf: 'confirmed', src: ['msg'] })),
  { id: 'battery', kind: 'component', group: 'power', ...SV, ...IN, bench: 'left',
    name: L('Bateria 3 células (56 Wh; opção de 48 Wh)', '3-cell battery (56 Wh; 48 Wh option)', 'Batterie 3 cellules (56 Wh ; option 48 Wh)'),
    pos: at(0, 0.4, BATT.z), geo: { type: 'battery', w: 250, d: 66, h: 5.4, cells: 3, label: ['Li-ion polymer', '3-cell · 56 Wh'] },
    motion: { type: 'lift', lift: 30 }, info: 'battery', conf: 'confirmed', src: ['msg'] },

  // ===== speakers: cable at the board, 4 screws, cable in clips and tape between them =====
  cable('spk_conn', L('Cabo dos alto-falantes (na placa-mãe)', 'Speaker cable (at the system board)', 'Câble des haut-parleurs (sur la carte mère)'), -40, 16, 6, ['speakers', 'board'],
    { group: 'audio', info: 'speakers', plug: { w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'white', 'black'], to: [-40, -1, 50] }, more: { follows: 'speakers' } }),
  { id: 'spk_route', kind: 'latch', group: 'audio', ...SV, ...IN, retains: 'speakers', follows: 'speakers',
    name: L('Cabo dos alto-falantes nos clipes e na fita (passa sobre o touchpad)', 'Speaker cable in its clips and tape (runs over the touchpad)', 'Câble des haut-parleurs dans ses clips et son ruban (passe sur le pavé tactile)'),
    pos: at(0, 6.0, 98), geo: { type: 'box', w: 200, h: 0.1, d: 3, mat: 'mylar', r: 0.2 }, outPose: { pos: [0, 3, 3] },
    info: 'speakers', conf: 'confirmed', src: ['msg'] },
  ...screws('spk_s', [[-150, 56], [-150, 86], [150, 56], [150, 86]], 'speakers', M2x2, ['Parafuso dos alto-falantes', 'Speaker screw', 'Vis des haut-parleurs'], { group: 'audio', info: 'speakers' })
    .map((s) => ({ ...s, pos: [s.pos[0], 5.2, s.pos[2]] })),
  { id: 'speakers', kind: 'component', group: 'audio', ...SV, ...IN,
    name: L('Alto-falantes esquerdo e direito (com isoladores de borracha)', 'Left and right speakers (with rubber isolators)', 'Haut-parleurs gauche et droit (avec isolateurs en caoutchouc)'),
    pos: [0, 0.6, 0], geo: { type: 'speakerSet', w: 18, d: 40, h: 4.5, units: [{ x: 146, z: 71 }, { x: -146, z: 71 }] },
    motion: { type: 'lift', lift: 24 }, info: 'speakers', conf: 'confirmed', src: ['msg'] },

  // ===== fan: cable, the display/camera cable clip on the fan, 3 screws =====
  cable('fan_conn', L('Cabo do ventilador (na placa-mãe)', 'Fan cable (at the system board)', 'Câble du ventilateur (sur la carte mère)'), FAN.x - 34, -98, 6, ['fan', 'board'],
    { group: 'cooling', info: 'fan', plug: { w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'blue', 'yellow'], to: [10, 0.4, 8] }, more: { follows: 'fan' } }),
  { id: 'fan_clip', kind: 'latch', group: 'cooling', ...SV, ...IN, retains: 'fan',
    name: L('Cabo da câmera no clipe do ventilador', 'Camera cable in the clip on the fan', 'Câble de la caméra dans le clip du ventilateur'),
    pos: at(FAN.x + 26, ON_BOARD + 6.0, FAN.z - 26), geo: { type: 'box', w: 4, h: 1.2, d: 8, mat: 'plasticBlack', r: 0.4 }, outPose: { pos: [3, 2, 0] },
    info: 'fan', conf: 'confirmed', src: ['msg'] },
  ...screws('fan_s', [[FAN.x + 22, FAN.z + 22], [FAN.x - 24, FAN.z + 20], [FAN.x + 24, FAN.z - 22]], 'fan', M2x4, ['Parafuso do ventilador', 'Fan screw', 'Vis du ventilateur'], { group: 'cooling', info: 'fan' }),
  { id: 'fan', kind: 'component', group: 'cooling', ...SV, ...IN, bench: 'right',
    name: L('Ventilador', 'Fan', 'Ventilateur'),
    pos: at(FAN.x, ON_BOARD, FAN.z), geo: { type: 'fan', r: 24, h: 5.0, outletAngle: 0, ears: [[-24, 20], [22, 22], [24, -22]] }, motion: { type: 'lift', lift: 28 },
    info: 'fan', conf: 'confirmed', src: ['msg'] },

  // ===== heat sink: 4 captive screws, loosened in the order marked on it; it may stay on the board =====
  ...HS_SCREWS.map(([x, z], i) => screw(`hs_s${i + 1}`, n('Parafuso cativo do dissipador', 'Heat sink captive screw', 'Vis imperdable du dissipateur', i + 1),
    x, ON_BOARD + 3.4, z, 'heatsink', CAPTIVE, { group: 'cooling', info: 'heatsink' })),
  { id: 'heatsink', kind: 'component', group: 'cooling', ...SV, ...IN, follows: 'board', thermalInterface: true, bench: 'right',
    name: L('Dissipador (gráficos integrados)', 'Heat sink (integrated graphics)', 'Dissipateur (graphiques intégrés)'),
    pos: [0, ON_BOARD + 2.6, 0], info: 'heatsink', conf: 'confirmed', src: ['msg'],
    geo: { type: 'heatsink', plate: { x: -CPU.x, z: CPU.z, w: 40, d: 34 }, arms: HS_SCREWS.map(([x, z]) => ({ x: -x, z, w: 8, d: 8 })),
      pipes: [{ w: 7, pts: [[-CPU.x, CPU.z], [-CPU.x - 40, CPU.z - 26], [-FAN.x, -101]] }],
      fins: { x: -FAN.x, z: -102, w: 52, d: 7, h: 4.6, y0: -1.2, count: 28, axis: 'x' } } },

  // ===== fingerprint reader board (battery out, right speaker lifted) =====
  cable('fpr_conn', L('Cabo do leitor de digitais (ZIF)', 'Fingerprint reader cable (ZIF)', 'Nappe du lecteur d’empreintes (ZIF)'), FPR.x - 16, FPR.z - 6, 6, ['fpr', 'board'],
    { group: 'board', info: 'fpr', to: [-20, -0.6, -30] }),
  ...screws('fpr_s', [[FPR.x - 8, FPR.z + 8], [FPR.x + 8, FPR.z + 8]], 'fpr_bkt', M2x25, ['Parafuso do suporte do leitor de digitais', 'Fingerprint reader bracket screw', 'Vis du support du lecteur d’empreintes'], { group: 'board', info: 'fpr' })
    .map((s) => ({ ...s, pos: [s.pos[0], 6.0, s.pos[2]] })),
  { id: 'fpr_bkt', kind: 'component', group: 'board', ...SV, ...IN, retains: 'fpr', bench: 'right',
    name: L('Suporte do leitor de digitais', 'Fingerprint reader bracket', 'Support du lecteur d’empreintes'),
    pos: at(FPR.x, 5.8, FPR.z + 4), geo: { type: 'box', w: 22, h: 0.3, d: 12, mat: 'steel', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'fpr', conf: 'confirmed', src: ['msg'] },
  { id: 'fpr', kind: 'component', group: 'board', ...SV, ...IN, requiresOut: ['battery', 'speakers'], bench: 'right',
    name: L('Placa do leitor de digitais', 'Fingerprint reader board', 'Carte du lecteur d’empreintes'),
    pos: at(FPR.x, 6.2, FPR.z), geo: { type: 'box', w: 16, h: 1.0, d: 10, mat: 'pcbDark', r: 0.5 }, motion: { type: 'lift', lift: 12 },
    info: 'fpr', conf: 'confirmed', src: ['msg'] },

  // ===== I/O board (RJ-45 and right USB-A): battery and fan out, 5 screws on WLAN-only models, network jack door =====
  cable('io_conn', L('Cabo da placa de E/S (ZIF maior)', 'I/O board cable (larger ZIF)', 'Nappe de la carte E/S (grand ZIF)'), IO.x - 26, IO.z + 20, 12, ['io', 'board'],
    { group: 'board', info: 'io', to: [-30, -0.6, 0] }),
  ...screws('io_s', [[IO.x - 10, IO.z - 26], [IO.x + 12, IO.z - 26], [IO.x - 10, IO.z + 24], [IO.x + 12, IO.z + 24]], 'io', M2x4, ['Parafuso da placa de E/S', 'I/O board screw', 'Vis de la carte E/S'], { group: 'board', info: 'io' }),
  screw('io_s5', L('Parafuso da placa de E/S 5 (só modelos sem WWAN; tamanho não informado)', 'I/O board screw 5 (WLAN-only models; size not given)', 'Vis de la carte E/S 5 (modèles sans WWAN ; taille non indiquée)'), IO.x, ON_BOARD + 0.8, IO.z, 'io', M2x4, { group: 'board', info: 'io', conf: 'approx' }),
  { id: 'io_door', kind: 'component', group: 'board', ...SV, ...IN, retains: 'io', requiresOut: ['io_s1', 'io_s2', 'io_s3', 'io_s4', 'io_s5'], bench: 'right',
    name: L('Porta do conector de rede (RJ-45)', 'Network jack door (RJ-45)', 'Volet de la prise réseau (RJ-45)'),
    pos: at(W / 2 - 4, ON_BOARD + 2.0, -50), geo: { type: 'box', w: 3, h: 6, d: 16, mat: 'plasticBlack', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'io', conf: 'confirmed', src: ['msg'] },
  { id: 'io', kind: 'component', group: 'board', ...SV, ...IN, requiresOut: ['battery', 'fan'], bench: 'right',
    name: L('Placa de E/S (rede RJ-45 e USB-A direita; versão só WLAN)', 'I/O board (RJ-45 and right USB-A; WLAN-only version)', 'Carte E/S (RJ-45 et USB-A droit ; version WLAN seule)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 4401, smd: 50, outline: [[-W / 2 + 4, IO.z - 34], [-IO.x + 22, IO.z - 34], [-IO.x + 22, IO.z + 32], [-W / 2 + 4, IO.z + 32]],
      features: [
        { type: 'port', x: -147, z: -50, w: 16, h: 6.6, d: 18, sub: 'port:rj45' }, { type: 'port', x: -146, z: -24, w: 13, h: 5.2, d: 13.5, sub: 'port:usbar' },
        { type: 'conn', x: -IO.x + 26, z: IO.z + 20, w: 12, h: 1.0, d: 3.6 },
      ] },
    motion: { type: 'lift', lift: 26 }, info: 'io', conf: 'confirmed', src: ['msg'] },

  // ===== SSD board: lifts straight off the system board =====
  { id: 'ssdb', kind: 'component', group: 'storage', ...SV, ...IN, follows: 'board', requiresOut: ['battery', 'ssd'], bench: 'right',
    name: L('Placa do SSD', 'SSD board', 'Carte du SSD'),
    pos: at(SSD.x, ON_BOARD + 0.4, SSD.z - 22), geo: { type: 'box', w: 26, h: 1.0, d: 14, mat: 'pcbDark', r: 0.5 }, motion: { type: 'lift', lift: 12 },
    info: 'ssdb', conf: 'approx', src: ['msg'] },

  // ===== touchpad: battery out, speaker cable moved off it, ZIF, conductive tape, 4 + 3 screws =====
  cable('tp_conn', L('Cabo do touchpad (ZIF)', 'Touchpad cable (ZIF)', 'Nappe du pavé tactile (ZIF)'), 0, 22, 12, ['touchpad', 'board'],
    { group: 'input', info: 'touchpad', to: [0, -0.4, 16] }),
  { id: 'tp_tape', kind: 'latch', group: 'input', ...SV, ...IN, retains: 'touchpad', follows: 'touchpad',
    name: L('Fita condutora sobre o touchpad', 'Conductive tape on the touchpad', 'Ruban conducteur sur le pavé tactile'),
    pos: at(30, 6.6, TP.z - 20), geo: { type: 'box', w: 24, h: 0.1, d: 14, mat: 'tape', r: 0.2 }, outPose: { pos: [0, 3, 4], rot: [0.6, 0, 0] },
    info: 'touchpad', conf: 'confirmed', src: ['msg'] },
  ...screws('tp_s', [[-54, 30], [54, 30], [-54, 90], [54, 90]], 'touchpad', M2x2, ['Parafuso do touchpad (M2.0×2.0)', 'Touchpad screw (M2.0×2.0)', 'Vis du pavé tactile (M2.0×2.0)'], { group: 'input', info: 'touchpad' })
    .map((s) => ({ ...s, pos: [s.pos[0], 6.6, s.pos[2]] })),
  ...screws('tp_m', [[-30, 92], [0, 92], [30, 92]], 'touchpad', M16x2, ['Parafuso do touchpad (M1.6×2.0)', 'Touchpad screw (M1.6×2.0)', 'Vis du pavé tactile (M1.6×2.0)'], { group: 'input', info: 'touchpad' })
    .map((s) => ({ ...s, pos: [s.pos[0], 6.6, s.pos[2]] })),
  { id: 'touchpad', kind: 'component', group: 'input', frame: 'top', access: 'bottom', ...IN, requiresOut: ['battery', 'spk_route'], bench: 'right',
    name: L('Touchpad', 'Touchpad', 'Pavé tactile'),
    pos: [TP.x, BASE_H - 2.6, TP.z], rot: [PI, 0, 0], geo: { type: 'touchpad', depth: 2.6 }, motion: { type: 'lift', lift: -22 },
    info: 'touchpad', conf: 'confirmed', src: ['msg'] },

  // ===== system board: cables, 3 + 3 screws, plastic I/O bracket =====
  cable('disp_conn', L('Cabo da tela e da câmera (ZIF na placa-mãe)', 'Display/camera cable (ZIF at the system board)', 'Câble écran/caméra (ZIF sur la carte mère)'), -30, -98, 20, ['display', 'board'],
    { group: 'display', info: 'dispconn', to: [-10, -0.6, -10] }),
  ...[['kb_conn', L('Cabo do teclado (ZIF reverso)', 'Keyboard cable (reverse ZIF)', 'Nappe du clavier (ZIF inversé)'), -20],
    ['kbl_conn', L('Cabo da iluminação do teclado (ZIF)', 'Keyboard backlight cable (ZIF)', 'Nappe du rétroéclairage du clavier (ZIF)'), 22]].map(([id, name, x]) => cable(id, name, x, 14, 14, ['topcover', 'board'],
    { group: 'input', info: 'keyboard', to: [0, -0.6, 10] })),
  { id: 'rtc', kind: 'component', group: 'power', ...SV, host: 'board', fixed: true, nonService: true, blockedBy: ['cover'], safety: 'isolated',
    name: L('Bateria do relógio (RTC) — não desconectar', 'RTC battery — do not disconnect', 'Pile de l’horloge (RTC) — ne pas débrancher'),
    pos: at(-20, ON_BOARD + 1.0, -30), geo: { type: 'coinCell' },
    info: 'rtc', conf: 'confirmed', src: ['msg'] },
  ...screws('mb_s', [[-100, -96], [-60, 6], [70, 0]], 'board', M2x18, ['Parafuso da placa-mãe (M2.0×1.8)', 'System board screw (M2.0×1.8)', 'Vis de la carte mère (M2.0×1.8)'], { group: 'board', info: 'board' }),
  ...screws('mb_l', [[-146, -96], [20, -100], [100, -30]], 'board', M2x4, ['Parafuso da placa-mãe (M2.0×4.0)', 'System board screw (M2.0×4.0)', 'Vis de la carte mère (M2.0×4.0)'], { group: 'board', info: 'board' })
    .map((s, i) => ({ ...s, id: `mb_s${i + 4}`, name: n('Parafuso da placa-mãe (M2.0×4.0)', 'System board screw (M2.0×4.0)', 'Vis de la carte mère (M2.0×4.0)', i + 4) })),
  { id: 'io_bkt', kind: 'component', group: 'board', ...SV, ...IN, retains: 'board', bench: 'right',
    name: L('Suporte plástico de E/S (borda direita da placa)', 'Plastic I/O bracket (right edge of the board)', 'Support plastique E/S (bord droit de la carte)'),
    pos: at(104, ON_BOARD + 2.0, -12), geo: { type: 'box', w: 6, h: 3, d: 30, mat: 'plasticBlack', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'board', conf: 'confirmed', src: ['msg'] },
  { id: 'board', kind: 'component', group: 'board', ...SV, ...IN, bench: 'back',
    requiresOut: ['battery', 'fan'],
    name: L('Placa-mãe (processador integrado)', 'System board (integrated processor)', 'Carte mère (processeur intégré)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 440, smd: 280, outline: [[-152, -106], [104, -106], [104, 20], [-152, 20]],
      keepouts: [{ x: -CPU.x, z: CPU.z, w: 44, d: 36 }, { x: -RAM_X, z: -58, w: 76, d: 64 }, { x: -SSD.x, z: SSD.z, w: 26, d: 84 }, { x: -WLAN.x, z: WLAN.z - 4, w: 26, d: 34 }],
      features: [
        { type: 'socket', x: -RAM_X, z: -72, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' }, { type: 'socket', x: -RAM_X, z: -44, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' },
        { type: 'socket', x: -SSD.x, z: SSD.z - 42, w: 24, h: 2.6, d: 5, sub: 'm2-socket' }, { type: 'socket', x: -WLAN.x, z: WLAN.z - 16, w: 24, h: 2.6, d: 5, sub: 'm2-socket' },
        { type: 'port', x: 146, z: -74, w: 12, h: 5.2, d: 15, sub: 'port:hdmi' }, { type: 'port', x: 146, z: -54, w: 13, h: 5.2, d: 13.5, sub: 'port:usbal' },
        { type: 'port', x: 147, z: -38, w: 10, h: 3.2, d: 9, sub: 'port:usbc1' }, { type: 'port', x: 147, z: -26, w: 10, h: 3.2, d: 9, sub: 'port:usbc2' },
        { type: 'connBlack', x: 148, z: -4, w: 11, h: 5, d: 6.5, sub: 'port:audio' },
        { type: 'conn', x: 30, z: -98, w: 20, h: 0.9, d: 4.4 }, { type: 'conn', x: 20, z: 14, w: 14, h: 1.0, d: 3.6 }, { type: 'conn', x: -22, z: 14, w: 14, h: 1.0, d: 3.6 },
        { type: 'conn', x: 0, z: 22, w: 12, h: 1.0, d: 3.6 }, { type: 'conn', x: 0, z: 24, w: 16, h: 1.2, d: 4 }, { type: 'conn', x: 40, z: 16, w: 6, h: 0.9, d: 3.2 },
        { type: 'conn', x: -FAN.x + 34, z: -98, w: 6, h: 0.9, d: 3.2 }, { type: 'conn', x: -FPR.x + 16, z: FPR.z - 6, w: 6, h: 0.9, d: 3 },
        { type: 'coil', x: 30, z: -90, w: 7, h: 3, d: 7 }, { type: 'coil', x: 20, z: -90, w: 7, h: 3, d: 7 }, { type: 'coil', x: 10, z: -90, w: 7, h: 3, d: 7 },
      ] },
    motion: { type: 'lift', lift: 34 }, info: 'board', conf: 'confirmed', src: ['msg'] },
  { id: 'cpu', kind: 'soldered', soldered: true, group: 'board', ...SV, host: 'board', blockedBy: ['cover', 'heatsink'],
    name: L('Processador Intel Core Ultra (integrado à placa-mãe)', 'Intel Core Ultra processor (integrated on the system board)', 'Processeur Intel Core Ultra (intégré à la carte mère)'),
    pos: at(CPU.x, 1.0, CPU.z), geo: { type: 'cpuPackage', w: 46, d: 25, dies: [{ x: -9, z: 0, w: 16, d: 12 }, { x: 10, z: 0, w: 12, d: 10 }] },
    info: 'cpu', conf: 'confirmed', src: ['msg'] },

  // ===== display: antennas, display cable, hinge clip, 6 hinge screws; open to about 170° and separate =====
  { id: 'disp_clip', kind: 'latch', group: 'display', ...SV, ...IN, retains: 'display', follows: 'display',
    name: L('Cabos da tela e das antenas no clipe metálico da dobradiça', 'Display and antenna cables in the metal clip at the hinge', 'Câbles écran et antennes dans le clip métallique de la charnière'),
    pos: at(-112, ON_BOARD + 2.0, -104), geo: { type: 'box', w: 10, h: 1.0, d: 4, mat: 'steel', r: 0.3 }, outPose: { pos: [0, 2, 3] },
    info: 'display', conf: 'confirmed', src: ['msg'] },
  ...[[-126, -102], [-112, -96], [-98, -102], [98, -102], [112, -96], [126, -102]].map(([x, z], i) => screw(`hinge_s${i + 1}`,
    n('Parafuso da dobradiça (M2.5×4.0)', 'Hinge screw (M2.5×4.0)', 'Vis de charnière (M2.5×4.0)', i + 1), x, ON_BOARD + 1.6, z, 'display', M25x4, { group: 'display', info: 'display' })),
  { id: 'display', kind: 'assembly', group: 'display', frame: 'top', access: 'top', lidOpen: true, safety: 'isolated', bench: 'back', requiresOut: ['ant_main', 'ant_aux', 'disp_conn'],
    name: L('Tela completa (painel, moldura, câmera, antenas, dobradiças)', 'Display assembly (panel, bezel, camera, antennas, hinges)', 'Écran complet (dalle, cadre, caméra, antennes, charnières)'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 70 },
    info: 'display', conf: 'confirmed', src: ['msg'] },
];

export const system = {
  // Every internal procedure in the guide starts by disconnecting the battery cable: that is the isolation point.
  // The guide warns never to disconnect the RTC battery cable, so the clock is not lost.
  isolation: { connector: 'batt_conn', battery: 'battery', rtcLoss: false },
  chargePort: 'usbc1',
  ramType: 'DDR5',
  ramMaxSpeed: 5600,
  ramOfficialMaxGB: 32,
  roles: {
    frame: 'topcover', keys: 'topcover', cover: 'cover', board: 'board', cpu: 'cpu',
    battery: 'battery', battConn: 'batt_conn',
    fans: [{ part: 'fan', conn: 'fan_conn', rotor: 0 }], heatsink: 'heatsink',
    ram: [{ part: 'ram1', latches: ['ram1_la', 'ram1_lb'] }, { part: 'ram2', latches: ['ram2_la', 'ram2_lb'] }],
    storage: [{ part: 'ssd', screw: 'ssd_s1' }],
    wlan: 'wlan', antennas: ['ant_main', 'ant_aux'],
    display: 'display', displayConn: 'disp_conn', keyboardConn: 'kb_conn', backlightConn: 'kbl_conn',
    cameras: [{ part: 'display', conn: 'disp_conn' }],
    touchpad: 'touchpad', touchpadConn: 'tp_conn',
    speakers: [{ part: 'speakers', conn: 'spk_conn' }],
    ioBoard: { part: 'io', conns: ['io_conn'] },
  },
};
