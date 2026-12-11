// Repair Atlas — internationalisation. All user-visible text goes through t() (UI strings)
// or tl() (localised data objects of the form { pt, en, fr }).
import { STR } from './strings.js';

export const LANGS = ['pt', 'en', 'fr'];
const INDEX = { pt: 0, en: 1, fr: 2 };
let lang = 'pt';
const listeners = new Set();

export function getLang() { return lang; }
export function setLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  lang = next;
  for (const fn of listeners) fn(lang);
}
export function onLang(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function hasKey(key) { return Object.hasOwn(STR, key); }

/** UI string by key with {name} interpolation. Missing keys are returned visibly (and caught by tests). */
export function t(key, params) {
  const entry = STR[key];
  let s = entry ? entry[INDEX[lang]] : `⟦${key}⟧`;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m));
  return s;
}

/** Localised data value: accepts { pt, en, fr } objects, plain strings/numbers (language-neutral) or null. */
export function tl(value) {
  if (value == null) return '';
  if (typeof value !== 'object') return String(value);
  return value[lang] ?? value.en ?? '';
}

/** Helper for data files. */
export const L = (pt, en, fr) => ({ pt, en, fr });
