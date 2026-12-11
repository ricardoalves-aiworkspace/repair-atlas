// Copies the Three.js runtime files the app needs from node_modules into vendor/three,
// so the project runs from any static server without `npm install`.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const src = join(root, 'node_modules', 'three');
const dst = join(root, 'vendor', 'three');
const files = [
  ['build/three.module.js', 'three.module.js'],
  ['build/three.core.js', 'three.core.js'],
  ['examples/jsm/controls/OrbitControls.js', 'addons/controls/OrbitControls.js'],
  ['examples/jsm/environments/RoomEnvironment.js', 'addons/environments/RoomEnvironment.js'],
  ['examples/jsm/geometries/RoundedBoxGeometry.js', 'addons/geometries/RoundedBoxGeometry.js'],
  ['examples/jsm/loaders/GLTFLoader.js', 'addons/loaders/GLTFLoader.js'],
  ['examples/jsm/exporters/GLTFExporter.js', 'addons/exporters/GLTFExporter.js'],
  ['examples/jsm/utils/BufferGeometryUtils.js', 'addons/utils/BufferGeometryUtils.js'],
  ['LICENSE', 'LICENSE'],
];
for (const [from, to] of files) {
  await mkdir(dirname(join(dst, to)), { recursive: true });
  await cp(join(src, from), join(dst, to));
}
const pkg = JSON.parse(await readFile(join(src, 'package.json'), 'utf8'));
await writeFile(join(dst, 'VERSION'), `three@${pkg.version} (MIT) — copied by tools/vendor.mjs\n`);
console.log(`vendored three@${pkg.version} -> vendor/three (${files.length} files)`);
