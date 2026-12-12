// Repair Atlas — what the laptop's own display shows (drawn to a 2D canvas used as a texture).
// It is an educational simulation of POST, the firmware setup and an operating system: only the
// tab names of the setup utility come from the manufacturer's manual; the contents are the
// simulator's hardware inventory. Every screen says it is simulated.
import { t, tl } from '../i18n/index.js';

export const SCREEN_W = 1280;
export const SCREEN_H = 720;
const SANS = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
const MONO = 'Consolas, "Cascadia Mono", "Courier New", monospace';

const fwKeyOf = (model) => tl(model.firmware.keyLabel) || model.firmware.setupKey;
const gb = (n) => (n >= 1000 ? `${n / 1000} ${t('unit.tb')}` : `${n} ${t('unit.gb')}`);

function hwLines(view) {
  const { sim, items } = view; const b = sim.state.power.boot; const hw = b.hw;
  const lines = [];
  lines.push([t('hw.cpu'), hw.cpu]);
  lines.push([t('hw.gpu'), hw.gpu || '—']);
  lines.push([t('hw.ram'), hw.ramSoldered ? `${hw.ramTotalGB ? `${hw.ramTotalGB} ${t('unit.gb')}` : t('hw.perConfig')} · ${tl(hw.ramType)} · ${t('hw.soldered')}` : `${hw.ramTotalGB} ${t('unit.gb')} · ${hw.ramType}-${hw.ramSpeed} · ${t(hw.channels >= 2 ? 'hw.dual' : 'hw.single')}`]);
  hw.ram.forEach((m, i) => lines.push([t('hw.slot', { n: i + 1 }), m.detected ? `${m.sizeGB} ${t('unit.gb')} @ ${m.speed}` : m.item ? t('hw.notDetected') : t('hw.empty')]));
  hw.storage.forEach((d) => lines.push([t('hw.storage'), d.detected ? `${tl(d.builtIn ? d.label : items[d.item].name)}${d.os ? '' : ` · ${t('hw.blank')}`}` : d.item ? t('hw.notDetected') : d.empty ? t('hw.empty') : t('hw.none')]));
  lines.push([t('hw.battery'), !hw.battery.present ? t('hw.none') : !hw.battery.connected ? t('hw.disconnected') : hw.battery.charging ? t('hw.charging') : t('hw.onBattery')]);
  if (hw.wlan) lines.push([t('hw.wlan'), !hw.wlan.present ? t('hw.none') : !hw.wlan.works ? t('hw.notDetected') : `${hw.wlan.label} · ${t('hw.antennas', { n: hw.wlan.antennas, total: hw.wlan.antennaTotal })}`]);
  lines.push([t('hw.thermal'), t(`thermal.${hw.thermal}`)]);
  return lines;
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = String(text).split(' '); let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = test;
  }
  if (line) { ctx.fillText(line, x, y); y += lh; }
  return y;
}

function drawLogo(ctx, view) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.fillStyle = '#e8edf2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `600 92px ${SANS}`; ctx.fillText(view.model.firmware.logo || view.model.manufacturer, SCREEN_W / 2, SCREEN_H / 2 - 20);
  ctx.font = `400 24px ${SANS}`; ctx.fillStyle = '#7f8b96'; ctx.fillText(t('scr.postHint', { key: fwKeyOf(view.model) }), SCREEN_W / 2, SCREEN_H - 70);
  ctx.textAlign = 'left';
}

function drawNoBoot(ctx, view) {
  const b = view.sim.state.power.boot;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.textBaseline = 'top'; ctx.fillStyle = '#d7dde3'; ctx.font = `400 30px ${MONO}`;
  let y = 70;
  ctx.fillText(t(b.code === 'noOS' ? 'scr.noOS' : 'scr.noBootDevice'), 60, y); y += 56;
  ctx.fillStyle = '#9aa5af'; ctx.font = `400 24px ${MONO}`;
  y = wrap(ctx, t(b.code === 'noOS' ? 'scr.noOSHelp' : 'scr.noBootHelp'), 60, y, SCREEN_W - 120, 34); y += 20;
  ctx.fillText(t('scr.pressF2', { key: fwKeyOf(view.model) }), 60, y);
  ctx.fillStyle = '#5f6b75'; ctx.font = `400 20px ${SANS}`; ctx.fillText(t('scr.simulated'), 60, SCREEN_H - 50);
}

