// Apple MacBook Air (13-inch, M3, 2024) — geometry, parts, fasteners, connectors and dependencies.
//
// Order, prerequisites, screw drivers, screw counts and Apple part numbers come from Apple's own Repair Manual
// (Self Service Repair, online edition: Screws, Exploded View, and one page per procedure). Facts are paraphrased,
// never copied, and every part links its procedure. The manual gives screw lengths only in its pictures, so the
// lengths drawn here are nominal and the spec text names driver and part number only.
//
// Coordinate frames (millimetres), as in the other models:
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : upside-down. service x = -top x; service y = CEILING - top y.
// Positions and outlines of ALL internal parts are approximations: Apple's exploded view is a drawing without
// dimensions. Only the outer size comes from Apple's technical specifications.
import { L } from '../../i18n/index.js';

const W = 304.1; const D = 215.0; const H = 11.3;         // [specs] 30.41 × 21.5 × 1.13 cm
const BASE_H = 7.4; const LID_T = H - BASE_H;            // base / lid split: approximation
const CEILING = BASE_H - 1.8;                            // underside of the top case deck (top y)
const COVER_T = 0.8; const COVER_INNER = CEILING - 1.0;  // bottom case: inner face at top y 1.0 (service y)
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const BOARD_Y = 0.3; const ON_BOARD = BOARD_Y + 0.7;     // service y of the logic board underside / component side
const PI = Math.PI;
const sv = (x, z) => [-x, z];                            // top (x, z) → service (x, z)
const at = (x, y, z) => { const [sx, sz] = sv(x, z); return [sx, y, sz]; };

