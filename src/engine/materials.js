// Shared PBR materials and canvas-generated textures (no external image assets → no licensing issues).
import * as THREE from 'three';

const std = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

// Fine directional variation for brushed metals, isotropic grain for molded plastic.
export function finishMaterials() {
  if (MAT.copper.roughnessMap) return;
  for (const [brushed, materials] of [
    [true, [MAT.copper, MAT.steel, MAT.aluminium, MAT.shield, MAT.gold, MAT.portMetal, MAT.steelDark]],
    [false, [MAT.deck, MAT.shell, MAT.batteryBody, MAT.plasticBlack]]
  ]) {
    const texture = canvasTexture(brushed?2048:1024, 1024, (ctx, w, h) => {
      const image = ctx.createImageData(w,h);
      let seed = 21;
      const noise = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) >>> 24) / 255;
      for (let y=0; y<h; y++) {
        const stripe = brushed ? noise()*0.7 : 0;
        for (let x=0; x<w; x++) {
          const i = (y*w+x)*4;
          image.data[i] = image.data[i+1] = 165 + 90*(stripe + noise()*(brushed ? 0.3 : 1));
          image.data[i+3] = 255;
        }
      }
      ctx.putImageData(image,0,0);
    }, { srgb:false });
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    for(const material of materials){
      material.roughnessMap=texture;
      if(brushed){
        material.bumpMap=texture;material.bumpScale=.026;material.envMapIntensity=1.28;
      }
    }
  }
}

export const MAT = {
  shell: std(0x262d3a, 0.48, 0.35),        // chassis (dark blue-black magnesium/plastic look)
  shellInner: std(0x1b1f26, 0.8, 0.1),
  deck: std(0x232936, 0.55, 0.3),
  keycap: std(0x14171c, 0.72, 0.0),
  keyWell: std(0x0c0e11, 0.9, 0.0),
  backplate: std(0x8d949b, 0.45, 0.8),
  glassPad: std(0x1d222c, 0.25, 0.2),
  bezel: std(0x0b0c0f, 0.6, 0.0),
  rubber: std(0x0d0e10, 0.95, 0.0),
  portDark: std(0x050607, 0.6, 0.2),
  portMetal: std(0xa9b0b6, 0.35, 0.9),
  portBlue: std(0x1c4f9c, 0.5, 0.1),
  pcb: std(0x16543f, 0.55, 0.1),
  pcbDark: std(0x0f3a2c, 0.6, 0.1),
  pcbBlue: std(0x18406b, 0.55, 0.1),
  chip: std(0x15171a, 0.45, 0.1),
  chipLabel: std(0x2a2d33, 0.5, 0.1),
  die: std(0x6f7a86, 0.18, 0.9),
  gold: std(0xd3a84b, 0.3, 1.0),
  copper: std(0xd58a57, 0.28, 0.85),
  aluminium: std(0xb9bfc5, 0.38, 0.9),
  steel: std(0x8b9197, 0.3, 1.0),
  steelDark: std(0x3d4248, 0.4, 0.9),
  shield: std(0xc9ced2, 0.32, 0.95),
  plasticBlack: std(0x16181b, 0.6, 0.0),
  plasticGrey: std(0x4a4f56, 0.6, 0.0),
  socket: std(0x23262b, 0.55, 0.05),
  white: std(0xe9e6dc, 0.6, 0.0),
  beige: std(0xd8d0b8, 0.6, 0.0),
  batteryBody: std(0x121416, 0.5, 0.05),
  mylar: std(0x0a0a0b, 0.25, 0.3),
  wireRed: std(0xb3322b, 0.6, 0), wireBlack: std(0x15151a, 0.6, 0), wireWhite: std(0xdcdcdc, 0.6, 0),
  wireYellow: std(0xcfa52a, 0.6, 0), wireBlue: std(0x2b62b3, 0.6, 0), wireGrey: std(0x8a8d92, 0.6, 0),
  ribbon: std(0xc9b48a, 0.5, 0.1),
  ribbonBlue: std(0x2e5c9a, 0.5, 0.0),
  tape: std(0x1a1a1c, 0.35, 0.0),
  pasteOld: std(0x9a9c94, 0.95, 0.0),
  pasteFresh: std(0xd9dcdf, 0.7, 0.1),
  dust: std(0x7d766a, 1.0, 0.0),
  lens: std(0x101522, 0.1, 0.6),
  led: new THREE.MeshStandardMaterial({ color: 0x1a2a1c, emissive: 0x000000, roughness: 0.4 }),
  ledOn: new THREE.MeshStandardMaterial({ color: 0x7dffa6, emissive: 0x3cff7a, emissiveIntensity: 1.6, roughness: 0.4 }),
  ledAmber: new THREE.MeshStandardMaterial({ color: 0xffc46b, emissive: 0xff9a1f, emissiveIntensity: 1.6, roughness: 0.4 }),
  pick: std(0xe8792b, 0.55, 0.0),
  mat: std(0x2c4a52, 0.92, 0.0),
  tray: std(0x30363d, 0.55, 0.3),
};

