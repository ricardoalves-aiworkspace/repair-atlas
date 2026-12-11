// Lenovo ThinkPad T14 Gen 5 (Intel, 21ML / 21MM, 2024) — geometry, parts, fasteners, connectors and dependencies.
//
// Service ORDER, prerequisites, screw sizes, colours, torques and counts come from Lenovo's Hardware Maintenance
// Manual for the ThinkPad T14 Gen 5 / P14s Gen 5 AMD / T16 Gen 3 (fourth edition, February 2026, source `hmm`).
// Dimensions, ports, memory and battery options come from Lenovo PSREF (source `psref`). The manual is paraphrased,
// never copied, and every part links it. Some FRUs are marked by Lenovo for authorized service technicians: the
// simulator only shows the order and says so.
//   keyboard (2 screws from below, then from above: push toward the display, pivot, turn over onto the palm rest,
//   2 connectors) — independent of the base cover
//   base cover (7 captive screws, hooks at the rear corners) → SSD (1 screw) · memory shielding cap → memory
//   (2 slots) · I/O bracket (3 screws) · thermal fan assembly (camera cable, fan cable, 5 captive screws)
//   · RJ45 door bracket (2) → USB board cable → USB board (1) → power button (2)
//   battery (2 captive screws) → speakers (cable + 4 screws) · coin cell · trackpad (cable, mylar, 7 screws)
//   LCD unit: I/O bracket out, LCD / antenna / camera cables, 6 hinge screws, open wide and lift
//   system board: everything above except the display, then 3 screws
// Optional FRUs the reference configuration does not carry (WWAN card and antennas, nano-SIM tray, smart card
// reader, NFC) are not modelled; the notes list them.
//
// Coordinate frames (millimetres), as in the Tecra and MacBook models:
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : upside-down. service x = -top x; service y = CEILING - top y.
// Positions and outlines of ALL internal parts are approximations laid out from the manual's drawings; not CAD data.
import { L } from '../../i18n/index.js';

const W = 315.9; const D = 223.7; const H = 17.7;        // [psref] 315.9 × 223.7 × 17.7 mm
const BASE_H = 12.4; const LID_T = H - BASE_H;           // base / lid split: approximation
const CEILING = BASE_H - 4.0;                            // underside of the keyboard back-plate (top y)
const COVER_T = 1.2; const COVER_INNER = CEILING - 1.5;  // base cover: inner face at top y 1.5 (service y)
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const BOARD_Y = 0.5; const ON_BOARD = BOARD_Y + 1.0;     // service y of the system board underside / component side
const KB_Y = CEILING;                                    // keyboard back-plate in its well (top frame)
const PIVOT_Z = 10;                                      // front edge of the keyboard well (it turns over about it)
const PI = Math.PI;
const sv = (x, z) => [-x, z];                            // top (x, z) → service (x, z)
const at = (x, y, z) => { const [sx, sz] = sv(x, z); return [sx, y, sz]; };
const TILT = (rad) => [-rad, 0, 0];