function drawFirmware(ctx, view) {
  const { sim, model, fwTab } = view; const b = sim.state.power.boot;
  const tabs = model.firmware.tabs;
  ctx.fillStyle = '#0b2a6f'; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.fillStyle = '#c9d2de'; ctx.fillRect(0, 0, SCREEN_W, 54);
  ctx.fillStyle = '#0b2a6f'; ctx.textBaseline = 'middle'; ctx.font = `700 26px ${MONO}`;
  ctx.fillText(`${model.firmware.name}  ·  ${t('scr.simulated')}`, 24, 28);
  let x = 24;
  ctx.font = `400 24px ${MONO}`;
  tabs.forEach((name, i) => {
    const w = ctx.measureText(name).width + 28;
    if (i === fwTab) { ctx.fillStyle = '#c9d2de'; ctx.fillRect(x, 62, w, 40); ctx.fillStyle = '#0b2a6f'; } else ctx.fillStyle = '#c9d2de';
    ctx.fillText(name, x + 14, 83); x += w + 6;
  });
  ctx.strokeStyle = '#c9d2de'; ctx.lineWidth = 2; ctx.strokeRect(20, 112, SCREEN_W - 40, SCREEN_H - 190);
  ctx.textBaseline = 'top'; ctx.fillStyle = '#e6ecf5';
  const row = (k, v, y, warn) => { ctx.fillStyle = '#e6ecf5'; ctx.fillText(k, 48, y); ctx.fillStyle = warn ? '#ffd166' : '#ffffff'; ctx.fillText(String(v), 470, y); };
  let y = 134; const lh = 38;
  const tab = tabs[fwTab];
  if (tab === (model.firmware.mainTab || 'Main')) {
    for (const [k, v] of hwLines(view).slice(0, 6)) { row(k, v, y); y += lh; }
    row(t('fw.date'), b.notes.includes('rtcReset') ? t('fw.dateReset') : t('fw.dateOk'), y, b.notes.includes('rtcReset')); y += lh;
  } else if (tab === 'Power Management') {
    for (const [k, v] of hwLines(view).filter(([k]) => k === t('hw.battery') || k === t('hw.thermal'))) { row(k, v, y); y += lh; }
    row(t('fw.source'), t(`source.${b.source}`), y); y += lh;
  } else if (tab === (model.firmware.bootTab || 'Boot')) {
    b.hw.storage.forEach((d, i) => {
      const item = d.builtIn ? { label: tl(d.label) } : d.item ? view.items[d.item] : null;
      row(`${t('fw.bootDev')} ${i + 1}`, !item ? t(d.empty ? 'hw.empty' : 'hw.none') : !d.detected ? t('hw.notDetected') : `${item.label} — ${d.os ? t('fw.bootable') : t('fw.blank')}`, y, !d.os); y += lh;
    });
    if (b.hw.storage.some((d) => d.detected && !d.os)) { y += 14; ctx.fillStyle = '#ffd166'; y = wrap(ctx, t('fw.restoreHint'), 48, y, SCREEN_W - 110, 34); }
  } else if (tab === 'Exit') {
    ctx.fillText(t('fw.exitHint'), 48, y);
  } else {
    ctx.fillStyle = '#a9b8d4'; wrap(ctx, t('fw.notSimulated'), 48, y, SCREEN_W - 110, 34);
  }
  ctx.fillStyle = '#c9d2de'; ctx.fillRect(0, SCREEN_H - 64, SCREEN_W, 64);
  ctx.fillStyle = '#0b2a6f'; ctx.textBaseline = 'middle'; ctx.font = `400 22px ${MONO}`;
  ctx.fillText(t('fw.keys'), 24, SCREEN_H - 32);
}

