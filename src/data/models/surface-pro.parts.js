// Surface Pro family (tablet with kickstand and removable SSD) — GENERIC builder.
//
// What the Microsoft service guides of Surface Pro 8, Pro X, Pro 9, Pro 10 and Pro 11 have in common (checked on
// each guide, see docs/ARCHITECTURE.md "Surface Pro family"):
//   device screen-down → open the kickstand → (remove the kickstand: 1 screw per hinge) → rSSD door → rSSD
//   (1 screw, lifts ~15°) → screen-up → bonded display: cut the adhesive with the debonding tool / pick, lift the
//   glass, remove the shield lid over the display connector, disconnect the display flex → internal modules.
// What changes from one generation to the next is the INTERNAL part: which modules exist, how many screws each
// one has, which module must come out before which, and which parts must be new. That is all data here: a model
// file passes `modules`, each with its own screws, connectors and `after` list taken from its own guide.
// The Pro 12-inch is NOT this architecture (no rSSD, no door, USB-C instead of Surface Connect) and does not use it.
//
// Frames (millimetres):
//   top frame     : tablet lying screen-up. X = right, Y = up, Z = towards the user (bottom edge). Desk at y = 0.
//   service frame : screen-down (kickstand, door, rSSD). service x = -top x; service y = KS_T - top y.
// Every internal position below is an APPROXIMATION read from the guide's drawings, not CAD data.
import { L } from '../../i18n/index.js';

export const DRIVERS = {
  T3: { name: 'Torx Plus 3IP', head: 2.6, len: 1.6 },
  T4: { name: 'Torx Plus 4IP', head: 3.0, len: 1.8 },
  T5: { name: 'Torx Plus 5IP', head: 3.2, len: 2.0 },
  T6: { name: 'Torx Plus 6IP', head: 3.6, len: 2.2 },
};
const TOP = { frame: 'top', access: 'top' };
const BACK = { frame: 'service', access: 'bottom' };
const n = (pt, en, fr, i) => L(`${pt} ${i}`, `${en} ${i}`, `${fr} ${i}`);

/** Vertical stack (top frame). Thicknesses are approximations; only the total height is a published figure. */
export function stack(h) {
  const KS_T = 0.8; const FLOOR_T = 0.8; const DT = 1.6;
  const FLOOR = KS_T + FLOOR_T;
  return { KS_T, FLOOR_T, DT, FLOOR, BOARD_Y: FLOOR + 2.0, ON_BOARD: FLOOR + 3.0, UNDER_GLASS: h - DT, H: h };
}

/**
 * spec: {
 *   label, dims: {w, d, h}, color, screen: {w, h}, ports, chargePort, rssdShape, ramType, wlanLabel,
 *   kickstand: { hingeZ, openDeg, screwX: [x…], driver, consumableScrews, src },
 *   door: { tool: 'press' | 'sim', pos: [x, z], w, d, src },
 *   rssd: { pos: [x, z], driver, consumableScrew, src },
 *   display: { fpc: [x, z], src, bondNote },
 *   modules: [{ id, kind?, name, group, info, geo, pos, after: [moduleIds], consumable, thermalInterface, bench, motion,
 *               conf, src, screws: [{ driver, y, at: [[x, z]…], consumable, name, conf }],
 *               covers: [{ id, name, pos, geo, consumable }],              // peeled before the connectors
 *               conns: [{ id, name, pos, geo, to: 'board'|null, after, conf, info }] }],
 *   soldered: { cpu: {pos, geo, src}, ram: {pos, geo, name, src} },
 *   roles: { … } — merged over the defaults built here
 * }
 */
