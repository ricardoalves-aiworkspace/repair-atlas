// Apple MacBook Pro 16" 2019 (A2141) — geometry, parts, fasteners, connectors and dependencies.
//
// Apple publishes NO service manual for this model. Order, fastener counts, drivers and lengths come from the
// iFixit community guides (lower case, battery, trackpad, screen, speaker) and the iFixit teardown; facts are
// paraphrased and every part links its guide. Where iFixit's text was only available as a summary (battery
// guide steps 59–69, screen guide steps 27–39) the parts are marked `approx`. Steps past 69 of the battery
// guide were not read: the final lift of the glued battery is therefore `approx` too.
//
// Coordinate frames (millimetres), as in the Tecra model:
//   top frame     : laptop in normal use. X = user's right, Y = up, Z = towards the user. Desk at y = 0.
//   service frame : upside-down. service x = -top x; service y = CEILING - top y.
// Positions and outlines of ALL internal parts are approximations laid out from teardown photos; not CAD data.
import { L } from '../../i18n/index.js';

const W = 357.9; const D = 245.9; const H = 16.2;        // [specs] 35.79 × 24.59 × 1.62 cm
const BASE_H = 10.6; const LID_T = H - BASE_H;           // base / lid split: approximation
const CEILING = BASE_H - 3.0;                            // underside of the keyboard back-plate (top y)
const COVER_T = 1.0; const COVER_INNER = CEILING - 1.2;  // lower case: inner face at top y 1.2 (service y)
const AXIS_Y = BASE_H + LID_T / 2; const HINGE_INSET = LID_T / 2 + 0.5;
const BOARD_Y = 0.4; const ON_BOARD = BOARD_Y + 1.0;     // service y of the logic board underside / component side
const PI = Math.PI;
const sv = (x, z) => [-x, z];                            // top (x, z) → service (x, z)
const at = (x, y, z) => { const [sx, sz] = sv(x, z); return [sx, y, sz]; };

const P = 18; // key pitch (approximation)
const k = (label, units = 1, opts = {}) => [label, units, opts];
const keyboard = {
  well: { x: 0, z: -51, w: 266, d: 102 }, x0: -130.5, pitch: P, pitchZ: 18, gap: 2.2, noLed: true,
  rows: [
    { z: -93, h: 11, keys: [k('esc', 1.25, { code: 'Escape' }), k('', 12, { code: 'TouchBar' }), k('', 1.25, { code: 'Power' })] },
    { z: -79, keys: [k('`'), ...'1234567890'.split('').map((c) => k(c)), k('-'), k('='), k('delete', 1.5, { code: 'Backspace' })] },
    { z: -61, keys: [k('tab', 1.5), ...'QWERTYUIOP'.split('').map((c) => k(c)), k('['), k(']'), k('\\')] },
    { z: -43, keys: [k('caps', 1.75), ...'ASDFGHJKL'.split('').map((c) => k(c)), k(';'), k("'"), k('return', 1.75, { code: 'Enter' })] },
    { z: -25, keys: [k('shift', 2.25, { code: 'ShiftL' }), ...'ZXCVBNM'.split('').map((c) => k(c)), k(','), k('.'), k('/'), k('shift', 2.25, { code: 'ShiftR' })] },
    { z: -7, keys: [k('fn'), k('control', 1, { code: 'CtrlL' }), k('option', 1, { code: 'AltL' }), k('⌘', 1.25, { code: 'CmdL' }), k('', 5, { code: 'Space' }), k('⌘', 1.25, { code: 'CmdR' }), k('option', 1, { code: 'AltR' }), k('←', 1, { code: 'Left' }), k('↑↓', 1, { code: 'UpDown' }), k('→', 1, { code: 'Right' })] },
  ],
};
const TP = { x: 0, z: 66, w: 160, d: 100 };

