// Procedural geometry builders. Every builder returns a THREE.Group authored around its own
// origin in millimetres. Internal parts are authored in the "service" orientation (Y up =
// towards the technician when the laptop lies upside-down). Positions/sizes come from model data.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MAT, printedBoard, labelMaterial, printMaterial, grilleMaterial, keyAtlas } from './materials.js';

// ---------- primitives ----------
const shadow = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
export function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = shadow(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));
  m.position.set(x, y, z);
  return m;
}
export function rbox(w, h, d, r, mat, x = 0, y = 0, z = 0) {
  const m = shadow(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat));
  m.position.set(x, y, z);
  return m;
}
export function cyl(r, h, mat, x = 0, y = 0, z = 0, seg = 24) {
  const m = shadow(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat));
  m.position.set(x, y, z);
  return m;
}
/** Rounded rectangle in the XZ plane (shape Y = -Z so that extrusions land where expected). */
export function rrPath(target, w, d, r, cx = 0, cz = 0) {
  const x0 = cx - w / 2; const x1 = cx + w / 2; const y0 = -cz - d / 2; const y1 = -cz + d / 2;
  r = Math.min(r, w / 2, d / 2);
  target.moveTo(x0 + r, y0); target.lineTo(x1 - r, y0); target.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  target.lineTo(x1, y1 - r); target.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  target.lineTo(x0 + r, y1); target.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  target.lineTo(x0, y0 + r); target.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return target;
}
export const rrShape = (w, d, r, cx = 0, cz = 0) => rrPath(new THREE.Shape(), w, d, r, cx, cz);
export const rrHole = (w, d, r, cx = 0, cz = 0) => rrPath(new THREE.Path(), w, d, r, cx, cz);
export function polyShape(points) { // points: [[x,z],...]
  const s = new THREE.Shape();
  points.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  s.closePath();
  return s;
}
/** Extrude a shape authored in XZ so it lies flat with thickness h upwards from y. */
export function flat(shape, h, mat, y = 0, curveSegments = 10) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments });
  g.rotateX(-Math.PI / 2);
  const m = shadow(new THREE.Mesh(g, mat));
  m.position.y = y;
  return m;
}
function plane(w, d, mat, x, y, z, up = true) { // horizontal textured plane
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = up ? -Math.PI / 2 : Math.PI / 2;
  m.position.set(x, y, z);
  m.receiveShadow = true;
  return m;
}
function tube(points, radius, mat, seg = 6) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.25);
  return shadow(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, points.length * 8), radius, seg, false), mat));
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function pointInPoly(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i]; const [xj, zj] = pts[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
const group = (...children) => { const g = new THREE.Group(); children.forEach((c) => c && g.add(c)); return g; };

// ---------- fasteners ----------
function screw(geo) {
  const r = (geo.head ?? 4.4) / 2; const len = geo.len ?? 4;
  const head = cyl(r, 0.9, geo.black ? MAT.steelDark : MAT.steel, 0, -0.45, 0, 20);
  const shaft = cyl(r * 0.42, len, MAT.steelDark, 0, -0.9 - len / 2, 0, 10);
  const a = box(r * 1.25, 0.12, r * 0.24, MAT.rubber, 0, 0.02, 0);
  const b = box(r * 0.24, 0.12, r * 1.25, MAT.rubber, 0, 0.02, 0);
  a.castShadow = b.castShadow = false;
  const turns = Math.min(14,Math.max(3,Math.round(len/0.6)));
  const path = Array.from({length:turns*8+1},(_,i)=>{
    const angle=i*Math.PI/4;
    return new THREE.Vector3(Math.cos(angle)*r*.426,-.92-len*.96*i/(turns*8),Math.sin(angle)*r*.426);
  });
  const thread = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),turns*8,.065,4,false),MAT.steel);
  return group(head, shaft, thread, a, b);
}

// Exposed pads are instanced to keep draw calls independent of the pin count.
// Mechanical spacing and die markings are illustrative, not a wiring diagram.
function pads(points,w,h,d,mat=MAT.gold){
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(w,h,d),mat,points.length);
  points.forEach(([x,y,z],i)=>mesh.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,y,z)));
  return mesh;
}

function packageDetail(group,x,z,w,d,y,legend){
  const marks=[];
  for(let i=0;i<8;i++)for(const side of [-1,1]) marks.push([x+side*(w/2+.17),y+.09,z+d*(i-3.5)/10]);
  group.add(pads(marks,.35,.16,.3,MAT.steel),plane(w*.78,d*.23,printMaterial(legend),x,y+1.22,z));
}

// ---------- modules ----------
function sodimm(geo, ctx) {
  // origin: centre of the contact edge; module extends towards +Z (latch side)
  const w = 69.6; const d = 30; const item = ctx.item;
  const g = group(box(w, 1.2, d, printedBoard(item?.form === 'ddr4-sodimm' || !item ? MAT.pcb : MAT.pcbBlue), 0, 0.6, d / 2));
  const chips = item?.chips ?? 4;
  for (let i = 0; i < chips; i++) g.add(rbox(Math.min(11.5,46/chips), 1.0, 13, .25, MAT.chip, -w / 2 + 10 + (i + 0.5) * ((w - 20) / chips) - 0, 1.7, 13));
  const n=item?.form==='ddr3-sodimm'?102:item?.form==='ddr5-sodimm'?131:130;
  const fingers=[];
  for(let i=0;i<n;i++){
    const x=-32.8+i*64/(n-1)+(i>=Math.round(n*.55)?1.6:0);
    fingers.push([x,1.23,1.5],[x,-.03,1.5]);
  }
  g.add(pads(fingers,46/n,.06,2.6));
  if(ctx.inspect)for(let i=0;i<chips;i++){
    const x=-w/2+10+(i+.5)*(w-20)/chips;
    g.add(plane(42/chips,1.6,printMaterial('DRAM '+(i+1)),x,2.21,13));
  }
  const lines = item ? [item.label, item.spec] : ['SO-DIMM'];
  g.add(plane(40, 9, labelMaterial(lines, { w: 512, h: 116 }), 0, 1.23, 24.5));
  return g;
}

