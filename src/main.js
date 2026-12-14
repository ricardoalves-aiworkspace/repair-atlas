import {groupCatalog,chassisKey} from './data/chassis.js';
import {chassisCard} from './ui/chassis.js';
import shellThumbs from './data/shellThumbs.js';
import {assist3D,openInvite} from './ui/family.js';
import {matchesEpson,openEpson,printerName} from './ui/epson.js';
import {album} from './ui/repairAlbum.js';
import {layers,helpButton} from './ui/assistantPanel.js';
import {myDevices} from './ui/myDevices.js';
import {issueSearch} from './core/deviceGuides.js';
import {benchMode} from './ui/benchMode.js';
import {photoGuide} from './ui/photoGuide.js';
import {simulatorGoals,routesFor} from './core/repairs.js';
import {cameraButton} from './ui/benchVision.js';
import {reference,estimate} from './ui/guideExtras.js';
import {guideVoice} from './ui/guideVoice.js';
import {modelHelp} from './ui/modelHelp.js';
import {inspection} from './ui/tray.js';
import {mapButton,stepCare} from './ui/fasteners.js';
import {findDevices,guideKey,guideOrder,prepareAssembly} from './core/deviceGuides.js';
import {guideProgress,familyLabel,studyLabel,detailedLabel} from './ui/deviceGuide.js';
import {benchmark} from './ui/benchmark.js';
import {pcTitle,pcBuilder} from './ui/pc.js';
import * as previews from './data/extraPreviews.js';
import seriesThumbs from './data/seriesThumbs.js';
import {category,devices,extras,level,compatible} from './core/directory.js';
import {series} from './data/series.js';
import {inspectSeries,orders,title as seriesName} from './ui/series.js';
import {studies,studiesTitle} from './ui/studies.js';
import {nextFault} from './core/signals.js';
import {toolRack} from './ui/toolrack.js';
import { campus } from './ui/campus.js';
import { immersive } from './engine/immersive.js';
import { damageLab } from './ui/electronics.js';
import { say } from './core/training.js';
import { academy, labTitle } from './ui/academy.js';
import { modal, assist, assistTitle, compare, compareTitle, cue } from './ui/workshop.js';
import { makeLabels } from './ui/labels.js';
import thumbnails from './data/thumbnails.js';
import { readProgress, saveProgress, score } from './core/progress.js';
// Repair Atlas — application shell. Wires the simulation core, the 3D workbench and the panels.
// All visible text comes from i18n (t / tl); all device knowledge comes from the catalog data.
import { Sim } from './core/sim.js';
import { Procedure, stepTarget } from './core/guide.js';
import { AtlasScene, PartPreview } from './engine/scene.js';
import { MODELS, getModel } from './data/catalog.js';
import { ITEMS, itemsForSlot } from './data/items.js';
import { t, tl, setLang, getLang, onLang, LANGS } from './i18n/index.js';
import { drawScreen, SCREEN_W, SCREEN_H } from './ui/screen.js';
import { h, clear, $, sleep } from './ui/dom.js';

export const MODES = ['free', 'guided', 'upgrade', 'maintenance', 'diagnostic', 'teardown'];
export const TABS = ['details', 'inventory', 'history', 'system', 'eggs', 'sheet'];
export const VIEWS = ['persp', 'top', 'front', 'back', 'left', 'right', 'keyboard', 'screen', 'bench'];
export const GROUPS = ['enclosure', 'power', 'memory', 'storage', 'wireless', 'cooling', 'input', 'audio', 'display', 'camera', 'board'];
export const EGG_CLASSES = ['official', 'validated', 'conditional', 'experimental', 'incompatible'];
const SPEEDS = [0.5, 1, 2, 4];
const BOOT_LOGO_MS = 1300;

const app = {
  model: null, sim: null, scene: null, preview: null,
  mode: 'free', tab: 'details', selected: null, sub: null,
  proc: null, procKind: null, procTitle: '', auto: false,
  fwTab: 0, typed: '', bootUntil: 0,
  upgrade: { part: null, item: null }, eggFilter: 'all', hintShown: false, solvedShown: false,
  openGroups: new Set(['memory', 'storage']), toastTimer: 0, speed: 1,
};
window.atlas = app; // exposed for automated browser tests and debugging

const screenCanvas = Object.assign(document.createElement('canvas'), { width: SCREEN_W, height: SCREEN_H });
const modeled = () => app.model?.status === 'modeled';
const R = () => app.model.system.roles;

// ---------- naming helpers ----------
function partName(id) {
  if (id === '@charger') return t('part.charger');
  return tl(app.sim.part(id)?.name) || id;
}
const verbKind = (part) => (part.kind === 'screw' || part.kind === 'connector' || part.kind === 'latch' ? part.kind : 'part');

function stateKey(id) {
  const sim = app.sim; const p = sim.part(id);
  if (p.soldered) return 'soldered';
  if (!sim.isRemovable(id)) return 'fixed';
  if (p.slot && !sim.state.fitted[id]) return 'empty';
  const out = sim.isOut(id);
  if (p.kind === 'connector') return out ? 'disconnected' : 'connected';
  if (p.kind === 'latch') return out ? 'released' : 'locked';
  return out ? 'removed' : 'installed';
}

function stepText(step,sim=app.sim) {
  if (!step) return '';
  if (step.kind === 'sys') return t(`step.${step.op}`);
  if (step.kind === 'out' || step.kind === 'in') return t(`step.${step.kind}.${verbKind(sim.part(step.id))}`, { part: tl(sim.part(step.id).name) });
  if (step.kind === 'fit') return t('step.fit', { item: tl(ITEMS[step.item].name), part: partName(step.part) });
  if (step.kind === 'act') return t(`step.act.${step.action}`);
  return t('step.blocked', { reason: whyInfo(step.check).text });
}

/** Label of the key (or key combination) that opens the model's firmware setup. */
const fwKey = () => tl(app.model.firmware.keyLabel) || app.model.firmware.setupKey;

function logText(e) {
  const part = e.part ? partName(e.part) : '';
  if (e.type === 'remove' || e.type === 'install') return t(`log.${e.type}.${verbKind(app.sim.part(e.part))}`, { part });
  if (e.type === 'powerOn') return t('log.powerOn', { result: t(`boot.${e.result}`) });
  if (e.type === 'fit') return t('log.fit', { part, item: tl(ITEMS[e.item].name) });
  if(e.type==='scenario'&&challenge.blind&&!app.solvedShown)return say('Desafio sem dicas','No-hints challenge','Défi sans indices');
  if (e.type === 'scenario') return t('log.scenario', { name: tl(app.model.faults.find((f) => f.id === e.scenario)?.title) });
  return t(`log.${e.type}`, { part });
}

/** Human explanation (and a one-click way forward, when there is one) for a refused action. */
function whyInfo(c) {
  const sim = app.sim;
  const params = { part: c.part ? partName(c.part) : '' };
  let text = t(`why.${c.code}`, params);
  if (c.code === 'mechanical' && c.item) text += ` ${tl(ITEMS[c.item].why)}`;
  let fix = null;
  switch (c.code) {
    case 'needFlip': fix = { label: t('fix.flip'), run: () => run(sim.flip()) }; break;
    case 'needUpright': fix = { label: t('fix.unflip'), run: () => run(sim.flip()) }; break;
    case 'needLidClosed': fix = { label: t('fix.closeLid'), run: () => run(sim.setLid(false)) }; break;
    case 'needLidOpen': fix = { label: t('fix.openLid'), run: () => run(sim.setLid(true)) }; break;
    case 'deckLifted': if (c.part) fix = { label: t('fix.show'), run: () => select(c.part, true) }; break;
    case 'lidClosed': fix = { label: t('fix.openLid'), run: () => run(sim.setLid(true)) }; break;
    case 'powerOn': fix = { label: t('fix.powerOff'), run: () => run(sim.pressPower()) }; break;
    case 'chargerConnected': fix = { label: t('fix.unplug'), run: () => run(sim.setCharger(false)) }; break;
    case 'notIsolated': case 'blockedBy': case 'retainedBy': case 'hasChild': case 'hostMissing': case 'targetMissing': case 'collision': case 'mustRemoveFirst':
      if (c.part) fix = { label: t('fix.show'), run: () => select(c.part, true) };
      break;
    default: break;
  }
  return { text, fix };
}

// ---------- feedback ----------
/** `ms`: how long it stays; Infinity keeps it until closed. */
function toast(text, kind = 'info', fix = null, ms = kind === 'warn' ? 9000 : 5000) {
  const el = $('toast');
  clear(el, h('span', { class: 'toast-text' }, text),
    fix && h('button', { class: 'btn small', onclick: () => { hideToast(); fix.run(); } }, fix.label),
    h('button', { class: 'icon', title: t('ui.close'), 'aria-label': t('ui.close'), onclick: hideToast }, '×'));
  el.className = `toast show ${kind}`;
  clearTimeout(app.toastTimer);
  if (Number.isFinite(ms)) app.toastTimer = setTimeout(hideToast, ms);
}
function hideToast() { $('toast').className = 'toast'; }

/** Report the outcome of a simulation command; refused commands are always explained. */
let challenge = { hint:false, errors:0, best:{} };
let saved = true;
function persist() {
  if (modeled() && app.sim) saved = saveProgress(app.sim, challenge, workedIds());
}
function run(res) {
  if (!res.ok && res.code !== 'noChange' && app.sim?.state.scenario && !app.solvedShown) {
    challenge.errors++;
    persist();
    renderModePanel();
  }
  if (!res.ok && res.code !== 'noChange') { const info = whyInfo(res); toast(info.text, 'warn', info.fix); }
  return res;
}

// ---------- model loading ----------
async function loadModel(id, variantId = null) {
  const model = getModel(id); if (!model) return;
  if (!app.scene) {
    app.scene = new AtlasScene($('view'), { onPick, onHover });
    app.scene.positionLabels = makeLabels(document.getElementById('labels'), app.scene, () => prefs.labels, partName, select);
    applyPrefs();
  }
  tour(-1);
  stopProc(false);
  document.querySelector('.sectionControl')?.remove();
  app.rack=false;app.photo=null;app.model = model; app.selected = null; app.sub = null; app.typed = ''; app.fwTab = 0;
  document.body.classList.toggle('datasheet', model.status !== 'modeled');
  if (model.status === 'modeled') {
    const sim = new Sim(model, ITEMS);
    const record = readProgress(model, ITEMS);
    const resume = record && (!variantId || record.state.variant === variantId);
    challenge = { hint:false, errors:0, best:record?.challenge?.best || {} };
    if (resume) {
      sim.state = record.state;
      if (record.challenge) challenge = record.challenge;
    } else if (variantId) sim.reset(variantId);
    app.hintShown = challenge.hint;
    app.solvedShown = sim.scenarioSolved();
    if (sim.state.scenario) app.mode = 'diagnostic';
    app.sim = sim;
    app.upgrade = { part: model.upgrades?.[0] ?? null, item: null };
    sim.onChange(onSimChange);
    await app.scene.loadModel(model, sim);
    app.scene.setScreenCanvas(screenCanvas);
    persist();
    if (!TABS.includes(app.tab)) app.tab = 'details';
  } else {
    app.sim = null; app.mode = 'free';
    app.tab = 'eggs'; // the sheet itself fills the stage
  }
  renderAll();
}

