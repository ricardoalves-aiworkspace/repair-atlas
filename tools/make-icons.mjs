// Draws the app icons (PNG) with no dependencies: a laptop outline with a cross-head screw on the dark
// workbench colour. Run once with `npm run icons`; the PNGs are committed in pwa/icons/.
//   icon-<n>.png          rounded square, transparent corners ("any" purpose)
//   icon-maskable-512.png full-bleed background, drawing inside the 80% safe zone ("maskable")
//   apple-touch-icon.png  180 px, full-bleed (iOS rounds it itself)
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'pwa/icons');

const BG = [0x18, 0x22, 0x29], ACCENT = [0x22, 0xa3, 0xab], AMBER = [0xe3, 0x9a, 0x2b], INK = [0x11, 0x18, 0x1d];

// signed distances, unit square coordinates (0..1), negative inside
const box = (x, y, cx, cy, hw, hh, r = 0) => {
  const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
const circle = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) - r;

/** Layers of the drawing, each [colour, sdf(x,y)] in the drawing's own 0..1 frame. */
const drawing = [
  // screen bezel (outline) and lid
  [ACCENT, (x, y) => Math.abs(box(x, y, 0.5, 0.43, 0.25, 0.17, 0.035)) - 0.028],
  // base / keyboard deck
  [ACCENT, (x, y) => box(x, y, 0.5, 0.685, 0.33, 0.035, 0.03)],
  // cross-head screw on the screen
  [AMBER, (x, y) => circle(x, y, 0.5, 0.43, 0.085)],
  [INK, (x, y) => Math.min(box(x, y, 0.5, 0.43, 0.052, 0.013, 0.004), box(x, y, 0.5, 0.43, 0.013, 0.052, 0.004))],
];

function render(size, { fullBleed, scale }) {
  const px = new Uint8Array(size * size * 4);
  const aa = (d) => Math.min(1, Math.max(0, 0.5 - d * size)); // coverage from a distance in unit space
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5) / size, y = (j + 0.5) / size;
      const bgCov = fullBleed ? 1 : aa(box(x, y, 0.5, 0.5, 0.5, 0.5, 0.22));
      let r = BG[0], g = BG[1], b = BG[2];
      // drawing frame scaled about the centre
      const dx = (x - 0.5) / scale + 0.5, dy = (y - 0.5) / scale + 0.5;
      for (const [col, sdf] of drawing) {
        const c = aa(sdf(dx, dy) * scale);
        r += (col[0] - r) * c; g += (col[1] - g) * c; b += (col[2] - b) * c;
      }
      const o = (j * size + i) * 4;
      px[o] = Math.round(r); px[o + 1] = Math.round(g); px[o + 2] = Math.round(b); px[o + 3] = Math.round(255 * bgCov);
    }
  }
  return png(size, size, px);
}

// ---- minimal PNG encoder (RGBA, 8-bit) ----
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const v of buf) c = CRC[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(w, h, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync(outDir, { recursive: true });
const files = [
  ['icon-32.png', 32, { fullBleed: false, scale: 1.12 }],
  ['icon-192.png', 192, { fullBleed: false, scale: 1 }],
  ['icon-512.png', 512, { fullBleed: false, scale: 1 }],
  ['icon-maskable-512.png', 512, { fullBleed: true, scale: 0.78 }],
  ['apple-touch-icon.png', 180, { fullBleed: true, scale: 0.9 }],
];
for (const [name, size, opts] of files) {
  writeFileSync(resolve(outDir, name), render(size, opts));
  console.log(`pwa/icons/${name}`);
}