function drawDesktop(ctx, view) {
  const { sim, typed } = view; const b = sim.state.power.boot;
  const g = ctx.createLinearGradient(0, 0, SCREEN_W, SCREEN_H);
  g.addColorStop(0, '#0e3a48'); g.addColorStop(1, '#14233a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.textBaseline = 'top';
  // system window
  ctx.fillStyle = 'rgba(245,248,250,0.96)'; ctx.fillRect(50, 44, 760, 580);
  ctx.fillStyle = '#12303a'; ctx.fillRect(50, 44, 760, 50);
  ctx.fillStyle = '#fff'; ctx.font = `600 24px ${SANS}`; ctx.fillText(t('scr.osTitle'), 68, 56);
  ctx.font = `400 21px ${SANS}`; let y = 112;
  for (const [k, v] of hwLines(view)) {
    ctx.fillStyle = '#51606b'; ctx.fillText(k, 70, y);
    ctx.fillStyle = '#10181e'; ctx.fillText(String(v), 280, y); y += 31;
  }
  y += 8;
  for (const w of b.warnings) { ctx.fillStyle = '#a34a00'; y = wrap(ctx, `⚠ ${t(`warn.${w}`)}`, 70, y, 720, 28); }
  for (const n of b.notes) { ctx.fillStyle = '#3d5a6b'; y = wrap(ctx, `ℹ ${t(`note.${n}`)}`, 70, y, 720, 28); }
  if (!b.warnings.length) { ctx.fillStyle = '#1b6e3c'; ctx.fillText(`✓ ${t('scr.allGood')}`, 70, y); }
  // notepad
  ctx.fillStyle = 'rgba(255,255,255,0.97)'; ctx.fillRect(850, 44, 380, 330);
  ctx.fillStyle = '#2b3a44'; ctx.fillRect(850, 44, 380, 44);
  ctx.fillStyle = '#fff'; ctx.font = `600 21px ${SANS}`; ctx.fillText(t('scr.notepad'), 866, 54);
  ctx.fillStyle = '#10181e'; ctx.font = `400 22px ${MONO}`;
  const text = typed || ''; const lines = [];
  for (const para of text.split('\n')) { let rest = para; do { lines.push(rest.slice(0, 26)); rest = rest.slice(26); } while (rest.length); }
  const shown = lines.slice(-8); shown[shown.length - 1] += '▌';
  shown.forEach((ln, i) => ctx.fillText(ln, 866, 102 + i * 30));
  if (!text) { ctx.fillStyle = '#8a96a0'; ctx.font = `400 19px ${SANS}`; wrap(ctx, t('scr.notepadHint'), 866, 140, 350, 26); }
  // taskbar
  ctx.fillStyle = 'rgba(8,16,22,0.82)'; ctx.fillRect(0, SCREEN_H - 52, SCREEN_W, 52);
  ctx.fillStyle = '#d6e2ea'; ctx.font = `400 20px ${SANS}`; ctx.textBaseline = 'middle';
  ctx.fillText(t('scr.simulated'), 20, SCREEN_H - 26);
  ctx.textAlign = 'right';
  ctx.fillText(`${t(`source.${b.source}`)}  ·  ${b.hw.wlan?.works ? 'Wi-Fi' : t('scr.noWifi')}`, SCREEN_W - 20, SCREEN_H - 26);
  ctx.textAlign = 'left';
}

/** Draw the current screen. Returns true when the panel is lit. view = { sim, model, items, fwTab, typed, booting } */
export function drawScreen(canvas, view) {
  const ctx = canvas.getContext('2d');
  const { sim } = view; const p = sim.state.power; const b = p.boot;
  ctx.textAlign = 'left';
  if (!p.on || !b || !b.video || !b.post) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SCREEN_W, SCREEN_H); return false; }
  if (view.booting) drawLogo(ctx, view);
  else if (p.firmware) drawFirmware(ctx, view);
  else if (b.code === 'os') drawDesktop(ctx, view);
  else drawNoBoot(ctx, view);
  return true;
}