function playSound(kind){ if(prefs.sound)cue(kind); }
function onSimChange(ev) {
  if(ev.entry)playSound(ev.entry.kind);
  if(ev.type==='seek')toast(t('log.seek'));
  tour(-1);
  if (app.scene.layer !== 'normal') showLayer('normal');
  const sim = app.sim;
  if (ev.type === 'powerOn' && sim.state.power.on) { app.bootUntil = performance.now() + BOOT_LOGO_MS; setTimeout(redrawScreen, BOOT_LOGO_MS + 30); }
  if (ev.type === 'powerOn') { app.tab = 'system'; app.fwTab = 0; }
  if (ev.type === 'powerOn' && sim.state.power.on && (sim.state.lidOpen || !sim.hasLid) && app.scene.autoFocus) app.scene.queue.then(() => app.scene.setView('screen'));
  if (ev.type === 'reset') { challenge = { hint:false, errors:0, best:challenge.best }; app.typed = ''; app.solvedShown = false; app.hintShown = false; }
  app.scene.sync();
  if (sim.state.scenario && !app.solvedShown && sim.scenarioSolved()) {
    app.solvedShown = true;
    const id = sim.state.scenario;
    challenge.best[id] = Math.max(challenge.best[id] || 0, score(challenge));
    toast(t('diag.solved') + ' · ' + t('lab.points', { n:score(challenge) }), 'good');
  }
  persist();
  if (ev.type === 'unplug' && sim.state.powerLost) toast(t('boot.powerLost'), 'warn');
  renderAll();
}

// ---------- procedures ----------
function startProc(kind, spec, title) {
  tour(-1);
  if(['teardown','reassemble','guided'].includes(kind)){
    try{localStorage.setItem(guideKey(app.model)+':'+app.sim.state.variant,kind==='guided'?'goal:'+spec.remove[0]:kind);}catch{}
  }
  if (app.scene.layer !== 'normal') showLayer('normal');
  if (matchMedia('(max-width:1080px)').matches) document.body.classList.remove('partsOpen');
  app.photo??=reference(app.model);
  app.rack=false;app.proc = new Procedure(app.sim, spec); app.procKind = kind; app.procTitle = title; app.auto = false;
  app.proc.floor=app.sim.log.length;
  renderAll();
  const cur = app.proc.current();
  if (!cur.done) app.scene.focusPart(stepTarget(app.sim, cur.step), 1);
}
function stopProc(render = true) { nativeBench.leave(); narrator.stop(); app.proc = null; app.procKind = null; app.auto = false; if (render) renderAll(); }

function doStep() {
  const cur = app.proc?.current();
  if (!cur || cur.done) return { ok: false, code: 'noChange' };
  if (cur.step.kind === 'blocked') return run(cur.step.check);
  return run(app.proc.advance());
}

async function autoPlay() {
  if (app.auto) { app.auto = false; renderStepbar(); return; }
  app.auto = true; renderStepbar();
  while (app.auto && app.proc) {
    const cur = app.proc.current();
    if (cur.done || cur.step.kind === 'blocked') break;
    if (!doStep().ok) break;
    await app.scene.queue;
    await sleep(90);
  }
  app.auto = false; renderAll();
}

const removableIds = () => app.model.parts.filter((p) => app.sim.isRemovable(p.id)).map((p) => p.id);
/** Removable parts that actually exist on this unit (an empty slot and its screw are not counted). */
const workedIds = () => removableIds().filter((id) => app.sim.exists(id));
const startTeardown = () => startProc('teardown', { remove: removableIds() }, t('mode.teardown'));
const startReassembly = () => startProc('reassemble', { assemble: true, boot: true }, t('proc.reassemble'));
function startGuided(id) { closePreview(); app.selected = id; startProc('guided', { remove: [id] }, t('proc.guidedTo', { part: partName(id) })); }
function startUpgrade(part, item) {
  if ((app.sim.state.fitted[part]?.item ?? null) === item && app.sim.isIn(part)) { toast(t('upg.same'), 'info'); return; }
  setMode('upgrade', false);
  startProc('upgrade', { fit: [{ part, item }], assemble: true, boot: true }, t('proc.upgradeTo', { item: tl(ITEMS[item].name) }));
}
function startMaintenance(p) {
  if (p.wear) app.sim.applyWear();
  startProc('maintenance', { remove: p.remove, actions: p.actions, assemble: true, boot: true }, tl(p.title));
}

// ---------- interactions ----------
function select(id, focus = false) {
  if (matchMedia('(max-width:1080px)').matches) document.body.classList.remove('partsOpen');
  app.selected = id; app.sub = null; app.tab = 'details';
  renderAll();
  if (focus && modeled()) app.scene.focusPart(id, 1);
}

function setMode(mode, render = true) {
  if (!modeled()) return;
  if (app.mode !== mode) stopProc(false);
  document.body.classList.remove('wide');
  document.body.classList.add('partsOpen');
  app.mode = mode;
  if (render) renderAll();
}

function applyTool(id,correct){
  if(app.scene.tweens.busy||app.proc){toast(say('Aguarde a etapa atual','Wait for the current step','Attendez la fin de l’étape'));return;}
  const sim=app.sim;
  app.selected=id;app.tab='details';app.sub=null;
  if(!correct){
    if(sim.state.scenario&&!app.solvedShown){challenge.errors++;persist();}
    toast(say('Ferramenta incompatível','Wrong tool','Outil incompatible'),'warn');
    renderAll();return;
  }
  if(!sim.isRemovable(id)){renderAll();run(sim.canRemove(id));return;}
  if(!run(sim.toggle(id)).ok)renderAll();
}

function onPick(hit) {
  const sim = app.sim; if (!sim) return;
  if (app.scene.layer !== 'normal'||(app.rack&&sim.part(hit.id)&&!hit.sub)) {
    if (sim.part(hit.id)) select(hit.id);
    return;
  }
  if (hit.id === '@charger') { run(sim.setCharger(!sim.state.power.charger)); return; }
  if (hit.sub?.startsWith('key:')) { pressKey(hit.sub.slice(4)); return; }
  if (hit.sub?.startsWith('port:')) {
    app.selected = hit.id; app.sub = hit.sub; app.tab = 'details';
    if (hit.sub.slice(5) === app.model.system.chargePort) run(sim.setCharger(!sim.state.power.charger)); else renderAll();
    return;
  }
  app.selected = hit.id; app.sub = null; app.tab = 'details';
  if (!sim.isRemovable(hit.id)) { const c = sim.canRemove(hit.id); renderAll(); if (sim.part(hit.id).soldered) run(c); return; }
  if (sim.hasLid && hit.id === R().display && sim.isIn(hit.id) && !sim.canRemove(hit.id).ok) { if (!run(sim.setLid(!sim.state.lidOpen)).ok) renderAll(); return; }
  if (!run(sim.toggle(hit.id)).ok) renderAll();
}

function onHover(hit, e) {
  const tip = $('tip');
  if (!hit || !app.sim) { tip.hidden = true; return; }
  let title; let sub = '';
  if (hit.id === '@charger') { title = t('part.charger'); sub = t(app.sim.state.power.charger ? 'state.connected' : 'state.disconnected'); }
  else if (hit.sub?.startsWith('key:')) { title = t('tip.key', { key: hit.sub.slice(4) }); sub = hit.sub === 'key:Power' ? t('tip.powerKey') : ''; }
  else if (hit.sub?.startsWith('port:')) { title = tl(app.model.geometry.ports.find((p) => p.id === hit.sub.slice(5))?.name); sub = partName(hit.id); }
  else { title = partName(hit.id); sub = t(`state.${stateKey(hit.id)}`); }
  clear(tip, h('b', null, title), sub && h('span', null, sub));
  const r = $('stage').getBoundingClientRect();
  tip.style.left = `${Math.min(e.clientX - r.left + 14, r.width - 260)}px`;
  tip.style.top = `${e.clientY - r.top + 16}px`;
  tip.hidden = false;
}

const CHAR_KEYS = { Space: ' ', Enter: '\n', Tab: '  ' };
function pressKey(code) {
  const sim = app.sim; const s = sim.state;
  app.scene.pressKey(code);
  if (code === 'Power') { run(sim.pressPower()); return; }
  if (!s.power.on) { toast(t('key.off'), 'info'); return; }
  if (!s.power.boot?.post) { toast(t('key.noPost'), 'info'); return; }
  if (s.power.boot.warnings.includes('keyboardNotDetected')) { toast(t('warn.keyboardNotDetected'), 'warn'); return; }
  if (s.power.firmware) {
    const n = app.model.firmware.tabs.length;
    if (code === 'Left') app.fwTab = (app.fwTab + n - 1) % n;
    else if (code === 'Right') app.fwTab = (app.fwTab + 1) % n;
    else if (code === 'Esc') { run(sim.setFirmware(false)); return; }
    else if (code === 'Enter' && app.model.firmware.tabs[app.fwTab] === (app.model.firmware.bootTab || 'Boot')) { restoreOS(); return; }
    redrawScreen(); return;
  }
  if (code === app.model.firmware.setupKey) { run(sim.setFirmware(true)); return; }
  if (s.power.boot.code !== 'os') return;
  if (code === 'Backspace') app.typed = app.typed.slice(0, -1);
  else if (CHAR_KEYS[code]) app.typed += CHAR_KEYS[code];
  else if (/^Num.$/.test(code)) app.typed += code.slice(3);
  else if (code.length === 1) app.typed += code.toLowerCase();
  redrawScreen();
}

function restoreOS() {
  const sim = app.sim; const drive = sim.state.power.boot?.hw.storage.find((d) => d.detected && !d.os);
  if (!drive) { toast(t('fw.nothingToRestore'), 'info'); return; }
  if (run(sim.installOS(drive.part)).ok) toast(t('fw.restored'), 'good');
}

function redrawScreen() {
  if (!modeled()) return;
  const lit = drawScreen(screenCanvas, { sim: app.sim, model: app.model, items: ITEMS, fwTab: app.fwTab, typed: app.typed, booting: performance.now() < app.bootUntil });
  app.scene.refreshScreen(lit);
}

function updateGuide() {
  if (!modeled()) return;
  const ids = [];
  const cur = app.proc?.current();
  if (cur && !cur.done) { const target = stepTarget(app.sim, cur.step); if (target) ids.push(target); }
  else if (app.selected && !app.proc) ids.push(app.selected);
  app.scene.travel=cur&&!cur.done&&['in','out'].includes(cur.step.kind)?cur.step:null;
  app.scene.setGuide(ids, cur && !cur.done ? 'guide' : 'select');
}

// Inside a sandboxed frame (e.g. a hosted preview) downloads are refused: the export button is not offered there.
const FRAMED = (() => { try { return window.self !== window.top; } catch { return true; } })();
async function exportGLB() {
  const buf = await app.scene.exportGLB();
  const url = URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }));
  const a = h('a', { href: url, download: `${app.model.id}.glb` }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast(t('tool.exported', { kb: Math.round(buf.byteLength / 1024) }), 'good');
  return buf.byteLength;
}

// ---------- small render helpers ----------
const badge = (cls, text) => h('span', { class: `badge ${cls}` }, text);
const btn = (label, onclick, opts = {}) => h('button', { class: `btn ${opts.cls || ''}`, onclick, disabled: opts.disabled, title: opts.title }, label);
function srcLinks(keys) {
  const srcs = app.model.sources || {};
  return h('span', { class: 'srcs' }, (keys || []).filter((k) => srcs[k]).map((k) => h('a', { href: srcs[k].url, target: '_blank', rel: 'noopener noreferrer', title: srcs[k].title }, k.toUpperCase())));
}
const vname = (v) => (v.name ? tl(v.name) : v.code);
const vcode = (v) => (v.name && v.code ? h('small', null, `${t('sheet.code')}: ${v.code}`) : null);
const field = (label, value) => value && h('div', { class: 'field' }, h('div', { class: 'label' }, label), h('div', { class: 'value' }, value));