function m2ssd(geo, ctx) {
  const item = ctx.item; const len = item?.lengthMM ?? 80; const w = 22;
  const g = group(box(w, 0.8, len, printedBoard(MAT.pcbDark), 0, 0.4, len / 2));
  const modules=len<48?[[16,14,15,'BGA']]:[[13,10,12,'CTRL'],[Math.min(len-14,38),14,16,'NAND']];
  if(len>=80)modules.push([60,14,14,'NAND']);
  for(const [z,width,depth,mark] of modules){
    g.add(rbox(width,1.2,depth,.22,MAT.chip,0,1.4,z));
    packageDetail(g,0,z,width,depth,.8,mark);
  }
  const fingers=[];
  for(let i=0;i<75;i++){
    if((i>=58&&i<66)||(item?.key==='B+M'&&i>=11&&i<19))continue;
    fingers.push([-9.25+i*.25,i%2 ? .84 : -.04,1.4]);
  }
  g.add(pads(fingers,.36,.06,2.4));
  const length=Math.min(52,len-16);
  const label=plane(length,19,labelMaterial(item?[item.label,item.spec]:['M.2'],{w:1024,h:384,accent:'#107872'}),0,2.06,len/2+2);
  label.rotation.z=Math.PI/2;
  label.name='Label';
  g.add(label);
  return g;
}

function m2card(geo, ctx) {
  // M.2 2230 WLAN card; origin at contact edge, extends +Z
  const item = ctx.item;
  const g = group(box(22, 0.8, 30, MAT.pcb, 0, 0.4, 15));
  g.add(box(17, 1.3, 17, MAT.shield, 0, 1.45, 13));
  g.add(plane(15.5, 15.5, labelMaterial(item ? [item.label, item.spec] : ['WLAN'], { w: 256, h: 256 }), 0, 2.11, 13));
  for (const x of [-5.5, 5.5]) { g.add(cyl(1.3, 0.9, MAT.gold, x, 1.25, 25.5, 12)); }
  for (let i = 0; i < 24; i++) { if (i === 5 || i === 6) continue; const c = box(0.5, 0.06, 2.2, MAT.gold, -9.4 + i * 0.82, 0.84, 1.3); c.castShadow = false; g.add(c); }
  return g;
}

// ---------- cooling ----------
function fan(geo) {
  const r = geo.r ?? 30; const h = geo.h ?? 5.5; const g = new THREE.Group();
  // housing: circle merged with an outlet duct towards geo.outlet (angle in service XZ, default far side -Z)
  const body = new THREE.Shape();
  body.absarc(0, 0, r, 0, Math.PI * 2, false);
  const floor = flat(body, 0.5, MAT.plasticBlack, 0, 32);
  const lidShape = new THREE.Shape(); lidShape.absarc(0, 0, r, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.62, 0, Math.PI * 2, true); lidShape.holes.push(hole);
  const top = flat(lidShape, 0.5, MAT.steelDark, h - 0.5, 32);
  const wall = shadow(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h - 1, 40, 1, true, 0, Math.PI * 1.55), MAT.plasticBlack));
  wall.material = MAT.plasticBlack; wall.position.y = h / 2; wall.rotation.y = (geo.outletAngle ?? 0) + Math.PI * 0.72;
  const wallIn = wall.clone(); wallIn.material = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.6, side: THREE.BackSide });
  g.add(floor, top, wall, wallIn);
  const rotor = new THREE.Group(); rotor.position.y = 0.6;
  rotor.add(cyl(r * 0.3, h - 1.4, MAT.plasticBlack, 0, (h - 1.4) / 2, 0, 24));
  rotor.add(plane(r * 0.42, r * 0.42, labelMaterial(['DC 5V', 'BRUSHLESS'], { w: 128, h: 128, bg: '#c9ccd0' }), 0, h - 1.38, 0));
  const blades = 31;
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2;
    const blade = box(r * 0.56, h - 2.2, 0.45, MAT.plasticGrey, 0, 0, 0);
    blade.castShadow = false;
    const holder = new THREE.Group(); holder.rotation.y = a;
    blade.position.set(r * 0.6, (h - 1.6) / 2, 0); blade.rotation.y = 0.55;
    holder.add(blade); rotor.add(holder);
  }
  g.add(rotor);
  g.userData.rotor = rotor;
  for (const [x, z] of geo.ears || []) { const e = cyl(3.4, 0.6, MAT.plasticBlack, x, 0.3, z, 16); g.add(e); }
  const dust = cyl(r * 0.6, 0.25, MAT.dust, 0, h - 0.2, 0, 24); dust.visible = false; dust.castShadow = false;
  g.add(dust); g.userData.dust = dust;
  return g;
}