// [specs] 78 (US) keys: 12 full-height function keys, inverted-T arrows, Touch ID at the top right.
const P = 17.8; // key pitch (approximation)
const k = (label, units = 1, opts = {}) => [label, units, opts];
const FN = 14.5 / 14; // esc, F1–F12 and Touch ID share the width of the rows below
const keyboard = {
  well: { x: 0, z: -47, w: 262, d: 104 }, x0: -129, pitch: P, pitchZ: 17, gap: 2.2, noLed: true,
  rows: [
    { z: -89, keys: [k('esc', FN, { code: 'Escape' }), ...Array.from({ length: 12 }, (_, i) => k(`F${i + 1}`, FN, { code: `F${i + 1}` })), k('', FN, { code: 'Power' })] },
    { z: -72, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('delete', 1.5, { code: 'Backspace' })] },
    { z: -55, keys: [k('tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\')] },
    { z: -38, keys: [k('caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('return', 1.75, { code: 'Enter' })] },
    { z: -21, keys: [k('shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('shift', 2.25, { code: 'ShiftR' })] },
    { z: -4, keys: [k('fn'), k('control', 1, { code: 'CtrlL' }), k('option', 1, { code: 'AltL' }), k('⌘', 1.25, { code: 'CmdL' }), k('', 5, { code: 'Space' }), k('⌘', 1.25, { code: 'CmdR' }), k('option', 1, { code: 'AltR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1, { code: 'UpDown' }), k('→', 1, { code: 'Right' })] },
  ],
};
const TP = { x: 0, z: 62, w: 134, d: 80 };

export const geometry = {
  chassis: { w: W, d: D, r: 7, totalH: H, baseH: BASE_H, wallBottom: CEILING - COVER_INNER + 1.2, deckT: 0.9, ceilingY: CEILING, color: 0xc9ccd0, metal: 0.2, rough: 0.5, uniform: true },
  keyboard,
  touchpad: TP,
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (112 * PI) / 180, maxAngleDeg: 135,
    screen: { w: 289.6, h: 188.2, dz: 3 }, camInset: 5, mics: [],             // [specs] 13.6" at 2560 × 1664
    hinges: [-110, 110], hingeLen: 36, bracketY: (CEILING - 1.6) - AXIS_Y,
  },
  // [specs] MagSafe 3, two Thunderbolt / USB 4 ports and a 3.5 mm jack. The manual puts the MagSafe 3 board behind
  // the LEFT hinge cover, the two USB-C boards beside it and the audio board behind the right speaker: the sides
  // follow from that; the distances along each side are approximations.
  ports: [
    { id: 'magsafe', side: 'left', type: 'usbc', z: -88, name: L('MagSafe 3 — carga', 'MagSafe 3 — charging', 'MagSafe 3 — charge') },
    { id: 'tb1', side: 'left', type: 'usbc', z: -70, name: L('Thunderbolt / USB 4 (USB-C) — carga, vídeo, dados', 'Thunderbolt / USB 4 (USB-C) — charging, video, data', 'Thunderbolt / USB 4 (USB-C) — charge, vidéo, données') },
    { id: 'tb2', side: 'left', type: 'usbc', z: -54, name: L('Thunderbolt / USB 4 (USB-C) — carga, vídeo, dados', 'Thunderbolt / USB 4 (USB-C) — charging, video, data', 'Thunderbolt / USB 4 (USB-C) — charge, vidéo, données') },
    { id: 'audio', side: 'right', type: 'audio', z: -86, name: L('Fone de ouvido 3,5 mm', '3.5 mm headphone jack', 'Prise casque 3,5 mm') },
  ],
};

// ---------- helpers ----------
const SV = { frame: 'service', access: 'bottom' };
const TOP = { frame: 'top', access: 'top' };
const IN = { blockedBy: ['bottomcase'], safety: 'isolated' };
const scr = (name, head) => ({ name, head });
const PL = (pn) => scr(`Pentalobe · ${pn}`, 3.2);
const IP = (size, pn) => scr(`Torx Plus ${size}IP${pn ? ` · ${pn}` : ''}`, [0, 1.5, 1.8, 2.2, 2.6, 3.0, 0, 0, 4.0][size]);
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const screw = (id, name, x, y, z, retains, spec, src, extra = {}) => ({
  id, kind: 'screw', group: 'board', name, ...SV, pos: at(x, y, z), retains, ...IN,
  geo: { type: 'screw', head: spec.head, len: 2.5, black: true }, motion: { type: 'unscrew', rise: 5, turns: 4 },
  spec: spec.name, conf: 'confirmed', src, ...extra,
});
const screws = (prefix, pts, retains, spec, name, src, extra = {}) => pts.map(([x, z], i) => screw(`${prefix}${i + 1}`, n(...name, i + 1), x, ON_BOARD + 0.9, z, retains, spec, src, extra));
// connector cowling: a small metal cover with 3IP screws (923-10367) over one or more flex-cable ends
const cowling = (id, name, x, z, w, d, pts, src, extra = {}) => [
  ...screws(`${id}_s`, pts, id, IP(3, '923-10367'), [`Parafuso da ${name.pt.toLowerCase()}`, `${name.en} screw`, `Vis du ${name.fr.toLowerCase()}`], src, { group: extra.group || 'board' }),
  { id, kind: 'component', group: extra.group || 'board', ...SV, ...IN, name: L(name.pt, name.en, name.fr), pos: at(x, ON_BOARD + 0.6, z), geo: { type: 'box', w, h: 0.3, d, mat: 'steel', r: 0.3 },
    motion: { type: 'lift', lift: 8 }, bench: 'right', conf: extra.conf || 'confirmed', src, ...(extra.more || {}) },
];
const cw = (pt, en, fr) => ({ pt, en, fr });
// press-fit flex-cable end
const flex = (id, name, x, z, w, connects, src, extra = {}) => ({
  id, kind: 'connector', group: extra.group || 'board', ...SV, ...IN, connects, name,
  pos: at(x, ON_BOARD, z), geo: { type: 'ribbon', w, to: extra.to || [0, -0.4, 10] }, outPose: { pos: [0, 2, 0], rot: [0.5, 0, 0] },
  info: extra.info, conf: extra.conf || 'confirmed', src, ...(extra.more || {}),
});

const SOC = { x: 0, z: -74 };

export const parts = [
  // ===== enclosure =====
  { id: 'topcase', kind: 'frame', fixed: true, group: 'enclosure', frame: 'top', pos: [0, 0, 0], geo: { type: 'topCover' },
    name: L('Carcaça superior com teclado', 'Top case with keyboard', 'Boîtier supérieur avec clavier'),
    info: 'topcase', conf: 'confirmed', src: ['parts', 'topcase'] },
  ...[[-140, 98, 'F'], [140, 98, 'F'], [-140, -98, 'R'], [140, -98, 'R']].map(([x, z, pn], i) => screw(`bc_s${i + 1}`,
    n(i < 2 ? 'Parafuso Pentalobe da carcaça inferior, frente' : 'Parafuso Pentalobe da carcaça inferior, trás', i < 2 ? 'Bottom case Pentalobe screw, front' : 'Bottom case Pentalobe screw, rear', i < 2 ? 'Vis Pentalobe du boîtier inférieur, avant' : 'Vis Pentalobe du boîtier inférieur, arrière', i < 2 ? i + 1 : i - 1),
    x, COVER_INNER + COVER_T, z, 'bc_clips', PL(pn === 'F' ? '923-10465 / 10466 / 10467' : '923-10468 / 10469 / 10470'), ['bc'], { group: 'enclosure', blockedBy: [], safety: 'off' })),
  { id: 'bc_clips', kind: 'latch', group: 'enclosure', ...SV, retains: 'bottomcase', requiresOut: ['bc_s1', 'bc_s2', 'bc_s3', 'bc_s4'], safety: 'off',
    name: L('4 presilhas internas (ventosa)', '4 internal clips (suction cup)', '4 clips internes (ventouse)'),
    pos: at(0, COVER_INNER + COVER_T, 100), geo: { type: 'plectrum', w: 22, h: 0.8, d: 16, mat: 'pick' }, outPose: { pos: [0, 4, 4], rot: [0.5, 0, 0] },
    info: 'bottomcase', conf: 'confirmed', src: ['bc'] },
  { id: 'bottomcase', kind: 'panel', group: 'enclosure', ...SV, pos: [0, COVER_INNER, 0], safety: 'off', bench: 'back',
    geo: { type: 'bottomCover', t: COVER_T, lip: 1.0, vents: [], feet: [[-130, -90], [130, -90], [-130, 90], [130, 90]].map(([x, z]) => ({ x, z, w: 10, h: 0.6, d: 10 })) },
    name: L('Carcaça inferior', 'Bottom case', 'Boîtier inférieur'),
    motion: { type: 'lift', lift: 30 }, info: 'bottomcase', conf: 'confirmed', src: ['bc'] },

  // ===== battery disconnect: the isolation point, right after the bottom case =====
  ...cowling('batt_cow', cw('Cobertura do conector da bateria', 'Battery connector cowling', 'Capot du connecteur de batterie'), -20, -40, 16, 7, [[-27, -40], [-13, -40]], ['bc'],
    { group: 'power', more: { safety: 'off', info: 'battconn' } }).map((p) => ({ ...p, safety: 'off' })),
  flex('batt_conn', L('Cabo flex da bateria (aba de poliéster)', 'Battery flex cable (polyester film tab)', 'Nappe de la batterie (languette en polyester)'), -20, -38, 12, ['battery', 'board'], ['bc'],
    { group: 'power', info: 'battconn', to: [0, -0.4, 10], more: { blockedBy: ['bottomcase', 'batt_cow'], safety: 'off' } }),

  // ===== trackpad (from inside, then it drops out through the top case) =====
  ...screws('tp_cs', [[14, -42], [26, -42]], 'tp_conn', IP(3, '923-10367'), ['Parafuso da cobertura do conector do trackpad', 'Trackpad connector cowling screw', 'Vis du capot du connecteur du trackpad'], ['tp', 'batt'], { group: 'input' }),
  flex('tp_conn', L('Cabo flex do trackpad (cobertura presa ao cabo)', 'Trackpad flex cable (cowling stays on the cable)', 'Nappe du trackpad (capot solidaire de la nappe)'), 20, -40, 12, ['trackpad', 'board'], ['tp', 'batt'],
    { group: 'input', info: 'trackpad', to: [0, -0.4, 40], more: { follows: 'trackpad' } }),
  ...[[-60, 30], [-60, 62], [-60, 94], [60, 30], [60, 62], [60, 94], [-22, 26], [22, 26], [-22, 98], [22, 98]].map(([x, z], i) => screw(`tp_s${i + 1}`,
    n('Parafuso do trackpad', 'Trackpad screw', 'Vis du trackpad', i + 1), x, ON_BOARD + 0.4, z, 'trackpad', IP(5, '923-10382'), ['tp'], { group: 'input' })),
  { id: 'trackpad', kind: 'component', group: 'input', ...TOP, lidOpen: true, safety: 'isolated', bench: 'right', requiresOut: ['tp_conn'],
    name: L('Trackpad Force Touch com cabo flex', 'Force Touch trackpad with flex cable', 'Trackpad Force Touch avec nappe'),
    pos: [TP.x, BASE_H - 2.6, TP.z], rot: [PI, 0, 0], geo: { type: 'touchpad', depth: 2.6 }, motion: { type: 'lift', lift: 26 },
    info: 'trackpad', conf: 'confirmed', src: ['tp'] },

  // ===== battery: tray screws and four stretch-release adhesive strips =====
  ...[[-84, -34, 4, '923-10387'], [84, -34, 4, '923-10387'], [-84, 100, 3, '923-10375'], [84, 100, 3, '923-10375']].map(([x, z, size, pn], i) => screw(`bat_s${i + 1}`,
    n('Parafuso da bandeja da bateria', 'Battery tray screw', 'Vis du plateau de batterie', i + 1), x, 3.4, z, 'battery', IP(size, pn), ['batt'], { group: 'power', blockedBy: ['bottomcase', 'tp_conn'] })),
  { id: 'bat_adh', kind: 'latch', group: 'power', ...SV, ...IN, blockedBy: ['bottomcase', 'tp_conn'], retains: 'battery', requiresOut: ['bat_s1', 'bat_s2', 'bat_s3', 'bat_s4'], consumable: true,
    name: L('Tiras adesivas da bateria (4, por estiramento)', 'Battery adhesive strips (4, stretch-release)', 'Bandes adhésives de la batterie (4, par étirement)'),
    pos: at(-100, 3.4, 104), geo: { type: 'box', w: 10, h: 0.2, d: 4, mat: 'tape', r: 0.2 }, outPose: { pos: [0, 2, 10], rot: [0.4, 0, 0] },
    info: 'battery', conf: 'confirmed', src: ['batt'] },
  { id: 'battery', kind: 'component', group: 'power', ...SV, ...IN, requiresOut: ['tp_conn'], bench: 'left',
    name: L('Bateria 52,6 Wh na bandeja', '52.6 Wh battery in its tray', 'Batterie 52,6 Wh dans son plateau'),
    pos: [0, 0.2, 0], geo: { type: 'battery', h: 3.0, label: ['Li-polymer · 52.6 Wh'],
      packs: [{ x: 92, z: 34, w: 84, d: 140 }, { x: -92, z: 34, w: 84, d: 140 }, { x: 0, z: -10, w: 96, d: 44 }] },
    motion: { type: 'lift', lift: 24 }, info: 'battery', conf: 'confirmed', src: ['batt', 'specs'] },

  // ===== display hinge covers =====
  ...['l', 'r'].flatMap((s) => { const x = s === 'l' ? -112 : 112; return [
    screw(`hc_${s}_s`, s === 'l' ? L('Parafuso da tampa da dobradiça esquerda', 'Left display hinge cover screw', 'Vis du cache de charnière gauche') : L('Parafuso da tampa da dobradiça direita', 'Right display hinge cover screw', 'Vis du cache de charnière droite'),
      x, ON_BOARD + 1.2, -102, `hc_${s}`, IP(3, '923-10477'), ['hinge'], { group: 'display' }),
    { id: `hc_${s}`, kind: 'component', group: 'display', ...SV, ...IN, bench: 'right',
      name: s === 'l' ? L('Tampa da dobradiça esquerda', 'Left display hinge cover', 'Cache de charnière gauche') : L('Tampa da dobradiça direita', 'Right display hinge cover', 'Cache de charnière droite'),
      pos: at(x, ON_BOARD + 0.6, -104), geo: { type: 'box', w: 34, h: 0.8, d: 6, mat: 'aluminium', r: 0.4 }, motion: { type: 'lift', lift: 10 },
      info: 'hinge', conf: 'confirmed', src: ['hinge'] },
  ]; }),

  // ===== cowlings over the cables at the back of the logic board =====
  ...cowling('lspk_cow', cw('Cobertura do conector do alto-falante esquerdo', 'Left speaker connector cowling', 'Capot du connecteur du haut-parleur gauche'), -74, -100, 12, 6, [[-79, -100], [-69, -100]], ['spk-l'], { group: 'audio' }),
  ...cowling('ant_cow', cw('Cobertura dos conectores de antena', 'Antenna coaxial cables connector cowling', 'Capot des connecteurs d’antenne'), 30, -102, 14, 6, [[24, -102], [36, -102]], ['spk-l', 'spk-r'], { group: 'wireless' }),
  ...cowling('rspk_cow', cw('Cobertura do conector do alto-falante direito', 'Right speaker connector cowling', 'Capot du connecteur du haut-parleur droit'), 74, -100, 12, 6, [[69, -100], [79, -100]], ['spk-r'], { group: 'audio' }),
  // the display connectors cowling has foam over its middle screw, which comes out first
  ...cowling('disp_cow', cw('Cobertura dos conectores da tela', 'Display connectors cowling', 'Capot des connecteurs d’écran'), 54, -94, 22, 7, [[44, -94], [54, -94], [64, -94]], ['spk-r', 'board'], { group: 'display' })
    .map((p) => (p.id === 'disp_cow_s1' || p.id === 'disp_cow_s3' ? { ...p, blockedBy: ['bottomcase', 'disp_cow_s2'] } : p)),
  ...cowling('audio_cow', cw('Cobertura do conector da placa de áudio', 'Audio board connector cowling', 'Capot du connecteur de la carte audio'), 124, -84, 10, 12, [[124, -90], [124, -78]], ['las', 'audio', 'display'], { group: 'audio' }),
  ...cowling('intp_cow', cw('Cobertura do conector da placa interposer', 'Interposer board connector cowling', 'Capot du connecteur de la carte interposer'), -50, -46, 12, 6, [[-50, -46]], ['board'], { group: 'board' }),
  // input/output cowling: under a strip of tape (included with a new logic board or MagSafe 3 board)
  { id: 'io_tape', kind: 'latch', group: 'board', ...SV, ...IN, consumable: true, retains: 'io_cow',
    name: L('Fita da cobertura de entrada/saída', 'I/O connector cowling tape', 'Ruban du capot entrée/sortie'),
    pos: at(-68, ON_BOARD + 1.0, -76), geo: { type: 'box', w: 14, h: 0.1, d: 40, mat: 'tape', r: 0.2 }, outPose: { pos: [0, 3, 6], rot: [0.5, 0, 0] },
    info: 'ports', conf: 'confirmed', src: ['usbc', 'ms', 'board'] },
  ...cowling('io_cow', cw('Cobertura dos conectores de entrada/saída', 'Input/output connector cowling', 'Capot des connecteurs entrée/sortie'), -68, -76, 12, 40, [[-68, -94], [-68, -82], [-68, -70], [-68, -58]], ['usbc', 'ms', 'board'], { group: 'board' }),

  // ===== flex-cable ends on the logic board =====
  flex('lspk_conn', L('Cabo flex do alto-falante esquerdo', 'Left speaker flex cable', 'Nappe du haut-parleur gauche'), -74, -98, 6, ['spk_l', 'board'], ['spk-l'],
    { group: 'audio', info: 'speakers', to: [-24, -0.4, 0], more: { blockedBy: ['bottomcase', 'lspk_cow'], follows: 'spk_l' } }),
  ...['l', 'r'].map((s) => ({
    id: `ant_${s}`, kind: 'connector', group: 'wireless', ...SV, ...IN, blockedBy: ['bottomcase', 'ant_cow'], connects: [`spk_${s}`, 'board'], follows: `spk_${s}`,
    name: s === 'l' ? L('Cabo coaxial da antena esquerda', 'Left antenna coaxial cable', 'Câble coaxial de l’antenne gauche') : L('Cabo coaxial da antena direita', 'Right antenna coaxial cable', 'Câble coaxial de l’antenne droite'),
    pos: at(s === 'l' ? 26 : 34, ON_BOARD, -101), geo: { type: 'antenna', color: 'black', tipY: 1.6, path: [[0, 0], [0, -4], [s === 'l' ? -130 : 70, -4]] }, outPose: { pos: [0, 2, 0] },
    info: 'antenna', conf: 'confirmed', src: [s === 'l' ? 'spk-l' : 'spk-r'] })),
  flex('rspk_conn', L('Cabo flex do alto-falante direito', 'Right speaker flex cable', 'Nappe du haut-parleur droit'), 74, -98, 6, ['spk_r', 'board'], ['spk-r'],
    { group: 'audio', info: 'speakers', to: [24, -0.4, 0], more: { blockedBy: ['bottomcase', 'rspk_cow'], follows: 'spk_r' } }),
  flex('disp_conn', L('Cabo flex da tela', 'Display flex cable', 'Nappe de l’écran'), 48, -93, 8, ['display', 'board'], ['display', 'board'],
    { group: 'display', info: 'display', to: [0, -0.4, -12], more: { blockedBy: ['bottomcase', 'disp_cow'], follows: 'display' } }),
  flex('cam_conn', L('Cabo flex da câmera', 'Camera flex cable', 'Nappe de la caméra'), 60, -93, 6, ['display', 'board'], ['display', 'board'],
    { group: 'display', info: 'display', to: [0, -0.4, -12], more: { blockedBy: ['bottomcase', 'disp_cow'], follows: 'display' } }),
  flex('intp_conn', L('Cabo flex da placa interposer', 'Interposer board flex cable', 'Nappe de la carte interposer'), -50, -44, 10, ['topcase', 'board'], ['board', 'parts'],
    { info: 'interposer', more: { blockedBy: ['bottomcase', 'intp_cow'] } }),
  flex('mic_conn', L('Cabo flex dos microfones', 'Microphone flex cable', 'Nappe des micros'), -66, -100, 6, ['topcase', 'board'], ['board'],
    { group: 'audio', info: 'sensors', more: { blockedBy: ['bottomcase', 'io_cow'] } }),
  flex('ms_conn', L('Cabo flex da placa MagSafe 3', 'MagSafe 3 board flex cable', 'Nappe de la carte MagSafe 3'), -72, -92, 6, ['magsafe', 'board'], ['ms', 'board'],
    { info: 'ports', to: [-40, -0.4, 0], more: { blockedBy: ['bottomcase', 'io_cow'], follows: 'magsafe' } }),
  ...[1, 2].map((i) => flex(`usbc${i}_conn`, n('Cabo flex da placa USB-C', 'USB-C board flex cable', 'Nappe de la carte USB-C', i), -72, i === 1 ? -80 : -66, 6, [`usbc${i}`, 'board'], ['usbc', 'board'],
    { info: 'ports', to: [-40, -0.4, 0], more: { blockedBy: ['bottomcase', 'io_cow'], follows: `usbc${i}` } })),
  flex('amr_conn', L('Cabo flex do sensor de tampa aberta/fechada (AMR)', 'Open/close (AMR) sensor flex cable', 'Nappe du capteur d’ouverture (AMR)'), -72, -54, 6, ['topcase', 'board'], ['board'],
    { info: 'sensors', more: { blockedBy: ['bottomcase', 'io_cow'] } }),
  flex('audio_conn', L('Cabo flex da placa de áudio', 'Audio board flex cable', 'Nappe de la carte audio'), 120, -90, 6, ['audio', 'topcase'], ['audio'],
    { group: 'audio', info: 'audio', conf: 'approx', to: [-30, -0.4, 0], more: { blockedBy: ['bottomcase', 'audio_cow'] } }),
  flex('las_conn', L('Cabo flex do sensor de ângulo da tampa', 'Lid angle sensor flex cable', 'Nappe du capteur d’angle du capot'), 126, -78, 5, ['las', 'audio'], ['las', 'audio', 'display'],
    { group: 'display', info: 'las', to: [-6, -0.4, -20], conf: 'approx', more: { blockedBy: ['bottomcase', 'audio_cow'], follows: 'las' } }),

  // ===== speakers with antennas (one 5IP and two 4IP each, after the hinge cover) =====
  ...['l', 'r'].flatMap((s) => { const x = s === 'l' ? -102 : 102; const src = [s === 'l' ? 'spk-l' : 'spk-r']; return [
    ...screws(`spk_${s}_s`, [[x - 18, -98], [x + 18, -98]], `spk_${s}`, IP(4, '923-10383'), s === 'l' ? ['Parafuso 4IP do alto-falante esquerdo', 'Left speaker 4IP screw', 'Vis 4IP du haut-parleur gauche'] : ['Parafuso 4IP do alto-falante direito', 'Right speaker 4IP screw', 'Vis 4IP du haut-parleur droit'], src, { group: 'audio' }),
    screw(`spk_${s}_s3`, s === 'l' ? L('Parafuso 5IP do alto-falante esquerdo', 'Left speaker 5IP screw', 'Vis 5IP du haut-parleur gauche') : L('Parafuso 5IP do alto-falante direito', 'Right speaker 5IP screw', 'Vis 5IP du haut-parleur droit'),
      x, ON_BOARD + 0.9, -90, `spk_${s}`, IP(5, '923-10373'), src, { group: 'audio' }),
    { id: `spk_${s}`, kind: 'component', group: 'audio', ...SV, ...IN, bench: 'right',
      requiresOut: s === 'l' ? ['hc_l', 'lspk_conn', 'ant_l'] : ['hc_r', 'disp_cow', 'rspk_conn', 'ant_r'],
      name: s === 'l' ? L('Alto-falante esquerdo com antena', 'Left speaker with antenna', 'Haut-parleur gauche avec antenne') : L('Alto-falante direito com antena', 'Right speaker with antenna', 'Haut-parleur droit avec antenne'),
      pos: at(x, 0.4, -96), geo: { type: 'speaker', w: 46, d: 14, h: 3.6 }, motion: { type: 'lift', lift: 16 },
      info: 'speakers', conf: 'confirmed', src },
  ]; }),

  // ===== lid angle sensor (behind the right hinge cover) =====
  screw('las_s', L('Parafuso do sensor de ângulo da tampa', 'Lid angle sensor screw', 'Vis du capteur d’angle du capot'), 118, ON_BOARD + 1.0, -100, 'las', IP(1, '923-10476'), ['las'],
    { group: 'display', blockedBy: ['bottomcase', 'las_conn'] }),
  { id: 'las', kind: 'component', group: 'display', ...SV, ...IN, requiresOut: ['hc_r'], bench: 'right',
    name: L('Sensor de ângulo da tampa', 'Lid angle sensor', 'Capteur d’angle du capot'),
    pos: at(118, ON_BOARD, -100), geo: { type: 'box', w: 8, h: 1.2, d: 6, mat: 'pcbDark', r: 0.3 }, motion: { type: 'lift', lift: 10 },
    info: 'las', conf: 'confirmed', src: ['las'] },

  // ===== MagSafe 3 board and USB-C boards (left edge) =====
  ...screws('msw_s', [[-136, -97], [-136, -87]], 'ms_wedge', IP(3, null), ['Parafuso da cunha da MagSafe 3', 'MagSafe 3 board wedge screw', 'Vis de la cale MagSafe 3'], ['ms'], { group: 'board' }),
  { id: 'ms_wedge', kind: 'component', group: 'board', ...SV, ...IN, bench: 'right',
    name: L('Cunha da placa MagSafe 3', 'MagSafe 3 board wedge', 'Cale de la carte MagSafe 3'),
    pos: at(-136, ON_BOARD + 0.4, -92), geo: { type: 'box', w: 6, h: 1.4, d: 14, mat: 'steel', r: 0.3 }, motion: { type: 'lift', lift: 8 },
    info: 'ports', conf: 'confirmed', src: ['ms'] },
  ...screws('ms_s', [[-142, -97], [-142, -87]], 'magsafe', IP(5, '923-10377'), ['Parafuso da placa MagSafe 3', 'MagSafe 3 board screw', 'Vis de la carte MagSafe 3'], ['ms'], { group: 'board' }),
  { id: 'magsafe', kind: 'component', group: 'board', ...SV, ...IN, requiresOut: ['hc_l', 'ms_wedge'], bench: 'right',
    name: L('Placa MagSafe 3', 'MagSafe 3 board', 'Carte MagSafe 3'),
    pos: at(-142, ON_BOARD, -92), geo: { type: 'box', w: 10, h: 2.4, d: 18, mat: 'pcbDark', r: 0.4 }, motion: { type: 'lift', lift: 12 },
    info: 'ports', conf: 'confirmed', src: ['ms'] },
  ...[1, 2].flatMap((i) => { const z = i === 1 ? -72 : -56; return [
    ...screws(`usbc${i}_s`, [[-142, z - 5], [-142, z + 5]], `usbc${i}`, IP(5, '923-10376'), [`Parafuso da placa USB-C ${i} ·`, `USB-C board ${i} screw ·`, `Vis de la carte USB-C ${i} ·`], ['usbc'], { group: 'board' }),
    { id: `usbc${i}`, kind: 'component', group: 'board', ...SV, ...IN, bench: 'right',
      name: n('Placa USB-C', 'USB-C board', 'Carte USB-C', i),
      pos: at(-142, ON_BOARD, z), geo: { type: 'box', w: 10, h: 2.4, d: 13, mat: 'pcbDark', r: 0.4 }, motion: { type: 'lift', lift: 12 },
      info: 'ports', conf: 'confirmed', src: ['usbc'] },
  ]; }),

  // ===== audio board (right edge, behind the right speaker) =====
  ...screws('audio_s', [[138, -94], [138, -78]], 'audio', IP(5, '923-10380'), ['Parafuso da placa de áudio', 'Audio board screw', 'Vis de la carte audio'], ['audio'], { group: 'audio' }),
  { id: 'audio', kind: 'component', group: 'audio', ...SV, ...IN, requiresOut: ['spk_r'], bench: 'right',
    name: L('Placa de áudio (fone 3,5 mm)', 'Audio board (3.5 mm jack)', 'Carte audio (prise 3,5 mm)'),
    pos: at(138, ON_BOARD, -86), geo: { type: 'box', w: 12, h: 2.6, d: 26, mat: 'pcbDark', r: 0.4 }, motion: { type: 'lift', lift: 12 },
    info: 'audio', conf: 'confirmed', src: ['audio'] },

  // ===== display =====
  ...screws('dflex_cow_s', [[50, -104], [62, -104]], 'dflex_cow', IP(3, '923-10384'), ['Parafuso da cobertura dos cabos da tela', 'Display flex cables cowling screw', 'Vis du capot des nappes d’écran'], ['display'], { group: 'display' }),
  { id: 'dflex_cow', kind: 'component', group: 'display', ...SV, ...IN, bench: 'right',
    name: L('Cobertura dos cabos flex da tela', 'Display flex cables cowling', 'Capot des nappes d’écran'),
    pos: at(56, ON_BOARD + 0.6, -104), geo: { type: 'box', w: 20, h: 0.3, d: 5, mat: 'steel', r: 0.3 }, motion: { type: 'lift', lift: 8 },
    info: 'display', conf: 'approx', src: ['display'] },
  ...[[-124, -106], [-112, -106], [-100, -106], [100, -106], [112, -106], [124, -106]].map(([x, z], i) => screw(`hinge_s${i + 1}`,
    n('Parafuso 8IP da dobradiça', 'Hinge 8IP screw', 'Vis 8IP de charnière', i + 1), x, ON_BOARD + 0.6, z, 'display', IP(8, '923-10372'), ['display'],
    { group: 'display' })),
  { id: 'display', kind: 'assembly', group: 'display', ...TOP, lidOpen: true, safety: 'isolated', bench: 'back',
    requiresOut: ['hc_l', 'hc_r', 'spk_l', 'spk_r', 'dflex_cow', 'las_conn'],
    name: L('Tela Liquid Retina 13,6"', '13.6" Liquid Retina display', 'Écran Liquid Retina 13,6"'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 50 },
    info: 'display', conf: 'confirmed', src: ['display', 'specs'] },

  // ===== logic board (heat sink comes with it) =====
  ...[[-60, -100, '923-10364'], [-30, -100, '923-10365'], [30, -100, '923-10365'], [-74, -46, '923-10369'], [74, -46, '923-10369'], [0, -46, '923-10370'], [70, -74, '923-10368']]
    .map(([x, z, pn], i) => screw(`mb_s${i + 1}`, n('Parafuso 5IP da placa lógica', 'Logic board 5IP screw', 'Vis 5IP de la carte logique', i + 1), x, ON_BOARD + 0.4, z, 'board', IP(5, pn), ['board'])),
  ...screws('hs_s', [[-22, -74], [22, -74]], 'board', IP(3, '923-10366'), ['Parafuso do dissipador (sai com a placa)', 'Heat sink screw (comes out with the board)', 'Vis du dissipateur (sort avec la carte)'], ['board']),
  { id: 'board', kind: 'component', group: 'board', ...SV, ...IN, requiresOut: ['spk_l', 'spk_r'], bench: 'back',
    name: L('Placa lógica (chip M3, memória e SSD soldados)', 'Logic board (M3 chip, memory and SSD soldered)', 'Carte logique (puce M3, mémoire et SSD soudés)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 3113, smd: 220, outline: [[-78, -104], [78, -104], [78, -44], [-78, -44]],
      keepouts: [{ x: sv(SOC.x, 0)[0], z: SOC.z, w: 30, d: 30 }],
      features: [{ type: 'shield', x: 40, z: -60, w: 30, d: 16, h: 0.9 }, { type: 'shield', x: -40, z: -60, w: 26, d: 14, h: 0.9 }] },
    motion: { type: 'lift', lift: 28 }, info: 'board', conf: 'confirmed', src: ['board', 'parts'] },
  { id: 'heatsink', kind: 'component', fixed: true, group: 'cooling', ...SV, ...IN, follows: 'board',
    name: L('Dissipador (sem ventilador; parte da placa lógica)', 'Heat sink (fanless; part of the logic board)', 'Dissipateur (sans ventilateur ; partie de la carte logique)'),
    pos: [0, ON_BOARD + 1.3, 0], geo: { type: 'heatsink', plate: { x: sv(SOC.x, 0)[0], z: SOC.z, w: 52, d: 40 }, pipes: [] },
    info: 'heatsink', conf: 'confirmed', src: ['board', 'parts'] },
  ...[
    ['soc', L('Chip Apple M3 (CPU, GPU e Neural Engine)', 'Apple M3 chip (CPU, GPU and Neural Engine)', 'Puce Apple M3 (CPU, GPU et Neural Engine)'), SOC.x, SOC.z, { type: 'cpuPackage', w: 24, d: 24, dies: [{ x: 0, z: 0, w: 12, d: 12 }] }, 'soc'],
    ['ram', L('Memória unificada (soldada)', 'Unified memory (soldered)', 'Mémoire unifiée (soudée)'), -40, -60, { type: 'box', w: 22, h: 1.0, d: 12, mat: 'chip', r: 0.2 }, 'ram'],
    ['ssd', L('Armazenamento SSD (soldado)', 'SSD storage (soldered)', 'Stockage SSD (soudé)'), 40, -60, { type: 'box', w: 22, h: 1.0, d: 14, mat: 'chip', r: 0.2 }, 'ssd'],
    ['wlan', L('Wi-Fi 6E / Bluetooth 5.3 (soldado)', 'Wi-Fi 6E / Bluetooth 5.3 (soldered)', 'Wi-Fi 6E / Bluetooth 5.3 (soudé)'), 30, -92, { type: 'box', w: 12, h: 1.2, d: 10, mat: 'shield', r: 0.2 }, 'wlan'],
  ].map(([id, name, x, z, geo, info]) => ({ id, kind: 'soldered', soldered: true, group: id === 'ram' ? 'memory' : id === 'ssd' ? 'storage' : id === 'wlan' ? 'wireless' : 'board', ...SV, host: 'board', blockedBy: ['bottomcase'],
    name, pos: at(x, ON_BOARD, z), geo, info, conf: 'confirmed', src: ['parts', 'specs'] })),

  // ===== Touch ID board (power button) — only after the logic board =====
  ...screws('tid_cs', [[112, -76]], 'tid_cow', IP(3, '923-10367'), ['Parafuso da cobertura do conector do Touch ID', 'Touch ID board connector cowling screw', 'Vis du capot du connecteur Touch ID'], ['tid'], { group: 'input', blockedBy: ['bottomcase', 'board'] }),
  { id: 'tid_cow', kind: 'component', group: 'input', ...SV, ...IN, blockedBy: ['bottomcase', 'board'], bench: 'right',
    name: L('Cobertura do conector do Touch ID', 'Touch ID board connector cowling', 'Capot du connecteur Touch ID'),
    pos: at(112, ON_BOARD + 0.6, -76), geo: { type: 'box', w: 8, h: 0.3, d: 6, mat: 'steel', r: 0.3 }, motion: { type: 'lift', lift: 8 },
    info: 'touchid', conf: 'confirmed', src: ['tid'] },
  flex('tid_conn', L('Cabo flex do Touch ID (passa por uma fenda)', 'Touch ID board flex cable (routed through a slot)', 'Nappe Touch ID (passe par une fente)'), 112, -74, 6, ['touchid', 'topcase'], ['tid'],
    { group: 'input', info: 'touchid', conf: 'approx', to: [8, -0.4, -10], more: { blockedBy: ['bottomcase', 'board', 'tid_cow'], follows: 'touchid' } }),
  { id: 'tid_set', kind: 'latch', group: 'input', ...SV, ...IN, blockedBy: ['bottomcase', 'board'], retains: 'touchid',
    name: L('Parafuso de ajuste 2IP (só afrouxar 1 volta)', '2IP set screw (loosen one turn only)', 'Vis de réglage 2IP (desserrer d’un tour seulement)'),
    pos: at(122, ON_BOARD + 0.8, -88), geo: { type: 'screw', head: 1.5, len: 1.5, black: true }, outPose: { pos: [0, 1.2, 0] },
    spec: 'Torx Plus 2IP · 923-10385', info: 'touchid', conf: 'confirmed', src: ['tid'] },
  ...screws('tid_s', [[114, -94], [130, -94], [114, -82], [130, -82]], 'touchid', IP(3, '923-10381'), ['Parafuso de canto do Touch ID', 'Touch ID board corner screw', 'Vis d’angle de la carte Touch ID'], ['tid'], { group: 'input', blockedBy: ['bottomcase', 'board'] }),
  ...screws('tid_m', [[118, -88], [126, -88]], 'touchid', IP(3, '923-10386'), ['Parafuso central do Touch ID (torquímetro azul-petróleo)', 'Touch ID board middle screw (teal torque driver)', 'Vis centrale de la carte Touch ID (tournevis turquoise)'], ['tid'], { group: 'input', blockedBy: ['bottomcase', 'board'] }),
  { id: 'tid_fcow', kind: 'component', group: 'input', ...SV, ...IN, blockedBy: ['bottomcase', 'board'], requiresOut: ['tid_s1', 'tid_s2', 'tid_s3', 'tid_s4', 'tid_m1', 'tid_m2'], bench: 'right',
    name: L('Cobertura flexível do Touch ID (anote a orientação)', 'Touch ID board flexible cowling (note its orientation)', 'Capot souple Touch ID (notez son orientation)'),
    pos: at(122, ON_BOARD + 0.5, -88), geo: { type: 'box', w: 18, h: 0.2, d: 14, mat: 'mylar', r: 0.3 }, motion: { type: 'lift', lift: 8 },
    info: 'touchid', conf: 'confirmed', src: ['tid'] },
  { id: 'touchid', kind: 'component', group: 'input', ...SV, ...IN, blockedBy: ['bottomcase', 'board'], requiresOut: ['tid_fcow', 'tid_conn'], bench: 'right',
    name: L('Placa do Touch ID (botão liga)', 'Touch ID board (power button)', 'Carte Touch ID (bouton marche)'),
    pos: at(122, ON_BOARD, -88), geo: { type: 'box', w: 16, h: 1.4, d: 12, mat: 'pcbDark', r: 0.4 }, motion: { type: 'lift', lift: 10 },
    info: 'touchid', conf: 'confirmed', src: ['tid'] },
];

export const system = {
  // The manual disconnects the battery flex cable right after the bottom case (with a battery cover on the cells).
  isolation: { connector: 'batt_conn', battery: 'battery', rtcLoss: false },
  chargePort: 'magsafe',
  ramSoldered: true,
  ramType: L('memória unificada', 'unified memory', 'mémoire unifiée'),
  ramOfficialMaxGB: 24,
  storageSoldered: L('SSD Apple (soldado)', 'Apple SSD (soldered)', 'SSD Apple (soudé)'),
  roles: {
    frame: 'topcase', keys: 'topcase', cover: 'bottomcase', board: 'board', cpu: 'soc',
    battery: 'battery', battConn: 'batt_conn',
    powerButton: ['touchid', 'tid_conn'],            // manual: the Touch ID board is the power button (a replaced one works only as that)
    fans: [], heatsink: 'heatsink',
    ram: [], storage: [],
    wlanBuiltIn: 'Wi-Fi 6E (802.11ax) + Bluetooth 5.3', antennas: ['ant_l', 'ant_r'],
    display: 'display', displayConn: 'disp_conn',
    cameras: [{ part: 'display', conn: 'cam_conn' }],
    touchpad: 'trackpad', touchpadConn: 'tp_conn',
    speakers: [{ part: 'spk_l', conn: 'lspk_conn' }, { part: 'spk_r', conn: 'rspk_conn' }],
    ioBoard: { part: 'magsafe', conns: ['ms_conn', 'usbc1_conn', 'usbc2_conn'] },
  },
};