const P = 18.6; // key pitch (approximation)
const k = (label, units = 1, opts = {}) => [label, units, opts];
const FN = 15 / 17;
const keyboard = {
  well: { x: 0, z: -44, w: 284, d: 108 }, x0: -139.5, pitch: P, pitchZ: 18.5, gap: 2.4, noLed: true,
  rows: [
    { z: -89, h: 11, keys: [k('Esc', FN), ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map((f) => k(f, FN)), k('Home', FN), k('End', FN), k('Ins', FN), k('Del', FN)] },
    { z: -73.5, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('Backspace', 2)] },
    { z: -55, keys: [k('Tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\', 1.5)] },
    { z: -36.5, keys: [k('Caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('Enter', 2.25)] },
    { z: -18, keys: [k('Shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('Shift', 2.75, { code: 'ShiftR' })] },
    { z: 0.5, keys: [k('Fn'), k('Ctrl', 1, { code: 'CtrlL' }), k('Win'), k('Alt', 1, { code: 'AltL' }), k('', 5, { code: 'Space' }), k('Alt', 1, { code: 'AltR' }), k('Copilot'), k('Ctrl', 1, { code: 'CtrlR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1, { code: 'UpDown' }), k('→', 1, { code: 'Right' })] },
  ],
};
const TP = { x: 0, z: 52, w: 115, d: 60 };                // [psref] trackpad size; position approximate

export const geometry = {
  chassis: { w: W, d: D, r: 6, totalH: H, baseH: BASE_H, wallBottom: CEILING - COVER_INNER + 1.4, deckT: 1.2, ceilingY: CEILING, color: 0x1f2124 },
  keyboard,
  touchpad: TP,
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (110 * PI) / 180, maxAngleDeg: 180,
    screen: { w: 301.6, h: 188.5, dz: 6 }, camInset: 7, mics: [-14, 14],
    hinges: [-118, 118], hingeLen: 34, bracketY: (CEILING - 2.0) - AXIS_Y,
  },
  // [psref] + [hmm] side views. Left side on the system board, right side on the USB board. Order along each side
  // follows the manual's drawing; exact z values are approximations. Optional smart card and nano-SIM slots are left out.
  ports: [
    { id: 'tb1', side: 'left', type: 'usbc', z: -84, name: L('USB-C Thunderbolt 4 (USB4 40 Gbps) — carga, vídeo, dados', 'USB-C Thunderbolt 4 (USB4 40 Gbps) — charging, video, data', 'USB-C Thunderbolt 4 (USB4 40 Gbit/s) — charge, vidéo, données') },
    { id: 'tb2', side: 'left', type: 'usbc', z: -70, name: L('USB-C Thunderbolt 4 (USB4 40 Gbps) — carga, vídeo, dados', 'USB-C Thunderbolt 4 (USB4 40 Gbps) — charging, video, data', 'USB-C Thunderbolt 4 (USB4 40 Gbit/s) — charge, vidéo, données') },
    { id: 'hdmi', side: 'left', type: 'hdmi', z: -52, name: L('HDMI 2.1', 'HDMI 2.1', 'HDMI 2.1') },
    { id: 'usbal', side: 'left', type: 'usba', blue: true, z: -32, name: L('USB-A 5 Gbps (Always On)', 'USB-A 5 Gbps (Always On)', 'USB-A 5 Gbit/s (Always On)') },
    { id: 'audio', side: 'left', type: 'audio', z: -14, name: L('Áudio combo 3,5 mm', '3.5 mm combo audio jack', 'Prise audio combinée 3,5 mm') },
    { id: 'lock', side: 'right', type: 'lock', z: -66, name: L('Trava de segurança (Nano)', 'Security lock slot (Nano)', 'Fente antivol (Nano)') },
    { id: 'rj45', side: 'right', type: 'rj45', z: -36, dy: -0.4, name: L('Rede RJ-45 (porta com tampa articulada)', 'RJ-45 network jack (hinged door)', 'Prise réseau RJ-45 (trappe articulée)') },
    { id: 'usbar', side: 'right', type: 'usba', blue: true, z: -10, name: L('USB-A 5 Gbps', 'USB-A 5 Gbps', 'USB-A 5 Gbit/s') },
  ],
};

// ---------- helpers ----------
const SV = { frame: 'service', access: 'bottom' };
const TOP = { frame: 'top', access: 'top' };
const IN = { blockedBy: ['cover'], safety: 'isolated' };
const UNDER_BATT = { blockedBy: ['cover', 'battery'], safety: 'isolated' };
const scr = (name, head, len, black = true) => ({ name, head, len, black });
const CAPTIVE = scr('Phillips', 4.4, 3.5);                // captive: the name of each part says so; size not in the manual
const M2_25 = scr('M2.0 × 2.5 mm', 3.6, 2.5);
const M2_23 = scr('M2.0 × 2.3 mm', 3.6, 2.3);
const M2_35 = scr('M2.0 × 3.5 mm', 3.6, 3.5);
const M2_30S = scr('M2.0 × 3.0 mm', 3.6, 3.0, false);
const M2_74 = scr('M2.0 × 7.4 mm', 3.6, 4);
const M16 = scr('M1.6 × 2.1 mm · 0.1 N·m', 2.8, 2.1);
const M25 = scr('M2.5 × 4.5 mm · 0.29 N·m', 4.4, 4);
const SSD_SCREW = scr('M2.0 × 2.5 mm · 0.18 N·m', 3.8, 2.5);  // flat head, nylon-coated (see info)
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const screw = (id, name, x, y, z, retains, spec, extra = {}) => ({
  id, kind: 'screw', group: 'board', name, ...SV, pos: at(x, y, z), retains, ...IN,
  geo: { type: 'screw', head: spec.head, len: spec.len, black: spec.black }, motion: { type: 'unscrew', rise: 6, turns: 4 },
  spec: spec.name, conf: 'confirmed', src: ['hmm'], ...extra,   // count, size, colour: manual; position: approximation
});
const screws = (prefix, pts, retains, spec, name, extra = {}) => pts.map(([x, z], i) => screw(`${prefix}${i + 1}`, n(...name, i + 1), x, ON_BOARD + 0.8, z, retains, spec, extra));
// cable on a board connector; `num` is its number in the manual's system-board connector table
const cable = (id, name, x, z, w, connects, extra = {}) => ({
  id, kind: 'connector', group: extra.group || 'board', ...SV, ...IN, connects, name,
  pos: at(x, ON_BOARD, z), geo: extra.plug ? { type: 'plug', ...extra.plug } : { type: 'ribbon', w, to: extra.to || [0, -0.6, 10] },
  outPose: { pos: [0, 2, 0], rot: [0.5, 0, 0] }, info: extra.info, conf: extra.conf || 'confirmed', src: ['hmm'], ...(extra.more || {}),
});

const COVER_SCREWS = [[-140, -96], [0, -100], [140, -96], [-140, 20], [140, 20], [-80, 100], [80, 100]];
const KB_SCREWS = [[-40, -40], [40, -40]];
const CPU = { x: -15, z: -70 };
const FAN = { x: 108, z: -76 };
const THERMAL_SCREWS = [[CPU.x - 18, CPU.z - 16], [CPU.x + 18, CPU.z - 16], [CPU.x + 18, CPU.z + 16], [CPU.x - 18, CPU.z + 16], [FAN.x - 26, FAN.z + 18]];
const RAM_X = -98;
const SSD = { x: 40, z: -28 };

// Memory: two SO-DIMM sockets under the shielding cap. The manual numbers them slot 1 and slot 2 and wants slot 1
// filled first; the side-by-side layout is an approximation of its drawing.
const ramSlot = (i, z) => {
  const id = `ram${i}`;
  const blocked = { blockedBy: ['cover', 'ram_cap'], safety: 'isolated' };
  const latch = (side, sx) => ({
    id: `${id}_l${side}`, kind: 'latch', group: 'memory', ...SV, retains: id, ...blocked,
    name: L(`Trava ${side.toUpperCase()} do slot ${i}`, `Slot ${i} latch ${side.toUpperCase()}`, `Clip ${side.toUpperCase()} de l’emplacement ${i}`),
    pos: at(RAM_X + sx * 36.4, ON_BOARD + 1.6, z + 12), geo: { type: 'box', w: 2.2, h: 3.2, d: 11, mat: 'steel', r: 0.3 }, outPose: { pos: [-sx * 2.4, 0, 0] },
    conf: 'confirmed', src: ['hmm'],
  });
  return [latch('a', -1), latch('b', 1), {
    id, kind: 'component', group: 'memory', ...SV, host: 'board', ...blocked,
    name: L(`Memória DDR5 · slot ${i}`, `DDR5 memory · slot ${i}`, `Mémoire DDR5 · emplacement ${i}`),
    pos: at(RAM_X, ON_BOARD + 2.0, z), geo: { type: 'sodimm' }, slot: { type: 'sodimm5', forms: ['ddr5-sodimm'], shape: 'ram-ddr5-8g-5600-t14' },
    seatLatch: [`${id}_la`, `${id}_lb`], poses: [{ when: [[`${id}_la`, 'out'], [`${id}_lb`, 'out']], rot: TILT(0.44) }],
    motion: { type: 'slide', dir: [0, 0, 1], dist: 16 }, bench: 'right',
    info: 'ram', conf: 'confirmed', src: ['hmm', 'psref'],
  }];
};

export const parts = [
  // ===== enclosure =====
  { id: 'topcover', kind: 'frame', fixed: true, group: 'enclosure', ...TOP, pos: [0, 0, 0], geo: { type: 'topCover', noKeys: true },
    name: L('Moldura do teclado com apoio de mãos', 'Keyboard bezel with palm rest', 'Cadre du clavier avec repose-poignets'),
    info: 'topcover', conf: 'confirmed', src: ['hmm'] },

  // ===== keyboard: 2 screws from below, then from above with the lid open =====
  ...KB_SCREWS.map(([x, z], i) => screw(`kb_s${i + 1}`, n('Parafuso do teclado (por baixo)', 'Keyboard screw (from below)', 'Vis du clavier (par-dessous)', i + 1),
    x, COVER_INNER + COVER_T, z, 'keyboard', CAPTIVE, { group: 'input', blockedBy: [], safety: 'off', info: 'keyboard' })),
  { id: 'kb_latch', kind: 'latch', group: 'input', ...TOP, lidOpen: true, retains: 'keyboard', requiresOut: ['kb_s1', 'kb_s2'], safety: 'off', follows: 'keyboard',
    name: L('Travas do teclado (empurrar em direção à tela)', 'Keyboard latches (push toward the display)', 'Loquets du clavier (pousser vers l’écran)'),
    pos: [0, BASE_H + 0.2, PIVOT_Z - 4], geo: { type: 'box', w: 40, h: 0.6, d: 3, mat: 'steel', r: 0.3 }, outPose: { pos: [0, 0, -3] },
    fit: [{ id: 'kbcable', part: 'kb_conn1', code: 'needFirst', when: [['kb_conn1', 'out'], ['keyboard', 'in']] },
      { id: 'kbcable2', part: 'kb_conn2', code: 'needFirst', when: [['kb_conn2', 'out'], ['keyboard', 'in']] }],
    info: 'keyboard', conf: 'confirmed', src: ['hmm'] },
  ...[[-30, 1], [30, 2]].map(([x, i]) => ({
    id: `kb_conn${i}`, kind: 'connector', group: 'input', ...TOP, connects: ['keyboard', 'board'], retains: 'keyboard', blockedBy: ['kb_latch'], safety: 'off',
    name: n('Conector do teclado', 'Keyboard connector', 'Connecteur du clavier', `${i} (#${21 + i})`),
    pos: [x, CEILING - BOARD_Y, -30], geo: { type: 'ribbon', w: 18, to: [0, KB_Y - CEILING + 1, 34] }, outPose: { pos: [0, 2, 3], rot: [-0.4, 0, 0] },
    info: 'keyboard', conf: 'confirmed', src: ['hmm'] })),
  { id: 'keyboard', kind: 'panel', group: 'input', ...TOP, lidOpen: true, safety: 'off', seatLatch: ['kb_latch'], bench: 'back',
    name: L('Teclado (com TrackPoint)', 'Keyboard (with TrackPoint)', 'Clavier (avec TrackPoint)'),
    pos: [0, KB_Y, PIVOT_Z], geo: { type: 'keyboardPanel', t: 1.2, pivotZ: PIVOT_Z, tabs: [{ x: -100, w: 12 }, { x: 0, w: 12 }, { x: 100, w: 12 }] },
    poses: [{ when: [['kb_latch', 'out']], pos: [0, 4.0 + 3.6, 0], rot: [PI - 0.04, 0, 0] }], motion: { type: 'lift', lift: 40 },
    info: 'keyboard', conf: 'confirmed', src: ['hmm', 'psref'] },

  // ===== base cover: 7 captive screws, then the hooks at the rear corners =====
  ...COVER_SCREWS.map(([x, z], i) => screw(`cs${i + 1}`, n('Parafuso cativo da tampa inferior', 'Base cover captive screw', 'Vis imperdable du capot inférieur', String.fromCharCode(97 + i)),
    x, COVER_INNER + COVER_T, z, 'cover', CAPTIVE, { group: 'enclosure', blockedBy: [], safety: 'off', info: 'cover' })),
  { id: 'cover_hooks', kind: 'latch', group: 'enclosure', ...SV, retains: 'cover', safety: 'off', follows: 'cover', requiresOut: COVER_SCREWS.map((_, i) => `cs${i + 1}`),
    name: L('Ganchos da tampa (cantos traseiros, menos de 5 kg)', 'Cover hooks (rear corners, under 5 kg)', 'Crochets du capot (coins arrière, moins de 5 kg)'),
    pos: at(-140, COVER_INNER + COVER_T, -104), geo: { type: 'plectrum', w: 20, h: 0.8, d: 16, mat: 'pick' }, outPose: { pos: [0, 4, -4], rot: [-0.5, 0, 0] },
    info: 'cover', conf: 'confirmed', src: ['hmm'] },
  { id: 'cover', kind: 'panel', group: 'enclosure', ...SV, pos: [0, COVER_INNER, 0], safety: 'off', bench: 'back',
    geo: { type: 'bottomCover', t: COVER_T, lip: 1.4,
      vents: [{ x: -FAN.x, z: FAN.z, w: 60, d: 40, count: 16 }, { x: 0, z: -40, w: 120, d: 10, count: 22 }],
      feet: [{ x: 0, z: -96, w: 250, h: 1.6, d: 6 }, { x: 0, z: 98, w: 250, h: 1.4, d: 5 }] },
    name: L('Tampa inferior (base cover)', 'Base cover assembly', 'Capot inférieur (base cover)'),
    poses: [{ when: [['cover_hooks', 'out']], pos: [0, 1.1, 0], rot: [0.012, 0, 0] }], motion: { type: 'lift', lift: 44 },
    fit: [
      { id: 'ram1', part: 'ram1', when: [['ram1', 'in'], ['ram1_la', 'out'], ['ram1_lb', 'out']] },
      { id: 'ram2', part: 'ram2', when: [['ram2', 'in'], ['ram2_la', 'out'], ['ram2_lb', 'out']] },
      { id: 'ssd', part: 'ssd', when: [['ssd', 'in'], ['ssd_screw', 'out']] },
    ],
    info: 'cover', conf: 'confirmed', src: ['hmm'] },

  // ===== storage =====
  screw('ssd_screw', L('Parafuso do SSD', 'SSD screw', 'Vis du SSD'), SSD.x + 42, ON_BOARD + 2.4, SSD.z, 'ssd', SSD_SCREW, { group: 'storage', info: 'ssd' }),
  { id: 'ssd', kind: 'component', group: 'storage', ...SV, host: 'board', ...IN,
    name: L('SSD M.2 NVMe (PCIe 4.0 x4)', 'M.2 NVMe SSD (PCIe 4.0 x4)', 'SSD M.2 NVMe (PCIe 4.0 x4)'),
    pos: at(SSD.x, ON_BOARD + 1.4, SSD.z), rot: [0, PI / 2, 0], geo: { type: 'm2ssd' }, slot: { type: 'm2', forms: ['m2-2280-m'], shape: 'ssd-nvme-512' },
    poses: [{ when: [['ssd_screw', 'out']], rot: [0, PI / 2, -0.26] }], motion: { type: 'slide', dir: [1, 0, 0], dist: 12 }, bench: 'right',
    info: 'ssd', conf: 'confirmed', src: ['hmm', 'psref'] },

  // ===== memory: shielding cap (no screws), then two SO-DIMM slots =====
  { id: 'ram_cap', kind: 'component', group: 'memory', ...SV, ...IN, bench: 'right',
    name: L('Tampa de blindagem da memória', 'Memory module shielding cap', 'Capot de blindage de la mémoire'),
    pos: at(RAM_X, ON_BOARD + 5.0, -63), geo: { type: 'box', w: 78, h: 0.3, d: 70, mat: 'shield', r: 1 }, motion: { type: 'lift', lift: 14 },
    info: 'ramcap', conf: 'confirmed', src: ['hmm'] },
  ...ramSlot(1, -82),
  ...ramSlot(2, -48),

  // ===== I/O bracket over the left ports (needed out for the display) =====
  ...screws('io_s', [[-146, -92], [-146, -60], [-146, -28]], 'io_bkt', M2_35, ['Parafuso do suporte de E/S', 'I/O bracket screw', 'Vis du support d’E/S'], { group: 'board', info: 'iobkt' }),
  { id: 'io_bkt', kind: 'component', group: 'board', ...SV, ...IN, bench: 'right',
    name: L('Suporte de E/S (portas esquerdas)', 'I/O bracket (left ports)', 'Support d’E/S (ports gauche)'),
    pos: at(-146, ON_BOARD + 3.2, -58), geo: { type: 'box', w: 10, h: 0.4, d: 82, mat: 'steel', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'iobkt', conf: 'confirmed', src: ['hmm'] },

  // ===== thermal fan assembly (fan + heat sink in one FRU) =====
  cable('cam_conn', L('Cabo da câmera / LED (#2)', 'Camera / LED cable (#2)', 'Câble caméra / LED (n° 2)'), 64, -100, 10, ['display', 'board'],
    { group: 'camera', info: 'camconn', conf: 'approx', to: [10, -0.6, -12] }),
  cable('fan_conn', L('Conector do ventilador (#3)', 'Fan connector (#3)', 'Connecteur du ventilateur (n° 3)'), FAN.x - 30, -100, 6, ['thermal', 'board'],
    { group: 'cooling', info: 'thermal', plug: { w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'blue', 'yellow'], to: [10, 0.4, 8] }, more: { retains: 'thermal', follows: 'thermal' } }),
  ...THERMAL_SCREWS.map(([x, z], i) => screw(`th_s${i + 1}`, n('Parafuso cativo do módulo térmico', 'Thermal fan assembly captive screw', 'Vis imperdable du module thermique', String.fromCharCode(97 + i)),
    x, ON_BOARD + 5.4, z, 'thermal', CAPTIVE, { group: 'cooling', info: 'thermal' })),
  { id: 'thermal', kind: 'component', group: 'cooling', ...SV, host: 'board', ...IN, requiresOut: ['cam_conn'], thermalInterface: true, bench: 'right',
    name: L('Módulo térmico (ventilador + dissipador)', 'Thermal fan assembly (fan + heat sink)', 'Module thermique (ventilateur + dissipateur)'),
    pos: [0, ON_BOARD + 3.8, 0], info: 'thermal', conf: 'confirmed', src: ['hmm'],
    geo: { type: 'thermalModule', plate: { x: -CPU.x, z: CPU.z, w: 40, d: 34 },
      pipes: [{ w: 7, pts: [[-CPU.x, CPU.z], [-CPU.x - 50, CPU.z - 22], [-FAN.x + 10, -104]] }, { w: 7, pts: [[-CPU.x - 6, CPU.z + 8], [-CPU.x - 60, CPU.z - 14], [-FAN.x + 2, -98]] }],
      fins: { x: -FAN.x, z: -104, w: 52, d: 7, h: 4.2, y0: -1.6, count: 30, axis: 'x' }, fan: { x: -FAN.x, z: FAN.z, y: -0.4, r: 24, h: 4.2 } } },

  // ===== USB board (right ports) and power button =====
  ...screws('rj_s', [[150, -46], [150, -26]], 'rj_bkt', M2_74, ['Parafuso do suporte da porta RJ45', 'RJ45 door bracket screw', 'Vis du support de la trappe RJ45'], { group: 'board', info: 'usbboard' }),
  { id: 'rj_bkt', kind: 'component', group: 'board', ...SV, ...IN, bench: 'right',
    name: L('Suporte da tampa da porta RJ45', 'RJ45 door bracket', 'Support de la trappe RJ45'),
    pos: at(150, ON_BOARD + 4.4, -36), geo: { type: 'box', w: 8, h: 0.4, d: 30, mat: 'steel', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'usbboard', conf: 'confirmed', src: ['hmm'] },
  cable('usb_cable', L('Cabo da placa USB (#1 na placa-mãe)', 'USB board cable (#1 on the system board)', 'Nappe de la carte USB (n° 1 sur la carte mère)'), 82, -26, 12, ['usbboard', 'board'],
    { info: 'usbboard', to: [24, -0.4, 2], more: { blockedBy: ['cover', 'rj_bkt'], retains: 'usbboard', follows: 'usbboard' } }),
  screw('usb_s1', L('Parafuso da placa USB', 'USB board screw', 'Vis de la carte USB'), 118, ON_BOARD + 0.8, -4, 'usbboard', M2_30S, { group: 'board', info: 'usbboard' }),
  { id: 'usbboard', kind: 'component', group: 'board', ...SV, ...IN, requiresOut: ['rj_bkt'], bench: 'right',
    name: L('Placa USB (USB-A, RJ-45, SIM, leitor de digitais)', 'USB board (USB-A, RJ-45, SIM, fingerprint)', 'Carte USB (USB-A, RJ-45, SIM, empreintes)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 145, smd: 60, outline: [[-152, -50], [-112, -50], [-112, 8], [-152, 8]],
      features: [{ type: 'port', x: -146, z: -36, w: 16, h: 6.6, d: 18, sub: 'port:rj45' }, { type: 'port', x: -146, z: -10, w: 14, h: 5.2, d: 13, sub: 'port:usbar' },
        { type: 'conn', x: -120, z: -26, w: 4, h: 1, d: 12 }, { type: 'connBlack', x: -128, z: 2, w: 8, h: 1, d: 3 }] },
    motion: { type: 'lift', lift: 22 }, info: 'usbboard', conf: 'confirmed', src: ['hmm', 'psref'] },
  ...screws('pwr_s', [[132, -98], [150, -98]], 'pwr', M2_23, ['Parafuso do botão liga/desliga', 'Power button screw', 'Vis du bouton d’alimentation'], { group: 'board', info: 'power' }),
  { id: 'pwr', kind: 'component', group: 'board', ...SV, ...IN, requiresOut: ['usbboard'], bench: 'right',
    name: L('Botão liga/desliga (com ou sem leitor de digitais)', 'Power button (with or without fingerprint reader)', 'Bouton d’alimentation (avec ou sans lecteur d’empreintes)'),
    pos: at(141, ON_BOARD + 2.6, -98), geo: { type: 'box', w: 20, h: 1.6, d: 9, mat: 'pcbDark', r: 0.5 }, motion: { type: 'lift', lift: 12 },
    info: 'power', conf: 'confirmed', src: ['hmm'] },

  // ===== battery (the isolation point) =====
  screw('batt_s1', n('Parafuso cativo da bateria', 'Battery captive screw', 'Vis imperdable de la batterie', 1), -100, 1.2, 28, 'battery', CAPTIVE, { group: 'power', safety: 'off', info: 'battery' }),
  screw('batt_s2', n('Parafuso cativo da bateria', 'Battery captive screw', 'Vis imperdable de la batterie', 2), 100, 1.2, 28, 'battery', CAPTIVE, { group: 'power', safety: 'off', info: 'battery' }),
  { id: 'battery', kind: 'component', group: 'power', ...SV, blockedBy: ['cover'], safety: 'off', bench: 'left',
    name: L('Bateria interna 52,5 Wh (CRU, mylar cinza)', 'Built-in battery 52.5 Wh (CRU, grey mylar)', 'Batterie interne 52,5 Wh (CRU, mylar gris)'),
    pos: at(0, 0.4, 62), geo: { type: 'battery', w: 236, d: 76, h: 5, cells: 3, label: ['Li-ion  52.5 Wh', 'CRU · grey mylar'] },
    motion: { type: 'slide', dir: [0, 0, 1], dist: 18 }, info: 'battery', conf: 'confirmed', src: ['hmm', 'psref'] },

  // ===== under the battery: speakers, coin cell, trackpad =====
  cable('spk_conn', L('Conector dos alto-falantes (#13)', 'Speaker connector (#13)', 'Connecteur des haut-parleurs (n° 13)'), -56, -12, 6, ['speakers', 'board'],
    { group: 'audio', info: 'speakers', plug: { w: 6, d: 3, h: 1.5, wires: ['red', 'black', 'white', 'black'], to: [-60, -1, 90] }, more: { ...UNDER_BATT, retains: 'speakers', follows: 'speakers' } }),
  ...screws('spk_s', [[-150, 80], [-122, 104], [122, 104], [150, 80]], 'speakers', M2_25, ['Parafuso dos alto-falantes', 'Speaker screw', 'Vis des haut-parleurs'], { group: 'audio', ...UNDER_BATT, info: 'speakers' }),
  { id: 'speakers', kind: 'component', group: 'audio', ...SV, ...UNDER_BATT,
    name: L('Conjunto dos alto-falantes (2 × 2 W)', 'Speaker assembly (2 × 2 W)', 'Ensemble haut-parleurs (2 × 2 W)'),
    pos: [0, 0.6, 0], geo: { type: 'speakerSet', w: 22, d: 34, h: 4.5, units: [{ x: 136, z: 92 }, { x: -136, z: 92 }], lead: [56, -12] },
    info: 'speakers', conf: 'confirmed', src: ['hmm', 'psref'] },
  cable('rtc_conn', L('Conector da bateria de botão (#15)', 'Coin-cell battery connector (#15)', 'Connecteur de la pile bouton (n° 15)'), -124, -14, 5, ['rtc', 'board'],
    { group: 'power', info: 'rtc', plug: { w: 5, d: 3, h: 1.4, wires: ['red', 'black'], to: [-8, 1, 16] }, more: { ...UNDER_BATT, retains: 'rtc', follows: 'rtc' } }),
  { id: 'rtc', kind: 'component', group: 'power', ...SV, ...UNDER_BATT, bench: 'right',
    name: L('Bateria de botão (relógio / CMOS)', 'Coin-cell battery (clock / CMOS)', 'Pile bouton (horloge / CMOS)'),
    pos: at(-132, 2.6, 6), geo: { type: 'coinCell' }, motion: { type: 'lift', lift: 14 },
    info: 'rtc', conf: 'confirmed', src: ['hmm'] },
  { id: 'tp_mylar', kind: 'latch', group: 'input', ...SV, ...UNDER_BATT, retains: 'tp_conn', follows: 'trackpad',
    name: L('Mylar à prova d’água sobre o cabo do trackpad', 'Waterproof mylar over the trackpad cable', 'Mylar étanche sur la nappe du trackpad'),
    pos: at(10, 2.4, 16), geo: { type: 'box', w: 24, h: 0.1, d: 14, mat: 'mylar', r: 0.2 }, outPose: { pos: [0, 3, 6], rot: [0.6, 0, 0] },
    info: 'trackpad', conf: 'confirmed', src: ['hmm'] },
  cable('tp_conn', L('Cabo do trackpad (#18)', 'Trackpad cable (#18)', 'Nappe du trackpad (n° 18)'), 10, -12, 10, ['trackpad', 'board'],
    { group: 'input', info: 'trackpad', to: [0, 0.6, 34], more: { ...UNDER_BATT, retains: 'trackpad', follows: 'trackpad' } }),
  ...screws('tp_s', [[-62, 26], [-62, 52], [-62, 78], [62, 26], [62, 52], [62, 78], [0, 80]], 'trackpad', M16, ['Parafuso do trackpad', 'Trackpad screw', 'Vis du trackpad'],
    { group: 'input', ...UNDER_BATT, info: 'trackpad' }).map((s) => ({ ...s, pos: [s.pos[0], 3.0, s.pos[2]] })),
  { id: 'trackpad', kind: 'component', group: 'input', ...SV, ...UNDER_BATT,
    name: L('Trackpad (3 botões do TrackPoint)', 'Trackpad (3 TrackPoint buttons)', 'Trackpad (3 boutons TrackPoint)'),
    pos: at(TP.x, 0, TP.z), geo: { type: 'touchpad', depth: 3.6 }, motion: { type: 'lift', lift: 24 },
    info: 'trackpad', conf: 'confirmed', src: ['hmm', 'psref'] },

  // ===== display: cables, 6 hinge screws, then open wide and lift =====
  cable('lcd_conn', L('Cabo da tela (#6)', 'LCD cable (#6)', 'Câble d’écran (n° 6)'), -40, -100, 18, ['display', 'board'],
    { group: 'display', info: 'lcdconn', to: [-20, -0.6, -12] }),
  ...[['ant_main', 'Main', 24], ['ant_aux', 'Aux', 36]].map(([id, label, x]) => ({
    id, kind: 'connector', group: 'wireless', ...SV, ...IN, connects: ['display', 'board'],
    name: L(`Cabo de antena Wi-Fi ${label}`, `Wi-Fi antenna cable ${label}`, `Câble d’antenne Wi-Fi ${label}`),
    pos: at(x, 2.0, -111), geo: { type: 'antenna', color: label === 'Main' ? 'grey' : 'black', tipY: ON_BOARD + 0.6, path: [[0, 0], [1.5, 7], [0, 15]] }, outPose: { pos: [0, 2.2, 0] },
    info: 'antenna', conf: 'confirmed', src: ['hmm'] })),
  ...[[-126, -108], [-118, -100], [-110, -108], [110, -108], [118, -100], [126, -108]].map(([x, z], i) => screw(`hinge_s${i + 1}`,
    n('Parafuso da dobradiça', 'Hinge screw', 'Vis de charnière', i + 1), x, ON_BOARD + 1.6, z, 'display', M25, { group: 'display', info: 'display' })),
  { id: 'display', kind: 'assembly', group: 'display', ...TOP, lidOpen: true, safety: 'isolated', bench: 'back', requiresOut: ['io_bkt'],
    name: L('Tela completa (LCD unit: painel, câmera, antenas Wi-Fi)', 'LCD unit (panel, camera, Wi-Fi antennas)', 'Écran complet (LCD unit : dalle, caméra, antennes Wi-Fi)'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 70 },
    info: 'display', conf: 'confirmed', src: ['hmm', 'psref'] },

  // ===== system board =====
  ...screws('mb_s', [[-130, -104], [20, -24], [-60, -104]], 'board', M2_30S, ['Parafuso da placa-mãe', 'System board screw', 'Vis de la carte mère'], { group: 'board', info: 'board' }),
  { id: 'board', kind: 'component', group: 'board', ...SV, ...IN, bench: 'back',
    requiresOut: ['keyboard', 'ssd', 'ram_cap', 'ram1', 'ram2', 'battery', 'speakers', 'rtc', 'trackpad', 'io_bkt', 'thermal', 'usbboard', 'pwr'],
    name: L('Placa-mãe (system board)', 'System board', 'Carte mère (system board)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 1405, smd: 320, outline: [[-88, -110], [152, -110], [152, -14], [-82, -14], [-82, -54], [-88, -54]],
      keepouts: [{ x: -CPU.x, z: CPU.z, w: 44, d: 36 }, { x: -RAM_X, z: -65, w: 76, d: 72 }, { x: -SSD.x, z: SSD.z, w: 84, d: 24 }],
      features: [
        { type: 'socket', x: -RAM_X, z: -82, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' }, { type: 'socket', x: -RAM_X, z: -48, w: 72, h: 3.4, d: 5, sub: 'sodimm-socket' },
        { type: 'socket', x: -SSD.x + 42, z: SSD.z, w: 5, h: 2.6, d: 24, sub: 'm2-socket' },
        { type: 'port', x: 147, z: -84, w: 10, h: 3.2, d: 9, sub: 'port:tb1' }, { type: 'port', x: 147, z: -70, w: 10, h: 3.2, d: 9, sub: 'port:tb2' },
        { type: 'port', x: 146, z: -52, w: 12, h: 5.2, d: 15, sub: 'port:hdmi' }, { type: 'port', x: 146, z: -32, w: 13, h: 5.2, d: 13.5, sub: 'port:usbal' },
        { type: 'connBlack', x: 147, z: -14, w: 11, h: 5, d: 6.5, sub: 'port:audio' },
        { type: 'conn', x: 40, z: -100, w: 20, h: 0.9, d: 4.4 }, { type: 'conn', x: -64, z: -100, w: 10, h: 0.9, d: 3.6 }, { type: 'conn', x: -78, z: -100, w: 7, h: 0.9, d: 3.4 },
        { type: 'conn', x: -82, z: -26, w: 4, h: 1.0, d: 12 }, { type: 'conn', x: 56, z: -12, w: 7, h: 0.9, d: 3.4 }, { type: 'conn', x: 124, z: -14, w: 6, h: 0.9, d: 3.2 }, { type: 'conn', x: -10, z: -12, w: 12, h: 0.9, d: 3.6 },
        { type: 'chip', x: 40, z: -40, w: 10, h: 1.0, d: 10, sub: 'ec' }, { type: 'chip', x: -24, z: -34, w: 14, h: 1.0, d: 12, sub: 'wlan' },
        { type: 'coil', x: 4, z: -96, w: 7, h: 3, d: 7 }, { type: 'coil', x: 14, z: -96, w: 7, h: 3, d: 7 }, { type: 'coil', x: 24, z: -96, w: 7, h: 3, d: 7 },
      ] },
    motion: { type: 'lift', lift: 34 }, info: 'board', conf: 'confirmed', src: ['hmm'] },
  { id: 'cpu', kind: 'soldered', soldered: true, group: 'board', ...SV, host: 'board', blockedBy: ['cover', 'thermal'],
    name: L('Processador Intel Core Ultra (BGA soldado)', 'Intel Core Ultra processor (soldered BGA)', 'Processeur Intel Core Ultra (BGA soudé)'),
    pos: at(CPU.x, 1.0, CPU.z), geo: { type: 'cpuPackage', w: 50, d: 25, dies: [{ x: -10, z: 0, w: 16, d: 12 }, { x: 10, z: 0, w: 12, d: 10 }] },
    info: 'cpu', conf: 'confirmed', src: ['psref'] },
  { id: 'wlan', kind: 'soldered', soldered: true, group: 'wireless', ...SV, host: 'board', blockedBy: ['cover'],
    name: L('Wi-Fi / Bluetooth (na placa-mãe)', 'Wi-Fi / Bluetooth (on the system board)', 'Wi-Fi / Bluetooth (sur la carte mère)'),
    pos: at(24, 1.0, -34), geo: { type: 'box', w: 14, h: 1.0, d: 12, mat: 'shield', r: 0.2 },
    info: 'wlan', conf: 'approx', src: ['hmm', 'psref'] },
];

export const system = {
  // The manual disables the built-in battery in the firmware before any FRU. The simulator has no such mode:
  // taking the battery out (its connector separates as it slides) is the isolation point. A coin cell keeps the clock.
  isolation: { connector: 'battery', battery: 'battery', rtcLoss: false },
  chargePort: 'tb1',
  ramType: 'DDR5',
  ramMaxSpeed: 5600,
  ramOfficialMaxGB: 64,
  roles: {
    frame: 'topcover', keys: 'keyboard', cover: 'cover', board: 'board', cpu: 'cpu',
    battery: 'battery', battConn: null,
    powerButton: ['pwr'],
    fans: [{ part: 'thermal', conn: 'fan_conn', rotor: 0 }], heatsink: 'thermal',
    ram: [{ part: 'ram1', latches: ['ram1_la', 'ram1_lb'] }, { part: 'ram2', latches: ['ram2_la', 'ram2_lb'] }],
    storage: [{ part: 'ssd', screw: 'ssd_screw' }],
    wlanBuiltIn: 'Wi-Fi 6E AX211 / Wi-Fi 7 BE200', antennas: ['ant_main', 'ant_aux'],
    display: 'display', displayConn: 'lcd_conn', keyboardConn: ['kb_conn1', 'kb_conn2'],
    cameras: [{ part: 'display', conn: 'cam_conn' }],
    touchpad: 'trackpad', touchpadConn: 'tp_conn',
    speakers: [{ part: 'speakers', conn: 'spk_conn' }],
    ioBoard: { part: 'usbboard', conns: ['usb_cable'] },
    rtc: 'rtc', rtcConn: 'rtc_conn',
  },
};