function heatsink(geo) {
  const g = new THREE.Group();
  const p = geo.plate; // {x,z,w,d}
  g.add(rbox(p.w, 1.0, p.d, 0.4, MAT.copper, p.x, 0.5, p.z));
  for (const arm of geo.arms || []) g.add(box(arm.w, 0.5, arm.d, MAT.steel, arm.x, 0.25, arm.z));
  for (const path of geo.pipes || []) {
    for (let i = 0; i < path.pts.length - 1; i++) {
      const [x0, z0] = path.pts[i]; const [x1, z1] = path.pts[i + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const ph = path.h ?? 2.2; // flat heat pipes (tablets) pass a lower height
      const seg = rbox(len + path.w * 0.5, ph, path.w, Math.min(1.0, ph / 2 - 0.05), MAT.copper, (x0 + x1) / 2, 0.9 + ph / 2, (z0 + z1) / 2);
      seg.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
      g.add(seg);
    }
  }
  const f = geo.fins;
  if (f) {
    const n = f.count ?? 40; const y0 = f.y0 ?? 0;
    g.add(box(f.w, 0.4, f.d, MAT.copper, f.x, y0 + f.h + 0.2, f.z));
    for (let i = 0; i < n; i++) {
      const fin = f.axis === 'z'
        ? box(f.w, f.h, 0.25, MAT.aluminium, f.x, y0 + f.h / 2, f.z - f.d / 2 + (i + 0.5) * (f.d / n))
        : box(0.25, f.h, f.d, MAT.aluminium, f.x - f.w / 2 + (i + 0.5) * (f.w / n), y0 + f.h / 2, f.z);
      fin.castShadow = false; g.add(fin);
    }
  }
  return g;
}

/** CPU package (soldered BGA) with its thermal paste layer; paste look follows the thermal state. */
function cpuPackage(geo,ctx) {
  const g = group(box(geo.w, 0.7, geo.d, MAT.pcbDark, 0, 0.35, 0));
  for (const die of geo.dies) g.add(box(die.w, 0.5, die.d, MAT.die, die.x, 0.95, die.z));
  const paste = new THREE.Group();
  for (const die of geo.dies) { const m = rbox(die.w + 1.6, 0.22, die.d + 1.6, 0.1, MAT.pasteOld, die.x, 1.3, die.z); m.castShadow = false; paste.add(m); }
  if(ctx.inspect){
    const contacts=[];
    for(let x=1;x<geo.w-1;x+=1.25)for(let z=1;z<geo.d-1;z+=1.25)
      if(x<geo.w*.28||x>geo.w*.72||z<geo.d*.28||z>geo.d*.72)contacts.push([x-geo.w/2,-.08,z-geo.d/2]);
    if(contacts.length)g.add(pads(contacts,.64,.16,.64));
    paste.name='Label';
  }
  g.add(paste); g.userData.paste = paste;
  return g;
}

// ---------- power / audio ----------
function battery(geo, ctx) {
  // several glued packs wired as one battery (MacBook Pro 16"): each pack is a box at (x, z); label on the first
  if (geo.packs) {
    const g = new THREE.Group();
    geo.packs.forEach((p, i) => {
      g.add(rbox(p.w, geo.h, p.d, 1.2, MAT.batteryBody, p.x, geo.h / 2, p.z));
      if (i === 0 && geo.label) g.add(plane(Math.min(90, p.w * 0.8), Math.min(30, p.d * 0.6), labelMaterial(geo.label, { w: 600, h: 200 }), p.x, geo.h + 0.06, p.z));
    });
    return g;
  }
  const { w, d, h } = geo; const item = ctx.item;
  const g = group(rbox(w, h, d, 1.2, MAT.batteryBody, 0, h / 2, 0));
  const cells = geo.cells ?? 4;
  for (let i = 1; i < cells; i++) { const s = box(0.6, 0.1, d - 6, MAT.plasticGrey, -w / 2 + (i * w) / cells, h + 0.03, 0); s.castShadow = false; g.add(s); }
  const lines = geo.label || (item ? [item.label, item.spec] : ['Li-ion']);
  g.add(plane(Math.min(120, w * 0.45), Math.min(40, d * 0.6), labelMaterial(lines, { w: 600, h: 200 }), 0, h + 0.06, 0));
  for (const [x, z] of geo.tabs || []) g.add(cyl(3.6, 0.8, MAT.plasticBlack, x, 0.4, z, 16));
  return g;
}

function speaker(geo) {
  const { w, d, h } = geo;
  const g = group(rbox(w, h, d, 1, MAT.plasticBlack, 0, h / 2, 0));
  const cone = cyl(Math.min(w, d) * 0.36, 0.5, MAT.steelDark, 0, h + 0.15, 0, 24);
  cone.scale.set(w > d ? 1.6 : 1, 1, w > d ? 1 : 1.6);
  g.add(cone);
  return g;
}

function coinCell(geo) {
  const g = group(cyl(10, 3.2, MAT.wireYellow, 0, 1.6, 0, 28));
  g.add(cyl(8.6, 0.2, MAT.steel, 0, 3.3, 0, 28));
  return g;
}

/** Wired plug (battery, fan, speaker, RTC…). Origin at the plug; wires run to geo.to (relative). */
function plug(geo) {
  const w = geo.w ?? 9; const d = geo.d ?? 4; const h = geo.h ?? 2.4;
  const g = group(box(w, h, d, geo.color === 'black' ? MAT.plasticBlack : MAT.white, 0, h / 2, 0));
  const colors = (geo.wires || ['red', 'black']).map((c) => ({ red: MAT.wireRed, black: MAT.wireBlack, white: MAT.wireWhite, yellow: MAT.wireYellow, blue: MAT.wireBlue, grey: MAT.wireGrey }[c]));
  const [tx, ty, tz] = geo.to; const n = colors.length;
  const leads=[];
  colors.forEach((mat, i) => {
    const off = (i - (n - 1) / 2) * Math.min(0.9, (w - 2) / n);
    const alongX=geo.exit==='x';
    g.add(box(alongX?1:.43,.38,alongX ? .43 : 1,MAT.gold,alongX?-Math.sign(tx||1)*w/2:off,h*.53,alongX?off:-Math.sign(tz||1)*d/2));
    const dir = geo.exit === 'x' ? [1, 0] : [0, 1];
    const sx = dir[1] ? off : Math.sign(tx || 1) * w / 2; const sz = dir[1] ? Math.sign(tz || 1) * d / 2 : off;
    const wire=tube([[sx, h / 2, sz], [sx + (tx - sx) * 0.3, h / 2 + 0.6, sz + (tz - sz) * 0.3], [tx + off * 0.5, ty + 0.8, tz - (tz - sz) * 0.25], [tx + off * 0.5, ty, tz]], 0.42, mat);
    g.add(wire);
    const attr=wire.geometry.attributes.position;
    leads.push({attr,rest:attr.array.slice(),sx,sz});
  });
  g.userData.flex=(k,delta)=>{
    const arc=Math.sin(k*Math.PI);
    for(const {attr,rest,sx,sz} of leads){
      const len=Math.hypot(tx-sx,tz-sz)||1;
      for(let j=0;j<attr.count;j++){
        const [x,y,z]=[rest[j*3],rest[j*3+1],rest[j*3+2]];
        const f=Math.min(1,Math.hypot(x-sx,z-sz)/len);
        attr.setXYZ(j,x+delta.x*f*arc,y+(delta.y*f+Math.sin(f*Math.PI)*1.25)*arc,z+delta.z*f*arc);
      }
      attr.needsUpdate=true;
    }
  };
  return g;
}

/** Flat flex cable with a stiffener tab at the connector end. Origin at the connector; runs to geo.to. */
function ribbon(geo) {
  const w = geo.w ?? 12; const [tx, , tz] = geo.to; const len = Math.hypot(tx, tz);
  const g = new THREE.Group();
  const strip = shadow(new THREE.Mesh(new THREE.BoxGeometry(w,.15,len,1,1,16),geo.blue ? MAT.ribbonBlue : MAT.ribbon));
  strip.position.set(0,.5,len/2);
  const positions=strip.geometry.attributes.position;
  const rest=positions.array.slice();
  g.userData.flex=(k,delta)=>{
    const arc=Math.sin(k*Math.PI);
    const local=delta.applyAxisAngle(THREE.Object3D.DEFAULT_UP,-Math.atan2(tx,tz));
    for(let i=0;i<positions.count;i++){
      const f=rest[3*i+2]/len+.5;
      positions.setXYZ(i,rest[3*i]+local.x*f*arc,rest[3*i+1]+Math.sin(f*Math.PI)*arc*Math.min(len*.12,4),rest[3*i+2]+local.z*f*arc);
    }
    positions.needsUpdate=true;
    strip.geometry.computeVertexNormals();
  };
  const tab = box(w + 1, 0.4, 4, MAT.ribbonBlue, 0, 0.55, 2);
  const inner = group(strip, tab);
  inner.rotation.y = Math.atan2(tx, tz);
  g.add(inner);
  return g;
}

/** Coaxial antenna lead. Origin at the far (fixed) end; the u.FL tip sits at geo.tip. */
function antenna(geo) {
  const mat = geo.color === 'white' ? MAT.wireWhite : geo.color === 'grey' ? MAT.wireGrey : MAT.wireBlack;
  const pts = geo.path.map(([x, z]) => [x, 1.4, z]);
  const tip = geo.path[geo.path.length - 1];
  pts[pts.length - 1][1] = geo.tipY ?? 2.4;
  const g = group(tube(pts, 0.55, mat));
  g.add(cyl(1.5, 1.0, MAT.gold, tip[0], (geo.tipY ?? 2.4), tip[1], 12));
  return g;
}

function fanPair(geo) {
  const g = new THREE.Group(); const rotors = []; const dusts = [];
  for (const u of geo.units) {
    const f = fan({ r: geo.r, h: geo.h });
    f.position.set(u.x, 0, u.z); g.add(f); rotors.push(f.userData.rotor); dusts.push(f.userData.dust);
  }
  const [a, b] = geo.units;
  g.add(box(Math.abs(b.x - a.x), 0.5, 14, MAT.plasticBlack, (a.x + b.x) / 2, 0.25, (a.z + b.z) / 2));
  for (const [x, z] of geo.ears || []) g.add(cyl(3.6, 1.0, MAT.plasticBlack, x, 0.5, z, 16));
  g.userData.rotors = rotors; g.userData.dusts = dusts;
  return g;
}

function speakerSet(geo) {
  const g = new THREE.Group(); const { w, d, h } = geo;
  for (const u of geo.units) { const s = speaker({ w, d, h }); s.position.set(u.x, 0, u.z); g.add(s); }
  const [a, b] = geo.units; const zf = a.z + d / 2 + 1.5;
  const pts = [[a.x + w / 2, h / 2, a.z], [a.x + w / 2 + 6, 1, zf], [0, 1, zf], [b.x - w / 2 - 6, 1, zf], [b.x - w / 2, h / 2, b.z]];
  g.add(tube(pts, 0.5, MAT.wireRed), tube(pts.map(([x, y, z]) => [x, y, z + 1]), 0.5, MAT.wireBlack));
  if (geo.lead) g.add(tube([[b.x - w / 2, h / 2, b.z - 6], [b.x - w / 2 - 8, 1.5, b.z - d / 2 - 8], [geo.lead[0] + 6, 2.5, geo.lead[1] + 30], [geo.lead[0], 3.2, geo.lead[1]]], 0.5, MAT.wireWhite));
  return g;
}

// ---------- boards ----------
function board(geo) {
  const g = new THREE.Group();
  const mat = printedBoard(geo.color === 'blue' ? MAT.pcbBlue : MAT.pcb, true);
  g.add(flat(polyShape(geo.outline), 1.0, mat, 0));
  const feats = geo.features || [];
  const matFor = { chip: MAT.chip, socket: MAT.socket, conn: MAT.white, connBlack: MAT.plasticBlack, shield: MAT.shield, coil: MAT.plasticGrey, metal: MAT.steel, gold: MAT.gold, port: MAT.portMetal };
  for (const f of feats) {
    const m = box(f.w, f.h, f.d, matFor[f.type] || MAT.chip, f.x, 1.0 + f.h / 2, f.z);
    if (f.sub) m.userData.sub = f.sub;
    g.add(m);
  }
  // deterministic SMD scatter (purely decorative, marked as such in the docs)
  const rand = rng(geo.seed ?? 42);
  const xs = geo.outline.map((p) => p[0]); const zs = geo.outline.map((p) => p[1]);
  const [minX, maxX, minZ, maxZ] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const keep = [...feats, ...(geo.keepouts || [])];
  const smd = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.2 }), geo.smd ?? 260);
  const dummy = new THREE.Object3D(); const palette = [0x1a1c1f, 0x1a1c1f, 0xb59a6a, 0x8a6a48, 0x2b2e33, 0xc9ced2];
  let n = 0; let guard = 0;
  while (n < smd.count && guard++ < 8000) {
    const x = minX + rand() * (maxX - minX); const z = minZ + rand() * (maxZ - minZ);
    if (!pointInPoly(x, z, geo.outline)) continue;
    if (keep.some((f) => Math.abs(x - f.x) < f.w / 2 + 1.6 && Math.abs(z - f.z) < f.d / 2 + 1.6)) continue;
    const big = rand() < 0.12; const w = big ? 3 + rand() * 4 : 0.8 + rand() * 1.4; const d = big ? 3 + rand() * 4 : 0.6 + rand() * 1.0;
    dummy.position.set(x, 1.0 + (big ? 0.5 : 0.25), z); dummy.scale.set(w, big ? 1.0 : 0.5, d); dummy.rotation.y = rand() < 0.5 ? 0 : Math.PI / 2; dummy.updateMatrix();
    smd.setMatrixAt(n, dummy.matrix); smd.setColorAt(n, new THREE.Color(big ? 0x1a1c1f : palette[Math.floor(rand() * palette.length)])); n++;
  }
  smd.count = n; smd.receiveShadow = true;
  g.add(smd);
  return g;
}