export const geometry = {
  chassis: { w: W, d: D, r: 8, totalH: H, baseH: BASE_H, wallBottom: CEILING - COVER_INNER + 1.2, deckT: 1.0, ceilingY: CEILING, color: 0xc4c7cb, metal: 0.2, rough: 0.5, uniform: true },
  keyboard,
  touchpad: TP,
  lid: {
    t: LID_T, hingeInset: HINGE_INSET, openAngle: (112 * PI) / 180, maxAngleDeg: 135,
    screen: { w: 344.6, h: 215.4, dz: 4 }, camInset: 6, mics: [],
    hinges: [-128, 128], hingeLen: 40, bracketY: (CEILING - 2.0) - AXIS_Y,
  },
  // [specs] four Thunderbolt 3 (USB-C) ports and a 3.5 mm jack. Apple's page does not say where they are; the
  // iFixit guides disconnect a left and a right Thunderbolt flex cable and a headphone-jack flex near Touch ID,
  // so two ports per side and the jack on the right are the reading used here (approximation).
  ports: [
    { id: 'tbl1', side: 'left', type: 'usbc', z: -82, name: L('Thunderbolt 3 (USB-C) — carga, vídeo, dados', 'Thunderbolt 3 (USB-C) — charging, video, data', 'Thunderbolt 3 (USB-C) — charge, vidéo, données') },
    { id: 'tbl2', side: 'left', type: 'usbc', z: -64, name: L('Thunderbolt 3 (USB-C)', 'Thunderbolt 3 (USB-C)', 'Thunderbolt 3 (USB-C)') },
    { id: 'tbr1', side: 'right', type: 'usbc', z: -82, name: L('Thunderbolt 3 (USB-C)', 'Thunderbolt 3 (USB-C)', 'Thunderbolt 3 (USB-C)') },
    { id: 'tbr2', side: 'right', type: 'usbc', z: -64, name: L('Thunderbolt 3 (USB-C)', 'Thunderbolt 3 (USB-C)', 'Thunderbolt 3 (USB-C)') },
    { id: 'audio', side: 'right', type: 'audio', z: -100, name: L('Fone de ouvido 3,5 mm', '3.5 mm headphone jack', 'Prise casque 3,5 mm') },
  ],
};

// ---------- helpers ----------
const SV = { frame: 'service', access: 'bottom' };
const TOP = { frame: 'top', access: 'top' };
const IN = { blockedBy: ['lowercase'], safety: 'isolated' };
const scr = (name, head, len) => ({ name, head, len });
const P5 = (len) => scr(`Pentalobe P5 · ${len} mm`, 4.0, len);
const P2 = (len) => scr(`Pentalobe P2 · ${len} mm`, 2.0, len);
const T3 = (len) => scr(`Torx T3 · ${len} mm`, 2.4, len);
const T5 = (len) => scr(`Torx T5 · ${len} mm`, 3.0, len);
const T8 = (len, big) => scr(`Torx T8 · ${len} mm${big ? ' (cabeça larga)' : ''}`, big ? 5.0 : 4.2, len);
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);
const screw = (id, name, x, y, z, retains, spec, extra = {}) => ({
  id, kind: 'screw', group: 'board', name, ...SV, pos: at(x, y, z), retains, ...IN,
  geo: { type: 'screw', head: spec.head, len: Math.min(spec.len, 4), black: true }, motion: { type: 'unscrew', rise: 6, turns: 4 },
  spec: spec.name, conf: 'confirmed', src: ['ifx-batt'], ...extra,
});
const screws = (prefix, pts, retains, spec, name, extra = {}) => pts.map(([x, z], i) => screw(`${prefix}${i + 1}`, n(...name, i + 1), x, ON_BOARD + 0.8, z, retains, spec, extra));
// a sheet-metal bracket or cover held by its screws; the cables under it wait for it
const bracket = (id, name, x, z, w, d, screwPts, spec, extra = {}) => [
  ...screws(`${id}_s`, screwPts, id, spec, [`Parafuso de ${name.pt.toLowerCase()}`, `${name.en} screw`, `Vis de ${name.fr.toLowerCase()}`], { group: extra.group || 'board', src: extra.src || ['ifx-batt'], conf: extra.conf || 'confirmed' }),
  { id, kind: 'component', group: extra.group || 'board', ...SV, ...IN, name, pos: at(x, ON_BOARD + 0.5, z), geo: { type: 'box', w, h: 0.3, d, mat: 'steel', r: 0.3 },
    motion: { type: 'lift', lift: 10 }, bench: 'right', conf: extra.conf || 'confirmed', src: extra.src || ['ifx-batt'] },
];
// press-fit or ZIF flex on the logic board
const flex = (id, name, x, z, w, connects, extra = {}) => ({
  id, kind: 'connector', group: extra.group || 'board', ...SV, ...IN, connects, name,
  pos: at(x, ON_BOARD, z), geo: { type: 'ribbon', w, to: extra.to || [0, -0.6, -10] }, outPose: { pos: [0, 2, 0], rot: [0.5, 0, 0] },
  info: extra.info, conf: extra.conf || 'confirmed', src: extra.src || ['ifx-batt'], ...(extra.more || {}),
});

const FAN = { l: { x: -128, z: -88 }, r: { x: 128, z: -88 } };
const CPU = { x: -20, z: -66 }; const GPU = { x: 30, z: -66 };
const BOARD_SCREWS = [
  [[-60, -110], [60, -110], [0, -24]],              // 3 × T3 3.3
  [[-92, -30], [92, -30]],                          // 2 × T5 3.6
  [[-92, -100], [92, -100], [-40, -30], [40, -30]], // 4 × T5 2.9
  [[-70, -60]], [[70, -60]],                        // T8 4.0, T8 4.0 (large head)
];