export function canvasTexture(w, h, draw, { srgb = true, anisotropy = 8 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/** Printed label (stickers on RAM, SSD, battery…). lines: array of strings; first one is the title. */
export function labelMaterial(lines, { w = 512, h = 256, bg = '#e9e7e0', fg = '#15181c', accent = null, font = 'Segoe UI, Arial, sans-serif' } = {}) {
  const tex = canvasTexture(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (accent) { g.fillStyle = accent; g.fillRect(0, 0, w, Math.round(h * 0.14)); }
    g.fillStyle = fg; g.textBaseline = 'top';
    const pad = Math.round(h * 0.09);
    let y = accent ? Math.round(h * 0.2) : pad;
    lines.forEach((line, i) => {
      let size = Math.round(h * (i === 0 ? 0.2 : 0.125));
      g.font = `${i === 0 ? 700 : 500} ${size}px ${font}`;
      while (g.measureText(line).width > w - pad * 2 && size > 8) { size -= 1; g.font = `${i === 0 ? 700 : 500} ${size}px ${font}`; }
      g.fillText(line, pad, y);
      y += Math.round(size * 1.28);
    });
  });
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, metalness: 0 });
}

/** Text printed directly on a dark surface (lid logo, silk-screen), transparent background. */
export function printMaterial(text, { w = 512, h = 128, color = '#aeb6c0', weight = 600, font = 'Segoe UI, Arial, sans-serif', spacing = 0 } = {}) {
  const tex = canvasTexture(w, h, (g) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = Math.round(h * 0.7);
    g.font = `${weight} ${size}px ${font}`;
    if (spacing) g.letterSpacing = `${spacing}px`;
    while (g.measureText(text).width > w * 0.94 && size > 8) { size -= 2; g.font = `${weight} ${size}px ${font}`; }
    g.fillText(text, w / 2, h / 2);
  });
  return new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, metalness: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
}

/** Ventilation grille / slots painted on the bottom cover. slots: [{x,z,w,d,count,dir}] in mm, cover size w×d. */
export function grilleMaterial(wMM, dMM, slots, base = '#262d3a') {
  const k = 4; // px per mm
  const tex = canvasTexture(Math.round(wMM * k), Math.round(dMM * k), (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = '#07090b';
    for (const s of slots) {
      const x0 = (s.x - s.w / 2 + wMM / 2) * k; const z0 = (s.z - s.d / 2 + dMM / 2) * k;
      const along = s.dir === 'x';
      const pitch = (along ? s.d : s.w) * k / s.count;
      for (let i = 0; i < s.count; i++) {
        if (along) roundRect(g, x0, z0 + i * pitch + pitch * 0.22, s.w * k, pitch * 0.56, pitch * 0.28);
        else roundRect(g, x0 + i * pitch + pitch * 0.22, z0, pitch * 0.56, s.d * k, pitch * 0.28);
      }
    }
  });
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.35 });
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); g.fill();
}

/** Anti-static mat with a faint 50 mm grid. */
export function matMaterial(sizeMM = 1600) {
  const tex = canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#ccd4de'; g.fillRect(0, 0, w, h);
    const img = g.getImageData(0, 0, w, h);
    let seed = 7;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const n = ((seed >>> 24) - 128) * 0.035;
      img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
    g.strokeStyle = 'rgba(103,129,158,0.16)'; g.lineWidth = 1.5;
    const cells = 4; const step = w / cells;
    for (let i = 0; i <= cells; i++) { g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, h); g.stroke(); g.beginPath(); g.moveTo(0, i * step); g.lineTo(w, i * step); g.stroke(); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(sizeMM / 200, sizeMM / 200);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.93, metalness: 0 });
}