// ---------- enclosure ----------
function bottomCover(geo, ctx) {
  // service orientation: outer face up. local y=0 is the inner face of the plate.
  const ch = ctx.model.geometry.chassis; const { w, d, r } = ch; const t = geo.t; const lip = geo.lip; const shellMat = bodyMat(ch);
  const g = new THREE.Group();
  const plate = flat(rrShape(w, d, r), t, shellMat, 0, 12);
  g.add(plate);
  const ring = rrShape(w, d, r); ring.holes.push(rrHole(w - 3, d - 3, r - 1.5));
  g.add(flat(ring, lip, shellMat, -lip, 12));
  if (geo.vents?.length || !ch.uniform) g.add(plane(w - 2 * r, d - 2 * r, grilleMaterial(w - 2 * r, d - 2 * r, geo.vents || []), 0, t + 0.02, 0));
  for (const f of geo.feet || []) g.add(rbox(f.w, f.h, f.d, Math.min(f.h, 0.7), MAT.rubber, f.x, t + f.h / 2, f.z));
  for (const lbl of geo.labels || []) g.add(plane(lbl.w, lbl.d, labelMaterial(lbl.lines, { w: 512, h: Math.round(512 * lbl.d / lbl.w), bg: '#2a303a', fg: '#aeb6c0' }), lbl.x, t + 0.04, lbl.z));
  // inner face: shielding foil look
  const inner = plane(w - 8, d - 8, MAT.shellInner, 0, -0.02, 0, false);
  g.add(inner);
  return g;
}

