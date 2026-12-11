// Builds dist/repair-atlas.html: the whole simulator (engine, data, styles, Three.js) in one file that
// opens straight from disk, like the V0.6 prototype did. The source tree stays build-free; this is only
// a distribution convenience.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => resolve(root, ...p);

const result = await build({
  entryPoints: [at('src/main.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2022',
  write: false,
  legalComments: 'none',
  alias: { three: at('vendor/three/three.module.js'), 'three/addons': at('vendor/three/addons') },
  logLevel: 'warning',
});

// "</script" inside inline code would end the element early
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync(at('src/styles.css'), 'utf8');
const pkg = JSON.parse(readFileSync(at('package.json'), 'utf8'));
const threeLicense = readFileSync(at('vendor/three/LICENSE'), 'utf8').trim();

let html = readFileSync(at('index.html'), 'utf8');
const swap = (pattern, replacement) => {
  if (!pattern.test(html)) throw new Error(`index.html: expected to find ${pattern}`);
  html = html.replace(pattern, () => replacement);
};
swap(/<link rel="stylesheet" href="\.\/src\/styles\.css">/, `<style>\n${css}\n</style>`);
swap(/<script type="importmap">[\s\S]*?<\/script>\s*/, '');
swap(/<script type="module" src="\.\/src\/main\.js"><\/script>/, `<script>\n${js}\n</script>`);
html = html.replace('<!DOCTYPE html>', `<!DOCTYPE html>\n<!-- Repair Atlas ${pkg.version} — single-file build. MIT licence.\nIncludes Three.js:\n${threeLicense}\n-->`);

mkdirSync(at('dist'), { recursive: true });
const out = at('dist/repair-atlas.html');
writeFileSync(out, html);
console.log(`dist/repair-atlas.html  ${(Buffer.byteLength(html) / 1024).toFixed(0)} kB`);

// ---- dist/site/: the same page as an installable, offline web app (PWA) ----
// Upload the folder as it is to any static HTTPS host (GitHub Pages: .github/workflows/pages.yml).
// The single file above stays free of the manifest and service worker: it opens from disk and inside
// sandboxed previews, where a service worker cannot run.
const site = at('dist/site');
rmSync(site, { recursive: true, force: true });
mkdirSync(resolve(site, 'icons'), { recursive: true });
const icons = readdirSync(at('pwa/icons')).filter((f) => f.endsWith('.png')).sort();
for (const f of icons) copyFileSync(at('pwa/icons', f), resolve(site, 'icons', f));
copyFileSync(at('pwa/manifest.webmanifest'), resolve(site, 'manifest.webmanifest'));
const head = [
  '<link rel="manifest" href="./manifest.webmanifest">',
  '<meta name="theme-color" content="#182229">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Repair Atlas">',
  '<link rel="icon" type="image/png" sizes="32x32" href="./icons/icon-32.png">',
  '<link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">',
].join('\n');
if (!html.includes('</title>')) throw new Error('index.html: expected a <title>');
const siteHtml = html.replace('</title>', `</title>\n${head}`);
writeFileSync(resolve(site, 'index.html'), siteHtml);
const files = ['./', './index.html', './manifest.webmanifest', ...icons.map((f) => `./icons/${f}`)];
const hash = createHash('sha256');
for (const f of files.slice(1)) hash.update(readFileSync(resolve(site, f.slice(2))));
let sw = readFileSync(at('pwa/sw.js'), 'utf8');
const fill = (token, value) => {
  if (sw.split(token).length !== 2) throw new Error(`pwa/sw.js: expected ${token} exactly once`);
  sw = sw.replace(token, () => value);
};
fill("'repair-atlas-__BUILD__'", JSON.stringify(`repair-atlas-${pkg.version}-${hash.digest('hex').slice(0, 10)}`));
fill('= __FILES__;', `= ${JSON.stringify(files)};`);
writeFileSync(resolve(site, 'sw.js'), sw);
console.log(`dist/site/  (installable PWA: index.html, sw.js, manifest, ${icons.length} icons)`);
