// Builds dist/repair-atlas.html: the whole simulator (engine, data, styles, Three.js) in one file that
// opens straight from disk, like the V0.6 prototype did. The source tree stays build-free; this is only
// a distribution convenience.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