// ---------- header ----------
const prefs = { favorites:[], sound:false, fps:false, bench:'studio', labels:true, dark: false, eco: false, auto: true, speed: 1 };
function applyPrefs() {
  const scene = app.scene;
  document.body.classList.toggle('light', !prefs.dark);
  try { localStorage.setItem('atlas-prefs', JSON.stringify(prefs)); } catch {}
  if (!scene) return;
  scene.mat.material.color.set(prefs.bench==='mint'?0x73bbb0:prefs.bench==='slate'?0x65748b:prefs.dark ? 0x375363 : 0xffffff);
  scene.fpsDisplay = prefs.fps ? $('fps') : null;
  $('fps').hidden = !prefs.fps;
  scene.scene.fog.color.set(prefs.dark ? 0x1b262e : 0xdce4ea);
  scene.renderer.shadowMap.enabled = !prefs.eco;
  scene.scene.environmentIntensity=prefs.hd&&!prefs.eco ? .97:.74;
  scene.ambient = (prefs.ambient||prefs.hd) && !prefs.eco && !!scene.renderer.extensions.has('EXT_color_buffer_float');
  scene.renderer.setPixelRatio(prefs.eco?1:prefs.hd?Math.min(2,devicePixelRatio*1.5):Math.min(devicePixelRatio,2));
  scene.resize();
  scene.autoFocus = prefs.auto;
  scene.setSpeed(app.speed = prefs.speed);
}

function hub(page) {
  const dlg = $('hub');
  const go = m => { dlg.close(); setMode(m); };
  const toggle = (key, label) => h('label', { class: 'pref' }, label,
    h('input', { type: 'checkbox', checked: prefs[key], onchange: e => {
      prefs[key] = e.target.checked; applyPrefs();
    } }));
  const pages = {
    menu: () => MODES.map(m => h('button', { class: 'choice', disabled: !modeled(), onclick: () => go(m) },
      h('b', null, t(`mode.${m}`)), h('small', null, t(`mode.${m}.desc`)))),
    help: () => [
      h('h3',null,say('Ferramentas','Tools','Outils')),
      h('p',null,say('Na bancada livre, use a chave em parafusos, a espátula em travas, a pinça em conectores e a mão em módulos. Em Diagnóstico, escolha o desafio sem dicas para sortear um defeito.','In free mode, use the driver on screws, spudger on latches, tweezers on connectors and hand on modules. Choose a no-hints challenge under Diagnostics for a random fault.','En mode libre, utilisez le tournevis pour les vis, la spatule pour les clips, la pince pour les connecteurs et la main pour les modules. Lancez un défi sans indices dans Diagnostic.')),
      h('h3',null,say('Menu inicial','Home menu','Menu principal')),h('p',null,say('Escolha um equipamento para abrir a bancada ou use Estudos 3D para explorar peças. No celular, toque em Menu para ver as oficinas. Meu histórico transfere os resultados do laboratório por arquivo.','Select equipment for the workbench or explore parts in 3D studies. Tap Menu on mobile for workshops. Transfer lab scores through My history.','Choisissez un équipement ou explorez les Études 3D. Sur mobile, ouvrez Menu pour les ateliers. Transférez vos résultats via Mon historique.')),
      h('p',{class:'hint'},say('Atalhos na bancada · / buscar peça · M lupa · F tela cheia · Esc voltar','Workbench shortcuts · / search parts · M magnifier · F fullscreen · Esc back','Raccourcis · / rechercher · M loupe · F plein écran · Échap retour')),
      !document.body.classList.contains('home') && modeled() && btn(t('lab.tour'), () => { dlg.close(); tour(0); }),
      h('h3', null, t('ux.explore')), h('p', null, t('ux.start')),
      h('h3', null, t('ux.inside')), h('p', null, t('ux.inspect')),
      h('h3', null, t('mode.guided')), h('p', null, t('ux.learn')),
      !document.body.classList.contains('home') && modeled() && btn(t('mode.guided'), () => go('guided'), { cls: 'primary' })],
    settings: () => [
      toggle('sound',say('Sons da bancada','Workbench sounds','Sons de l’établi')),
      toggle('hd',say('Realismo HD · GPU','HD realism · GPU','Réalisme HD · GPU')),
      toggle('ambient',say('Oclusão ambiente · GPU','Ambient occlusion · GPU','Occlusion ambiante · GPU')),
      toggle('fps',say('Desempenho gráfico','Graphics performance','Performances graphiques')),
      h('label',{class:'pref'},t('ux.normal'),h('select',{onchange:e=>{prefs.bench=e.target.value;applyPrefs();}},
        ['studio','mint','slate'].map((v,i)=>h('option',{value:v,selected:prefs.bench===v},
          [say('Estúdio','Studio','Studio'),say('Verde','Green','Vert'),say('Grafite','Slate','Ardoise')][i])))),
      h('label', { class: 'pref' }, t('ux.language'), h('select', { onchange: e => {
        setLang(e.target.value); try { localStorage.setItem('repair-atlas-lang', getLang()); } catch {}
        hub(page);
      } }, LANGS.map((l,i) => h('option', { value:l, selected:l===getLang() }, ['Português','English','Français'][i])))),
      toggle('dark', t('ux.dark')), toggle('labels', t('lab.labels')), toggle('eco', t('ux.eco')), toggle('auto', t('tool.autoCam')),
      h('label', { class: 'pref' }, t('tool.speed'), h('select', { onchange: e => {
        prefs.speed = Number(e.target.value); applyPrefs();
      } }, SPEEDS.map(v => h('option', { value:v, selected:v===app.speed }, v + '×'))))]
  };
  clear(dlg, h('div', { class:'dlg-head' }, h('h3', { id:'hubTitle' }, t(`ux.${page}`)),
    btn('×', () => dlg.close(), { title:t('ui.close') })),
    h('div', { class:'hub-body' }, pages[page]()),
    h('div', { class:'dlg-foot' }, Object.keys(pages).filter(k => k !== page).map(k => btn(t(`ux.${k}`), () => hub(k)))));
  if (!dlg.open) dlg.showModal();
}

function toggleWide() {
  document.body.classList.toggle('wide');
  renderToolbar();
}

function tour(index) {
  const panel = $('tour');
  const layer = ['inside','spread','normal'][index];
  if (!layer) { panel.hidden = true; return; }
  showLayer(layer);
  panel.hidden = false;
  clear(panel, h('div', null, h('b', null, (index+1) + '/3 · ' + t(`ux.${layer}`)),
    h('p', null, t(`lab.${layer}`))),
    btn(t(index === 2 ? 'lab.finish' : 'lab.next'), () => tour(index+1), { cls:'primary' }),
    btn('×', () => tour(-1), { title:t('ui.close') }));
  prefs.toured = true;
  applyPrefs();
}

function showLayer(layer) {
  const scene = app.scene;
  scene.layer = layer;
  if (layer !== 'spread') scene.setView(layer === 'normal' ? 'persp' : 'inspect');
  if (layer === 'spread') {
    const target = scene.controls.target.clone().set(0, 75, 0);
    const dir = scene.camera.position.clone().set(0.32, 0.31, 1).normalize();
    const { v, h } = scene.halfFov();
    const distance = Math.max(200 / Math.tan(v), app.model.geometry.chassis.w * 0.68 / Math.tan(h));
    scene.moveCamera(target.clone().addScaledVector(dir, distance), target, 500);
  }
  renderToolbar();
}

function renderHeader() {
  $('tagline').textContent = t('app.tagline');
  const q = $('q'); q.placeholder = t('catalog.search'); q.setAttribute('aria-label', t('catalog.search'));
  document.querySelector('.drawerClose')?.remove();
  $('left').prepend(btn('×', () => document.body.classList.remove('partsOpen'), { cls:'drawerClose', title:t('ui.close') }));
  clear($('actions'), btn('← ' + t('home.catalog'), showCatalog, { cls:'backCatalog' }), btn('☰  ' + t('ux.menu'), () => hub('menu')),
    btn('?  ' + t('ux.help'), () => hub('help')),
    h('button', { class:'btn', title:t('ux.settings'), 'aria-label':t('ux.settings'), onclick:() => hub('settings') }));
  clear($('modelName'), h('b', null, `${app.model.manufacturer} ${app.model.name}`), badge(modeled() ? 'official' : 'conditional', t(`status.${app.model.status}`)));
  const vs = $('variant');
  clear(vs, app.model.variants.map((v) => h('option', { value: v.id, selected: (app.sim?.state.variant ?? app.model.variants[0].id) === v.id }, vname(v))));
  vs.disabled = !modeled(); vs.title = t('catalog.variant');
  clear($('modes'), btn('☷  ' + t('ux.parts'), () => document.body.classList.toggle('partsOpen'), { cls:'partsToggle' }), MODES.map((m) => h('button', { class: `tab ${app.mode === m && modeled() ? 'on' : ''}`, disabled: !modeled(), onclick: () => setMode(m) }, t(`mode.${m}`))));
}

function renderSearch() {
  const box = $('results'); const q = $('q').value.trim();
  if (document.activeElement !== $('q') && !box.matches(':hover')) { box.hidden = true; return; }
  const hits = findDevices(q);
  clear(box, hits.length ? hits.map(({ model, variant }) => !model.id?h('button',{class:'result',onmousedown:e=>e.preventDefault(),onclick:()=>{$('q').blur();box.hidden=true;assist3D(model,stepText);}},
    model.brand?seriesName(model):model.name):h('button', { class: 'result', onmousedown: e => e.preventDefault(), onclick: () => { $('q').value = ''; box.hidden = true; $('q').blur(); loadModel(model.id,variant?.id).then(openProcedure); } },
    h('span', null, h('b', null, `${model.manufacturer} ${model.name}`), variant ? ` · ${vname(variant)}` : '', h('small', null, ` ${model.year}`)),
    badge(model.status === 'modeled' ? 'official' : 'conditional', t(`status.${model.status}`)))) : h('div', { class: 'empty' }, t('catalog.none')));
  box.hidden = false;
}