export const parts = [
  // ===== enclosure =====
  { id: 'topcase', kind: 'frame', fixed: true, group: 'enclosure', frame: 'top', pos: [0, 0, 0], geo: { type: 'topCover' },
    name: L('Carcaça superior (teclado rebitado, Touch Bar)', 'Upper case (riveted keyboard, Touch Bar)', 'Boîtier supérieur (clavier riveté, Touch Bar)'),
    info: 'topcase', conf: 'confirmed', src: ['tear'] },
  ...[[-150, 112, 3.7], [150, 112, 3.7], [-158, 0, 3.7], [158, 0, 3.7], [-120, -116, 7.3], [120, -116, 7.3]].map(([x, z, len], i) => screw(`lc_s${i + 1}`,
    n('Parafuso Pentalobe da carcaça inferior', 'Lower case Pentalobe screw', 'Vis Pentalobe du boîtier inférieur', i + 1), x, COVER_INNER + COVER_T, z, 'lc_clips', P5(len),
    { group: 'enclosure', blockedBy: [], safety: 'off', src: ['ifx-lc'] })),
  { id: 'lc_clips', kind: 'latch', group: 'enclosure', ...SV, retains: 'lowercase', requiresOut: ['lc_s1', 'lc_s2', 'lc_s3', 'lc_s4', 'lc_s5', 'lc_s6'], safety: 'off',
    name: L('Presilhas ocultas (ventosa e palhetas)', 'Hidden clips (suction handle and picks)', 'Clips cachés (ventouse et médiators)'),
    pos: at(0, COVER_INNER + COVER_T, 108), geo: { type: 'plectrum', w: 22, h: 0.8, d: 16, mat: 'pick' }, outPose: { pos: [0, 4, 4], rot: [0.5, 0, 0] },
    info: 'lowercase', conf: 'confirmed', src: ['ifx-lc'] },
  { id: 'lowercase', kind: 'panel', group: 'enclosure', ...SV, pos: [0, COVER_INNER, 0], safety: 'off', bench: 'back',
    geo: { type: 'bottomCover', t: COVER_T, lip: 1.2, vents: [], feet: [[-150, -100], [150, -100], [-150, 100], [150, 100]].map(([x, z]) => ({ x, z, w: 12, h: 0.8, d: 12 })) },
    name: L('Carcaça inferior (lower case)', 'Lower case', 'Boîtier inférieur (lower case)'),
    motion: { type: 'lift', lift: 40 }, info: 'lowercase', conf: 'confirmed', src: ['ifx-lc'] },

  // ===== battery disconnect (the isolation point) =====
  { id: 'batt_sticker', kind: 'latch', group: 'power', ...SV, blockedBy: ['lowercase'], safety: 'off', retains: 'batt_data',
    name: L('Adesivo isolante da placa da bateria', 'Battery board insulating sticker', 'Autocollant isolant de la carte batterie'),
    pos: at(-40, ON_BOARD + 1.6, -10), geo: { type: 'box', w: 30, h: 0.1, d: 14, mat: 'tape', r: 0.2 }, outPose: { pos: [0, 3, 6], rot: [0.6, 0, 0] },
    info: 'battconn', conf: 'confirmed', src: ['ifx-batt'] },
  flex('batt_data', L('Cabo de dados da placa da bateria (ZIF)', 'Battery board data cable (ZIF)', 'Nappe de données de la carte batterie (ZIF)'), -52, -14, 10, ['battery', 'board'],
    { group: 'power', info: 'battconn', to: [0, -0.4, 14], more: { safety: 'off' } }),
  screw('batt_screw', L('Parafuso do conector da bateria (pancake)', 'Battery connector screw (pancake)', 'Vis du connecteur de batterie (pancake)'), -30, ON_BOARD + 1.4, -12, 'batt_conn', T5(6.7),
    { group: 'power', blockedBy: ['lowercase', 'batt_sticker'], safety: 'off' }),
  { id: 'batt_conn', kind: 'connector', group: 'power', ...SV, connects: ['battery', 'board'], blockedBy: ['lowercase'], safety: 'off',
    name: L('Conector de energia da bateria', 'Battery power connector', 'Connecteur d’alimentation de la batterie'),
    pos: at(-30, ON_BOARD, -12), geo: { type: 'box', w: 14, h: 1.4, d: 8, mat: 'steel', r: 0.3 }, outPose: { pos: [0, 3.5, 0], rot: [0.4, 0, 0] },
    info: 'battconn', conf: 'confirmed', src: ['ifx-batt'] },

  // ===== trackpad: cable and 13 screws from below, then lifted out from above with the display open =====
  ...bracket('tp_bkt', L('Suporte do cabo do teclado e trackpad', 'Keyboard and trackpad cable bracket', 'Support des nappes clavier et trackpad'), 10, -20, 20, 6, [[2, -20], [18, -20]], T3(1.8),
    { group: 'input', src: ['ifx-tp', 'ifx-batt'] }),
  flex('tp_conn', L('Cabo do trackpad (colado sobre a bateria)', 'Trackpad cable (glued over the battery)', 'Nappe du trackpad (collée sur la batterie)'), 10, -16, 14, ['trackpad', 'board'],
    { group: 'input', info: 'trackpad', to: [0, -0.4, 34], src: ['ifx-tp'], more: { blockedBy: ['lowercase', 'tp_bkt'], follows: 'trackpad' } }),
  ...[...[[-74, 22], [-74, 66], [-74, 110], [74, 22], [74, 66], [74, 110], [-25, 114], [25, 114], [0, 22]].map((p) => [...p, 5.8]), ...[[-40, 22], [40, 22], [-40, 114], [40, 114]].map((p) => [...p, 4.9])]
    .map(([x, z, len], i) => screw(`tp_s${i + 1}`, n('Parafuso do trackpad', 'Trackpad screw', 'Vis du trackpad', i + 1), x, ON_BOARD + 0.8, z, 'trackpad', T5(len), { group: 'input', src: ['ifx-tp'] })),
  { id: 'trackpad', kind: 'component', group: 'input', ...TOP, lidOpen: true, safety: 'isolated', bench: 'right',
    name: L('Trackpad Force Touch', 'Force Touch trackpad', 'Trackpad Force Touch'),
    pos: [TP.x, BASE_H - 3.0, TP.z], rot: [PI, 0, 0], geo: { type: 'touchpad', depth: 3.0 }, motion: { type: 'lift', lift: 30 },
    info: 'trackpad', conf: 'confirmed', src: ['ifx-tp'] },

  // ===== display path (iFixit screen guide) =====
  ...bracket('dflex_cov', L('Tampa do flex da tela', 'Display board flex cover', 'Cache de la nappe d’écran'), -20, -108, 26, 8, [[-30, -108], [-10, -108]], T3(3.5), { group: 'display', src: ['ifx-screen'] }),
  ...bracket('dflex_bkt', L('Suporte do cabo da tela', 'Display board cable bracket', 'Support du câble d’écran'), -20, -114, 22, 5, [[-28, -114], [-12, -114]], T3(1.7), { group: 'display', src: ['ifx-screen'] }),
  flex('disp_flex', L('Flex da tela (encaixe por pressão)', 'Display board flex (press-fit)', 'Nappe d’écran (à pression)'), -20, -112, 18, ['display', 'board'],
    { group: 'display', info: 'display', to: [0, -0.4, -10], src: ['ifx-screen'], more: { blockedBy: ['lowercase', 'dflex_cov', 'dflex_bkt'], follows: 'display' } }),
  ...['l', 'r'].flatMap((s) => { const x = s === 'l' ? -128 : 128; return bracket(`hcover_${s}`, s === 'l' ? L('Tampa da dobradiça esquerda', 'Left hinge cover', 'Cache de charnière gauche') : L('Tampa da dobradiça direita', 'Right hinge cover', 'Cache de charnière droite'),
    x, -118, 40, 6, [[x - 14, -118], [x + 14, -118]], T3(2.0), { group: 'display', src: ['ifx-screen'] }); }),
  ...bracket('ant_bkt', L('Presilha do feixe de antenas', 'Antenna cable bundle clamp', 'Bride du faisceau d’antennes'), 20, -104, 14, 6, [[20, -104]], T5(2.9), { group: 'wireless', src: ['ifx-screen'] }),
  ...[1, 2, 3].map((i) => ({
    id: `ant_${i}`, kind: 'connector', group: 'wireless', ...SV, ...IN, blockedBy: ['lowercase', 'ant_bkt'], connects: ['board', 'antbar'], follows: 'antbar',
    name: n('Cabo de antena (coaxial)', 'Antenna cable (coaxial)', 'Câble d’antenne (coaxial)', i),
    pos: at(10 + i * 6, ON_BOARD, -98), geo: { type: 'antenna', color: i === 2 ? 'white' : 'black', tipY: 2.0, path: [[0, 0], [0, -10], [(i - 2) * 30, -20]] }, outPose: { pos: [0, 2, 0] },
    info: 'antenna', conf: 'confirmed', src: ['ifx-screen'] })),
  ...Array.from({ length: 16 }, (_, i) => { const x = (i < 8 ? -1 : 1) * (40 + (i % 8) * 10); return screw(`antbar_s${i + 1}`, n('Parafuso da barra de antenas', 'Antenna assembly screw', 'Vis de la barre d’antennes', i + 1),
    x, ON_BOARD + 0.4, -120, 'antbar', P2(1.5), { group: 'wireless', src: ['ifx-screen'] }); }),
  { id: 'antbar', kind: 'component', group: 'wireless', ...SV, ...IN, blockedBy: ['lowercase', 'hcover_l', 'hcover_r'], bench: 'back',
    name: L('Conjunto de antenas (barra da dobradiça)', 'Antenna assembly (hinge bar)', 'Ensemble d’antennes (barre de charnière)'),
    pos: at(0, ON_BOARD, -120), geo: { type: 'box', w: 220, h: 0.8, d: 5, mat: 'plasticBlack', r: 0.4 }, motion: { type: 'lift', lift: 14 },
    info: 'antenna', conf: 'confirmed', src: ['ifx-screen'] },
  ...[[-8, -116], [8, -116], [-40, -116], [40, -116]].map(([x, z], i) => screw(`dboard_s${i + 1}`, n('Parafuso da placa da tela', 'Display board screw', 'Vis de la carte d’écran', i + 1), x, ON_BOARD + 0.4, z, 'display', T5(3.3),
    { group: 'display', src: ['ifx-screen'] })),
  ...[[-110, -110], [-100, -110], [100, -110], [110, -110]].map(([x, z], i) => screw(`spring_s${i + 1}`, n('Parafuso da mola da tampa', 'Cover spring screw', 'Vis du ressort de capot', i + 1), x, ON_BOARD + 0.4, z, 'display', T3(3.9),
    { group: 'display', src: ['ifx-screen'], conf: 'approx' })),
  ...[[-136, -120], [-120, -120], [120, -120], [136, -120]].map(([x, z], i) => screw(`hinge_s${i + 1}`, n('Parafuso T8 da dobradiça', 'Hinge T8 screw', 'Vis T8 de charnière', i + 1), x, ON_BOARD + 0.4, z, 'display', T8(5.0),
    { group: 'display', src: ['ifx-screen'], conf: 'approx', blockedBy: ['lowercase', 'antbar'] })),
  ...bracket('las_bkt', L('Suporte do digitalizador da Touch Bar e do sensor de ângulo', 'Touch Bar digitizer and lid-angle sensor bracket', 'Support du numériseur Touch Bar et du capteur d’angle'), -60, -112, 16, 6, [[-66, -112], [-54, -112]], T3(1.5), { group: 'input' }),
  flex('las_conn', L('Cabo do sensor de ângulo da tampa', 'Lid-angle sensor cable', 'Câble du capteur d’angle du capot'), -66, -106, 6, ['display', 'board'],
    { group: 'display', info: 'touchbar', more: { blockedBy: ['lowercase', 'las_bkt'], follows: 'display' } }),
  flex('tbd_conn', L('Cabo do digitalizador da Touch Bar', 'Touch Bar digitizer cable', 'Nappe du numériseur Touch Bar'), -54, -106, 8, ['topcase', 'board'],
    { group: 'input', info: 'touchbar', more: { blockedBy: ['lowercase', 'las_bkt'] } }),
  { id: 'display', kind: 'assembly', group: 'display', ...TOP, lidOpen: true, safety: 'isolated', bench: 'back', requiresOut: ['antbar', 'hcover_l', 'hcover_r'],
    name: L('Conjunto da tela Retina 16"', '16" Retina display assembly', 'Ensemble écran Retina 16"'),
    pos: [0, AXIS_Y, -D / 2 + HINGE_INSET], geo: { type: 'displayAssembly' }, motion: { type: 'lift', lift: 60 },
    info: 'display', conf: 'approx', src: ['ifx-screen'] },

  // ===== cables that hold the logic board (iFixit battery guide, in order) =====
  ...bracket('tid_bkt', L('Suporte do Touch ID e do fone', 'Touch ID and headphone jack bracket', 'Support Touch ID et prise casque'), 96, -112, 16, 6, [[90, -112], [102, -112]], T3(2.4), { group: 'input' }),
  flex('hp_conn', L('Flex do conector de fone', 'Headphone jack flex', 'Nappe de la prise casque'), 104, -106, 8, ['topcase', 'board'],
    { group: 'audio', info: 'audio', more: { blockedBy: ['lowercase', 'tid_bkt'] } }),
  flex('tid_conn', L('Cabo do botão liga/Touch ID', 'Power button / Touch ID cable', 'Câble bouton marche / Touch ID'), 92, -106, 6, ['topcase', 'board'],
    { group: 'input', info: 'touchid', more: { blockedBy: ['lowercase', 'tid_bkt'] } }),
  ...bracket('tbdisp_bkt', L('Suporte do cabo de vídeo da Touch Bar', 'Touch Bar display cable bracket', 'Support du câble vidéo de la Touch Bar'), -84, -112, 14, 5, [[-90, -112], [-78, -112]], T3(1.9), { group: 'input' }),
  flex('tbdisp_conn', L('Cabo de vídeo da Touch Bar', 'Touch Bar display cable', 'Câble vidéo de la Touch Bar'), -84, -106, 8, ['topcase', 'board'],
    { group: 'input', info: 'touchbar', more: { blockedBy: ['lowercase', 'tbdisp_bkt'] } }),
  ...['l', 'r'].flatMap((s) => { const x = s === 'l' ? -96 : 96; return [
    ...bracket(`tbt_cov_${s}`, s === 'l' ? L('Tampa do flex Thunderbolt esquerdo', 'Left Thunderbolt flex cover', 'Cache de nappe Thunderbolt gauche') : L('Tampa do flex Thunderbolt direito', 'Right Thunderbolt flex cover', 'Cache de nappe Thunderbolt droite'),
      x, -74, 10, 18, [[x, -82], [x, -66]], T3(1.3), { group: 'board' }),
    flex(`tbt_${s}`, s === 'l' ? L('Flex Thunderbolt esquerdo', 'Left Thunderbolt flex cable', 'Nappe Thunderbolt gauche') : L('Flex Thunderbolt direito', 'Right Thunderbolt flex cable', 'Nappe Thunderbolt droite'),
      x, -74, 12, ['topcase', 'board'], { info: 'ports', to: [s === 'l' ? 40 : -40, -0.4, 0], more: { blockedBy: ['lowercase', `tbt_cov_${s}`] } }),
  ]; }),
  flex('kb_conn', L('Cabo do teclado (ZIF longo, frágil)', 'Keyboard cable (long ZIF, fragile)', 'Nappe du clavier (ZIF long, fragile)'), 30, -22, 22, ['topcase', 'board'], { group: 'input', info: 'keyboard', to: [0, -0.6, 8] }),
  ...['l', 'r'].map((s) => flex(`spk_conn_${s}`, s === 'l' ? L('Cabo do alto-falante esquerdo (ZIF)', 'Left speaker cable (ZIF)', 'Nappe du haut-parleur gauche (ZIF)') : L('Cabo do alto-falante direito (ZIF)', 'Right speaker cable (ZIF)', 'Nappe du haut-parleur droit (ZIF)'),
    s === 'l' ? -92 : 92, -44, 8, [`spk_${s}`, 'board'], { group: 'audio', info: 'speakers', to: [s === 'l' ? -60 : 60, -0.4, 20], more: { follows: `spk_${s}` } })),
  ...[1, 2].map((i) => flex(`kbl_conn${i}`, n('Cabo da luz do teclado (ZIF)', 'Keyboard backlight cable (ZIF)', 'Nappe du rétroéclairage (ZIF)', i), i === 1 ? 54 : -60, -24, 8, ['topcase', 'board'], { group: 'input', info: 'keyboard', to: [0, -0.4, 8] })),
  ...['l', 'r'].map((s) => flex(`fan_conn_${s}`, s === 'l' ? L('Cabo do ventilador esquerdo (ZIF)', 'Left fan cable (ZIF)', 'Nappe du ventilateur gauche (ZIF)') : L('Cabo do ventilador direito (ZIF)', 'Right fan cable (ZIF)', 'Nappe du ventilateur droit (ZIF)'),
    s === 'l' ? -88 : 88, -96, 6, [`fan_${s}`, 'board'], { group: 'cooling', info: 'fan', to: [s === 'l' ? -14 : 14, -0.4, 0] })),
  flex('mic_conn', L('Cabo do conjunto de microfones (ZIF)', 'Microphone array cable (ZIF)', 'Nappe du réseau de micros (ZIF)'), 74, -40, 6, ['topcase', 'board'], { group: 'audio', info: 'audio', conf: 'approx' }),

  // ===== speakers (glued; community guide) =====
  ...['l', 'r'].map((s) => ({
    id: `spk_${s}`, kind: 'component', group: 'audio', ...SV, ...IN, bench: 'right',
    name: s === 'l' ? L('Alto-falante esquerdo (colado)', 'Left speaker (glued)', 'Haut-parleur gauche (collé)') : L('Alto-falante direito (colado)', 'Right speaker (glued)', 'Haut-parleur droit (collé)'),
    pos: at(s === 'l' ? -166 : 166, 0.6, -20), geo: { type: 'speaker', w: 16, d: 84, h: 5 }, motion: { type: 'lift', lift: 18 },
    info: 'speakers', conf: 'confirmed', src: ['ifx-spk'] })),

  // ===== cooling: fan removal is not documented in the sources read =====
  ...['l', 'r'].map((s) => ({
    id: `fan_${s}`, kind: 'component', fixed: true, undocumented: true, group: 'cooling', ...SV, ...IN,
    name: s === 'l' ? L('Ventilador esquerdo', 'Left fan', 'Ventilateur gauche') : L('Ventilador direito', 'Right fan', 'Ventilateur droit'),
    pos: at(FAN[s].x, 0.6, FAN[s].z), geo: { type: 'fan', r: 26, h: 5.2, outletAngle: 0 },
    info: 'fan', conf: 'approx', src: ['ifx-batt', 'tear'] })),
  { id: 'heatsink', kind: 'component', fixed: true, undocumented: true, group: 'cooling', ...SV, ...IN, follows: 'board',
    name: L('Dissipador (heat pipes)', 'Heat sink (heat pipes)', 'Dissipateur (caloducs)'),
    pos: [0, ON_BOARD + 2.4, 0], geo: { type: 'heatsink', plate: { x: sv(CPU.x, 0)[0], z: CPU.z, w: 30, d: 30 },
      pipes: [{ w: 7, pts: [[sv(CPU.x, 0)[0], CPU.z], [sv(GPU.x, 0)[0], GPU.z], [sv(FAN.r.x, 0)[0] + 20, -108]] }, { w: 7, pts: [[sv(CPU.x, 0)[0], CPU.z], [sv(FAN.l.x, 0)[0] - 20, -108]] }],
      fins: { x: 0, z: -112, w: 300, d: 6, h: 3, y0: -1, count: 60, axis: 'x' } },
    info: 'heatsink', conf: 'approx', src: ['tear'] },

  // ===== logic board =====
  ...BOARD_SCREWS.flatMap((group, gi) => group.map(([x, z], j) => ({ x, z, spec: [T3(3.3), T5(3.6), T5(2.9), T8(4.0), T8(4.0, true)][gi] })))
    .map(({ x, z, spec }, i) => screw(`mb_s${i + 1}`, n('Parafuso da placa lógica', 'Logic board screw', 'Vis de la carte logique', i + 1), x, ON_BOARD + 0.4, z, 'board', spec, { group: 'board', conf: 'approx' })),
  { id: 'board', kind: 'component', group: 'board', ...SV, ...IN, bench: 'back',
    name: L('Placa lógica (CPU, GPU, RAM, SSD e T2 soldados)', 'Logic board (CPU, GPU, RAM, SSD and T2 soldered)', 'Carte logique (CPU, GPU, RAM, SSD et T2 soudés)'),
    pos: [0, BOARD_Y, 0], geo: { type: 'board', seed: 2141, smd: 300, outline: [[-100, -116], [100, -116], [100, -16], [-100, -16]],
      keepouts: [{ x: sv(CPU.x, 0)[0], z: CPU.z, w: 34, d: 34 }, { x: sv(GPU.x, 0)[0], z: GPU.z, w: 34, d: 34 }],
      features: [
        { type: 'shield', x: 0, z: -36, w: 70, d: 18, h: 1.2 }, { type: 'shield', x: 60, z: -96, w: 30, d: 16, h: 1.2 },
        { type: 'conn', x: 52, z: -14, w: 10, h: 0.9, d: 3.4 }, { type: 'conn', x: -10, z: -16, w: 16, h: 0.9, d: 3.4 },
      ] },
    motion: { type: 'lift', lift: 34 }, info: 'board', conf: 'confirmed', src: ['ifx-batt', 'tear'] },
  ...[
    ['cpu', L('Processador Intel (BGA soldado)', 'Intel processor (soldered BGA)', 'Processeur Intel (BGA soudé)'), CPU.x, CPU.z, { type: 'cpuPackage', w: 28, d: 28, dies: [{ x: 0, z: 0, w: 12, d: 10 }] }, 'cpu'],
    ['gpu', L('GPU AMD Radeon Pro com GDDR6 (soldada)', 'AMD Radeon Pro GPU with GDDR6 (soldered)', 'GPU AMD Radeon Pro et GDDR6 (soudés)'), GPU.x, GPU.z, { type: 'cpuPackage', w: 28, d: 28, dies: [{ x: 0, z: 0, w: 14, d: 12 }] }, 'gpu'],
    ['ram', L('Memória DDR4 2666 (16 chips soldados)', 'DDR4 2666 memory (16 soldered chips)', 'Mémoire DDR4 2666 (16 puces soudées)'), -60, -40, { type: 'box', w: 30, h: 1.0, d: 14, mat: 'chip', r: 0.2 }, 'ram'],
    ['ssd', L('Armazenamento flash (soldado, ligado ao T2)', 'Flash storage (soldered, tied to the T2)', 'Stockage flash (soudé, lié au T2)'), 60, -40, { type: 'box', w: 22, h: 1.0, d: 16, mat: 'chip', r: 0.2 }, 'ssd'],
    ['t2', L('Chip Apple T2 (soldado)', 'Apple T2 chip (soldered)', 'Puce Apple T2 (soudée)'), 0, -96, { type: 'box', w: 14, h: 1.0, d: 14, mat: 'chip', r: 0.2 }, 't2'],
    ['wlan', L('Módulo Wi-Fi / Bluetooth (soldado)', 'Wi-Fi / Bluetooth module (soldered)', 'Module Wi-Fi / Bluetooth (soudé)'), 30, -100, { type: 'box', w: 12, h: 1.2, d: 12, mat: 'shield', r: 0.2 }, 'wlan'],
  ].map(([id, name, x, z, geo, info]) => ({ id, kind: 'soldered', soldered: true, group: id === 'ram' ? 'memory' : id === 'ssd' ? 'storage' : id === 'wlan' ? 'wireless' : 'board', ...SV, host: 'board', blockedBy: ['lowercase'],
    name, pos: at(x, ON_BOARD, z), geo, info, conf: 'confirmed', src: ['tear'] })),

  // ===== battery (glued; after the logic board) =====
  screw('batt_bs', L('Parafuso da placa da bateria', 'Battery board screw', 'Vis de la carte batterie'), -44, 1.0, -6, 'battery', T5(5.1),
    { group: 'power', blockedBy: ['lowercase', 'board'], conf: 'approx' }),
  { id: 'battery', kind: 'component', group: 'power', ...SV, blockedBy: ['lowercase', 'board', 'trackpad'], safety: 'isolated', bench: 'left',
    name: L('Bateria 99,8 Wh (colada na carcaça superior)', '99.8 Wh battery (glued to the upper case)', 'Batterie 99,8 Wh (collée au boîtier supérieur)'),
    pos: [0, 0.2, 0], geo: { type: 'battery', h: 5.6, label: ['Li-ion · 99.8 Wh', '11.36 V · 8790 mAh'],
      packs: [{ x: 0, z: -2, w: 150, d: 22 }, ...[-1, 1].map((sx) => ({ x: sx * 128, z: 50, w: 56, d: 128 }))] },
    motion: { type: 'lift', lift: 30 }, info: 'battery', conf: 'approx', src: ['ifx-batt', 'tear'] },
];

