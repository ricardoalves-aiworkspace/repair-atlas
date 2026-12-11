// Dell Latitude 5450 (14", 2024) — geometry, parts, fasteners, connectors and dependencies.
//
// Service ORDER, prerequisites, screw sizes and counts, connector names and the system-board connector list come from
// Dell's Latitude 5450 Owner's Manual (online edition, revision A07, October 2026, source `om`). The manual is
// paraphrased, never copied, and every part links it. Dell marks the FRU sections "for authorized service technicians":
// the simulator shows the order and says so.
//   base cover (8 captive screws, pry from the top edge) → battery cable (BATTERY) is the isolation point
//   memory (2 SO-DIMM) · M.2 2230 SSD under a thermal shield (2 × M2x3) · wireless card (captive bracket screw, 2 antennas)
//   coin cell (JRTC1, cable routed over the fan) → fan (JFAN1, tape, 2 × M2x5) · heat sink (4 captive, integrated graphics)
//   battery (5 captive screws) · speakers (JSPK1; wireless card out first) · assembly inner frame (8 × M2x3)
//   display: wireless card out, display-cable bracket (2 × M2x3), JEDP1, 4 × M2.5x5 hinge screws
//   system board: fingerprint bracket (1 × M2x3) + JFPBTN1, display bracket + JEDP1, JIR1, JUSH1, JITP1, USB-C bracket
//   screws (3 × M2x5, the bracket stays on the board), 3 × M2x4
//   after the board: power-button board (2 × M2x2.5) · keyboard (JKBTP1 + LIGHTING on the touchpad, 17 × M2x2 bracket screws)
// Optional parts the reference configurations do not carry (WWAN card, nano-SIM tray, smart card reader, discrete
// graphics, power shielding cover of the H28 board) are not modelled; the notes list them.
//
// Coordinate frames (millimetres), as in the other models:
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : upside-down. service x = -top x; service y = CEILING - top y.
// Positions and outlines of ALL internal parts are approximations: the manual's drawings were not used for layout and
// there is no CAD data. Only the order, the fasteners and the connectors are the manual's.
import { L } from '../../i18n/index.js';

const W = 321.35; const D = 212.0; const H = 19.06;      // [om] 321.35 × 212.00 mm; front height 19.06 (rear 21.04)
const BASE_H = 13.6; const LID_T = H - BASE_H;           // base / lid split: approximation
const CEILING = BASE_H - 4.0;                            // underside of the keyboard (top y)
const COVER_T = 1.2; const COVER_INNER = CEILING - 1.5;  // base cover: inner face (service y)
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const BOARD_Y = 0.5; const ON_BOARD = BOARD_Y + 1.0;     // service y of the system board underside / component side
const KB_Y = CEILING;                                    // keyboard in its well (top frame)
const PI = Math.PI;
const sv = (x, z) => [-x, z];                            // top (x, z) → service (x, z)
const at = (x, y, z) => { const [sx, sz] = sv(x, z); return [sx, y, sz]; };
const TILT = (rad) => [-rad, 0, 0];