// ---------- left: mode panel ----------
function renderModePanel() {
  const el = $('modePanel');
  if (!modeled()) {
    clear(el, h('h3', null, t('sheet.onlyTitle')), h('p', null, tl(app.model.confidence)),
      btn(t('sheet.backToModeled'), () => loadModel(MODELS.find((m) => m.status === 'modeled').id), { cls: 'primary' }));
    return;
  }
  const sim = app.sim; const mode = app.mode;
  $('left').dataset.mode = mode;
  const kids = [h('h3', null, t(`mode.${mode}`)), h('p', { class: 'hint' }, t(`mode.${mode}.desc`))];
  if (mode === 'guided') {
    const targets = app.model.parts.filter((p) => sim.isRemovable(p.id) && sim.exists(p.id) && ['component', 'assembly', 'panel'].includes(p.kind));
    kids.push(h('div', { class: 'list' }, targets.map((p) => h('button', { class: `row ${app.selected === p.id ? 'on' : ''}`, onclick: () => openPreview(p.id, true) },
      h('span', { class: `dot ${stateKey(p.id)}` }), h('span', { class: 'grow' }, tl(p.name)), h('small', null, t('guided.steps', { n: sim.plan([p.id]).filter((id) => sim.isIn(id) && sim.exists(id)).length }))))));
  } else if (mode === 'upgrade') {
    const up = app.upgrade;
    kids.push(h('div', { class: 'seg' }, (app.model.upgrades || []).map((id) => h('button', { class: `chip ${up.part === id ? 'on' : ''}`, onclick: () => { app.upgrade = { part: id, item: null }; renderModePanel(); } }, partName(id).split('·').pop().trim()))));
    if (up.part) {
      const part = sim.part(up.part); const cur = sim.state.fitted[up.part]?.item ?? null;
      kids.push(h('p', { class: 'hint' }, `${t(cur && sim.isOut(up.part) ? 'upg.onBench' : 'upg.current')}: ${cur ? tl(ITEMS[cur].name) : t('state.empty')}`));
      kids.push(h('div', { class: 'list' }, itemsForSlot(part.slot.type, app.model.id).filter((i) => i.status !== 'diagnostic').map((item) => h('button', { class: `row tall ${up.item === item.id ? 'on' : ''}`, onclick: () => { app.upgrade.item = item.id; renderModePanel(); } },
        h('span', { class: 'grow' }, tl(item.name), h('small', null, item.spec)), badge(item.status, t(`cls.${item.status}`))))));
      if (up.item) {
        const item = ITEMS[up.item];
        kids.push(h('p', { class: `note ${item.status}` }, tl(item.why || item.note) || t(`cls.${item.status}.desc`)));
        kids.push(btn(t('upg.start'), () => startUpgrade(up.part, up.item), { cls: 'primary' }));
      }
    }
  } else if (mode === 'maintenance') {
    kids.push(h('div', { class: 'cards' }, app.model.procedures.map((p) => h('div', { class: 'card' }, h('b', null, tl(p.title)), h('p', null, tl(p.desc)), h('div', { class: 'rowline' }, btn(t('maint.start'), () => startMaintenance(p), { cls: 'primary small' }), srcLinks(p.src))))));
  } else if (mode === 'diagnostic') {
    kids.push(h('h3', null, t('lab.challenge')), !challenge.blind && h('p', { class:'hint' }, t('lab.rules')));
    const mystery=say('Desafio sem dicas','No-hints challenge','Défi sans indices');
    kids.push(btn('⚡ '+mystery,()=>{
      if(!confirm(t('lab.replace')))return;
      stopProc(false);
      const id=nextFault(app.model.faults.map(f=>f.id),sim.state.scenario);
      sim.loadScenario(id);
      challenge.blind=true;persist();renderAll();
    },{cls:'primary',disabled:!app.model.faults.length}));
    const sc = app.model.faults.find((f) => f.id === sim.state.scenario);
    const blind=challenge.blind&&sc&&!sim.scenarioSolved();
    if (sc) {
      const solved = sim.scenarioSolved();
      kids.push(h('strong', { class:'points' }, t('lab.points', { n:score(challenge) })));
      kids.push(h('div', { class: `card ${solved ? 'good' : 'warn'}` }, h('b', null, blind?mystery:tl(sc.title)), h('p', null, tl(sc.symptom)),
        h('p', { class: 'hint' }, t(solved ? 'diag.solved' : 'diag.todo')),
        !blind && app.hintShown && h('p', { class: 'note conditional' }, tl(sc.hint)),
        h('div', { class: 'rowline' }, !blind && !solved && btn(t('diag.hint'), () => { app.hintShown = challenge.hint = true; persist(); renderModePanel(); }, { cls: 'small' }),
          btn(t('diag.test'), () => { const step = new Procedure(sim, { boot: true }); step.runAll(); }, { cls: 'small primary' }),
          btn(t('diag.end'), () => sim.reset(), { cls: 'small' }))));
    }
    if(!blind)kids.push(h('div', { class: 'list' }, app.model.faults.map((f) => h('button', { class: `row tall ${sim.state.scenario === f.id ? 'on' : ''}`, onclick: () => { if (!confirm(t('lab.replace'))) return; stopProc(false); sim.loadScenario(f.id); } }, h('span', { class: 'grow' }, tl(f.title), h('small', null, tl(f.symptom)),
      challenge.best[f.id] != null && h('small', null, t('lab.best') + ' · ' + t('lab.points', { n:challenge.best[f.id] })))))));
  } else if (mode === 'teardown') {
    const ids = workedIds(); const out = ids.filter((id) => sim.isOut(id)).length;
    kids.push(h('div', { class: 'meter' }, h('i', { style: `width:${(out / ids.length) * 100}%` })), h('p', { class: 'hint' }, t('teardown.progress', { done: out, total: ids.length })));
    kids.push(h('div', { class: 'rowline' }, btn(t('teardown.start'), startTeardown, { cls: 'primary', disabled: sim.isFullyTornDown() }), btn(t('proc.reassemble'), startReassembly, { disabled: sim.isFullyAssembled() })));
  } else {
    kids.push(h('ul', { class: 'tips' }, ['free.tip1', 'free.tip2', 'free.tip3', 'free.tip4'].map((k) => h('li', null, t(k)))));
  }
  clear(el, kids);
}

// ---------- left: component tree ----------
function renderTree() {
  const el = $('tree');
  if (!modeled()) { clear(el); return; }
  const sim = app.sim;
  const search=h('input',{type:'search',class:'findPart',placeholder:t('tree.title'), 'aria-label':t('tree.title'),
    oninput:()=>{
      const q=search.value.trim().toLowerCase();
      for(const section of el.querySelectorAll('details')){
        for(const row of section.querySelectorAll('button'))row.hidden=!row.textContent.toLowerCase().includes(q);
        section.hidden=!section.querySelector('button:not([hidden])');
        if(q&&!section.hidden)section.open=true;
      }
    }});
  clear(el, h('h3', null, t('tree.title')), search, GROUPS.map((g) => {
    const parts = app.model.parts.filter((p) => p.group === g);
    if (!parts.length) return null;
    const outCount = parts.filter((p) => sim.isRemovable(p.id) && sim.exists(p.id) && sim.isOut(p.id)).length;
    return h('details', { open: app.openGroups.has(g) || parts.some((p) => p.id === app.selected), ontoggle: (e) => { if (e.target.open) app.openGroups.add(g); else app.openGroups.delete(g); } },
      h('summary', null, t(`group.${g}`), h('small', null, outCount ? t('tree.out', { n: outCount, total: parts.length }) : String(parts.length))),
      parts.map((p) => h('button', { class: `row ${app.selected === p.id ? 'on' : ''}`, onclick: () => select(p.id, true), title: t(`state.${stateKey(p.id)}`) }, h('span', { class: `dot ${stateKey(p.id)}` }), h('span', { class: 'grow' }, tl(p.name)))));
  }));
}