const PORT_SIZES = { surface: [14, 2.4], usbc: [8.6, 2.8], usba: [13, 5.4], hdmi: [14.5, 5], rj45: [15.5, 7.6], audio: [5.2, 5.2], dc: [6.6, 6.6], microsd: [12, 1.6], lock: [7, 3.2], smartcard: [56, 1.8], sim: [14, 1.6], vent: [40, 5], vga: [16, 6.5], dp: [16, 5], sd: [25, 2.4], expresscard: [56, 5] };
function portMesh(port, wallX, yMid, outward) {
  const [len, hgt] = PORT_SIZES[port.type] || [8, 3];
  const g = new THREE.Group();
  const round = port.type === 'audio' || port.type === 'dc';
  const dark = round ? cyl(hgt / 2, 0.5, MAT.portDark, 0, 0, 0, 20) : rbox(0.5, hgt, len, port.type === 'usbc' ? 1.3 : 0.5, MAT.portDark, 0, 0, 0);
  if (round) dark.rotation.z = Math.PI / 2;
  g.add(dark);
  if (port.type === 'usba') g.add(box(0.2, 1.4, len - 3, port.blue ? MAT.portBlue : MAT.plasticBlack, outward * 0.2, -0.6, 0));
  if (port.type === 'usbc') g.add(rbox(0.2, 0.8, len - 3, 0.35, MAT.plasticGrey, outward * 0.2, 0, 0));
  if (port.type === 'hdmi') g.add(box(0.2, 1.2, len - 4, MAT.plasticBlack, outward * 0.2, 0.3, 0));
  if (port.type === 'rj45') g.add(box(0.2, 3, len - 5, MAT.portMetal, outward * 0.2, -1.2, 0));
  if (port.type === 'dc') { const pin = cyl(0.8, 0.6, MAT.portMetal, outward * 0.2, 0, 0, 10); pin.rotation.z = Math.PI / 2; g.add(pin); }
  g.children.forEach((m) => { m.castShadow = false; });
  g.position.set(wallX + outward * 0.12, yMid + (port.dy || 0), port.z);
  g.userData.sub = `port:${port.id}`;
  return g;
}

function topCover(geo, ctx) {
  // device ("top") frame: y=0 desk, deck top at baseH. This is the frame everything mounts to.
  const { chassis: ch, keyboard: kb, touchpad: tp, ports } = ctx.model.geometry;
  const { w, d, r, baseH, wallBottom, deckT, ceilingY } = ch;
  const g = new THREE.Group();
  // deck with keyboard well and touchpad opening
  const deck = rrShape(w, d, r);
  deck.holes.push(rrHole(kb.well.w, kb.well.d, 2, kb.well.x, kb.well.z));
  deck.holes.push(rrHole(tp.w, tp.d, 2.5, tp.x, tp.z));
  g.add(flat(deck, deckT, MAT.deck, baseH - deckT, 12));
  // perimeter wall
  const wall = rrShape(w, d, r); wall.holes.push(rrHole(w - 3.2, d - 3.2, r - 1.6));
  g.add(flat(wall, baseH - deckT - wallBottom, bodyMat(ch), wallBottom, 12));
  // keyboard: backplate (visible from inside) + well floor + keys. A frame whose keyboard is a separate part
  // (ThinkPad: it lifts out from above) leaves the well open instead.
  if (!geo.noKeys) {
    g.add(box(kb.well.w + 6, 0.5, kb.well.d + 6, MAT.backplate, kb.well.x, ceilingY + 0.25, kb.well.z));
    g.add(box(kb.well.w, 0.4, kb.well.d, MAT.keyWell, kb.well.x, ceilingY + 0.7, kb.well.z));
    const keys = buildKeys(g, kb, baseH - 0.25);
    g.add(keys); g.userData.keys = keys;
  }
  // ports in the side walls
  const yMid = (wallBottom + baseH - deckT) / 2 + 0.3;
  for (const port of ports) g.add(portMesh(port, port.side === 'left' ? -w / 2 : w / 2, yMid, port.side === 'left' ? -1 : 1));
  // palm-rest inner ribs (visible once the battery is out)
  for (const rib of geo.ribs || []) g.add(box(rib.w, rib.h, rib.d, MAT.shellInner, rib.x, baseH - deckT - rib.h / 2, rib.z));
  for (const st of geo.status || []) { const m = box(st.w, 0.1, st.d, MAT.led, st.x, baseH + 0.03, st.z); m.castShadow = false; g.add(m); }
  for (const lbl of geo.prints || []) { const pm = plane(lbl.w, lbl.d, printMaterial(lbl.text, { w: 512, h: Math.round(512 * lbl.d / lbl.w), color: lbl.color || '#8f98a3' }), lbl.x, baseH + 0.03, lbl.z); g.add(pm); }
  return g;
}

const tint = (hex, rough = 0.5, metal = 0.3) => new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });
// unibody enclosures (chassis.uniform): the lower case and the lid take the chassis colour too
const bodyMat = (ch) => (ch.uniform && ch.color != null ? tint(ch.color, ch.rough ?? 0.42, ch.metal ?? 0.6) : MAT.shell);

/** Lower enclosure ("bucket") of a laptop serviced from the top: floor + walls + side ports. Device frame. */
function bucket(geo, ctx) {
  const { chassis: ch, ports } = ctx.model.geometry; const { w, d, r } = ch;
  const shellMat = ch.color != null ? tint(ch.color, ch.rough ?? 0.42, ch.metal ?? 0.6) : MAT.shell;
  const g = new THREE.Group();
  const y0 = geo.floorY; const top = geo.wallTop;
  // floor, optionally with openings (a service door or a battery bay closes them from below)
  const floor = rrShape(w, d, r);
  for (const o of geo.openings || []) floor.holes.push(rrHole(o.w, o.d, o.r ?? 2, o.x, o.z));
  g.add(flat(floor, geo.floorT, shellMat, y0, 14));
  const wall = rrShape(w, d, r); wall.holes.push(rrHole(w - 2 * geo.wallT, d - 2 * geo.wallT, r - geo.wallT));
  g.add(flat(wall, top - y0, shellMat, y0, 14));
  if (!geo.openings) g.add(plane(w - 2 * r, d - 2 * r, MAT.shellInner, 0, y0 + geo.floorT + 0.02, 0));
  for (const v of geo.vents || []) g.add(plane(v.w, v.d, grilleMaterial(v.w, v.d, [{ x: 0, z: 0, w: v.w, d: v.d, count: v.count }]), v.x, y0 - 0.03, v.z, false));
  for (const lbl of geo.labels || []) { const p = plane(lbl.w, lbl.d, printMaterial(lbl.text, { w: 512, h: Math.round(512 * lbl.d / lbl.w), color: '#7d858e' }), lbl.x, y0 - 0.04, lbl.z, false); g.add(p); }
  for (const rib of geo.ribs || []) g.add(box(rib.w, rib.h, rib.d, MAT.shellInner, rib.x, y0 + geo.floorT + rib.h / 2, rib.z));
  const yMid = geo.portY;
  for (const port of ports) g.add(portMesh(port, port.side === 'left' ? -w / 2 : w / 2, yMid, port.side === 'left' ? -1 : 1));
  return g;
}

