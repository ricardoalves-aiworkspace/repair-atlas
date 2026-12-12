// Repair Atlas — device catalog. Adding a device = adding one data module here; the engine, the
// simulation core and the UI contain no model-specific code.
//
// model.status:
//   'modeled'   — 3D geometry, parts, dependencies and simulation data are present
//   'datasheet' — verified reference data only (specs, variants, service notes, Master Eggs, sources)
import tecra from './models/tecra-a50-j.js';
import surfaceLaptop4 from './models/surface-laptop-4.js';
import surfaceLaptop3 from './models/surface-laptop-3.js';
import surfacePro9 from './models/surface-pro-9.js';
import probook650g1 from './models/hp-probook-650-g1.js';
import macbookPro16 from './models/macbook-pro-16-2019.js';
import thinkpadT14g5 from './models/thinkpad-t14-gen5.js';
import latitude5450 from './models/dell-latitude-5450.js';
import macbookAir13m3 from './models/macbook-air-13-m3.js';
import probook440g11 from './models/hp-probook-440-g11.js';
import inspiron3520 from './models/dell-inspiron-15-3520.js';

export const MODELS = [tecra, surfaceLaptop4, surfaceLaptop3, surfacePro9, probook650g1, macbookPro16, thinkpadT14g5, latitude5450, macbookAir13m3, probook440g11, inspiron3520];

export const getModel = (id) => MODELS.find((m) => m.id === id) || null;

const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Search by manufacturer, model name, family, year or product code. Every word of the query must match.
 * Returns [{ model, variant }] — `variant` is set when the query pinned one specific variant code, so
 * two variants of the same machine are never silently merged.
 */
export function searchCatalog(query) {
  const words = norm(query).split(' ').filter(Boolean);
  if (!words.length) return MODELS.map((model) => ({ model, variant: null }));
  const out = [];
  for (const model of MODELS) {
    const variants = model.variants || [];
    const hay = norm([model.manufacturer, model.family, model.name, model.year, ...(model.codes || []), ...variants.map((v) => `${v.code} ${v.market && typeof v.market === 'object' ? Object.values(v.market).join(' ') : v.market || ''}`)].join(' '));
    const compactHay = hay.replace(/ /g, '');
    if (!words.every((w) => hay.includes(w) || compactHay.includes(w))) continue;
    // a variant is pinned when the query contains one of its own codes (e.g. "A50-J-13W", "1873")
    const compactQuery = words.join('');
    const pinned = variants.filter((v) => v.code.split('/').some((c) => { const code = norm(c).replace(/ /g, ''); return code.length >= 4 && compactQuery.includes(code); }));
    out.push({ model, variant: pinned.length === 1 ? pinned[0] : null });
  }
  return out;
}