// ---------- stage ----------
async function fullscreen(){
  try {
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { if(!document.body.classList.contains('wide'))toggleWide(); }
}
function magnify(){
  app.scene.lens = app.scene.lens ? null : $('lens');
  $('lens').hidden = !app.scene.lens;
}
function renderToolbar() {
  const el = $('toolbar');
  document.querySelector('.toolRack')?.remove();
  if (!modeled()) { clear(el); return; }
  const sim = app.sim; const s = sim.state;
  clear(el,
    h('div', { class:'group layers' }, ['normal','inside','spread','xray'].map(k =>
      h('button', { class:'btn', 'aria-pressed':String(app.scene.layer === k), onclick: () => showLayer(k) }, t(`ux.${k}`))),
      app.scene.layer==='spread'&&layers([...new Set(app.model.parts.map(p=>p.group))].map(g=>[g,t(`group.${g}`)]),app.scene.layerFactors,()=>{}),
      app.scene.layer === 'spread' && h('input', { type:'range', min:0, max:55, value:app.scene.spacing,
        'aria-label':t('ux.space'), oninput:e => { app.scene.spacing = +e.target.value; } })),
    h('div', { class: 'group' }, h('select', { id: 'viewSel', title: t('tool.view'), 'aria-label': t('tool.view'), onchange: (e) => { app.scene.setView(e.target.value); e.target.selectedIndex = 0; } },
      h('option', { value: '' }, t('tool.view')), VIEWS.filter((v) => sim.hasLid || v !== 'keyboard').map((v) => h('option', { value: v }, t(`view.${v}`)))),
    btn(document.body.classList.contains('wide') ? '↙' : '⛶', toggleWide,
      { cls:'sq', title:t(document.body.classList.contains('wide') ? 'lab.exit' : 'lab.pro') }),
    btn('−', () => app.scene.zoomBy(1.25), { title: t('tool.zoomOut'), cls: 'sq' }), btn('+', () => app.scene.zoomBy(0.8), { title: t('tool.zoomIn'), cls: 'sq' })),
    h('div', { class: 'group' },
      sim.hasLid && btn(t(s.lidOpen ? 'tool.closeLid' : 'tool.openLid'), () => run(sim.setLid(!s.lidOpen))),
      btn(t(s.flipped ? 'tool.unflip' : 'tool.flip'), () => run(sim.flip())),
      btn(t(s.power.charger ? 'tool.unplug' : 'tool.plug'), () => run(sim.setCharger(!s.power.charger)), { cls: s.power.charger ? 'lit' : '' }),
      btn(t(s.power.on ? 'tool.powerOff' : 'tool.powerOn'), () => run(sim.pressPower()), { cls: s.power.on ? 'lit' : '' })),
    h('div', { class:'group extra' },
      h('button', { class:'btn', popovertarget:'tools' }, t('ux.more') + ' ▾'),
      h('button',{class:'btn rackSwitch',disabled:!!app.proc,'aria-pressed':String(!!app.rack),onclick:()=>{app.rack=!app.rack;renderToolbar();}},
        say('Ferramentas','Tools','Outils'))));
  if(app.rack)$('stage').append(toolRack(app,applyTool));
  clear($('tools'),
      btn(say('Vista em corte','Section view','Coupe'),()=>{
        const scene=app.scene;
        $('tools').hidePopover();
        document.querySelector('.sectionControl')?.remove();
        const root=h('div',{class:'sectionControl'});
        const axis=h('select',{'aria-label':'XYZ'},['X','Y','Z'].map(x=>h('option',null,x)));
        const level=h('input',{type:'range',min:-100,max:100,value:0,'aria-label':'%'});
        const update=()=>scene.section(axis.selectedIndex,+level.value/100);
        axis.onchange=level.oninput=update;
        root.append(axis,level,btn(say('Desativar','Disable','Désactiver'),()=>{scene.section();root.remove();}));
        $('stage').append(root);update();
      }),
      btn(say('Bandejas','Trays','Bacs'),()=>{
        const root=modal(say('Bandejas','Trays','Bacs'));
        const groups=new Map();
        for(const part of app.model.parts){
          if(sim.placement(part.id)!=='bench')continue;
          const key=part.kind==='screw'?say('Parafusos','Screws','Vis'):t(`group.${part.group}`);
          if(!groups.has(key))groups.set(key,[]);
          groups.get(key).push(part);
        }
        if(!groups.size)root.append(say('Nenhuma peça retirada','No removed parts','Aucune pièce retirée'));
        for(const [name,parts] of groups){
          root.append(h('h3',null,name,' · ',parts.length),h('div',{class:'chips'},parts.map(part=>btn(partName(part.id),()=>{
            root.closest('dialog').close();select(part.id,true);
          }))));
        }
      }),
      btn('360° · AR / VR',()=>immersive(app.scene)),
      btn(say('Simular danos','Simulate damage','Simuler des dégâts'),()=>{stopProc();damageLab(app.sim);}),
      !(challenge.blind&&!app.solvedShown)&&btn(assistTitle(),()=>assist(app,whyInfo)),
      btn(labTitle(),()=>academy(playSound)),
      btn(say('Lupa','Magnifier','Loupe')+' · M',magnify),
      btn(say('Tela cheia','Fullscreen','Plein écran')+' · F',fullscreen),
      btn(t('lab.tour'), () => tour(0)),
      btn(t('lab.labels'), () => { prefs.labels = !prefs.labels; applyPrefs(); }),
      btn(t('tool.undo'), () => run(sim.undo()), { disabled: !sim.undoStack.length }),
      btn(t('tool.redo'), () => run(sim.redo()), { disabled: !sim.redoStack.length }),
      btn(t('tool.reset'), () => { if (!confirm(t('ux.reset'))) return; stopProc(false); sim.reset(); app.scene.setView('persp'); }),
      btn(t('tool.replay'), async () => { if (!(await app.scene.replay())) toast(t('tool.noReplay'), 'info'); }),
      !FRAMED && btn('GLB', exportGLB, { title: t('tool.export') }));
}

const assembleLabel=()=>say('Montar desde o início','Build from scratch','Remonter depuis le début');
function assembleDirect(){
  if(!app.sim.isFullyAssembled()||app.auto)return;
  if(!prepareAssembly(app.sim)){toast(t('home.error'),'warn');return;}
  startReassembly();
}
function goalPicker(sim,current,choose){
  const label=say('Até qual peça desmontar?','Stop at which part?','Démonter jusqu’à quelle pièce ?');
  const options=sim.model.parts.filter(p=>sim.exists(p.id)&&sim.isRemovable(p.id)&&
    !['screw','connector','latch'].includes(p.kind)&&(!sim.isOut(p.id)||current===p.id));
  return h('select',{'aria-label':label,title:label,style:'max-width:min(240px,75vw)',onchange:e=>choose(e.target.value)},
    h('option',{value:''},current?t('mode.teardown'):label),
    options.map(p=>h('option',{value:p.id,selected:current===p.id},tl(p.name))));
}
const nativeBench=benchMode(document.body);
const narrator=guideVoice();
narrator.commands(()=>{if(app.proc&&!app.auto)doStep();},()=>{
  if(!app.proc||app.auto||app.sim.log.length<=app.proc.floor)return;
  app.proc.index=0;app.proc.bootTried=false;
  run(app.sim.undo());
});
function renderStepbar() {
  const el = $('stepbar');
  if (!app.proc || !modeled()) { el.hidden = true; clear(el); return; }
  const help=helpButton(app.model,app.sim,id=>{showLayer("spread");select(id,true);});
  const cur = app.proc.current(); const prog = cur.done ? null : app.proc.progress();
  el.hidden = false;
  if(app.auto)narrator.stop();
  const goal=!app.auto&&['guided','teardown'].includes(app.procKind)&&goalPicker(app.sim,
    app.procKind==='guided'?app.proc.spec.remove[0]:'',id=>id?startGuided(id):startTeardown());
  if (cur.done) {
    const more = [nativeBench.button,album(app.model,app.sim.state.variant,null),help,goal,inspection(app.sim,true),!app.auto&&narrator.step(t(`proc.done.${app.procKind}`))];
    if (app.procKind === 'guided' || app.procKind === 'teardown') more.push(btn(t('proc.reassemble'), startReassembly, { cls: 'primary' }));
    clear(el, h('div', { class: 'step-main' }, h('small', null, app.procTitle), h('b', null, t(`proc.done.${app.procKind}`))), h('div', { class: 'step-actions' }, more, btn(t('proc.close'), () => stopProc())));
    return;
  }
  clear(el,
    h('div', { class: 'step-main' }, h('small', null, `${app.procTitle} · ${t(`phase.${cur.phase}`)}${prog ? ` · ${prog.done}/${prog.total}` : ''}`), h('b', { class: cur.step.kind === 'blocked' ? 'blocked' : '' }, stepText(cur.step)),stepCare(app.sim,cur.step),
      prog&&estimate(prog.total-prog.done,prog.total),app.photo,
      prog && h('div', { class: 'meter' }, h('i', { style: `width:${(prog.done / Math.max(1, prog.total)) * 100}%` }))),
    h('div', { class: 'step-actions' },
      btn(t('proc.do'), doStep, { cls: 'primary', disabled: app.auto }),nativeBench.button,!app.auto&&album(app.model,app.sim.state.variant,cur.step.id,stepText(cur.step)),!app.auto&&help,!app.auto&&photoGuide(app.model,simulatorGoals(app.model,app.sim),startGuided),goal,!app.auto&&inspection(app.sim),!app.auto&&mapButton(app.sim,cur.step),
      !app.auto&&cameraButton(()=>{app.scene.withLayers(app.scene.drawScene);return $('view');}),
      !app.auto&&['connector','latch'].includes(app.sim.part(cur.step.id)?.kind)&&btn(say('Ampliar encaixe','Zoom into socket','Agrandir la prise'),()=>openPreview(cur.step.id,false)),
      !app.auto&&narrator.step(stepText(cur.step),stepCare(app.sim,cur.step)?.textContent),
      btn(t(app.auto ? 'proc.pause' : 'proc.auto'), autoPlay),
      ['teardown','guided'].includes(app.procKind)&&btn(app.sim.isFullyAssembled()?assembleLabel():t('proc.reassemble'),app.sim.isFullyAssembled()?assembleDirect:startReassembly,{disabled:app.auto}),
      btn(t('proc.stop'), () => stopProc())));
}

function renderSheetStage() {
  const el = $('sheetStage');
  if (modeled()) { el.hidden = true; clear(el); return; }
  const m = app.model;
  el.hidden = false;
  clear(el, h('div', { class: 'sheet-card' },
    h('h2', null, `${m.manufacturer} ${m.name}`, ' ', badge('conditional', t('status.datasheet'))),
    h('p', { class: 'note conditional' }, tl(m.confidence)),
    h('h4', null, t('sheet.variants')),
    h('table', null, m.variants.map((v) => h('tr', null, h('td', null, h('b', null, vname(v)), h('br'), vcode(v)), h('td', null, tl(v.market)), h('td', null, badge(v.conf === 'confirmed' ? 'official' : 'conditional', t(`conf.${v.conf}`)), srcLinks(v.src))))),
    h('h4', null, t('sheet.specs')),
    h('table', null, m.specs.map((s) => h('tr', null, h('td', null, tl(s.k)), h('td', null, tl(s.v), ' ', srcLinks(s.src))))),
    h('h4', null, t('sheet.notes')),
    h('table', null, (m.notes || []).map((n) => h('tr', null, h('td', null, tl(n.k)), h('td', null, tl(n.v), ' ', srcLinks(n.src)))))));
}

// ---------- right panel ----------
function renderTabs() {
  const tabs = modeled() ? TABS : ['eggs', 'sheet'];
  if (!tabs.includes(app.tab)) app.tab = tabs[0];
  clear($('tabs'), tabs.map((k) => h('button', { class: `tab ${app.tab === k ? 'on' : ''}`, onclick: () => { app.tab = k; renderTabs(); renderPanel(); } }, t(`tab.${k}`))));
}

function maintenanceButtons(id) {
  const sim = app.sim; const s = sim.state; const roles = R();
  // paste is reachable only when the heat sink can come off (not where it is fixed or undocumented)
  if ((id === roles.cpu || id === roles.heatsink) && roles.heatsink && sim.isRemovable(roles.heatsink)) {
    return h('div', { class: 'card' }, h('b', null, t('maint.paste')), h('p', null, t(`paste.${s.thermal.paste}`)),
      h('div', { class: 'rowline' }, btn(t('step.act.cleanPaste'), () => run(sim.maintenance('cleanPaste')), { cls: 'small' }), btn(t('step.act.applyPaste'), () => run(sim.maintenance('applyPaste')), { cls: 'small' })));
  }
  if ((roles.fans || []).some((f) => f.part === id)) {
    return h('div', { class: 'card' }, h('b', null, t('maint.dust')), h('p', null, t(s.thermal.dust ? 'dust.yes' : 'dust.no')),
      h('div', { class: 'rowline' }, btn(t('step.act.cleanFan'), () => run(sim.maintenance('cleanFan')), { cls: 'small' }), !s.thermal.dust && btn(t('maint.wear'), () => run(sim.applyWear()), { cls: 'small' })));
  }
  return null;
}

function renderDetails() {
  const sim = app.sim; const id = app.selected;
  if (!id || !sim.part(id)) return [
    h('h2', null, t('ux.explore')), h('p', { class:'hint' }, t('ux.start')),
    h('div', { class:'card' }, h('h3', null, t('ux.inside')), h('p', null, t('ux.inspect')),
      btn(t('ux.inside'), () => showLayer('inside'), { cls:'primary' })),
    h('h4', null, t('mode.guided')), h('p', null, t('ux.learn')),
    btn(t('mode.guided'), () => setMode('guided'))];
  const p = sim.part(id); const st = stateKey(id); const info = p.info ? app.model.info[p.info] : null;
  const item = sim.itemOf(id);
  const removable = sim.isRemovable(id);
  const check = removable ? sim.canToggle(id) : sim.canRemove(id);
  const out = sim.isOut(id);
  const port = app.sub?.startsWith('port:') ? app.model.geometry.ports.find((x) => x.id === app.sub.slice(5)) : null;
  return [
    h('h2', null, tl(p.name)),
    h('div', { class: 'rowline' }, btn(t('details.focus'), () => app.scene.focusPart(id, 1), { cls: 'small' }), btn(t('details.preview'), () => openPreview(id, false), { cls: 'small' }),
      removable && !out && btn(t('details.guide'), () => startGuided(id), { cls: 'small' })),
    h('div', { class: 'badges' }, badge(`st-${st}`, t(`state.${st}`)), badge('plain', t(`kind.${p.kind}`)), badge(p.conf === 'confirmed' ? 'official' : 'conditional', t(`conf.${p.conf}`)), srcLinks(p.src)),
    port && h('div', { class: 'card' }, h('b', null, t('details.port')), h('p', null, tl(port.name))),
    p.soldered && h('p', { class: 'note incompatible' }, t('why.soldered', { part: tl(p.name) })),
    item && h('div', { class: 'card' }, h('b', null, tl(item.name)), h('p', null, item.spec), h('div', { class: 'badges' }, badge(item.status, t(`cls.${item.status}`))), (item.why || item.note) && h('p', { class: `note ${item.status}` }, tl(item.why || item.note))),
    p.spec && field(t('details.fastener'), p.spec),
    info && [field(t('details.role'), tl(info.role)), field(t('details.spec'), tl(info.spec)), field(t('details.compat'), tl(info.compat))],
    maintenanceButtons(id),
    p.consumable && h('div', { class: 'card' }, h('p', null, t('details.consumable')), sim.state.used?.[id] && h('p', { class: 'note conditional' }, t('details.reused')),
      out && sim.state.used?.[id] && btn(t('details.useNew'), () => run(sim.replaceConsumable(id)), { cls: 'small' })),
    removable && h('div', { class: `card ${check.ok ? '' : 'warn'}` },
      h('b', null, t(check.ok ? 'details.canAct' : 'details.blocked')),
      !check.ok && h('p', null, whyInfo(check).text),
      h('div', { class: 'rowline' },
        btn(t(`act.${out ? 'in' : 'out'}.${verbKind(p)}`), () => run(sim.toggle(id)), { cls: 'primary small' }),
        !check.ok && whyInfo(check).fix && btn(whyInfo(check).fix.label, whyInfo(check).fix.run, { cls: 'small' }))),

  ];
}

function renderInventory() {
  const sim = app.sim;
  const bench = app.model.parts.filter((p) => sim.placement(p.id) === 'bench');
  const screws = bench.filter((p) => p.kind === 'screw'); const others = bench.filter((p) => p.kind !== 'screw');
  const loose = app.model.parts.filter((p) => (p.kind === 'connector' || p.kind === 'latch') && sim.isOut(p.id));
  const slots = app.model.parts.filter((p) => p.slot);
  return [
    h('h3', null, t('inv.bench')),
    !bench.length && !loose.length && h('p', { class: 'empty' }, t('inv.empty')),
    others.length > 0 && h('div', { class: 'list' }, others.map((p) => h('div', { class: 'row static' }, h('button', { class: 'link grow', onclick: () => select(p.id, true) }, tl(p.name)), btn(t('act.in.part'), () => run(sim.install(p.id)), { cls: 'small' })))),
    screws.length > 0 && [h('h4', null, t('inv.screws', { n: screws.length })), h('div', { class: 'chips' }, screws.map((p) => h('button', { class: 'chip', title: `${tl(p.name)} · ${p.spec}`, onclick: () => run(sim.install(p.id)) }, `${tl(p.name).replace(/^.*? (\S+)$/, '$1')} · ${p.spec}`)))],
    loose.length > 0 && [h('h4', null, t('inv.loose', { n: loose.length })), h('div', { class: 'list' }, loose.map((p) => h('div', { class: 'row static' }, h('button', { class: 'link grow', onclick: () => select(p.id, true) }, tl(p.name)), btn(t(`act.in.${verbKind(p)}`), () => run(sim.install(p.id)), { cls: 'small' }))))],
    h('h3', null, t('inv.shelf')), h('p', { class: 'hint' }, t('inv.shelfHint')),
    slots.map((p) => {
      const cur = sim.state.fitted[p.id]?.item ?? '';
      return h('div', { class: 'card' }, h('b', null, tl(p.name)), h('small', null, t(`state.${stateKey(p.id)}`)),
        h('select', { 'aria-label': tl(p.name), onchange: (e) => { if (!run(sim.fitItem(p.id, e.target.value || null)).ok) e.target.value = cur; } },
          h('option', { value: '', selected: !cur }, t('inv.noItem')),
          itemsForSlot(p.slot.type, app.model.id).map((i) => h('option', { value: i.id, selected: i.id === cur }, `${tl(i.name)} — ${t(`cls.${i.status}`)}`))));
    }),
  ];
}

function renderHistory() {
  const sim = app.sim;
  return [
    h('div', { class: 'rowline' }, btn(t('tool.undo'), () => run(sim.undo()), { cls: 'small', disabled: !sim.undoStack.length }), btn(t('tool.redo'), () => run(sim.redo()), { cls: 'small', disabled: !sim.redoStack.length }),
      h('small', null, t('hist.count', { n: sim.log.length }))),
    !sim.log.length && h('p', { class: 'empty' }, t('hist.empty')),
    sim.undoStack.length+sim.redoStack.length>0 && h('label',{class:'timeline'},t('tab.history'),
      h('input',{type:'range',min:0,max:sim.undoStack.length+sim.redoStack.length,value:sim.undoStack.length,
        onchange:e=>{stopProc(false);sim.seek(+e.target.value);}})),
    h('ol', { class: 'log', reversed: true }, [...sim.log].reverse().map((e) => h('li', { value: e.n },
      e.part ? h('button',{class:'link',onclick:()=>select(e.part,true)},logText(e)) : logText(e)))),
  ];
}

function renderSystem() {
  const sim = app.sim; const s = sim.state; const b = s.power.boot;
  const rows = [];
  if (b?.on) {
    const hw = b.hw;
    rows.push([t('hw.cpu'), hw.cpu], [t('hw.gpu'), hw.gpu || '—']);
    if (b.post) rows.push([t('hw.ram'), hw.ramSoldered ? `${hw.ramTotalGB ? `${hw.ramTotalGB} ${t('unit.gb')}` : t('hw.perConfig')} · ${tl(hw.ramType)} · ${t('hw.soldered')}` : `${hw.ramTotalGB} ${t('unit.gb')} · ${hw.ramType}-${hw.ramSpeed} · ${t(hw.channels >= 2 ? 'hw.dual' : 'hw.single')}`]);
    hw.ram.forEach((m, i) => rows.push([t('hw.slot', { n: i + 1 }), m.detected ? `${m.sizeGB} ${t('unit.gb')} @ ${m.speed}` : m.item ? t('hw.notDetected') : t('hw.empty')]));
    hw.storage.forEach((d) => rows.push([t('hw.storage'), d.detected ? `${tl(d.builtIn ? d.label : ITEMS[d.item].name)}${d.os ? '' : ` · ${t('hw.blank')}`}` : d.item ? t('hw.notDetected') : d.empty ? t('hw.empty') : t('hw.none')]));
    if (hw.wlan) rows.push([t('hw.wlan'), !hw.wlan.present ? t('hw.none') : !hw.wlan.works ? t('hw.notDetected') : `${hw.wlan.label} · ${t('hw.antennas', { n: hw.wlan.antennas, total: hw.wlan.antennaTotal })}`]);
    rows.push([t('hw.battery'), !hw.battery.present ? t('hw.none') : !hw.battery.connected ? t('hw.disconnected') : hw.battery.charging ? t('hw.charging') : t('hw.onBattery')]);
    hw.fans.forEach((f, i) => rows.push([t('hw.fan', { n: i + 1 }), t(f.connected ? 'hw.spinning' : f.present ? 'hw.disconnected' : 'hw.none')]));
    rows.push([t('hw.thermal'), t(`thermal.${hw.thermal}`)]);
  }
  const fwOk = s.power.on && b?.post && b?.video;
  return [
    h('h3', null, t('sys.title')),
    h('div', { class: `card ${!b ? '' : b.code === 'os' && !b.warnings.length ? 'good' : 'warn'}` },
      h('b', null, !b ? t('sys.off') : t(`boot.${b.code}`)),
      h('p', null, !b ? t('sys.offHint') : t(`bootd.${b.code}`)),
      b && !b.video && b.on && b.post && h('p', { class: 'note conditional' }, t('warn.noInternalDisplay'))),
    h('div', { class: 'rowline' },
      btn(t(s.power.on ? 'tool.powerOff' : 'tool.powerOn'), () => run(sim.pressPower()), { cls: 'small primary' }),
      btn(t(s.power.firmware ? 'fw.exit' : 'fw.enter', { key: fwKey() }), () => run(sim.setFirmware(!s.power.firmware)), { cls: 'small', disabled: !fwOk }),
      btn(t('fw.restore'), restoreOS, { cls: 'small', disabled: !fwOk || !b.hw.storage.some((d) => d.detected && !d.os) }),
      app.sim.hasLid && btn(t('view.keyboard'), () => app.scene.setView('keyboard'), { cls: 'small' })),
    rows.length > 0 && h('table', null, rows.map(([k, v]) => h('tr', null, h('td', null, k), h('td', null, v)))),
    b?.warnings.length > 0 && [h('h4', null, t('sys.warnings')), h('ul', { class: 'warns' }, b.warnings.map((w) => h('li', null, t(`warn.${w}`))))],
    b?.notes.length > 0 && [h('h4', null, t('sys.notes')), h('ul', { class: 'notes' }, b.notes.map((n) => h('li', null, t(`note.${n}`))))],
    h('p', { class: 'hint' }, t('sys.disclaimer')),
  ];
}

function renderEggs() {
  const eggs = app.model.eggs || [];
  const shown = eggs.filter((e) => app.eggFilter === 'all' || e.cls === app.eggFilter);
  const part = (label, v) => v && h('p', null, h('b', null, `${label}: `), tl(v));
  return [
    h('h3', null, t('eggs.title')), h('p', { class: 'hint' }, t('eggs.intro')),
    h('div', { class: 'chips' }, ['all', ...EGG_CLASSES.filter((c) => eggs.some((e) => e.cls === c))].map((c) => h('button', { class: `chip ${app.eggFilter === c ? 'on' : ''}`, onclick: () => { app.eggFilter = c; renderPanel(); } }, c === 'all' ? t('eggs.all', { n: eggs.length }) : t(`cls.${c}`)))),
    shown.map((e) => h('div', { class: 'card egg' },
      h('div', { class: 'badges' }, badge(e.cls, t(`cls.${e.cls}`))), h('b', null, tl(e.title)), h('p', null, tl(e.summary)),
      part(t('eggs.why'), e.why), part(t('eggs.needs'), e.needs), part(t('eggs.procedure'), e.procedure), part(t('eggs.benefits'), e.benefits), part(t('eggs.limits'), e.limits), part(t('eggs.risks'), e.risks),
      (e.links || []).length > 0 && h('p', null, h('b', null, `${t('eggs.links')}: `), e.links.map((l) => h('a', { href: app.model.sources[l.src].url, target: '_blank', rel: 'noopener noreferrer' }, l.label))),
      h('div', { class: 'rowline' }, h('small', null, t('eggs.sources')), srcLinks(e.src),
        e.try && modeled() && btn(t('eggs.try'), () => { app.upgrade = { part: e.try.part, item: e.try.item }; startUpgrade(e.try.part, e.try.item); }, { cls: 'small primary' })))),
    h('p', { class: 'hint' }, t('eggs.legend')),
  ];
}

function renderSheet() {
  const m = app.model;
  const conf = (c) => badge(c === 'confirmed' ? 'official' : 'conditional', t(`conf.${c}`));
  return [
    h('h3', null, `${m.manufacturer} ${m.name}`), h('p', { class: 'note conditional' }, tl(m.confidence)),
    m.variantNote && h('p', { class: 'hint' }, tl(m.variantNote)),
    h('h4', null, t('sheet.variants')),
    h('table', null, m.variants.map((v) => h('tr', null, h('td', null, h('b', null, vname(v)), h('br'), h('small', null, tl(v.market)), h('br'), vcode(v)), h('td', null, v.cpu ? `${v.cpu.name}${v.ramGB ? ` · ${v.ramGB} GB` : ''} · ${v.ssdGB} GB` : '', ' ', conf(v.conf), srcLinks(v.src))))),
    h('h4', null, t('sheet.specs')),
    h('table', null, m.specs.map((s) => h('tr', null, h('td', null, tl(s.k)), h('td', null, tl(s.v), ' ', srcLinks(s.src))))),
    (m.notes || []).length > 0 && [h('h4', null, t('sheet.notes')), h('table', null, m.notes.map((n) => h('tr', null, h('td', null, tl(n.k)), h('td', null, tl(n.v), ' ', srcLinks(n.src)))))],
    m.tools && field(t('sheet.tools'), tl(m.tools)),
    h('h4', null, t('sheet.sources')),
    h('ul', { class: 'sources' }, Object.entries(m.sources).map(([k, s]) => h('li', null, h('b', null, k.toUpperCase()), ' ', h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title), ' ', badge('plain', t(`srcKind.${s.kind}`))))),
    h('p', { class: 'hint' }, t('sheet.license')),
  ];
}