/** Removable keyboard deck (Surface "C-cover"): deck, keys, touchpad glass. Origin on its front edge so it can tilt up. */
function cCover(geo, ctx) {
  const { chassis: ch, keyboard: kb, touchpad: tp } = ctx.model.geometry; const { w, d, r } = ch;
  const zOff = -geo.pivotZ; const t = geo.t;
  const deckMat = ch.color != null ? tint(ch.color, ch.rough ?? 0.42, ch.metal ?? 0.6) : MAT.deck;
  const g = new THREE.Group();
  const deck = rrShape(w - 0.6, d - 0.6, r, 0, zOff);
  deck.holes.push(rrHole(kb.well.w, kb.well.d, 2, kb.well.x, kb.well.z + zOff));
  deck.holes.push(rrHole(tp.w, tp.d, 2.5, tp.x, tp.z + zOff));
  g.add(flat(deck, t, deckMat, 0, 12));
  if (!geo.noKeys) { // a top cover whose keyboard is a separate part (HP ProBook) leaves the well open
    g.add(box(kb.well.w + 4, 0.5, kb.well.d + 4, MAT.backplate, kb.well.x, -0.25, kb.well.z + zOff));
    g.add(box(kb.well.w, 0.3, kb.well.d, MAT.keyWell, kb.well.x, 0.15, kb.well.z + zOff));
    const keys = buildKeys(g, kb, t + (kb.keyRise ?? 0.3), zOff);
    g.add(keys); g.userData.keys = keys;
  }
  g.add(rbox(tp.w - 0.6, 0.8, tp.d - 0.6, 0.5, MAT.glassPad, tp.x, t - 0.4, tp.z + zOff));
  g.add(box(tp.w * 0.8, 0.6, tp.d * 0.6, MAT.pcb, tp.x, -0.5, tp.z + zOff));
  for (const m of geo.steels || []) g.add(box(m.w, 0.6, m.d, MAT.steel, m.x, -0.3, m.z + zOff));
  for (const p of geo.posts || []) g.add(cyl(1.2, 1.6, MAT.steel, p.x, -0.8, p.z + zOff, 10));
  return g;
}

/** Separate keyboard (backplate + keys) that fits the top cover's well. Origin on its FRONT edge so it can swing
 *  forward and rest upside down on the palm rest. */
function keyboardPanel(geo, ctx) {
  const { keyboard: kb } = ctx.model.geometry; const zOff = -geo.pivotZ;
  const g = new THREE.Group();
  g.add(box(kb.well.w - 1, geo.t, kb.well.d - 1, MAT.backplate, kb.well.x, geo.t / 2, kb.well.z + zOff));
  g.add(box(kb.well.w - 3, 0.3, kb.well.d - 3, MAT.keyWell, kb.well.x, geo.t + 0.15, kb.well.z + zOff));
  const keys = buildKeys(g, kb, geo.t + (kb.keyRise ?? 0.3) + (kb.keyH ?? 2.0), zOff);
  g.add(keys); g.userData.keys = keys;
  for (const tab of geo.tabs || []) g.add(box(tab.w, 0.5, 2.4, MAT.steel, tab.x, geo.t / 2, kb.well.z + zOff - kb.well.d / 2 - 0.6));
  return g;
}

/** Rubber foot (adhesive). Service frame: grows away from the bottom face. */
function foot(geo) {
  const g = group(rbox(geo.w, geo.h, geo.d, Math.min(geo.h, geo.w, geo.d) * 0.45, MAT.rubber, 0, geo.h / 2, 0));
  for (const p of geo.posts || []) g.add(cyl(0.9, 0.8, MAT.plasticBlack, p, -0.4, 0, 8));
  return g;
}

/** Suction cup used to lift a magnet-held deck; drawn where the technician applies it. */
function suction(geo) {
  const cup = cyl(geo.r, 1.6, new THREE.MeshStandardMaterial({ color: 0x9fb6c8, roughness: 0.35, transparent: true, opacity: 0.75 }), 0, 0.8, 0, 28);
  const g = group(cup, cyl(geo.r * 0.35, 6, MAT.plasticGrey, 0, 4.6, 0, 16), box(geo.r * 1.8, 2.4, 5, MAT.plasticGrey, 0, 8.6, 0));
  return g;
}

/** Keycaps (one textured mesh per key) for a keyboard layout; z values are shifted by zOff. The power key may carry an LED. */
function buildKeys(g, kb, keyTop, zOff = 0) {
  const flatKeys = [];
  kb.rows.forEach((row) => {
    let x = row.x ?? kb.x0;
    for (const key of row.keys) {
      const [label, units = 1, opts = {}] = key;
      const kw = units * kb.pitch - kb.gap; const kd = (row.h ?? kb.pitchZ) - kb.gap;
      if (label !== null) flatKeys.push({ label, sub: opts.sub, code: opts.code || label, x: x + (units * kb.pitch) / 2, z: row.z + zOff, w: kw, d: kd, aspect: kw / kd });
      x += units * kb.pitch;
    }
  });
  for (const extra of kb.extra || []) flatKeys.push({ ...extra, z: extra.z + zOff, aspect: extra.w / extra.d });
  const atlas = keyAtlas(flatKeys);
  const keyH = kb.keyH ?? 2.0;
  const keys = new THREE.Group();
  flatKeys.forEach((key, i) => {
    const geom = new THREE.BoxGeometry(key.w, keyH, key.d);
    const uv = geom.attributes.uv; const c = atlas.cellUV(i);
    for (let v = 0; v < uv.count; v++) {
      if (v >= 8 && v < 12) uv.setXY(v, c.u0 + uv.getX(v) * (c.u1 - c.u0), c.v0 + uv.getY(v) * (c.v1 - c.v0));
      else uv.setXY(v, atlas.blank.u, atlas.blank.v);
    }
    const m = new THREE.Mesh(geom, atlas.material);
    m.position.set(key.x, keyTop - keyH / 2, key.z);
    m.receiveShadow = true;
    m.userData.sub = `key:${key.code}`; m.userData.restY = m.position.y;
    keys.add(m);
    if (key.code === 'Power' && !kb.noLed) { const led = box(3, 0.1, 0.8, MAT.led, key.x, keyTop + 0.03, key.z + key.d / 2 - 1.4); led.castShadow = false; led.userData.sub = 'key:Power'; g.add(led); g.userData.powerLed = led; }
  });
  return keys;
}