export function buildSurfacePro(spec) {
  const { w: W, d: D, h: H } = spec.dims;
  const S = stack(H);
  const portY = (S.FLOOR + S.UNDER_GLASS) / 2;
  const geometry = {
    chassis: { w: W, d: D, r: 7, totalH: H, baseH: H, wallBottom: S.KS_T, deckT: S.DT, ceilingY: S.KS_T, color: spec.color },
    ports: spec.ports,
  };
  const screw = (id, name, frame, pos, retains, drv, extra = {}) => ({
    id, kind: 'screw', group: 'fastener', name, ...frame, pos, retains,
    geo: { type: 'screw', head: drv.head, len: drv.len, black: true }, motion: { type: 'unscrew', rise: 5, turns: 4 },
    spec: drv.name, conf: 'confirmed', src: ['sg'], ...extra,
  });

  const ks = spec.kickstand; const ksLen = D / 2 - 2 - ks.hingeZ; const ksA = (ks.openDeg * Math.PI) / 180;
  const door = spec.door; const rs = spec.rssd;
  const parts = [
    // ===== enclosure =====
    { id: 'bucket', kind: 'frame', fixed: true, group: 'enclosure', frame: 'top', pos: [0, 0, 0],
      geo: { type: 'bucket', floorY: S.KS_T, floorT: S.FLOOR_T, wallT: 1.4, wallTop: S.UNDER_GLASS, portY,
        labels: [{ x: 0, z: 30, w: 80, d: 6, text: `${spec.label} · S/N` }] },
      name: L('Chassi (carcaça traseira com portas)', 'Chassis (back enclosure with ports)', 'Châssis (coque arrière avec ports)'), info: 'bucket', conf: 'confirmed', src: ['sg', 'parts'] },

    // ===== back side: kickstand, door, rSSD =====
    { id: 'ks_open', kind: 'latch', group: 'enclosure', ...BACK, host: 'kickstand', retains: 'kickstand', safety: 'off', follows: 'kickstand',
      name: L(`Abrir o kickstand (~${ks.openDeg}°)`, `Open the kickstand (~${ks.openDeg}°)`, `Ouvrir la béquille (~${ks.openDeg}°)`),
      pos: [0, S.KS_T, ks.hingeZ + ksLen - 3], geo: { type: 'box', w: 36, h: 0.3, d: 3, mat: 'rubber', r: 0.1 },
      outPose: { pos: [0, (ksLen - 3) * Math.sin(ksA), (ksLen - 3) * (Math.cos(ksA) - 1)], rot: [-ksA, 0, 0] },
      info: 'ksopen', conf: 'confirmed', src: ks.src },
    ...ks.screwX.map((x, i) => screw(`ks_s${i + 1}`, n('Parafuso da dobradiça do kickstand', 'Kickstand hinge screw', 'Vis de charnière de béquille', i + 1), BACK,
      [x, S.KS_T + 0.2, ks.hingeZ + 3], 'kickstand', DRIVERS[ks.driver], { group: 'enclosure', blockedBy: ['ks_open'], safety: 'off', consumable: !!ks.consumableScrews, src: ks.src })),
    { id: 'kickstand', kind: 'panel', group: 'enclosure', ...BACK, safety: 'off', bench: 'back',
      name: L('Kickstand', 'Kickstand', 'Béquille (kickstand)'),
      pos: [0, 0, ks.hingeZ], geo: { type: 'kickstand', w: W - 8, len: ksLen, t: S.KS_T, hinges: ks.screwX },
      poses: [{ when: [['ks_open', 'out']], rot: [-ksA, 0, 0] }], motion: { type: 'lift', lift: 30 },
      info: 'kickstand', conf: 'confirmed', src: ks.src },
    { id: 'ssd_door', kind: 'component', group: 'storage', ...BACK, blockedBy: ['ks_open'], safety: 'off', bench: 'right',
      name: door.tool === 'sim' ? L('Tampa do rSSD (abrir com ferramenta de SIM)', 'rSSD door (open with a SIM tool)', 'Trappe rSSD (ouvrir avec un outil SIM)')
        : L('Tampa do rSSD (pressionar e levantar)', 'rSSD door (press and lift)', 'Trappe rSSD (appuyer et soulever)'),
      pos: [door.pos[0], -0.85, door.pos[1]], geo: { type: 'box', w: door.w, h: 0.9, d: door.d, mat: 'steelDark', r: 1.5 }, motion: { type: 'lift', lift: 16 },
      info: 'door', conf: 'confirmed', src: door.src },
    screw('rssd_screw', L('Parafuso do rSSD', 'rSSD screw', 'Vis du rSSD'), BACK, [rs.pos[0], -1.2, rs.pos[1] + 30], 'rssd', DRIVERS[rs.driver],
      { group: 'storage', blockedBy: ['ssd_door'], safety: 'off', consumable: !!rs.consumableScrew, src: rs.src }),
    { id: 'rssd', kind: 'component', group: 'storage', ...BACK, host: 'board', blockedBy: ['ssd_door'], safety: 'off', bench: 'right',
      name: L('rSSD M.2 2230', 'rSSD M.2 2230', 'rSSD M.2 2230'),
      pos: [rs.pos[0], -2.8, rs.pos[1]], geo: { type: 'm2ssd' }, slot: { type: 'rssd', forms: ['m2-2230-m'], shape: spec.rssdShape },
      poses: [{ when: [['rssd_screw', 'out']], rot: [-0.26, 0, 0] }], motion: { type: 'slide', dir: [0, 0.27, 0.96], dist: 14 },
      info: 'rssd', conf: 'confirmed', src: rs.src },

    // ===== bonded display (screen-up) =====
    { id: 'disp_psa', kind: 'latch', group: 'display', ...TOP, host: 'display', retains: 'display', blockedBy: ['rssd'], safety: 'off', consumable: true, follows: 'display',
      name: L('Adesivo da tela (cortar com a ferramenta de descolagem)', 'Display adhesive (cut with the debonding tool)', 'Adhésif de l’écran (couper avec l’outil de décollage)'),
      pos: [W / 2 - 24, H + 0.05, D / 2 - 18], geo: { type: 'plectrum', w: 16, d: 22, h: 0.6 },
      outPose: { pos: [18, 2, 14], rot: [0, 0.6, 0] },
      fit: [{ id: 'shield', part: 'disp_shield', when: [['disp_shield', 'out']], code: 'needFirst' }],
      info: 'psa', conf: 'confirmed', src: spec.display.src },
    { id: 'disp_shield', kind: 'component', group: 'display', ...TOP, retains: 'disp_fpc', blockedBy: ['disp_psa'], safety: 'off', consumable: true, bench: 'right',
      name: L('Tampa de blindagem do conector da tela', 'Display connector shield lid', 'Capot de blindage du connecteur d’écran'),
      pos: [spec.display.fpc[0], S.ON_BOARD + 0.4, spec.display.fpc[1]], geo: { type: 'box', w: 22, h: 1.0, d: 9, mat: 'steel', r: 0.3 }, motion: { type: 'lift', lift: 14 },
      info: 'dshield', conf: 'confirmed', src: spec.display.src },
    { id: 'disp_fpc', kind: 'connector', group: 'display', ...TOP, connects: ['display', 'board'], blockedBy: ['disp_psa'], safety: 'off', follows: 'display',
      name: L('Cabo flex da tela', 'Display flex cable', 'Nappe d’écran'),
      pos: [spec.display.fpc[0], S.ON_BOARD + 0.1, spec.display.fpc[1]], geo: { type: 'ribbon', w: 18, to: [0, 0, -10] }, outPose: { pos: [0, 2.0, -1], rot: [0.5, 0, 0] },
      info: 'dfpc', conf: 'confirmed', src: spec.display.src },
    { id: 'display', kind: 'assembly', group: 'display', ...TOP, safety: 'off', bench: 'back',
      name: L('Módulo de tela touch (colado)', 'Touch display module (bonded)', 'Module écran tactile (collé)'),
      pos: [0, H, -D / 2], geo: { type: 'tabletDisplay', t: S.DT, screen: spec.screen, camInset: 7, fpc: { x: spec.display.fpc[0], z: 4, w: 16, len: 12 } },
      poses: [{ when: [['disp_psa', 'out']], rot: [-1.05, 0, 0] }], motion: { type: 'lift', lift: 50 },
      info: 'display', conf: 'confirmed', src: spec.display.src },
  ];

  // ===== internal modules (from the model's own guide) =====
  for (const m of spec.modules) {
    const gate = ['display', ...(m.after || [])];
    const kind = m.kind || 'component';
    const part = { id: m.id, kind, group: m.group, ...TOP, name: m.name, pos: m.pos, geo: m.geo, info: m.info, conf: m.conf || 'confirmed', src: m.src || ['sg'] };
    if (m.fixed || m.nonService) Object.assign(part, { fixed: !!m.fixed, nonService: !!m.nonService, blockedBy: ['display'] });
    else Object.assign(part, { blockedBy: gate, safety: 'off', consumable: !!m.consumable, bench: m.bench, motion: m.motion || { type: 'lift', lift: 30 } });
    if (m.thermalInterface) part.thermalInterface = true;
    parts.push(part);
    let k = 0;
    for (const sg of m.screws || []) {
      const drv = DRIVERS[sg.driver];
      for (const [x, z] of sg.at) {
        k++;
        parts.push(screw(`${m.id}_s${k}`, sg.name ? n(...sg.name, k) : n(`Parafuso (${m.short?.[0] ?? m.id})`, `Screw (${m.short?.[1] ?? m.id})`, `Vis (${m.short?.[2] ?? m.id})`, k), TOP,
          [x, sg.y, z], m.id, drv, { group: m.group, blockedBy: gate, safety: 'off', consumable: !!sg.consumable, conf: sg.conf || 'confirmed', src: sg.src || m.src || ['sg'] }));
      }
    }
    for (const c of m.covers || []) {
      parts.push({ id: c.id, kind: 'component', group: m.group, ...TOP, name: c.name, pos: c.pos, geo: c.geo, blockedBy: gate, safety: 'off', consumable: !!c.consumable,
        bench: 'right', motion: { type: 'lift', lift: 14 }, info: c.info || m.info, conf: c.conf || 'confirmed', src: c.src || m.src || ['sg'] });
    }
    for (const c of m.conns || []) {
      parts.push({ id: c.id, kind: 'connector', group: m.group, ...TOP, name: c.name, pos: c.pos, geo: c.geo,
        connects: c.to ? [m.id, c.to] : [m.id], retains: m.id, follows: m.id,
        blockedBy: ['display', ...(c.after || m.after || []), ...(m.covers || []).map((cv) => cv.id)], safety: 'off',
        outPose: c.outPose || { pos: [0, 2.0, 0], rot: [0.4, 0, 0] }, info: c.info || m.info, conf: c.conf || 'confirmed', src: c.src || m.src || ['sg'] });
    }
  }

  // ===== soldered (never removed) =====
  const sol = spec.soldered;
  parts.push(
    { id: 'cpu', kind: 'soldered', soldered: true, group: 'board', ...TOP, host: 'board', blockedBy: ['display', 'thermal'],
      name: L('Processador (soldado)', 'Processor (soldered)', 'Processeur (soudé)'), pos: sol.cpu.pos, geo: sol.cpu.geo, info: 'cpu', conf: 'confirmed', src: sol.cpu.src },
    { id: 'ram', kind: 'soldered', soldered: true, group: 'memory', ...TOP, host: 'board', blockedBy: ['display'],
      name: sol.ram.name, pos: sol.ram.pos, geo: sol.ram.geo, info: 'ram', conf: 'confirmed', src: sol.ram.src },
  );

  const system = {
    form: 'tablet',
    // No single "isolation" part on these models: the battery connector is the only point that cuts the battery.
    isolation: { connector: 'batt_conn', battery: 'battery', rtcLoss: false },
    chargePort: spec.chargePort,
    ramSoldered: true, ramType: spec.ramType, ramMaxSpeed: null, ramOfficialMaxGB: null,
    roles: {
      frame: 'bucket', keys: null, cover: 'ssd_door', board: 'board', cpu: 'cpu', battery: 'battery', battConn: 'batt_conn',
      heatsink: 'thermal', fans: [{ part: 'thermal', conn: 'fan_conn', rotor: 0 }], ram: [],
      storage: [{ part: 'rssd', screw: 'rssd_screw' }], wlanBuiltIn: spec.wlanLabel,
      display: 'display', displayConns: ['disp_fpc'],
      ...spec.roles,
    },
  };
  return { geometry, parts, system };
}