/** Key legend atlas. keys: [{label, sub, aspect}] → returns { material, cell(i) → {u0,v0,u1,v1} }. */
export function keyAtlas(keys) {
  const cols = 16; const rows = Math.ceil((keys.length + 1) / cols);
  const cell = 128;
  const tex = canvasTexture(cols * cell, rows * cell, (g) => {
    g.fillStyle = '#14171c'; g.fillRect(0, 0, cols * cell, rows * cell);
    keys.forEach((key, idx) => {
      const i = idx + 1; // cell 0 stays blank (key sides)
      const cx = (i % cols) * cell; const cy = Math.floor(i / cols) * cell;
      g.save();
      g.translate(cx, cy);
      const grad = g.createLinearGradient(0, 0, 0, cell);
      grad.addColorStop(0, '#1b1f25'); grad.addColorStop(1, '#13161a');
      g.fillStyle = grad; g.fillRect(0, 0, cell, cell);
      g.scale(1 / key.aspect, 1); // legend is drawn un-stretched for wide keys
      const wide = cell * key.aspect;
      g.fillStyle = '#d5dae0'; g.textBaseline = 'middle';
      const label = key.label; const small = label.length > 1;
      let size = small ? 30 : 46;
      g.font = `600 ${size}px Segoe UI, Arial, sans-serif`;
      while (g.measureText(label).width > wide - 22 && size > 12) { size -= 2; g.font = `600 ${size}px Segoe UI, Arial, sans-serif`; }
      if (key.sub) {
        g.textAlign = 'left';
        g.fillText(label, 16, cell * 0.66);
        g.font = '500 28px Segoe UI, Arial, sans-serif'; g.fillStyle = '#9aa3ad';
        g.fillText(key.sub, 16, cell * 0.28);
      } else if (small) { g.textAlign = 'left'; g.fillText(label, 14, cell * 0.5); }
      else { g.textAlign = 'center'; g.fillText(label, wide / 2, cell * 0.52); }
      g.restore();
    });
  });
  const material = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0 });
  const cellUV = (idx) => {
    const i = idx + 1; const cx = i % cols; const cy = Math.floor(i / cols);
    const e = 0.012;
    return { u0: (cx + e) / cols, u1: (cx + 1 - e) / cols, v1: 1 - (cy + e) / rows, v0: 1 - (cy + 1 - e) / rows };
  };
  const blank = { u: 0.5 / cols, v: 1 - 0.5 / rows };
  return { material, cellUV, blank };
}

// Decorative PCB artwork. Board extrusions have world-unit UVs, modules use 0–1 box UVs.
const pcbMaps = new Map();
export function printedBoard(base, worldUV = false) {
  const key = base.uuid + worldUV;
  if (pcbMaps.has(key)) return pcbMaps.get(key);
  const mat = base.clone();
  const map = canvasTexture(1024, 1024, g => {
    g.scale(2,2);
    g.fillStyle = '#dedede';
    g.fillRect(0, 0, 512, 512);
    g.lineWidth = 2;
    for (let n = 0; n < 12; n++) {
      g.save();
      g.translate(8 + (n % 3) * 168, 10 + Math.floor(n / 3) * 126);
      if (n % 2) { g.translate(154, 112); g.rotate(Math.PI); }
      for (let i = 0; i < 7; i++) {
        const y = 6 + i * 8;
        const x = 38 + (n * 17 % 32) - i * 3;
        const end = 148 - i * 4;
        g.beginPath(); g.moveTo(8, y); g.lineTo(x, y);
        g.lineTo(x + 46, y + 46); g.lineTo(end, y + 46);
        g.strokeStyle = '#ffffff'; g.stroke();
        g.beginPath(); g.arc(end, y + 46, 2.5, 0, Math.PI * 2);
        g.strokeStyle = '#999999'; g.stroke();
      }
      g.restore();
    }
  });
  if (worldUV) { map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.setScalar(1 / 64); }
  mat.map = map;
  mat.roughness = 0.43;
  pcbMaps.set(key, mat);
  return mat;
}