function touchpad(geo, ctx) {
  // service orientation: the glass faces DOWN (-Y) through the deck opening; the bracket/PCB faces the technician.
  const tp = ctx.model.geometry.touchpad;
  const g = new THREE.Group();
  g.add(rbox(tp.w - 0.6, 1.2, tp.d - 0.6, 0.5, MAT.glassPad, 0, -geo.depth + 0.6, 0));
  g.add(box(tp.w + 8, 0.5, tp.d + 6, MAT.steel, 0, 0.25 - geo.depth + 1.2, 0));
  g.add(box(tp.w * 0.7, 0.6, tp.d * 0.55, MAT.pcb, 0, 0.8 - geo.depth + 1.2, 0));
  g.add(box(16, 1.2, 4, MAT.socket, geo.connX ?? 0, 1.6 - geo.depth + 1.2, -tp.d * 0.2));
  if (geo.buttons) for (const side of [-1, 1]) g.add(rbox(tp.w / 2 - 1, 1.2, geo.buttons - 0.6, 0.4, MAT.keycap, side * tp.w / 4, -geo.depth + 0.6, tp.d / 2 + geo.buttons / 2 + 0.4));
  return g;
}

function displayAssembly(geo, ctx) {
  // device frame; origin on the hinge axis. userData.lidPivot rotates (rotation.x = -angle).
  const { chassis: ch, lid } = ctx.model.geometry; const { w, d, r } = ch;
  const g = new THREE.Group();
  const pivot = new THREE.Group(); g.add(pivot); g.userData.lidPivot = pivot;
  const T = lid.t; const zc = d / 2 - lid.hingeInset; // lid centre relative to hinge axis (closed, lying towards +Z)
  const shellMat = bodyMat(ch);
  const shell = flat(rrShape(w, d, r, 0, zc), T * 0.55, shellMat, T * 0.45 - T / 2, 12);
  pivot.add(shell);
  const frame = rrShape(w, d, r, 0, zc); frame.holes.push(rrHole(lid.screen.w, lid.screen.h, 1, 0, zc + lid.screen.dz));
  pivot.add(flat(frame, T * 0.45, MAT.bezel, -T / 2, 12));
  const back = box(lid.screen.w + 2, 0.4, lid.screen.h + 2, MAT.mylar, 0, T * 0.45 - T / 2 - 0.2, zc + lid.screen.dz); back.castShadow = false;
  pivot.add(back);
  // non-glare panel: soft, weak reflections (physical material so the specular level can drop when lit)
  const screenMat = new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.5, metalness: 0, emissive: 0x000000, specularIntensity: 0.55 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(lid.screen.w, lid.screen.h), screenMat);
  screen.rotation.x = Math.PI / 2; screen.position.set(0, -T / 2 + 0.28, zc + lid.screen.dz);
  screen.userData.sub = 'screen';
  pivot.add(screen); g.userData.screen = screen;
  // webcam + shutter + mics in the top bezel (front edge when closed)
  const camZ = zc + d / 2 - lid.camInset;
  const cam = cyl(1.6, 0.2, MAT.lens, 0, -T / 2 - 0.02, camZ, 16); cam.userData.sub = 'webcam'; cam.castShadow = false; pivot.add(cam);
  for (const x of lid.mics || []) { const m = cyl(0.45, 0.2, MAT.portDark, x, -T / 2 - 0.02, camZ, 8); m.userData.sub = 'mic'; m.castShadow = false; pivot.add(m); }
  // No manufacturer logos are drawn (trademarks). A plain text marking can still be given as lid.logo { text, w, h, x, z }.
  if (lid.logo) { const lg = plane(lid.logo.w, lid.logo.h, printMaterial(lid.logo.text, { w: 512, h: Math.round(512 * lid.logo.h / lid.logo.w), color: '#9aa3ad', weight: 500 }), lid.logo.x, T / 2 + 0.03, zc + lid.logo.z); lg.rotation.z = Math.PI; pivot.add(lg); }
  if (lid.bezelLogo) { const p = plane(lid.bezelLogo.w, lid.bezelLogo.h, printMaterial(lid.bezelLogo.text, { w: 256, h: 64, color: '#6c7580', weight: 500 }), 0, -T / 2 - 0.03, zc - d / 2 + lid.bezelLogo.inset, false); pivot.add(p); }
  // hinge barrels (rotate with the lid) and base-side brackets (static)
  for (const hx of lid.hinges) {
    const barrel = cyl(T / 2 - 0.2, lid.hingeLen, shellMat, hx, 0, 0, 20); barrel.rotation.z = Math.PI / 2; pivot.add(barrel);
    const bracket = box(lid.hingeLen + 6, 0.8, 16, MAT.steel, hx, lid.bracketY, 9); g.add(bracket);
    const post = box(8, Math.abs(lid.bracketY) - 1, 5, MAT.steel, hx, lid.bracketY / 2, 2); g.add(post);
  }
  return g;
}

// ---------- tablets (Surface Pro) ----------
/**
 * Bonded touch display of a tablet. Device frame, origin on the display's TOP edge (far from the user), glass face
 * at local y = 0: the panel spans z ∈ [0, d] and y ∈ [-t, 0], so a negative rotation about X lifts the near edge
 * like a book cover while the flex cable at the top edge stays plugged in. userData.screen is the lit panel.
 */