function renderPanel() {
  const el = $('panel');
  const fn = { details: renderDetails, inventory: renderInventory, history: renderHistory, system: renderSystem, eggs: renderEggs, sheet: renderSheet }[app.tab];
  clear(el, fn());
  el.scrollTop = 0;
}

// ---------- preview dialog ----------
function openPreview(id, guided) {
  const sim = app.sim; const p = sim.part(id); const info = p.info ? app.model.info[p.info] : null; const item = sim.itemOf(id);
  app.selected = id;
  const dlg = $('preview');
  const canvas = h('canvas', { class: 'preview-canvas' });
  const steps = sim.plan([id]).filter((x) => sim.isIn(x)).length;
  clear(dlg,
    h('div', { class: 'dlg-head' }, h('h3', null, tl(p.name)), h('button', { class: 'icon', 'aria-label': t('ui.close'), title: t('ui.close'), onclick: closePreview }, '×')),
    h('div', { class: 'dlg-body' }, h('div', null, canvas, h('small', null, t('ux.rotate'))),
      h('div', { class: 'dlg-info' },
        h('div', { class: 'badges' }, badge(`st-${stateKey(id)}`, t(`state.${stateKey(id)}`)), badge(p.conf === 'confirmed' ? 'official' : 'conditional', t(`conf.${p.conf}`)), srcLinks(p.src)),
        item && field(t('details.fitted'), `${tl(item.name)} · ${item.spec}`),
        info && [field(t('details.role'), tl(info.role)), field(t('details.spec'), tl(info.spec)), field(t('details.compat'), tl(info.compat))],
        !info && h('p', { class: 'hint' }, t('details.noInfo')),
        p.soldered && h('p', { class: 'note incompatible' }, t('why.soldered', { part: tl(p.name) })))),
    h('div', { class: 'dlg-foot' },
      ['connector','latch'].includes(p.kind)&&[.75,1.33].map(factor=>btn(factor<1?'Zoom +':'Zoom −',()=>{
        const {camera,orbit}=app.preview;
        camera.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target);
        orbit.update();
      })),
      ['cpuPackage','m2ssd'].includes(p.geo.type)&&btn(say('Camadas','Layers','Couches'),()=>app.preview.reveal()),
      !FRAMED&&btn('GLB',async()=>{
        const buffer=await app.preview.binary();
        const url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}));
        h('a',{href:url,download:app.model.id+'-'+id+'.glb'}).click();
        setTimeout(()=>URL.revokeObjectURL(url),10000);
      }),
      sim.isRemovable(id) && sim.isIn(id) && h('small', null, t('guided.steps', { n: steps })),
      sim.isRemovable(id) && sim.isIn(id) && btn(t('guided.start'), () => startGuided(id), { cls: 'primary' }),
      btn(t('ui.close'), closePreview)));
  if (!dlg.open) dlg.showModal();
  app.preview ??= null;
  if (app.preview) { app.preview.stop(); app.preview.renderer.dispose(); }
  app.preview = new PartPreview(canvas);
  app.preview.show(p, { model: app.model, item: item || (p.slot ? ITEMS[p.slot.shape] : null) });
  if (!guided) renderAll();
}
function closePreview() {
  const dlg = $('preview');
  if (app.preview) { app.preview.stop(); app.preview.renderer.dispose(); app.preview = null; }
  if (dlg.open) dlg.close();
}