const P = 19.05; // [om] key pitch X 19.05 mm, Y 18.05 mm; layout itself approximate
const k = (label, units = 1, opts = {}) => [label, units, opts];
const FN = 15 / 14;
const keyboard = {
  well: { x: 0, z: -42, w: 290, d: 112 }, x0: -142.9, pitch: P, pitchZ: 18.05, gap: 2.4, noLed: true,
  rows: [
    { z: -89, h: 11, keys: [k('Esc', FN), ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map((f) => k(f, FN)), k('Del', FN)] },
    { z: -73, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('Backspace', 2)] },
    { z: -55, keys: [k('Tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\', 1.5)] },
    { z: -37, keys: [k('Caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('Enter', 2.25)] },
    { z: -19, keys: [k('Shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('Shift', 2.75, { code: 'ShiftR' })] },
    { z: -1, keys: [k('Ctrl', 1, { code: 'CtrlL' }), k('Fn'), k('Win'), k('Alt', 1, { code: 'AltL' }), k('', 5, { code: 'Space' }), k('Alt', 1, { code: 'AltR' }), k('Copilot'), k('Ctrl', 1, { code: 'CtrlR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1, { code: 'UpDown' }), k('→', 1, { code: 'Right' })] },
  ],
};
const TP = { x: 0, z: 54, w: 115, d: 67 };                // [om] touchpad 115 × 67 mm; position approximate

export const geometry = {
  chassis: { w: W, d: D, r: 6, totalH: H, baseH: BASE_H, wallBottom: CEILING - COVER_INNER + 1.4, deckT: 1.2, ceilingY: CEILING, color: 0x2a2d31 },
  keyboard,
  touchpad: TP,
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (110 * PI) / 180, maxAngleDeg: 180,
    screen: { w: 309.4, h: 173.95, dz: 6 }, camInset: 7, mics: [-14, 14],    // [om] active area 309.40 × 173.95 mm
    hinges: [-120, 120], hingeLen: 34, bracketY: (CEILING - 2.0) - AXIS_Y,
  },
  // [om] side views. The order on each side is the manual's list read across its drawing (left side rear → front,
  // right side front → rear); exact z values are approximations. Optional nano-SIM and smart card slots are left out.
  ports: [
    { id: 'rj45', side: 'left', type: 'rj45', z: -80, dy: -0.4, name: L('Rede RJ-45 (10/100/1000 Mbps)', 'RJ-45 network port (10/100/1000 Mbps)', 'Port réseau RJ-45 (10/100/1000 Mbit/s)') },
    { id: 'usbal', side: 'left', type: 'usba', z: -58, name: L('USB-A 3.2 Gen 1 (5 Gbps)', 'USB-A 3.2 Gen 1 (5 Gbps)', 'USB-A 3.2 Gen 1 (5 Gbit/s)') },
    { id: 'tb1', side: 'left', type: 'usbc', z: -42, name: L('Thunderbolt 4 / USB4 (40 Gbps) — carga, vídeo, dados', 'Thunderbolt 4 / USB4 (40 Gbps) — charging, video, data', 'Thunderbolt 4 / USB4 (40 Gbit/s) — charge, vidéo, données') },
    { id: 'tb2', side: 'left', type: 'usbc', z: -28, name: L('Thunderbolt 4 / USB4 (40 Gbps) — carga, vídeo, dados', 'Thunderbolt 4 / USB4 (40 Gbps) — charging, video, data', 'Thunderbolt 4 / USB4 (40 Gbit/s) — charge, vidéo, données') },
    { id: 'audio', side: 'right', type: 'audio', z: -6, name: L('Áudio universal 3,5 mm', 'Universal 3.5 mm audio jack', 'Prise audio universelle 3,5 mm') },
    { id: 'usbar', side: 'right', type: 'usba', z: -26, name: L('USB-A 3.2 Gen 1 com PowerShare', 'USB-A 3.2 Gen 1 with PowerShare', 'USB-A 3.2 Gen 1 avec PowerShare') },
    { id: 'hdmi', side: 'right', type: 'hdmi', z: -48, name: L('HDMI 2.1 TMDS', 'HDMI 2.1 TMDS', 'HDMI 2.1 TMDS') },
    { id: 'lock', side: 'right', type: 'lock', z: -76, name: L('Trava de segurança (cunha)', 'Security-cable slot (wedge)', 'Fente antivol (biseautée)') },
  ],
};

// ---------- helpers ----------
const SV = { frame: 'service', access: 'bottom' };
const TOP = { frame: 'top', access: 'top' };
const IN = { blockedBy: ['cover'], safety: 'isolated' };
const scr = (name, head, len, black = true) => ({ name, head, len, black });
const CAPTIVE = scr('Parafuso cativo / captive', 4.4, 3.5);  // the manual gives no size for captive screws
const M2x2 = scr('M2x2', 3.4, 2);
const M2x25 = scr('M2x2.5', 3.6, 2.5);
const M2x3 = scr('M2x3', 3.6, 3);
const M2x4 = scr('M2x4', 3.6, 4);
const M2x5 = scr('M2x5', 3.6, 5);
const M25x5 = scr('M2.5x5', 4.4, 5);
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const screw = (id, name, x, y, z, retains, spec, extra = {}) => ({
  id, kind: 'screw', group: 'board', name, ...SV, pos: at(x, y, z), retains, ...IN,
  geo: { type: 'screw', head: spec.head, len: spec.len, black: spec.black }, motion: { type: 'unscrew', rise: 6, turns: 4 },
  spec: spec.name, conf: 'confirmed', src: ['om'], ...extra,   // count and size: manual; position: approximation
});
const screws = (prefix, pts, retains, spec, name, extra = {}) => pts.map(([x, z], i) => screw(`${prefix}${i + 1}`, n(...name, i + 1), x, ON_BOARD + 0.8, z, retains, spec, extra));
// cable on a board connector, named as the manual names it (JEDP1, JFAN1…)
const cable = (id, name, x, z, w, connects, extra = {}) => ({
  id, kind: 'connector', group: extra.group || 'board', ...SV, ...IN, connects, name,
  pos: at(x, ON_BOARD, z), geo: extra.plug ? { type: 'plug', ...extra.plug } : { type: 'ribbon', w, to: extra.to || [0, -0.6, 10] },
  outPose: { pos: [0, 2, 0], rot: [0.5, 0, 0] }, info: extra.info, conf: extra.conf || 'confirmed', src: ['om'], ...(extra.more || {}),
});

const COVER_SCREWS = [[-146, -96], [-50, -98], [50, -98], [146, -96], [-146, 30], [146, 30], [-90, 98], [90, 98]];
const CPU = { x: -5, z: -62 };
const FAN = { x: 95, z: -68 };
const HS_SCREWS = [[CPU.x - 20, CPU.z - 16], [CPU.x + 20, CPU.z - 16], [CPU.x + 20, CPU.z + 16], [CPU.x - 20, CPU.z + 16]];
const RAM_X = -98;
const SSD = { x: 40, z: -12 };
const WLAN = { x: 96, z: -14 };
const BATT = { z: 66 };
const KB_BKT_SCREWS = [];
for (const z of [-84, -48, -12]) for (const x of [-120, -70, -20, 30, 80, 120]) if (KB_BKT_SCREWS.length < 17) KB_BKT_SCREWS.push([x, z]);

// Memory: two SO-DIMM slots (DIMM A / DIMM B) with spring clips. Their placement side by side is an approximation.
const ramSlot = (i, z) => {
  const id = `ram${i}`; const tag = i === 1 ? 'A' : 'B';
  const latch = (side, sx) => ({
    id: `${id}_l${side}`, kind: 'latch', group: 'memory', ...SV, retains: id, ...IN,
    name: L(`Presilha ${side.toUpperCase()} do slot ${tag}`, `DIMM ${tag} clip ${side.toUpperCase()}`, `Clip ${side.toUpperCase()} de l’emplacement ${tag}`),
    pos: at(RAM_X + sx * 36.4, ON_BOARD + 1.6, z + 12), geo: { type: 'box', w: 2.2, h: 3.2, d: 11, mat: 'steel', r: 0.3 }, outPose: { pos: [-sx * 2.4, 0, 0] },
    conf: 'confirmed', src: ['om'],
  });
  return [latch('a', -1), latch('b', 1), {
    id, kind: 'component', group: 'memory', ...SV, host: 'board', ...IN,
    name: L(`Memória DDR5 · slot ${tag}`, `DDR5 memory · DIMM ${tag}`, `Mémoire DDR5 · emplacement ${tag}`),
    pos: at(RAM_X, ON_BOARD + 2.0, z), geo: { type: 'sodimm' }, slot: { type: 'sodimm5', forms: ['ddr5-sodimm'], shape: 'ram-ddr5-8g-5600' },
    seatLatch: [`${id}_la`, `${id}_lb`], poses: [{ when: [[`${id}_la`, 'out'], [`${id}_lb`, 'out']], rot: TILT(0.44) }],
    motion: { type: 'slide', dir: [0, 0, 1], dist: 16 }, bench: 'right',
    info: 'ram', conf: 'confirmed', src: ['om'],
  }];
};

export const parts = [
  // ===== enclosure: the palm-rest assembly is what remains at the end =====
  { id: 'topcover', kind: 'frame', fixed: true, group: 'enclosure', ...TOP, pos: [0, 0, 0], geo: { type: 'topCover', noKeys: true },
    name: L('Apoio de mãos (palm-rest assembly, com touchpad)', 'Palm-rest assembly (with touchpad)', 'Repose-poignets (palm-rest assembly, avec pavé tactile)'),
    info: 'topcover', conf: 'confirmed', src: ['om'] },

  // ===== base cover: 8 captive screws, then pry from the top edge =====
  ...COVER_SCREWS.map(([x, z], i) => screw(`cs${i + 1}`, n('Parafuso cativo da tampa inferior', 'Base cover captive screw', 'Vis imperdable du capot inférieur', i + 1),
    x, COVER_INNER + COVER_T, z, 'cover', CAPTIVE, { group: 'enclosure', blockedBy: [], safety: 'off', info: 'cover' })),
  { id: 'cover_pry', kind: 'latch', group: 'enclosure', ...SV, retains: 'cover', safety: 'off', follows: 'cover', requiresOut: COVER_SCREWS.map((_, i) => `cs${i + 1}`),
    name: L('Encaixes da tampa (abrir pela borda de cima com estilete plástico)', 'Cover clips (pry from the top edge with a plastic scribe)', 'Clips du capot (soulever par le bord supérieur avec une pointe plastique)'),
    pos: at(0, COVER_INNER + COVER_T, -104), geo: { type: 'plectrum', w: 20, h: 0.8, d: 16, mat: 'pick' }, outPose: { pos: [0, 4, -4], rot: [-0.5, 0, 0] },
    info: 'cover', conf: 'confirmed', src: ['om'] },
  { id: 'cover', kind: 'panel', group: 'enclosure', ...SV, pos: [0, COVER_INNER, 0], safety: 'off', bench: 'back',
    geo: { type: 'bottomCover', t: COVER_T, lip: 1.4,
      vents: [{ x: -FAN.x, z: FAN.z, w: 56, d: 40, count: 16 }, { x: 0, z: -96, w: 140, d: 8, count: 26 }],
      feet: [{ x: 0, z: -94, w: 260, h: 1.6, d: 6 }, { x: 0, z: 96, w: 260, h: 1.4, d: 5 }] },
    name: L('Tampa inferior (base cover)', 'Base cover', 'Capot inférieur (base cover)'),
    poses: [{ when: [['cover_pry', 'out']], pos: [0, 1.1, 0], rot: [-0.012, 0, 0] }], motion: { type: 'lift', lift: 44 },
    fit: [
      { id: 'ram1', part: 'ram1', when: [['ram1', 'in'], ['ram1_la', 'out'], ['ram1_lb', 'out']] },
      { id: 'ram2', part: 'ram2', when: [['ram2', 'in'], ['ram2_la', 'out'], ['ram2_lb', 'out']] },
    ],
    info: 'cover', conf: 'confirmed', src: ['om'] },

  // ===== battery cable: the isolation point (the manual's fallback when Service Mode is not available) =====
  { id: 'batt_conn', kind: 'connector', group: 'power', ...SV, connects: ['battery', 'board'], blockedBy: ['cover'], safety: 'off',
    name: L('Cabo da bateria (conector BATTERY, com aba)', 'Battery cable (BATTERY connector, pull tab)', 'Câble de batterie (connecteur BATTERY, languette)'),
    pos: at(0, ON_BOARD, 26), geo: { type: 'plug', w: 18, d: 3.6, h: 1.8, color: 'black', wires: ['red', 'red', 'black', 'black', 'white', 'yellow'], to: [0, -0.4, 10] },
    outPose: { pos: [0, 2.4, 3.5], rot: [-0.25, 0, 0] }, info: 'battconn', conf: 'confirmed', src: ['om'] },

  // ===== memory =====
  ...ramSlot(1, -80),
  ...ramSlot(2, -46),

  // ===== M.2 2230 SSD under its thermal shield =====
  ...screws('ssd_s', [[SSD.x - 10, SSD.z - 18], [SSD.x + 10, SSD.z + 18]], 'ssd_shield', M2x3, ['Parafuso da blindagem do SSD', 'SSD thermal shield screw', 'Vis du blindage du SSD'], { group: 'storage', info: 'ssd' }),
  { id: 'ssd_shield', kind: 'component', group: 'storage', ...SV, ...IN, bench: 'right',
    name: L('Blindagem térmica do SSD', 'Solid-state drive thermal shield', 'Blindage thermique du SSD'),
    pos: at(SSD.x, ON_BOARD + 3.0, SSD.z), geo: { type: 'box', w: 26, h: 0.4, d: 38, mat: 'shield', r: 1 }, motion: { type: 'lift', lift: 12 },
    info: 'ssd', conf: 'confirmed', src: ['om'] },
  { id: 'ssd', kind: 'component', group: 'storage', ...SV, host: 'board', blockedBy: ['cover', 'ssd_shield'], safety: 'isolated',
    name: L('SSD M.2 2230 NVMe (PCIe 4.0)', 'M.2 2230 NVMe SSD (PCIe Gen4)', 'SSD M.2 2230 NVMe (PCIe 4.0)'),
    pos: at(SSD.x, ON_BOARD + 1.4, SSD.z - 15), geo: { type: 'm2ssd' }, slot: { type: 'm2s', forms: ['m2-2230-m'], shape: 'ssd-2230-512-lat' },
    motion: { type: 'slide', dir: [0, 0, -1], dist: 10 }, bench: 'right',
    info: 'ssd', conf: 'confirmed', src: ['om'] },

  // ===== wireless card: captive bracket screw, 2 antenna cables, adhesive pad =====
  screw('wlan_s', L('Parafuso cativo do suporte da placa Wi-Fi', 'Wireless-card bracket captive screw', 'Vis imperdable du support de la carte Wi-Fi'), WLAN.x, ON_BOARD + 2.6, WLAN.z + 10, 'wlan_bkt', CAPTIVE, { group: 'wireless', info: 'wlan' }),
  { id: 'wlan_bkt', kind: 'component', group: 'wireless', ...SV, ...IN, retains: 'wlan', bench: 'right',
    name: L('Suporte da placa Wi-Fi', 'Wireless-card bracket', 'Support de la carte Wi-Fi'),
    pos: at(WLAN.x, ON_BOARD + 2.4, WLAN.z + 6), geo: { type: 'box', w: 18, h: 0.3, d: 12, mat: 'steel', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'wlan', conf: 'confirmed', src: ['om'] },
  ...[['ant_main', L('Cabo de antena principal (branco)', 'Main antenna cable (white)', 'Câble d’antenne principal (blanc)'), 'white', -5, 'confirmed'],
    ['ant_aux', L('Cabo de antena auxiliar', 'Auxiliary antenna cable', 'Câble d’antenne auxiliaire'), 'black', 5, 'approx']].map(([id, name, color, dx, conf]) => ({
    id, kind: 'connector', group: 'wireless', ...SV, ...IN, connects: ['wlan', 'display'], name, follows: 'display',
    pos: at(WLAN.x + dx, 2.0, WLAN.z + 4), geo: { type: 'antenna', color, tipY: ON_BOARD + 0.6, path: [[0, 0], [2, -20], [10, -60], [10, -88]] }, outPose: { pos: [0, 2.2, 0] },
    info: 'antenna', conf, src: ['om'] })),
  { id: 'wlan', kind: 'component', group: 'wireless', ...SV, host: 'board', ...IN, bench: 'right',
    name: L('Placa Wi-Fi + Bluetooth (M.2 2230)', 'Wireless card (M.2 2230, Wi-Fi + Bluetooth)', 'Carte Wi-Fi + Bluetooth (M.2 2230)'),
    pos: at(WLAN.x, ON_BOARD + 1.3, WLAN.z - 15), geo: { type: 'm2card' }, slot: { type: 'm2e', forms: ['m2-2230-e'], shape: 'wlan-ax211-lat' },
    motion: { type: 'slide', dir: [0, 0, -1], dist: 10 }, info: 'wlan', conf: 'confirmed', src: ['om'] },

  // ===== coin cell (its cable runs over the fan) =====
  cable('rtc_conn', L('Cabo da bateria de botão (JRTC1)', 'Coin-cell battery cable (JRTC1)', 'Câble de la pile bouton (JRTC1)'), 60, -40, 5, ['rtc', 'board'],
    { group: 'power', info: 'rtc', plug: { w: 5, d: 3, h: 1.4, wires: ['red', 'black'], to: [62, 1, -10] } }),
  { id: 'rtc', kind: 'component', group: 'power', ...SV, host: 'board', ...IN, bench: 'right',
    name: L('Bateria de botão CR2032 (colada)', 'CR2032 coin-cell battery (adhesive)', 'Pile bouton CR2032 (collée)'),
    pos: at(124, ON_BOARD + 1.0, -46), geo: { type: 'coinCell' }, motion: { type: 'lift', lift: 14 },
    info: 'rtc', conf: 'confirmed', src: ['om'] },

  // ===== fan (separate from the heat sink) =====
  cable('fan_conn', L('Cabo do ventilador (JFAN1)', 'Fan cable (JFAN1)', 'Câble du ventilateur (JFAN1)'), FAN.x - 34, -96, 6, ['fan', 'board'],
    { group: 'cooling', info: 'fan', plug: { w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'blue', 'yellow'], to: [10, 0.4, 8] }, more: { follows: 'fan' } }),
  { id: 'fan_tape', kind: 'latch', group: 'cooling', ...SV, ...IN, retains: 'fan', follows: 'fan',
    name: L('Fita que prende o ventilador ao dissipador', 'Tape securing the fan to the heat sink', 'Ruban fixant le ventilateur au dissipateur'),
    pos: at(FAN.x - 22, ON_BOARD + 6.0, FAN.z - 22), geo: { type: 'box', w: 14, h: 0.1, d: 10, mat: 'mylar', r: 0.2 }, outPose: { pos: [0, 3, 4], rot: [0.6, 0, 0] },
    info: 'fan', conf: 'confirmed', src: ['om'] },
  ...screws('fan_s', [[FAN.x + 20, FAN.z + 22], [FAN.x - 22, FAN.z + 20]], 'fan', M2x5, ['Parafuso do ventilador', 'Fan screw', 'Vis du ventilateur'], { group: 'cooling', info: 'fan' }),
  { id: 'fan', kind: 'component', group: 'cooling', ...SV, ...IN, requiresOut: ['rtc_conn'], bench: 'right',
    name: L('Ventilador', 'Fan', 'Ventilateur'),
    pos: at(FAN.x, ON_BOARD, FAN.z), geo: { type: 'fan', r: 24, h: 5.4, outletAngle: 0, ears: [[-20, 22], [22, 20]] }, motion: { type: 'lift', lift: 28 },
    info: 'fan', conf: 'confirmed', src: ['om'] },

  // ===== heat sink (integrated-graphics version: 4 captive screws, loosened 4 → 1) =====
  ...HS_SCREWS.map(([x, z], i) => screw(`hs_s${i + 1}`, n('Parafuso cativo do dissipador', 'Heat sink captive screw', 'Vis imperdable du dissipateur', i + 1),
    x, ON_BOARD + 3.4, z, 'heatsink', CAPTIVE, { group: 'cooling', info: 'heatsink' })),
  { id: 'heatsink', kind: 'component', group: 'cooling', ...SV, host: 'board', ...IN, thermalInterface: true, bench: 'right',
    name: L('Dissipador (gráficos integrados)', 'Heat sink (integrated graphics)', 'Dissipateur (graphiques intégrés)'),
    pos: [0, ON_BOARD + 2.6, 0], info: 'heatsink', conf: 'confirmed', src: ['om'],
    geo: { type: 'heatsink', plate: { x: -CPU.x, z: CPU.z, w: 40, d: 34 }, arms: HS_SCREWS.map(([x, z]) => ({ x: -x, z, w: 8, d: 8 })),
      pipes: [{ w: 7, pts: [[-CPU.x, CPU.z], [-CPU.x - 40, CPU.z - 26], [-FAN.x, -99]] }, { w: 7, pts: [[-CPU.x - 6, CPU.z + 8], [-CPU.x - 50, CPU.z - 20], [-FAN.x - 10, -95]] }],
      fins: { x: -FAN.x, z: -100, w: 54, d: 7, h: 4.6, y0: -1.2, count: 30, axis: 'x' } } },

  // ===== battery: cable first, then 5 captive screws =====
  ...[[-118, 42], [-60, 92], [0, 42], [60, 92], [118, 42]].map(([x, z], i) => screw(`batt_s${i + 1}`, n('Parafuso cativo da bateria', 'Battery captive screw', 'Vis imperdable de la batterie', i + 1),
    x, 6.4, z, 'battery', CAPTIVE, { group: 'power', info: 'battery' })),
  { id: 'battery', kind: 'component', group: 'power', ...SV, ...IN, bench: 'left',
    name: L('Bateria 3 células (42 ou 54 Wh)', '3-cell battery (42 or 54 Wh)', 'Batterie 3 cellules (42 ou 54 Wh)'),
    pos: at(0, 0.4, BATT.z), geo: { type: 'battery', w: 263, d: 68.9, h: 5.73, cells: 3, label: ['Li-ion 11.40 V', '3-cell · 42 / 54 Wh'] },
    motion: { type: 'lift', lift: 30 }, info: 'battery', conf: 'confirmed', src: ['om'] },

  // ===== speakers (the white antenna cable shares their routing: wireless card out first) =====
  cable('spk_conn', L('Cabo dos alto-falantes (JSPK1)', 'Speaker cable (JSPK1)', 'Câble des haut-parleurs (JSPK1)'), -60, 14, 6, ['speakers', 'board'],
    { group: 'audio', info: 'speakers', plug: { w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'white', 'black'], to: [-60, -1, 40] }, more: { follows: 'speakers' } }),
  { id: 'speakers', kind: 'component', group: 'audio', ...SV, ...IN, requiresOut: ['wlan'],
    name: L('Alto-falantes esquerdo e direito (2 × 2 W)', 'Left and right speakers (2 × 2 W)', 'Haut-parleurs gauche et droit (2 × 2 W)'),
    pos: [0, 0.6, 0], geo: { type: 'speakerSet', w: 20, d: 40, h: 4.5, units: [{ x: 146, z: 68 }, { x: -146, z: 68 }] },
    motion: { type: 'lift', lift: 24 }, info: 'speakers', conf: 'confirmed', src: ['om'] },

  // ===== assembly inner frame (8 × M2x3) =====
  ...screws('if_s', [[-140, 16], [-90, 22], [-40, 22], [10, 22], [60, 22], [110, 22], [140, 16], [0, 40]], 'inner', M2x3, ['Parafuso da estrutura interna', 'Assembly inner frame screw', 'Vis du cadre interne'], { group: 'enclosure', info: 'inner' })
    .map((s) => ({ ...s, pos: [s.pos[0], 6.6, s.pos[2]] })),
  { id: 'inner', kind: 'component', group: 'enclosure', ...SV, ...IN, requiresOut: ['battery', 'wlan', 'ssd', 'speakers'], bench: 'back',
    name: L('Estrutura interna (assembly inner frame)', 'Assembly inner frame', 'Cadre interne (assembly inner frame)'),
    pos: at(0, 6.0, 28), geo: { type: 'box', w: 296, h: 0.5, d: 30, mat: 'steel', r: 1 }, motion: { type: 'lift', lift: 26 },
    info: 'inner', conf: 'confirmed', src: ['om'] },

  // ===== display: cable bracket + JEDP1, 4 hinge screws =====
  ...screws('db_s', [[-58, -96], [-26, -96]], 'disp_bkt', M2x3, ['Parafuso do suporte do cabo da tela', 'Display cable bracket screw', 'Vis du support du câble d’écran'], { group: 'display', info: 'lcdconn' }),
  { id: 'disp_bkt', kind: 'component', group: 'display', ...SV, ...IN, bench: 'right',
    name: L('Suporte do cabo da tela', 'Display cable bracket', 'Support du câble d’écran'),
    pos: at(-42, ON_BOARD + 2.4, -96), geo: { type: 'box', w: 40, h: 0.3, d: 8, mat: 'steel', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'lcdconn', conf: 'confirmed', src: ['om'] },
  cable('lcd_conn', L('Cabo da tela (JEDP1, com aba)', 'Display cable (JEDP1, pull tab)', 'Câble d’écran (JEDP1, languette)'), -42, -96, 22, ['display', 'board'],
    { group: 'display', info: 'lcdconn', to: [-10, -0.6, -10], more: { blockedBy: ['cover', 'disp_bkt'] } }),
  ...[[-128, -100], [-114, -92], [114, -92], [128, -100]].map(([x, z], i) => screw(`hinge_s${i + 1}`,
    n('Parafuso da dobradiça', 'Hinge screw', 'Vis de charnière', i + 1), x, ON_BOARD + 1.6, z, 'display', M25x5, { group: 'display', info: 'display' })),
  { id: 'display', kind: 'assembly', group: 'display', ...TOP, lidOpen: true, safety: 'isolated', bench: 'back', requiresOut: ['wlan'],
    name: L('Tela completa (painel, câmera, antenas)', 'Display assembly (panel, camera, antennas)', 'Écran complet (dalle, caméra, antennes)'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 70 },
    info: 'display', conf: 'confirmed', src: ['om'] },

  // ===== system board: brackets and cables first =====
  screw('fpb_s', L('Parafuso do suporte do leitor de digitais', 'Fingerprint reader bracket screw', 'Vis du support du lecteur d’empreintes'), 112, ON_BOARD + 2.6, -92, 'fpr_bkt', M2x3, { group: 'board', info: 'power' }),
  { id: 'fpr_bkt', kind: 'component', group: 'board', ...SV, ...IN, bench: 'right',
    name: L('Suporte do leitor de digitais', 'Fingerprint reader bracket', 'Support du lecteur d’empreintes'),
    pos: at(118, ON_BOARD + 2.4, -88), geo: { type: 'box', w: 16, h: 0.3, d: 10, mat: 'steel', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'power', conf: 'confirmed', src: ['om'] },
  cable('fpr_conn', L('Cabo do botão liga/desliga / leitor de digitais (JFPBTN1)', 'Power button / fingerprint reader cable (JFPBTN1)', 'Câble du bouton d’alimentation / lecteur d’empreintes (JFPBTN1)'), 118, -88, 8, ['pwr', 'board'],
    { group: 'board', info: 'power', conf: 'approx', to: [8, -0.6, -6], more: { blockedBy: ['cover', 'fpr_bkt'] } }),
  cable('cam_conn', L('Cabo da câmera / IR (JIR1)', 'Camera / IR cable (JIR1)', 'Câble caméra / IR (JIR1)'), -14, -98, 8, ['board'],
    { group: 'camera', info: 'camconn', to: [6, -0.6, -8] }),
  cable('ush_conn', L('Cabo da placa USH (JUSH1, com trava)', 'USH board cable (JUSH1, latch)', 'Nappe de la carte USH (JUSH1, loquet)'), -70, 18, 12, ['board'],
    { group: 'board', info: 'ush', to: [0, -0.4, 14] }),
  cable('tp_conn', L('Cabo do touchpad (JITP1, com trava)', 'Touchpad cable (JITP1, latch)', 'Nappe du pavé tactile (JITP1, loquet)'), 0, 18, 12, ['board'],
    { group: 'input', info: 'touchpad', to: [0, -0.4, 16] }),
  ...screws('usbc_s', [[-150, -50], [-150, -34], [-150, -20]], 'board', M2x5, ['Parafuso do suporte USB-C', 'USB Type-C bracket screw', 'Vis du support USB-C'], { group: 'board', info: 'board' }),
  ...screws('mb_s', [[-60, -14], [40, -86], [70, 10]], 'board', M2x4, ['Parafuso da placa-mãe', 'System board screw', 'Vis de la carte mère'], { group: 'board', info: 'board' }),
  { id: 'board', kind: 'component', group: 'board', ...SV, ...IN, bench: 'back',
    requiresOut: ['battery', 'ram1', 'ram2', 'ssd', 'wlan', 'rtc', 'fan', 'heatsink', 'inner', 'disp_bkt', 'fpr_bkt'],
    name: L('Placa-mãe (com suporte USB-C)', 'System board (with USB Type-C bracket)', 'Carte mère (avec support USB-C)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 5450, smd: 300, outline: [[-154, -102], [154, -102], [154, 22], [-154, 22]],
      keepouts: [{ x: -CPU.x, z: CPU.z, w: 44, d: 36 }, { x: -RAM_X, z: -63, w: 76, d: 72 }, { x: -SSD.x, z: SSD.z - 4, w: 26, d: 36 }, { x: -WLAN.x, z: WLAN.z - 4, w: 26, d: 34 }],
      features: [
        { type: 'socket', x: -RAM_X, z: -80, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' }, { type: 'socket', x: -RAM_X, z: -46, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' },
        { type: 'socket', x: -SSD.x, z: SSD.z - 16, w: 24, h: 2.6, d: 5, sub: 'm2-socket' }, { type: 'socket', x: -WLAN.x, z: WLAN.z - 16, w: 24, h: 2.6, d: 5, sub: 'm2-socket' },
        { type: 'port', x: 147, z: -80, w: 16, h: 6.6, d: 18, sub: 'port:rj45' }, { type: 'port', x: 146, z: -58, w: 13, h: 5.2, d: 13.5, sub: 'port:usbal' },
        { type: 'port', x: 147, z: -42, w: 10, h: 3.2, d: 9, sub: 'port:tb1' }, { type: 'port', x: 147, z: -28, w: 10, h: 3.2, d: 9, sub: 'port:tb2' },
        { type: 'connBlack', x: -148, z: -6, w: 11, h: 5, d: 6.5, sub: 'port:audio' }, { type: 'port', x: -146, z: -26, w: 13, h: 5.2, d: 13.5, sub: 'port:usbar' },
        { type: 'port', x: -146, z: -48, w: 12, h: 5.2, d: 15, sub: 'port:hdmi' },
        { type: 'box', x: 150, z: -34, w: 6, h: 1.2, d: 40, sub: 'usbc-bracket' },
        { type: 'conn', x: 42, z: -96, w: 22, h: 0.9, d: 4.4 }, { type: 'conn', x: 14, z: -98, w: 8, h: 0.9, d: 3.4 }, { type: 'conn', x: -118, z: -88, w: 8, h: 0.9, d: 3.4 },
        { type: 'conn', x: 70, z: 18, w: 12, h: 1.0, d: 3.6 }, { type: 'conn', x: 0, z: 18, w: 12, h: 1.0, d: 3.6 }, { type: 'conn', x: 60, z: 14, w: 6, h: 0.9, d: 3.2 },
        { type: 'conn', x: 0, z: 22, w: 18, h: 1.2, d: 4 }, { type: 'conn', x: -61, z: -96, w: 6, h: 0.9, d: 3.2 }, { type: 'conn', x: -60, z: -40, w: 5, h: 0.9, d: 3 },
        { type: 'coil', x: 30, z: -94, w: 7, h: 3, d: 7 }, { type: 'coil', x: 20, z: -94, w: 7, h: 3, d: 7 }, { type: 'coil', x: 10, z: -94, w: 7, h: 3, d: 7 },
      ] },
    motion: { type: 'lift', lift: 34 }, info: 'board', conf: 'confirmed', src: ['om'] },
  { id: 'cpu', kind: 'soldered', soldered: true, group: 'board', ...SV, host: 'board', blockedBy: ['cover', 'heatsink'],
    name: L('Processador Intel (BGA soldado)', 'Intel processor (soldered BGA)', 'Processeur Intel (BGA soudé)'),
    pos: at(CPU.x, 1.0, CPU.z), geo: { type: 'cpuPackage', w: 46, d: 25, dies: [{ x: -9, z: 0, w: 16, d: 12 }, { x: 10, z: 0, w: 12, d: 10 }] },
    info: 'cpu', conf: 'confirmed', src: ['om'] },

  // ===== after the system board: power-button board and keyboard =====
  ...screws('pwr_s', [[124, -98], [140, -98]], 'pwr', M2x25, ['Parafuso da placa do botão liga/desliga', 'Power-button board screw', 'Vis de la carte du bouton d’alimentation'],
    { group: 'board', info: 'power', blockedBy: ['cover', 'board'] }).map((s) => ({ ...s, pos: [s.pos[0], 0.2, s.pos[2]] })),
  { id: 'pwr', kind: 'component', group: 'board', ...SV, blockedBy: ['cover', 'board'], safety: 'isolated', bench: 'right',
    name: L('Placa do botão liga/desliga (com cabo)', 'Power-button board (with its cable)', 'Carte du bouton d’alimentation (avec son câble)'),
    pos: at(132, -0.6, -98), geo: { type: 'box', w: 22, h: 1.2, d: 9, mat: 'pcbDark', r: 0.5 }, motion: { type: 'lift', lift: 12 },
    info: 'power', conf: 'confirmed', src: ['om'] },
  ...[['kb_conn', L('Cabo do teclado (JKBTP1, no touchpad)', 'Keyboard cable (JKBTP1, on the touchpad)', 'Nappe du clavier (JKBTP1, sur le pavé tactile)'), -20],
    ['kbl_conn', L('Cabo da iluminação do teclado (LIGHTING, no touchpad)', 'Keyboard backlight cable (LIGHTING, on the touchpad)', 'Nappe du rétroéclairage (LIGHTING, sur le pavé tactile)'), 20]].map(([id, name, x]) => ({
    id, kind: 'connector', group: 'input', ...SV, connects: ['keyboard'], blockedBy: ['cover', 'board'], safety: 'isolated', name,
    pos: at(x, 0.2, 26), geo: { type: 'ribbon', w: 14, to: [0, -0.4, -12] }, outPose: { pos: [0, 2, 3], rot: [0.4, 0, 0] },
    info: 'keyboard', conf: 'confirmed', src: ['om'] })),
  ...KB_BKT_SCREWS.map(([x, z], i) => screw(`kb_s${i + 1}`, n('Parafuso do suporte do teclado', 'Keyboard bracket screw', 'Vis du support du clavier', i + 1),
    x, 0.2, z, 'keyboard', M2x2, { group: 'input', info: 'keyboard', blockedBy: ['cover', 'board'] })),
  { id: 'keyboard', kind: 'panel', group: 'input', frame: 'top', access: 'bottom', blockedBy: ['cover', 'board'], safety: 'isolated', bench: 'back',
    name: L('Teclado com suporte (keyboard assembly)', 'Keyboard assembly (keyboard + bracket)', 'Clavier avec support (keyboard assembly)'),
    pos: [0, KB_Y, 0], geo: { type: 'keyboardPanel', t: 1.2, pivotZ: 0 }, motion: { type: 'lift', lift: -24 },
    info: 'keyboard', conf: 'confirmed', src: ['om'] },
];

export const system = {
  // The manual's Service Mode (B + power button) cuts the battery off without unplugging it. The simulator has no such
  // mode: it uses the manual's fallback, unplugging the battery cable, as the isolation point. A coin cell keeps the clock.
  isolation: { connector: 'batt_conn', battery: 'battery', rtcLoss: false },
  chargePort: 'tb1',
  ramType: 'DDR5',
  ramMaxSpeed: 5600,
  ramOfficialMaxGB: 64,
  roles: {
    frame: 'topcover', keys: 'keyboard', cover: 'cover', board: 'board', cpu: 'cpu',
    battery: 'battery', battConn: 'batt_conn',
    powerButton: ['pwr', 'fpr_conn'],
    fans: [{ part: 'fan', conn: 'fan_conn', rotor: 0 }], heatsink: 'heatsink',
    ram: [{ part: 'ram1', latches: ['ram1_la', 'ram1_lb'] }, { part: 'ram2', latches: ['ram2_la', 'ram2_lb'] }],
    storage: [{ part: 'ssd', screw: 'ssd_shield' }],
    wlan: 'wlan', antennas: ['ant_main', 'ant_aux'],
    display: 'display', displayConn: 'lcd_conn', keyboardConn: 'kb_conn', backlightConn: 'kbl_conn',
    cameras: [{ part: 'display', conn: 'cam_conn' }],
    touchpad: 'topcover', touchpadConn: 'tp_conn',
    speakers: [{ part: 'speakers', conn: 'spk_conn' }],
    rtc: 'rtc', rtcConn: 'rtc_conn',
  },
};