function tabletDisplay(geo, ctx) {
  const { chassis: ch } = ctx.model.geometry; const { w, d, r } = ch; const t = geo.t;
  const g = new THREE.Group();
  g.add(flat(rrShape(w - 0.4, d - 0.4, r, 0, d / 2), t - 0.4, MAT.mylar, -t, 12));          // panel back + frame
  g.add(flat(rrShape(w - 0.4, d - 0.4, r, 0, d / 2), 0.4, MAT.bezel, -0.4, 12));             // cover glass (black border)
  const screenMat = new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.18, metalness: 0, emissive: 0x000000, specularIntensity: 0.7 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(geo.screen.w, geo.screen.h), screenMat);
  screen.rotation.x = -Math.PI / 2; screen.position.set(0, 0.02, d / 2 + (geo.screen.dz ?? 0));
  screen.userData.sub = 'screen'; g.add(screen); g.userData.screen = screen;
  const cam = cyl(1.4, 0.1, MAT.lens, 0, 0.03, geo.camInset, 16); cam.userData.sub = 'webcam'; cam.castShadow = false; g.add(cam);
  // the FPC tail that stays plugged into the board while the panel is lifted
  if (geo.fpc) g.add(box(geo.fpc.w, 0.2, geo.fpc.len, MAT.ribbon, geo.fpc.x, -t - 0.1, geo.fpc.z + geo.fpc.len / 2));
  return g;
}

/** Kickstand: thin plate hinged on its top edge. Service (back) frame; origin on the hinge line, plate towards +Z. */
function kickstand(geo, ctx) {
  const { chassis: ch } = ctx.model.geometry;
  const mat = ch.color != null ? tint(ch.color, ch.rough ?? 0.42, ch.metal ?? 0.6) : MAT.shell;
  const g = group(flat(rrShape(geo.w, geo.len, 3, 0, geo.len / 2), geo.t, mat, 0, 10));
  for (const x of geo.hinges) { const b = cyl(1.4, 14, MAT.steel, x, geo.t / 2, 0, 12); b.rotation.z = Math.PI / 2; g.add(b); }
  return g;
}

/** Thermal module of a fanned tablet: copper plate + heat pipe + fins + blower, one service part. */
function thermalModule(geo) {
  const g = heatsink(geo);
  const f = fan(geo.fan); f.position.set(geo.fan.x, geo.fan.y ?? 0, geo.fan.z); g.add(f);
  g.userData.rotors = [f.userData.rotor]; g.userData.dusts = [f.userData.dust];
  return g;
}

// ---------- bench props ----------
export function screwTray(w = 150, d = 100) {
  const g = new THREE.Group();
  const outer = rrShape(w, d, 8); outer.holes.push(rrHole(w - 6, d - 6, 6));
  g.add(flat(outer, 7, MAT.tray, 0)); g.add(flat(rrShape(w, d, 8), 1.2, MAT.tray, 0));
  return g;
}

export function chargerPlug(type) {
  // origin at the tip of the plug; plug body extends towards +X (pulled out direction for a right-side port)
  const g = new THREE.Group();
  if (type === 'surface') { // magnetic Surface Connect plug: thin flat tip, light body
    g.add(rbox(5, 2.2, 13, 0.9, MAT.portMetal, 2.4, 0, 0));
    g.add(rbox(18, 5, 20, 2.2, MAT.white, 13.5, 0, 0));
  } else if (type === 'usbc') {
    g.add(rbox(6.5, 2.4, 8.2, 1.1, MAT.portMetal, 3.2, 0, 0));
    g.add(rbox(20, 6.2, 12, 2.2, MAT.plasticBlack, 16, 0, 0));
  } else {
    const pin = cyl(2.75, 10, MAT.portMetal, 5, 0, 0, 16); pin.rotation.z = Math.PI / 2; g.add(pin);
    const body = cyl(5, 22, MAT.plasticBlack, 21, 0, 0, 20); body.rotation.z = Math.PI / 2; g.add(body);
  }
  g.add(tube([[26, 0, 0], [60, -1, 4], [110, -4, 30], [150, -5, 90], [170, -5, 180]], 1.9, MAT.plasticBlack, 8));
  return g;
}

/** 2.5-inch SATA drive in its bracket; origin at the centre of its underside. Label from the fitted item. */
function drive25(geo, ctx) {
  const item = ctx.item; const t = item?.heightMM ?? 7; const w = 69.85; const d = 100;
  const ssd = item?.kind === 'ssd';
  const g = group(rbox(w, t, d, 0.8, ssd ? MAT.shell : MAT.aluminium, 0, t / 2, 0));
  for (const sx of [-1, 1]) g.add(box(1.2, t + 1, d - 8, MAT.steel, sx * (w / 2 + 0.7), (t + 1) / 2, 0));
  g.add(plane(w * 0.7, d * 0.5, labelMaterial(item ? [item.label, item.spec] : ['2.5" SATA'], { w: 400, h: 300, bg: '#e9e7e0' }), 0, t + 0.04, -6));
  g.add(box(30, 3, 2, MAT.plasticBlack, geo.connX ?? -18, 3, d / 2 + 1));
  return g;
}

/** mSATA module (30 × 50.95 mm); origin at the contact edge, extends +Z. */
function msata(geo, ctx) {
  const item = ctx.item;
  const g = group(box(30, 0.8, 50.95, MAT.pcbDark, 0, 0.4, 25.5));
  g.add(box(12, 1.1, 14, MAT.chip, 0, 1.35, 15), box(14, 1.1, 16, MAT.chip, 0, 1.35, 35));
  g.add(plane(24, 12, labelMaterial(item ? [item.label, item.spec] : ['mSATA'], { w: 300, h: 150, bg: '#e9e7e0' }), 0, 1.95, 44));
  for (let i = 0; i < 26; i++) { if (i === 13) continue; const c = box(0.6, 0.06, 2.2, MAT.gold, -12.5 + i * 1.0, 0.84, 1.3); c.castShadow = false; g.add(c); }
  return g;
}

export const BUILDERS = { keyboardPanel, drive25, msata, bucket, cCover, foot, suction, screw, sodimm, m2ssd, m2card, fan, fanPair, speakerSet, heatsink, cpuPackage, battery, speaker, coinCell, plug, ribbon, antenna, board, bottomCover, topCover, touchpad, displayAssembly, tabletDisplay, kickstand, thermalModule,
  // opening pick (plectrum): the tool that releases the plastic latches of a cover
  plectrum: (geo) => group(flat(rrShape(geo.w, geo.d, Math.min(geo.w, geo.d) * 0.44, 0, 0), geo.h, MAT[geo.mat] || MAT.pick, 0, 14)),
  box: (geo) => group(rbox(geo.w, geo.h, geo.d, geo.r ?? 0.4, MAT[geo.mat] || MAT.plasticBlack, 0, geo.h / 2, 0)),
};

/** Build the 3D object for a part definition (optionally for the catalog item currently fitted to it). */
export function buildPart(part, ctx) {
  const builder = BUILDERS[part.geo?.type];
  if (!builder) throw new Error(`No geometry builder "${part.geo?.type}" for part ${part.id}`);
  const obj = builder(part.geo, ctx);
  obj.name = part.id;
  obj.userData.partId = part.id;
  return obj;
}