// ---------- orchestration ----------
function renderAll() {
  document.documentElement.lang = { pt: 'pt-BR', en: 'en', fr: 'fr' }[getLang()];
  document.title = `Repair Atlas — ${app.model.manufacturer} ${app.model.name}`;
  renderHeader(); renderModePanel(); renderTree(); renderToolbar(); renderStepbar(); renderSheetStage(); renderTabs(); renderPanel();
  $('status').textContent = modeled() ? t('status.line', { out: workedIds().filter((id) => app.sim.isOut(id)).length, total: workedIds().length, power: t(app.sim.state.power.on ? 'sys.on' : 'sys.offShort'), side: t(app.sim.state.flipped ? 'sys.bottomUp' : 'sys.topUp') }) : t('status.datasheet');
  $('version').textContent = saved ? t('app.version') : t('lab.unsaved');
  redrawScreen(); updateGuide();
}

let brand = '', query = '', onlyFavorites=false;
function savedGoal(sim,key){
  try{
    const value=localStorage.getItem(key);
    if(value?.startsWith('goal:')){
      const id=value.slice(5);
      if(sim.part(id)&&sim.exists(id)&&sim.isRemovable(id))return id;
    }
  }catch{}
  return '';
}
function textProcedure(model,variant){
  const root=modal(model.manufacturer+' '+model.name);
  benchMode(root.closest("dialog"));
  const voice=guideVoice(root.closest('dialog')),photo=reference(model);
  const sim=new Sim(model,ITEMS),record=readProgress(model,ITEMS);
  if(record&&(!variant||record.state.variant===variant.id))sim.state=record.state;
  else if(variant)sim.reset(variant.id);
  const ids=model.parts.filter(p=>sim.isRemovable(p.id)).map(p=>p.id);
  const key=guideKey(model)+':'+sim.state.variant;
  let goal=savedGoal(sim,key),reverse=sim.isFullyTornDown();
  try{reverse=reverse||(!sim.isFullyAssembled()&&localStorage.getItem(key)==='reassemble');}catch{}
  function draw(){
    const procedure=new Procedure(sim,reverse?{assemble:true,boot:true}:{remove:goal?[goal]:ids});
    const {done,step}=procedure.current();
    const label=done?t(reverse?'proc.done.reassemble':goal?'proc.done.guided':'proc.done.teardown'):
      step.kind==='blocked'?t('home.error'):stepText(step,sim);
    const persistText=()=>{
      saveProgress(sim,record?.challenge||{hint:false,errors:0,best:{}},ids.filter(id=>sim.exists(id)));
      try{localStorage.setItem(key,reverse?'reassemble':goal?'goal:'+goal:'teardown');}catch{}
      draw();
    };
    const next=()=>{if(!done&&procedure.advance().ok)persistText();};
    voice.commands(next,()=>{if(sim.undoStack.length&&sim.log.at(-1)?.type!=='prepareAssembly'&&sim.undo().ok)persistText();});
    const prog=done?null:procedure.progress();
    clear(root,album(model,sim.state.variant,step?.id,label),helpButton(model,sim),photoGuide(model,simulatorGoals(model,sim),id=>{goal=id;reverse=false;persistText();}),photo,prog&&estimate(prog.total-prog.done,prog.total),h('p',null,say('3D indisponível. Guia em texto para a variante','3D unavailable. Text guide for variant','3D indisponible. Guide texte pour la variante'),' ',sim.variant.code),
      !reverse&&goalPicker(sim,goal,id=>{goal=id;persistText();}),h('h3',null,label),stepCare(sim,step),mapButton(sim,step),inspection(sim,done),voice.step(label,stepCare(sim,step)?.textContent),goal&&!reverse?t('proc.guidedTo',{part:tl(sim.part(goal).name)}):h('p',null,t('teardown.progress',{done:ids.filter(id=>sim.isOut(id)).length,total:ids.length})),
      !done&&btn(t('proc.do'),()=>{if(procedure.advance().ok)persistText();},{cls:'primary',disabled:step.kind==='blocked'}),
      btn(reverse?t('teardown.start'):sim.isFullyAssembled()?assembleLabel():t('proc.reassemble'),()=>{
        if(!reverse&&sim.isFullyAssembled()&&!prepareAssembly(sim))return;
        reverse=!reverse;persistText();
      }));
  }
  draw();
}
function openProcedure(){
  if(!modeled())return;
  setMode('teardown',false);
  let reverse=false;
  try{reverse=localStorage.getItem(guideKey(app.model)+':'+app.sim.state.variant)==='reassemble';}catch{}
  if(app.sim.isFullyTornDown()||(reverse&&!app.sim.isFullyAssembled()))startReassembly();
  else {
    const goal=savedGoal(app.sim,guideKey(app.model)+':'+app.sim.state.variant);
    if(goal)startGuided(goal);
    else startTeardown();
  }
}
function trainingMenu(){
  const training=campus(playSound);
  const hero=training.querySelector('.campusHero');
  training.append(h('details',{class:'catalogLabs'},h('summary',null,say('Treinamento e desafio do dia','Training and daily challenge','Formation et défi du jour')),hero));
  return training;
}
function showCatalog() {
  nativeBench.leave();
  narrator.stop();
  app.auto = false;
  if(app.scene?.lens)magnify();
  tour(-1);
  document.body.classList.add('home');
  document.body.classList.remove('wide','partsOpen');
  document.title = 'Repair Atlas';
  document.documentElement.lang = getLang() === 'pt' ? 'pt-BR' : getLang();
  clear($('actions'), btn('? ' + t('ux.help'), () => document.querySelector('.campusGuide')?.click()),
    h('button', { class:'btn', 'aria-label':t('ux.settings'), title:t('ux.settings'), onclick:() => hub('settings') }));
  const search = h('input', { type:'search', value:query, placeholder:t('catalog.search'),
    'aria-label':t('catalog.search'), oninput:e => { query = e.target.value; refresh(); },
    onkeydown:e => { if (e.key === 'Enter') {e.preventDefault(); const options=cards.querySelectorAll('.device');
      if(options.length===1)options[0].click();
      else if(options.length){
        message.textContent=say('Há vários resultados. Escolha o modelo e confira a edição.','Multiple matches. Choose the model and check its edition.','Plusieurs résultats. Choisissez le modèle et vérifiez la version.');
        options[0].focus();
      }} } });
  let photoOnly=false;
  const photoFilter=btn(say('Com fotos','With photos','Avec photos'),()=>{photoOnly=!photoOnly;refresh();});
  const mine=btn(say("Meus aparelhos","My devices","Mes appareils"),()=>myDevices(prefs.favorites,open));
  const filters = h('div', { class:'chips' });
  const favText=say('Favoritos','Favorites','Favoris');
  const favorites=btn('★ '+favText,()=>{onlyFavorites=!onlyFavorites;refresh();});
  const shortcuts=h('div',{class:'catalogActions'},btn(labTitle()+' →',()=>academy(playSound),{cls:'primary'}),btn(compareTitle(),compare));
  const familyButton=(m,v)=>h('button',{class:'btn familyButton',onclick:()=>m?assist3D(m,stepText,v?.id):openEpson('stopped',null,true)},say('Assistência 3D','3D assistance','Assistance 3D'));
  const preview=src=>h('span',{class:'art'},h('img',{src,loading:'lazy',alt:''}));
  const cards = h('div', { class:'devices' });
  const layout=btn('',()=>{
    prefs.list=!prefs.list;
    applyPrefs();setLayout();
  });
  function setLayout(){
    cards.classList.toggle('listing',!!prefs.list);
    layout.textContent=prefs.list?say('Grade','Grid','Grille'):say('Lista','List','Liste');
  }
  setLayout();shortcuts.prepend(btn(pcTitle(),pcBuilder,{cls:"primary"}),btn("Benchmark",()=>benchmark()));shortcuts.append(layout,btn(say('Oficina','Repair shop','Atelier'),()=>orders()));
  const message = h('p', { role:'status' });
  const catalog = $('catalog');
  const records = new Map(MODELS.map(m => [m,readProgress(m,ITEMS)]));
  for(const m of [...extras,...series]){
    const p=guideProgress(m);
    if(p?.count)records.set(m,{time:p.time||0,done:p.count,total:guideOrder(m).length});
  }
  const recent = devices.filter(m => records.get(m)).sort((a,b) => records.get(b).time-records.get(a).time).slice(0,3);
  const dashboard = h('section', { class:'recent' },
    h('h3', null, t('lab.recent')), h('small', null, t('lab.local')),
    h('div', null, recent.map(model => {
      const record = records.get(model);
      return h('button', { class:'choice', onclick:() => open(model) },
        h('b', null, model.name, ' →'), h('small', null, t('teardown.progress', record)),
        h('progress', { value:record.done, max:record.total || 1, 'aria-label':model.name }));
    })));
  async function open(model, variant) {
    if (catalog.inert) return;
    if(!model.id){assist3D(model,stepText);return;}
    catalog.inert = true;
    message.textContent = t('home.loading');
    try {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      document.body.classList.remove('home');
      if (app.model === model && (!variant || variant.id === app.sim?.state.variant)) {
        renderAll();
      } else {
        app.mode = 'free'; app.tab = 'details';
        await loadModel(model.id, variant?.id);
      }
      window.scrollTo(0, 0);
      document.querySelector('.backCatalog').focus();
      openProcedure();
      const issue=issueSearch(query).kind;
      if(issue)photoGuide(model,simulatorGoals(model,app.sim),startGuided,issue).click();
    } catch (err) {
      console.error(err);
      document.body.classList.add('home');
      message.textContent = '';
      textProcedure(model,variant);
    } finally { catalog.inert = false; }
  }
  let selectedType='';
  const categories=h('div',{class:'categories'});
  const difficulty=h('select',{'aria-label':say('Dificuldade','Difficulty','Difficulté'),onchange:refresh},
    [say('Todos os níveis','All levels','Tous niveaux'),say('1 · Básico','1 · Basic','1 · Simple'),say('2 · Médio','2 · Medium','2 · Moyen'),say('3 · Avançado','3 · Advanced','3 · Avancé')].map((x,i)=>h('option',{value:i},x)));
  const matches=m=>(!selectedType||selectedType===category(m))&&(!+difficulty.value||+difficulty.value===level(m));
  for(const [id,name] of Object.entries({'':t('home.all'),desktop:'Desktops',phone:'Smartphones',console:'Consoles',laptop:'Notebooks',tablet:'Tablets',mini:'Mini PCs',printer:say('Impressoras','Printers','Imprimantes')})){
    const count=devices.filter(m=>!id||category(m)===id).length+Number(!id||id==='printer');
    categories.append(h('button',{class:'btn',value:id,onclick:()=>{selectedType=id;brand='';refresh();}},name,' · ',count));
  }
  categories.append(difficulty);
  shortcuts.append(btn(say('Peças','Parts','Pièces'),()=>{
    const root=modal(say('Peças oficiais cadastradas','Listed OEM parts','Pièces officielles'));
    const input=h('input',{type:'search',placeholder:t('catalog.search'),oninput:draw});
    const list=h('div');
    function draw(){
      const rows=MODELS.flatMap(m=>compatible(m).map(i=>[m.manufacturer,m.name,i.label,i.spec].join(' · '))).filter(x=>x.toLowerCase().includes(input.value.trim().toLowerCase()));
      clear(list,...rows.map(x=>h('p',{class:'card'},x)),!rows.length&&t('catalog.none'));
    }
    root.append(h('p',null,say('Confira a variante antes de comprar.','Verify variant before purchase.','Vérifiez la variante avant achat.')),input,list);draw();
  }));
  function refresh() {
    for(const b of categories.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.value===selectedType));
    for (const button of filters.children) button.setAttribute('aria-pressed', String(button.value === brand));
    favorites.setAttribute('aria-pressed',String(onlyFavorites));
    dashboard.hidden = !recent.length || !!selectedType || !!+difficulty.value || !!brand || !!query || onlyFavorites;
    catalog.classList.toggle('filtered',!!query.trim());
    photoFilter.setAttribute("aria-pressed",String(photoOnly));
    const {hits:found,kind}=issueSearch(query);
    const all=found.filter(({model})=>(!photoOnly||routesFor(model).length)&&matches(model)&&(!brand||brand===(model.brand||model.manufacturer||(model===extras[0]?'Raspberry Pi':'Framework')))&&(!onlyFavorites||prefs.favorites.includes(model.id||guideKey(model))));
    const groups=groupCatalog(all);
    const singles=groups.filter(g=>g.length===1).flat();
    const grouped=groups.filter(g=>g.length>1).map(rows=>{
      const m=rows[0].model;
      return chassisCard(rows,preview(m.id?thumbnails[m.id]:shellThumbs[chassisKey(m)]),
        (model,v,assist)=>assist||!model.id?assist3D(model,stepText,v?.id,null,kind,prefs.auto):open(model,v),
        model=>{
          const id=model.id||guideKey(model);
          const star=h('button',{class:'btn','aria-label':favText+' · '+model.name,onclick:()=>{
            prefs.favorites=prefs.favorites.includes(id)?prefs.favorites.filter(x=>x!==id):[...prefs.favorites,id];
            applyPrefs();refresh();sync();
          }});
          function sync(){
            const on=prefs.favorites.includes(id);
            star.textContent=on?'★':'☆';star.setAttribute('aria-pressed',String(on));
          }
          sync();return star;
        });
    });
    const hits=singles.filter(({model})=>model.id);
    const studyHits=singles.filter(({model})=>!model.id).map(({model:m})=>{
      const idx=series.indexOf(m),progress=guideProgress(m);
      const id=guideKey(m);
      const star=h('button',{class:'star','aria-label':favText+' · '+m.name,'aria-pressed':String(prefs.favorites.includes(id)),onclick:()=>{
        prefs.favorites=prefs.favorites.includes(id)?prefs.favorites.filter(x=>x!==id):[...prefs.favorites,id];applyPrefs();refresh();
      }},prefs.favorites.includes(id)?'★':'☆');
      return h('article',{class:'tile'},h('button',{class:'device',onclick:()=>assist3D(m,stepText,null,null,kind,prefs.auto)},
        preview(m.shell?shellThumbs[m.shell]:idx>=0?seriesThumbs[idx]:m===extras[0]?previews.pi:previews.framework),
        h('small',null,m.shell?m.brand+' · '+say('Estudo 3D esquemático','Schematic 3D study','Étude 3D schématique'):idx>=0?m.brand+' · '+familyLabel():studyLabel()),
        h('strong',null,m.name),
        h('span',{class:'metadata'},m.code||'',routesFor(m).length>0&&h('span',{class:'photoBadge'},routesFor(m).length,say(' reparos com fotos',' photo repairs',' réparations photo')),h('b',null,progress?.count?t('home.resume')+' →':'3D →'))),star,familyButton(m));
    });
    const printer=matchesEpson(query)&&(!selectedType||selectedType==='printer')&&(!brand||brand==='Epson')&&!photoOnly&&+difficulty.value<=1&&(!onlyFavorites||prefs.favorites.includes('epson-l3250'));
    if(printer){
      const id='epson-l3250';
      const favorite=prefs.favorites.includes(id);
      studyHits.unshift(h('article',{class:'tile'},
        h('button',{class:'device',onclick:()=>openEpson()},preview(previews.epson),h('small',null,'EPSON · '+say('Impressora','Printer','Imprimante')),h('strong',null,printerName),h('span',{class:'metadata'},'PT-BR',h('b',null,say('Bancada 3D','3D workbench','Atelier 3D'),' →'))),
        h('button',{class:'star','aria-label':favText+' · Epson L3250','aria-pressed':String(favorite),onclick:()=>{
          prefs.favorites=favorite?prefs.favorites.filter(x=>x!==id):[...prefs.favorites,id];applyPrefs();refresh();
        }},favorite?'★':'☆'),familyButton()));
    }
    const total=all.length+Number(printer);
    message.textContent=total===1?say('1 guia disponível','1 guide available','1 guide disponible'):total?total+' '+say('guias disponíveis','guides available','guides disponibles'):t('catalog.none');
    clear(cards, grouped,hits.map(({model,variant}) => h('article',{class:'tile'},
      h('button',{class:'star','aria-label':favText+' · '+model.name,'aria-pressed':String(prefs.favorites.includes(model.id)),onclick:()=>{
        prefs.favorites=prefs.favorites.includes(model.id)?prefs.favorites.filter(id=>id!==model.id):[...prefs.favorites,model.id];
        applyPrefs();refresh();
      }},prefs.favorites.includes(model.id)?'★':'☆'),
      h('button', { class:'device', onclick:() => open(model,variant) },
      preview(thumbnails[model.id]),
      h('small', null, model.manufacturer, ' · ', model.year),
      h('strong', null, model.name),
      h('span', { class:'metadata' }, variant?.code || t('home.parts', { n:model.parts?.length || 0 }),
        h('b', null, records.get(model) && (!variant || variant.id === records.get(model).state.variant) ? t('home.resume') : detailedLabel(), ' →'))),familyButton(model,variant))),studyHits);
  }
  for (const value of ['', ...new Set(['Epson',...MODELS.map(m=>m.manufacturer),'Raspberry Pi','Framework',...series.map(m=>m.brand)])]) {
    filters.append(h('button', { class:'chip', value, onclick:() => { brand = value; refresh(); } }, value || t('home.all')));
  }
  const training=trainingMenu();
  const intro=h('section',{class:'finder'},
    h('small',null,'REPAIR ATLAS · ',devices.length+1,' ',say('aparelhos','devices','appareils')),
    h('h1',{id:'catalogTitle'},say('O que você quer reparar?','Which device do you want to take apart?','Quel appareil voulez-vous démonter ?')),
    h('p',null,say('Encontre seu aparelho ou descreva o problema para iniciar uma verificação guiada.','Search by model or label code. Open the 3D disassembly and reassembly guide.','Recherchez le modèle ou la référence et ouvrez le guide de démontage et remontage 3D.')),
    search,h('div',{class:'examples'},['Meu PS5 está esquentando','iPhone 15 não carrega','ThinkPad T480','Epson L3250'].map(term=>btn(term,()=>{reset.click();query=search.value=term;refresh();}))),modelHelp());
  search.placeholder=say('Modelo, código ou sintoma…','Model, code or symptom…','Modèle, code ou symptôme…');
  const reset=btn(say('Limpar filtros','Clear filters','Effacer les filtres'),()=>{
    search.value=query=brand=selectedType='';difficulty.value='0';photoOnly=false;onlyFavorites=false;refresh();search.focus();
  });
  const functions=h('details',{class:'catalogTools'},h('summary',null,say('Mais ferramentas','More tools','Autres outils')),shortcuts);
  clear(catalog,intro,categories,h('details',{class:'brandDrawer'},h('summary',null,say('Filtrar por fabricante','Filter by brand','Filtrer par marque')),filters),h('div',{class:'catalogHead'},message,mine,photoFilter,favorites,reset,functions),training,dashboard,cards);
  refresh();
  window.scrollTo(0,0);
}