export const system = {
  // Lifting the battery power connector (after its T5 pancake screw) is the isolation step in every guide used.
  isolation: { connector: 'batt_conn', battery: 'battery', rtcLoss: false },
  chargePort: 'tbl1',
  ramSoldered: true,
  ramType: 'DDR4',
  ramMaxSpeed: 2666,
  ramOfficialMaxGB: 64,
  storageSoldered: L('SSD Apple (soldado)', 'Apple SSD (soldered)', 'SSD Apple (soudé)'),
  roles: {
    frame: 'topcase', keys: 'topcase', cover: 'lowercase', board: 'board', cpu: 'cpu',
    battery: 'battery', battConn: 'batt_conn',
    powerButton: ['tid_conn'],                       // Touch ID is the power switch (teardown)
    fans: [{ part: 'fan_l', conn: 'fan_conn_l', rotor: 0 }, { part: 'fan_r', conn: 'fan_conn_r', rotor: 0 }], heatsink: 'heatsink',
    ram: [], storage: [],
    wlanBuiltIn: 'Wi-Fi 802.11ac + Bluetooth 5.0', antennas: ['ant_1', 'ant_2', 'ant_3'],
    display: 'display', displayConn: 'disp_flex', keyboardConn: 'kb_conn', backlightConn: ['kbl_conn1', 'kbl_conn2'],
    touchpad: 'trackpad', touchpadConn: 'tp_conn',
    speakers: [{ part: 'spk_l', conn: 'spk_conn_l' }, { part: 'spk_r', conn: 'spk_conn_r' }],
    ioBoard: { part: 'topcase', conns: ['tbt_l', 'tbt_r'] },
  },
};
