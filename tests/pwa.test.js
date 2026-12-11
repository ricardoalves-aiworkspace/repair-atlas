// The installable build (dist/site): manifest, icons, service worker and page head.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const site = (...p) => resolve(root, 'dist/site', ...p);
execFileSync(process.execPath, [resolve(root, 'tools/build-single.mjs')], { stdio: 'pipe' });

const pngSize = (file) => { const b = readFileSync(file); assert.equal(b.toString('ascii', 1, 4), 'PNG'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('manifest has what browsers need to offer installation', () => {
  const m = JSON.parse(readFileSync(site('manifest.webmanifest'), 'utf8'));
  for (const k of ['name', 'short_name', 'start_url', 'scope', 'display', 'theme_color', 'background_color']) assert.ok(m[k], k);
  assert.equal(m.display, 'standalone');
  const any = m.icons.filter((i) => i.purpose === 'any').map((i) => i.sizes);
  assert.ok(any.includes('192x192') && any.includes('512x512'));
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) {
    const [w, h] = pngSize(site(i.src));
    assert.equal(`${w}x${h}`, i.sizes, i.src);
  }
});

test('service worker is filled in and caches every file it lists', () => {
  const sw = readFileSync(site('sw.js'), 'utf8');
  assert.doesNotMatch(sw, /__BUILD__|__FILES__/);
  const files = JSON.parse(sw.match(/const FILES = (\[.*\]);/)[1]);
  assert.ok(files.includes('./') && files.includes('./index.html'));
  for (const f of files.filter((x) => x !== './')) assert.ok(existsSync(site(f.slice(2))), f);
  assert.match(sw, /const CACHE = "repair-atlas-\d+\.\d+\.\d+-[0-9a-f]{10}";/);
  new Function(sw); // parses
});

test('only the site build declares the manifest; the single file stays sandbox-safe', () => {
  const page = readFileSync(site('index.html'), 'utf8');
  assert.match(page, /<link rel="manifest" href="\.\/manifest\.webmanifest">/);
  assert.match(page, /<link rel="apple-touch-icon" href="\.\/icons\/apple-touch-icon\.png">/);
  assert.match(page, /serviceWorker/);
  const single = readFileSync(resolve(root, 'dist/repair-atlas.html'), 'utf8');
  assert.doesNotMatch(single, /<link rel="manifest"/);
});