async function init() {
  try { const saved = localStorage.getItem('repair-atlas-lang'); if (saved) setLang(saved); } catch { /* storage unavailable */ }
  try { Object.assign(prefs, JSON.parse(localStorage.getItem('atlas-prefs'))); } catch {}
  applyPrefs();
  $('view').addEventListener('pointermove', e=>{
    if(app.scene?.lens)app.scene.lensPoint=[e.offsetX,e.offsetY];
  });
  $('tools').addEventListener('click', () => $('tools').hidePopover());
  $('q').addEventListener('keydown', e => {
    const results = $('results');
    if (e.key === 'Escape') results.hidden = true;
    if (results.hidden || !['ArrowDown','ArrowUp','Enter'].includes(e.key)) return;
    const rows = [...results.querySelectorAll('button')];
    if (!rows.length) return;
    e.preventDefault();
    const i = rows.findIndex(row => row.classList.contains('current'));
    if (e.key === 'Enter') { rows[Math.max(i,0)].click(); return; }
    rows[i]?.classList.remove('current');
    const row = rows[(i + (e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + rows.length) % rows.length];
    row.classList.add('current');
    row.scrollIntoView({ block:'nearest' });
  });
  $('q').addEventListener('input', renderSearch);
  $('q').addEventListener('focus', renderSearch);
  $('q').addEventListener('blur', () => setTimeout(() => { $('results').hidden = true; }, 120));
  $('variant').addEventListener('change', (e) => { stopProc(false); app.sim.reset(e.target.value); if(app.mode==='teardown')openProcedure(); });
  $('preview').addEventListener('close', closePreview);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
      if (!$('tour').hidden) tour(-1);
      else if (document.body.classList.contains('wide')) toggleWide();
    }
    if (document.body.classList.contains('home') || document.querySelector('dialog[open]') || !modeled() || e.target.matches('input, select, textarea')) return;
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey){
      if(e.key.toLowerCase()==='m')magnify();
      if(e.key.toLowerCase()==='f')fullscreen();
      if(e.key==='Escape'&&app.scene?.lens)magnify();
      if(e.key==='/'){e.preventDefault();document.body.classList.remove('wide');document.body.classList.add('partsOpen');document.querySelector('.findPart')?.focus();}
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); run(e.shiftKey ? app.sim.redo() : app.sim.undo()); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); run(app.sim.redo()); }
  });
  document.addEventListener('atlas-results',()=>{
    if(document.body.classList.contains('home'))document.querySelector('.campus')?.replaceWith(trainingMenu());
  });
  onLang(() => document.body.classList.contains('home') ? showCatalog() : renderAll());
  showCatalog();
  if(location.hash.startsWith('#assistir/'))openInvite(location.hash,stepText);
  if(location.hash.startsWith('#l3250-3d'))openEpson('stopped',location.hash.split('~')[1],true);
  if(location.hash==="#l3250-ajuda")openEpson(true);
  if(/^#l3250-parou(\/|$)/.test(location.hash))openEpson(location.hash.split('/')[1]||'stopped');
  document.body.classList.add('ready');
}

Object.assign(app, { loadModel, setMode, showLayer, select, startTeardown, startReassembly, startGuided, startUpgrade, startMaintenance, doStep, autoPlay, stopProc, pressKey, exportGLB, openPreview, closePreview, onPick, renderAll, restoreOS });
init().catch((err) => { console.error(err); document.body.classList.add('failed'); $('status').textContent = String(err?.message || err); });

// Installable build only (dist/site carries the manifest link): keep the app offline with the service
// worker. A newer deploy takes over in the background; the open session is never reloaded by itself.
if (!FRAMED && 'serviceWorker' in navigator && document.querySelector('link[rel="manifest"]')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) toast(t('pwa.updated'), 'info', { label: t('pwa.reload'), run: () => location.reload() }, Infinity);
  });
  navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('service worker', err));
}
