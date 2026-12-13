import {guideArrow} from './guideArrow.js';
import { ambientPass } from './ambient.js';
// Repair Atlas — 3D workbench (Three.js). Renders one device model and reconciles the scene with the
// simulation state: every state change (action, undo, redo, reset, scenario) is animated from the
// difference between what is on screen and what the state says.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { cyl, buildPart, screwTray, chargerPlug } from './builders.js';
import { canvasTexture, MAT, matMaterial, finishMaterials } from './materials.js';
import { Tweens, smooth, easeOut, linear } from './tween.js';
import { INPLACE_KINDS } from '../core/sim.js';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const HOVER = { color: 0x1c8f96, intensity: 0.6 };
const GUIDE = { color: 0xd98a1f, intensity: 0.5 };   // "do this next": pulses
const SELECT = { color: 0x00bccc, intensity: 0.44 }; // selected part: steady and discreet
const PROXY_MAT = new THREE.MeshBasicMaterial({ visible: false });

export function createRenderer(canvas) {
  finishMaterials();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

export function addStudio(scene, renderer, shadowSpan = 760) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environmentIntensity = .74;
  const rim=new THREE.DirectionalLight(0xffe2bf,.95);
  rim.position.set(120,190,-450);
  scene.add(rim);
  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(-260, 620, 340);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  Object.assign(key.shadow.camera, { left: -shadowSpan, right: shadowSpan, top: shadowSpan, bottom: -shadowSpan, near: 50, far: 1600 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.6; key.shadow.radius = 3;
  scene.add(key, new THREE.HemisphereLight(0xdfe9f2, 0x27323a, 0.55));
  const fill = new THREE.DirectionalLight(0xbcd4ff, 0.5); fill.position.set(380, 260, -300); scene.add(fill);
  return key;
}

export class AtlasScene {
  constructor(canvas, hooks = {}) {
    this.canvas = canvas;
    this.hooks = hooks;
    this.renderer = createRenderer(canvas);
    this.scene = new THREE.Scene();
    this.arrow=guideArrow(this.scene);
    this.camera = new THREE.PerspectiveCamera(30, 1, 5, 6000);
    this.camera.position.set(190, 430, 640);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.09, minDistance: 60, maxDistance: 3600, maxPolarAngle: Math.PI / 2 - 0.03, zoomSpeed: 0.9, panSpeed: 0.8 });
    this.controls.target.set(0, 20, 0);
    addStudio(this.scene, this.renderer);
    this.tweens = new Tweens();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.objs = new Map();
    this.hiCache = new Map();
    this.guideIds = new Set();
    this.hover = null;
    this.lastMotion = null;
    this.gltf = new Map();
    this.autoFocus = true;
    this.clock = performance.now();
    this.queue = Promise.resolve();
    this.buildBench();
    this.bindPointer();
    this.resizeObserver=new ResizeObserver(() => this.resize()); this.resizeObserver.observe(canvas.parentElement);
    this.resize();
    const loop = (now) => { this.frame(now); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
  }

  // ---------- setup ----------
  buildBench() {
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), matMaterial(4000));
    mat.rotation.x = -Math.PI / 2; mat.receiveShadow = true; mat.name = 'bench';
    this.scene.add(mat); this.mat = mat;
    this.scene.fog = new THREE.Fog(0x1b262e, 2600, 5200);
    // A softly feathered contact footprint, also available on low-power GPUs.
    const shade=canvasTexture(384,256,(g,w,h)=>{
      g.shadowColor='#051626';g.shadowBlur=16;g.fillStyle='#051626';
      g.beginPath();g.roundRect(23,21,w-46,h-42,13);g.fill();
    });
    this.contact=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
      map:shade,transparent:true,opacity:.28,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
    }));
    this.contact.rotation.x=-Math.PI/2;this.contact.position.y=.06;this.scene.add(this.contact);
    this.driver=new THREE.Group();
    this.driver.add(cyl(.73,18,MAT.steel,0,9,0),cyl(2.5,23,MAT.socket,0,29.5,0),
      cyl(2.65,3,MAT.copper,0,20,0),cyl(2.8,3,MAT.portBlue,0,42,0));
    for(let i=0;i<9;i++){
      const angle=i*Math.PI*2/9;
      this.driver.add(cyl(.29,15,i===0?MAT.copper:MAT.steelDark,2.42*Math.cos(angle),30,2.42*Math.sin(angle),8));
    }
    this.world = new THREE.Group(); this.world.name = 'benchParts';
    this.scene.add(this.world);
  }

  resize() {
    const el = this.canvas.parentElement;
    if (!el.clientWidth || !el.clientHeight) return;
    const w = Math.max(1, el.clientWidth); const h = Math.max(1, el.clientHeight);
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    // Keep the horizontal fit when the drawer opens or a phone rotates.
    if (this.device && aspect !== this.camera.aspect) {
      const ratio = Math.min(1.5, this.camera.aspect) / Math.min(1.5, aspect);
      const target = this.controls.target;
      this.camera.position.sub(target).multiplyScalar(ratio).add(target);
      this.controls.update();
    }
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  /** Pre-load every glTF/GLB asset referenced by the model (geo: { type: 'gltf', url }). */
  async prepareAssets(model) {
    const urls = [...new Set(model.parts.filter((p) => p.geo?.type === 'gltf').map((p) => p.geo.url))];
    const loader = new GLTFLoader();
    await Promise.all(urls.filter((u) => !this.gltf.has(u)).map(async (url) => {
      const data = await loader.loadAsync(url);
      data.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      this.gltf.set(url, data.scene);
    }));
  }

  makeObject(part) {
    const item = this.sim.itemOf(part.id) || (part.slot ? this.sim.items[part.slot.shape] : null);
    let obj;
    if (part.geo.type === 'gltf') {
      obj = new THREE.Group();
      const inner = this.gltf.get(part.geo.url).clone(true);
      inner.scale.setScalar(part.geo.scale ?? 1);
      if (part.geo.rot) inner.rotation.set(...part.geo.rot);
      obj.add(inner); obj.name = part.id; obj.userData.partId = part.id;
    } else obj = buildPart(part, { model: this.model, item });
    obj.userData.itemId = this.sim.state.fitted[part.id]?.item ?? null;
    obj.traverse((o) => { if (o.isMesh) o.userData.baseMat = o.material; });
    this.addPickProxy(obj);
    return obj;
  }

  /**
   * Screws and small connectors are only a few pixels wide on screen. They get an invisible, slightly
   * larger click target (never rendered, never exported) so they can be picked without pixel hunting.
   */
  addPickProxy(obj) {
    const box = new THREE.Box3().setFromObject(obj); if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    if (Math.max(size.x, size.z) >= 9) return;
    const c = box.getCenter(new THREE.Vector3());
    const hgt = size.y + 0.8;
    const proxy = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, hgt, 12), PROXY_MAT);
    proxy.position.set(c.x, box.min.y + hgt / 2, c.z);
    proxy.userData.proxy = true; proxy.visible = false; // raycast-only: never drawn, never exported
    obj.add(proxy);
  }

  async loadModel(model, sim) {
    this.section();
    this.tweens.flush();
    await this.queue;
    if (this.device) { this.scene.remove(this.device); this.scene.remove(this.charger); this.world.clear(); }
    this.layer = 'normal'; this.layerFactors={}; this.spacing = 32; this.model = model; this.sim = sim; this.objs.clear(); this.hover = null; this.guideIds.clear(); this.lastMotion = null;
    await this.prepareAssets(model);
    const ch = model.geometry.chassis;
    this.contact.scale.set(ch.w*1.13,ch.d*1.18,1);
    this.device = new THREE.Group(); this.device.name = 'device';
    this.flipPivot = new THREE.Group(); this.device.add(this.flipPivot);
    this.frames = { top: this.flipPivot, service: new THREE.Group() };
    this.frames.service.rotation.z = Math.PI; this.frames.service.position.y = ch.ceilingY;
    this.flipPivot.add(this.frames.service);
    this.scene.add(this.device);
    for (const part of model.parts) {
      const obj = this.makeObject(part);
      this.objs.set(part.id, obj);
      const pose = this.devicePose(part, true);
      obj.position.copy(pose.pos); obj.quaternion.copy(pose.quat);
      obj.userData.place = 'device'; obj.userData.poseKey = '';
      // soldered parts travel with the board they are soldered to
      if (part.soldered && part.host) this.objs.get(part.host).add(obj); else this.frames[part.frame || 'service'].add(obj);
    }
    // bench props
    this.tray = screwTray(); this.world.add(this.tray);
    const port = model.geometry.ports.find((p) => p.id === model.system.chargePort);
    this.chargerPort = port;
    this.charger = chargerPlug(port.type); this.charger.userData.sub = 'charger'; this.charger.userData.partId = '@charger';
    if (port.side === 'left') this.charger.rotation.y = Math.PI;
    this.charger.traverse((o) => { if (o.isMesh) o.userData.baseMat = o.material; });
    this.scene.add(this.charger);
    this.layoutBench();
    this.visual = { flipped: false, lid: 0, charger: false };
    this.charger.position.copy(this.chargerPose(false));
    await this.sync({ animate: false });
    this.setView('persp', false);
  }

  /** Assign every removable object a resting place on the bench (screws → tray, parts → packed rows). */
  layoutBench() {
    const { w, d } = this.model.geometry.chassis;
    this.benchSlots = new Map();
    const trayPos = new THREE.Vector3(w / 2 + 125, 0, d / 2 - 40);
    this.tray.position.copy(trayPos);
    const zones = {
      right: { ox: w / 2 + 45, oz: -d / 2 + 10, dx: 1, dz: 1, width: 330, items: [] },
      left: { ox: -w / 2 - 45, oz: d / 2 + 10, dx: -1, dz: -1, width: 430, items: [] },
      back: { ox: -640, oz: -d / 2 - 70, dx: 1, dz: -1, width: 1280, items: [] },
    };
    let screwIndex = 0;
    const box = new THREE.Box3();
    const holder = new THREE.Group();
    for (const part of this.model.parts) {
      if (INPLACE_KINDS.has(part.kind) || !this.sim.isRemovable(part.id)) continue;
      const obj = this.objs.get(part.id);
      const parent = obj.parent; const keep = [obj.position.clone(), obj.quaternion.clone()];
      holder.add(obj); obj.position.set(0, 0, 0); obj.quaternion.identity(); obj.updateMatrixWorld(true);
      box.setFromObject(obj);
      parent.add(obj); obj.position.copy(keep[0]); obj.quaternion.copy(keep[1]);
      const size = box.getSize(new THREE.Vector3()); const centre = box.getCenter(new THREE.Vector3());
      if (part.kind === 'screw') {
        const cols = 9; const cx = screwIndex % cols; const cz = Math.floor(screwIndex / cols); screwIndex++;
        this.benchSlots.set(part.id, { pos: new THREE.Vector3(trayPos.x - 60 + cx * 15, 1.2 - box.min.y, trayPos.z - 34 + cz * 15) });
        continue;
      }
      const big = Math.max(size.x, size.z);
      const zone = zones[part.bench || (big > 230 ? 'back' : big > 62 ? 'left' : 'right')];
      zone.items.push({ id: part.id, size, centre, minY: box.min.y, big });
    }
    for (const zone of Object.values(zones)) {
      zone.items.sort((a, b) => b.size.z - a.size.z || b.size.x - a.size.x);
      let cursor = 0; let rowDepth = 0; let rowStart = 0; const gap = 16;
      for (const it of zone.items) {
        if (cursor > 0 && cursor + it.size.x > zone.width) { rowStart += rowDepth + gap; cursor = 0; rowDepth = 0; }
        const cx = zone.ox + zone.dx * (cursor + it.size.x / 2);
        const cz = zone.oz + zone.dz * (rowStart + it.size.z / 2);
        this.benchSlots.set(it.id, { pos: new THREE.Vector3(cx - it.centre.x, 0.3 - it.minY, cz - it.centre.z) });
        cursor += it.size.x + gap; rowDepth = Math.max(rowDepth, it.size.z);
      }
    }
  }

  // ---------- poses ----------
  /** Local pose of a part on the device for the current simulation state (rest=true ignores state). */
  devicePose(part, rest = false) {
    const pos = V(part.pos || [0, 0, 0]);
    const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(part.rot || [0, 0, 0])));
    let key = '';
    if (rest) return { pos, quat, key };
    const apply = (pose, tag) => {
      if (pose.pos) pos.add(V(pose.pos).applyQuaternion(quat));
      if (pose.rot) quat.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...pose.rot)));
      key += tag;
    };
    (part.poses || []).forEach((pose, i) => {
      if (pose.when.every(([id, st]) => (st === 'in' ? this.sim.isIn(id) : this.sim.isOut(id)))) apply(pose, `p${i}`);
    });
    if (INPLACE_KINDS.has(part.kind) && this.sim.isOut(part.id) && part.outPose) apply(part.outPose, 'out');
    return { pos, quat, key };
  }

  /** Offset (in the part's own axes) between its seated pose and the pose where it is clear of the device. */
  clearance(part) {
    const m = part.motion || {};
    if (m.type === 'slide') return { offset: V(m.dir || [0, 0, 1]).multiplyScalar(m.dist ?? 16), turns: 0 };
    if (m.type === 'unscrew') return { offset: new THREE.Vector3(0, m.rise ?? 7, 0), turns: m.turns ?? 4 };
    return { offset: new THREE.Vector3(0, m.lift ?? 28, 0), turns: 0 };
  }

  // ---------- reconciliation ----------
  sync(opts = {}) {
    this.queue = this.queue.then(() => this.doSync(opts)).catch((err) => { console.error(err); });
    return this.queue;
  }

  async doSync({ animate = true } = {}) {
    const sim = this.sim; const s = sim.state;
    const wasInstant = this.tweens.instant;
    if (!animate) this.tweens.instant = true;
    try {
      // slot objects follow the fitted item
      for (const part of this.model.parts) {
        if (!part.slot) continue;
        const obj = this.objs.get(part.id); const itemId = s.fitted[part.id]?.item ?? null;
        if (itemId && obj.userData.itemId !== itemId) this.replaceObject(part);
      }
      const changes = [];
      for (const part of this.model.parts) {
        const obj = this.objs.get(part.id);
        const target = sim.placement(part.id);
        if (target !== obj.userData.place) changes.push({ part, obj, from: obj.userData.place, to: target });
        else if (target === 'device') {
          const pose = this.devicePose(part);
          if (pose.key !== obj.userData.poseKey) changes.push({ part, obj, from: 'device', to: 'device', pose });
        }
      }
      await this.syncOrientation();
      if (changes.length) {
        const detailed = animate && changes.filter((c) => c.from !== c.to).length <= 1;
        if (detailed) {
          // parts leaving/arriving first or last depending on direction keeps motions readable
          changes.sort((a, b) => (a.from === a.to ? 1 : 0) - (b.from === b.to ? 1 : 0));
          const arriving = changes.some((c) => c.to === 'device' && c.from !== 'device');
          for (const c of arriving ? changes : [...changes].reverse()) await this.applyChange(c, true);
        } else {
          await Promise.all(changes.map((c) => this.applyChange(c, false)));
        }
      }
      await this.syncCharger();
      this.syncDetails();
    } finally {
      this.tweens.instant = wasInstant;
    }
  }

  replaceObject(part) {
    const old = this.objs.get(part.id);
    const obj = this.makeObject(part);
    obj.position.copy(old.position); obj.quaternion.copy(old.quaternion);
    obj.userData.place = old.userData.place; obj.userData.poseKey = old.userData.poseKey; obj.visible = old.visible;
    old.parent.add(obj); old.parent.remove(old);
    this.objs.set(part.id, obj);
    if (this.hover?.partObj === old) this.hover = null;
  }

  async applyChange(c, detailed) {
    const { part, obj } = c;
    if (c.to === 'none') { obj.visible = false; obj.userData.place = 'none'; return; }
    if (c.from === 'none') {
      const slot = this.benchSlots.get(part.id);
      this.world.attach(obj); obj.position.copy(slot.pos); obj.quaternion.identity(); obj.visible = true;
      obj.userData.place = 'bench';
      await this.tweens.run(260, (k) => obj.scale.setScalar(0.6 + 0.4 * k), easeOut);
      if (c.to === 'bench') return;
    }
    if (c.to === 'device' && c.from === 'device') {
      const pose = c.pose || this.devicePose(part);
      const p0 = obj.position.clone(); const q0 = obj.quaternion.clone();
      if (detailed) this.lastMotion = { type: 'pose', part, from: { pos: p0, quat: q0 }, to: pose };
      if(detailed&&INPLACE_KINDS.has(part.kind))this.focusPart(part.id,.96);
      await this.animatePose(obj,part,{pos:p0,quat:q0},pose,detailed);
      obj.userData.poseKey = pose.key;
      return;
    }
    if (c.to === 'bench') await this.moveToBench(part, obj, detailed);
    else await this.moveToDevice(part, obj, detailed);
  }

  async turnFastener(obj,from,to,base,turns,install){
    const driver=this.driver,spin=new THREE.Quaternion();
    obj.parent.add(driver);
    const follow=height=>{
      driver.position.copy(obj.position);driver.quaternion.copy(obj.quaternion);
      driver.translateY(height);
    };
    try{
      await this.tweens.run(185,k=>follow(23*(1-k)));
      await this.tweens.run(1040,k=>{
        const t=install?1-k:k;
        // The threaded shaft clears its insert before the final straight lift.
        const angle=smooth(Math.min(1,t/.8))*turns*2*Math.PI;
        obj.position.lerpVectors(from,to,smooth(t));
        obj.quaternion.copy(base).multiply(spin.setFromAxisAngle(THREE.Object3D.DEFAULT_UP,angle));
        follow(0);
      },linear);
      await this.tweens.run(185,k=>follow(k*23));
    }finally{driver.removeFromParent();obj.quaternion.copy(base);}
  }

  animatePose(obj,part,from,to,detailed){
    const cable=part.kind==='connector'&&detailed;
    const delta=new THREE.Vector3();
    const latch=part.kind==='latch'&&detailed;
    return this.tweens.run(cable?940:latch?810:detailed?420:300,k=>{
      const t=cable||latch?smooth(THREE.MathUtils.clamp((k-.15)/.75,0,1)):k;
      obj.position.lerpVectors(from.pos,to.pos,t);
      obj.quaternion.slerpQuaternions(from.quat,to.quat,t);
      if(cable)obj.position.y+=Math.sin(t*Math.PI)*.65;
      delta.subVectors(from.pos,obj.position).applyQuaternion(obj.quaternion.clone().invert());
      obj.userData.flex?.(t,delta);
    });
  }

  async moveToBench(part, obj, detailed) {
    const slot = this.benchSlots.get(part.id);
    if (detailed) {
      this.lastMotion = { type: 'remove', part };
      this.focusPart(part.id, 0.9);
      const clear = this.clearance(part);
      const p0 = obj.position.clone(); const q0 = obj.quaternion.clone();
      const p1 = p0.clone().add(clear.offset.clone().applyQuaternion(q0));
      if(clear.turns)await this.turnFastener(obj,p0,p1,q0,clear.turns,false);
      else await this.tweens.run(620,k=>obj.position.lerpVectors(p0,p1,k));
      obj.quaternion.copy(q0);
    }
    this.world.attach(obj);
    await this.flyTo(obj, slot.pos, new THREE.Quaternion(), detailed ? 760 : 520);
    obj.userData.place = 'bench'; obj.userData.poseKey = '';
  }

  async moveToDevice(part, obj, detailed) {
    const frame = this.frames[part.frame || 'service'];
    const pose = this.devicePose(part);
    const clear = this.clearance(part);
    const pre = pose.pos.clone().add(clear.offset.clone().applyQuaternion(pose.quat));
    frame.updateWorldMatrix(true, false);
    const frameQ = frame.getWorldQuaternion(new THREE.Quaternion());
    if (detailed) {
      this.lastMotion = { type: 'install', part };
      if(this.autoFocus)this.framePart(obj, .97, frame.localToWorld(pose.pos.clone()));
      await this.flyTo(obj, frame.localToWorld(pre.clone()), frameQ.clone().multiply(pose.quat), 760);
      frame.attach(obj); obj.position.copy(pre); obj.quaternion.copy(pose.quat);
      if(clear.turns)await this.turnFastener(obj,pose.pos,pre,pose.quat,clear.turns,true);
      else await this.tweens.run(620,k=>obj.position.lerpVectors(pre,pose.pos,k));
    } else {
      await this.flyTo(obj, frame.localToWorld(pose.pos.clone()), frameQ.clone().multiply(pose.quat), 520);
      frame.attach(obj);
    }
    obj.position.copy(pose.pos); obj.quaternion.copy(pose.quat); obj.scale.setScalar(1);
    obj.userData.place = 'device'; obj.userData.poseKey = pose.key;
  }

  /** World-space move along a shallow arc (parts are carried, never dragged through the device). */
  flyTo(obj, pos, quat, duration) {
    const p0 = obj.position.clone(); const q0 = obj.quaternion.clone();
    const arc = Math.min(140, 40 + p0.distanceTo(pos) * 0.18);
    return this.tweens.run(duration, (k) => {
      obj.position.lerpVectors(p0, pos, k);
      obj.position.y += Math.sin(Math.PI * k) * arc;
      obj.quaternion.slerpQuaternions(q0, quat, k);
    });
  }

  setLidVisual(v) {
    this.visual.lid = v;
    const pivot = this.objs.get(this.model.system.roles.display)?.userData.lidPivot;
    if (pivot) pivot.rotation.x = -v * this.model.geometry.lid.openAngle;
  }

  async syncOrientation() {
    const s = this.sim.state;
    const lidTarget = s.lidOpen ? 1 : 0;
    const flipTarget = !!s.flipped;
    const tweenLid = async () => {
      if (this.visual.lid === lidTarget) return;
      const a = this.visual.lid;
      this.lastMotion = { type: 'lid', from: a, to: lidTarget };
      await this.tweens.run(850, (k) => this.setLidVisual(a + (lidTarget - a) * k));
    };
    if (flipTarget) await tweenLid(); // the lid must be shut before the device is turned over
    if (this.visual.flipped !== flipTarget) {
      const from = this.visual.flipped ? 1 : 0; const to = flipTarget ? 1 : 0;
      this.lastMotion = { type: 'flip', from, to };
      await this.tweens.run(1250, (k) => this.setFlip(from + (to - from) * k));
      this.visual.flipped = flipTarget;
    }
    await tweenLid();
  }

  setFlip(f) {
    // roll about the long axis through the middle of the closed device, lifted so it never cuts the bench
    const { totalH, w } = this.model.geometry.chassis;
    this.flipPivot.rotation.z = Math.PI * f;
    this.flipPivot.position.set(0, totalH * f, 0);
    this.contact.material.opacity=.28-.23*Math.sin(Math.PI*f);
    this.device.position.y = Math.sin(Math.PI * f) * (w / 2 + 12);
  }

  chargerPose(connected) {
    const g = this.model.geometry; const port = this.chargerPort; const sign = port.side === 'left' ? -1 : 1;
    const yMid = (g.chassis.wallBottom + g.chassis.baseH - g.chassis.deckT) / 2 + 0.3 + (port.dy || 0);
    return connected ? new THREE.Vector3(sign * (g.chassis.w / 2 - 5), yMid, port.z) : new THREE.Vector3(sign * (g.chassis.w / 2 + 46), 6, port.z - 18);
  }

  async syncCharger() {
    const want = !!this.sim.state.power.charger;
    if (this.visual.charger === want) return;
    const target = this.chargerPose(want);
    const p0 = this.charger.position.clone();
    const mid = this.chargerPose(true); mid.x += (this.chargerPort.side === 'left' ? -1 : 1) * 30;
    this.lastMotion = { type: 'charger' };
    await this.tweens.run(420, (k) => this.charger.position.lerpVectors(p0, mid, k));
    await this.tweens.run(380, (k) => this.charger.position.lerpVectors(mid, target, k));
    this.visual.charger = want;
  }

  /** Small state-driven details: LEDs, thermal paste, dust, screen glow. */
  syncDetails() {
    const s = this.sim.state; const R = this.model.system.roles;
    const top = this.objs.get(R.keys || R.frame);
    const led = top?.userData.powerLed;
    if (led) { led.material = s.power.on ? MAT.ledOn : s.power.charger ? MAT.ledAmber : MAT.led; led.userData.baseMat = led.material; }
    const cpu = this.objs.get(R.cpu); const paste = cpu?.userData.paste;
    if (paste) {
      const st = s.thermal.paste;
      paste.visible = st !== 'clean' && st !== 'none';
      paste.children.forEach((m) => { m.material = st === 'fresh' ? MAT.pasteFresh : MAT.pasteOld; m.userData.baseMat = m.material; m.scale.set(st === 'disturbed' ? 1.25 : 1, 1, st === 'disturbed' ? 0.8 : 1); });
    }
    for (const fan of R.fans || []) { for (const dust of this.objs.get(fan.part)?.userData.dusts || []) dust.visible = !!s.thermal.dust; }
    // cables that belong to a part disappear from the device together with it
    for (const part of this.model.parts) if (part.follows) this.objs.get(part.id).visible = this.sim.placement(part.follows) === 'device' && (!part.showWhenLidOpen || this.sim.state.lidOpen || this.sim.isOut(part.id));
    this.updateScreenGlow();
  }

  setScreenCanvas(canvas) {
    this.screenTex = new THREE.CanvasTexture(canvas);
    this.screenTex.colorSpace = THREE.SRGBColorSpace; this.screenTex.anisotropy = 8;
    this.updateScreenGlow();
  }

  updateScreenGlow() {
    const display = this.objs?.get(this.model?.system.roles.display);
    const screen = display?.userData.screen; if (!screen || !this.screenTex) return;
    const lit = !!this.screenLit;
    const mat = screen.userData.baseMat || screen.material;
    if ((mat.emissiveMap !== null) !== lit) { mat.emissiveMap = lit ? this.screenTex : null; mat.needsUpdate = true; }
    mat.emissive.setHex(lit ? 0xffffff : 0x000000);
    mat.emissiveIntensity = 1.12;
    mat.envMapIntensity = lit ? 0.05 : 0.4; mat.specularIntensity = lit ? 0.04 : 0.55; // a lit panel drowns its own reflections
    this.screenTex.needsUpdate = true;
  }

  /** Called by the UI after it redraws the screen canvas. lit=false → panel is dark. */
  refreshScreen(lit) { this.screenLit = lit; this.updateScreenGlow(); }

  // ---------- camera ----------
  /** Half field-of-view angles for the current canvas shape. */
  halfFov() {
    const v = (this.camera.fov * Math.PI) / 360;
    return { v, h: Math.atan(Math.tan(v) * this.camera.aspect) };
  }

  /** Named views. Each one states what must stay visible (span × spanV, mm), so it fits any window shape. */
  setView(name, animate = true) {
    const g = this.model.geometry.chassis; const open = this.visual?.lid > 0.5;
    const fov = this.halfFov();
    if (name === 'bench') {
      const box = new THREE.Box3().setFromObject(this.device).union(new THREE.Box3().setFromObject(this.world));
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      const dist = (sphere.radius / Math.sin(Math.min(fov.v, fov.h))) * 0.92;
      const dir = new THREE.Vector3(0, 0.8, 0.6).normalize();
      return this.moveCamera(sphere.center.clone().add(dir.multiplyScalar(dist)), sphere.center.clone().setY(0), animate ? 700 : 0);
    }
    const W = g.w; const D = g.d;
    const views = {
      persp: open ? { dir: [0.28, 0.36, 0.89], target: [0, 95, -45], span: W * 1.35, spanV: 420 } : { dir: [0.3, 0.52, 0.8], target: [0, 12, 0], span: W * 1.3, spanV: D * 1.25 },
      inspect: { dir: [-0.06, 1, 0.32], target: [0, 10, 0], span: W * 1.29, spanV: D * 1.50 },
      top: { dir: [0, 1, 0.001], target: [0, 0, 0], span: W * 1.12, spanV: D * 1.15 },
      front: { dir: [0, 0.13, 1], target: [0, open ? 95 : 12, 0], span: W * 1.12, spanV: open ? 300 : 110 },
      back: { dir: [0, 0.15, -1], target: [0, open ? 95 : 20, 0], span: W * 1.12, spanV: open ? 300 : 110 },
      left: { dir: [-1, 0.12, 0], target: [0, open ? 85 : 15, 0], span: D * 1.5, spanV: open ? 300 : 110 },
      right: { dir: [1, 0.12, 0], target: [0, open ? 85 : 15, 0], span: D * 1.5, spanV: open ? 300 : 110 },
      screen: { dir: [0, 0.36, 0.93], target: [0, 100, -55], span: W * 1.08, spanV: 330 },
      keyboard: { dir: [0, 0.74, 0.67], target: [0, g.baseH, 2], span: W * 1.06, spanV: D * 0.8 },
    };
    if (this.sim && !this.sim.hasLid) { // tablet: the screen is the top face
      views.screen = { dir: [0, 0.94, 0.34], target: [0, g.totalH, 0], span: W * 1.08, spanV: D * 1.1 };
      views.keyboard = views.screen;
    }
    const v = views[name] || views.persp;
    const dist = Math.max(v.span / (2 * Math.tan(fov.h)), v.spanV / (2 * Math.tan(fov.v)));
    const target = V(v.target);
    return this.moveCamera(target.clone().add(V(v.dir).normalize().multiplyScalar(dist)), target, animate ? 700 : 0);
  }

  moveCamera(pos, target, duration = 700) {
    const p0 = this.camera.position.clone(); const t0 = this.controls.target.clone();
    this.camToken = (this.camToken || 0) + 1; const token = this.camToken;
    if (duration <= 0 || this.tweens.instant) { this.camera.position.copy(pos); this.controls.target.copy(target); this.controls.update(); return Promise.resolve(); }
    const start = performance.now();
    return new Promise((resolve) => {
      const step = () => {
        if (token !== this.camToken) return resolve();
        const k = Math.min(1, (performance.now() - start) / duration); const e = smooth(k);
        this.camera.position.lerpVectors(p0, pos, e); this.controls.target.lerpVectors(t0, target, e);
        if (k < 1) requestAnimationFrame(step); else resolve();
      };
      step();
    });
  }

  zoomBy(factor) {
    const dir = this.camera.position.clone().sub(this.controls.target);
    const len = THREE.MathUtils.clamp(dir.length() * factor, this.controls.minDistance, this.controls.maxDistance);
    this.moveCamera(this.controls.target.clone().add(dir.setLength(len)), this.controls.target.clone(), 220);
  }

  /** Bring a part into view. strength < 1 is the automatic follow used during animations. */
  focusPart(id, strength = 1) { return this.withLayers(() => this.focusVisible(id, strength)); }

  focusVisible(id, strength) {
    if (!this.autoFocus && strength < 1) return;
    const obj = id === '@charger' ? this.charger : this.objs.get(id); if (!obj || !obj.visible) return;
    this.framePart(obj,strength);
  }

  framePart(obj,strength,destination){
    const box = new THREE.Box3().setFromObject(obj); if (box.isEmpty()) return;
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const target = this.controls.target.clone().lerp(destination??sphere.center, strength);
    const dir = this.camera.position.clone().sub(this.controls.target);
    const want = THREE.MathUtils.clamp(sphere.radius * 5.2 + 150, 230, 1100);
    const len = strength >= 1 ? want : Math.max(want, 265);
    if (dir.y / dir.length() < 0.35) dir.y = dir.length() * 0.6;
    this.moveCamera(target.clone().add(dir.setLength(len)), target, 520);
  }

  // ---------- picking / highlight ----------
  bindPointer() {
    const el = this.canvas; let down = null;
    el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; this.camToken = (this.camToken || 0) + 1; });
    el.addEventListener('pointermove', (e) => {
      if (e.buttons) { if (this.hover) this.setHover(null, e); return; }
      this.pendingMove = e;
    });
    el.addEventListener('pointerleave', (e) => { this.pendingMove = null; this.setHover(null, e); });
    el.addEventListener('pointerup', (e) => {
      // a finger moves more than a mouse during a tap
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'touch' ? 12 : 5)) { down = null; return; }
      down = null;
      const hit = this.pick(e.clientX, e.clientY);
      if (hit) this.hooks.onPick?.(hit, e);
    });
  }

  // Inspection is a temporary projection. Keep simulation, animation and GLB poses intact.
  withLayers(draw) {
    if (!this.layer || this.layer === 'normal') return draw();
    const { display, frame, board } = this.model.system.roles;
    const cover = this.sim.hasLid ? this.model.system.roles.cover : display;
    const bottom = this.sim.part(cover)?.frame !== 'top';
    const pivot = this.flipPivot;
    const angle = pivot.rotation.z, y = pivot.position.y;
    pivot.rotation.z = bottom ? Math.PI : 0;
    pivot.position.y = bottom ? this.model.geometry.chassis.totalH : 0;
    const restore = [];
    const materials = [];
    const trayVisible = this.tray.visible, chargerVisible = this.charger.visible;
    this.tray.visible = false;
    this.charger.visible = false;
    try {
      for (const p of this.model.parts) {
        const obj = this.objs.get(p.id);
        if (!obj?.visible || (obj.parent !== pivot && obj.parent !== this.frames.service)) continue;
        const shell = p.id === cover || p.retains === cover || p.follows === cover ||
          (p.group === 'display' && (!bottom || this.sim.state.lidOpen)) || (p.id === display && !bottom);
        if (this.layer === 'spread') {
          if (p.id === frame || (bottom && p.group === 'display')) continue;
          const level = shell ? 4 : p.id === board ? 1 : p.kind === 'screw' ? 3.4 :
            ({memory:2.5,storage:2.35,cooling:2.9,power:1.65,wireless:2.2})[p.group] ?? 2;
          restore.push([obj, obj.position.y]);
          obj.position.y += (bottom === (obj.parent === this.frames.service) ? 1 : -1) * level * this.spacing*(this.layerFactors?.[p.group]??100)/100;
        } else if (shell) {
          restore.push([obj, obj.position.y]);
          if (this.layer === 'xray' && draw === this.drawScene && p.id === cover) {
            this.ghost ??= new THREE.MeshBasicMaterial({ color:0x46d8ec, opacity:0.18, transparent:true, depthWrite:false });
            obj.traverse(mesh => {
              if (!mesh.isMesh || mesh.userData.proxy) return;
              materials.push([mesh, mesh.material, mesh.castShadow]);
              mesh.material = this.ghost;
              mesh.castShadow = false;
            });
          } else obj.visible = false;
        }
      }
      this.scene.updateMatrixWorld();
      return draw();
    } finally {
      for (const [mesh, mat, shadow] of materials) { mesh.material = mat; mesh.castShadow = shadow; }
      for (const [obj, height] of restore) { obj.visible = true; obj.position.y = height; }
      this.tray.visible = trayVisible;
      this.charger.visible = chargerVisible;
      pivot.rotation.z = angle; pivot.position.y = y;
      this.scene.updateMatrixWorld();
    }
  }

  section(axis,level){
    if(axis==null){this.renderer.clippingPlanes=[];return;}
    const {w,d,totalH}=this.model.geometry.chassis;
    const normal=new THREE.Vector3().setComponent(axis,-1);
    const offset=axis===1?totalH*(1+level)/2:(axis===0?w:d)*level/2;
    this.renderer.clippingPlanes=[new THREE.Plane(normal,offset)];
  }

  drawScene = () => {
    const target = this.objectFor(this.guideIds.values().next().value);
    this.arrow(null);
    if(this.travel&&this.guideIds.has(this.travel.id)){
      const part=this.sim.part(this.travel.id);
      const frame=this.frames[part.frame||'service'];
      const pose=this.devicePose(part,true);
      const vector=INPLACE_KINDS.has(part.kind)?V(part.outPose?.pos||[0,0,0]):this.clearance(part).offset;
      const start=frame.localToWorld(pose.pos.clone());
      vector.applyQuaternion(pose.quat).applyQuaternion(frame.getWorldQuaternion(new THREE.Quaternion()));
      this.arrow(start,vector,24,this.travel.kind==='in');
    }
    if (target?.visible) {
      if (!this.outline) {
        this.outline = new THREE.Box3Helper(new THREE.Box3());
        this.outline.material.toneMapped = false;
        this.scene.add(this.outline);
      }
      this.outline.visible = true;
      this.outline.box.setFromObject(target).expandByScalar(0.6);
      this.outline.material.color.set(this.guideMode === 'guide' ? 0xffa216 : 0x00cfdf);
    } else if (this.outline) this.outline.visible = false;
    if (this.ambient) {
      this.pass ??= ambientPass(this.renderer,this.camera);
      this.pass.render(this.scene);
    } else {
      if (this.pass) { this.pass.dispose(); this.pass = null; }
      this.renderer.render(this.scene, this.camera);
    }
    if (this.lens) {
      const [x,y]=this.lensPoint || [this.canvas.clientWidth/2,this.canvas.clientHeight/2];
      const ctx=this.lens.getContext('2d'), ratio=this.renderer.getPixelRatio();
      ctx.clearRect(0,0,320,320);
      ctx.drawImage(this.canvas,(x-38)*ratio,(y-38)*ratio,76*ratio,76*ratio,0,0,320,320);
      this.lens.style.left=x+'px'; this.lens.style.top=y+'px';
    }
    this.positionLabels?.();
  };

  pick(x, y) { return this.withLayers(() => this.pickScene(x, y)); }

  pickScene(clientX, clientY) {
    if (!this.device) return null;
    const r = this.canvas.getBoundingClientRect();
    this.pointer.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.camera.updateMatrixWorld(); this.scene.updateMatrixWorld();
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects([this.device, this.world, this.charger], true);
    for (const h of hits) {
      if(this.renderer.clippingPlanes.some(p=>p.distanceToPoint(h.point)<0))continue;
      let o = h.object; let sub = null; let subObj = null; let visible = true;
      for (let p = o.userData.proxy ? o.parent : o; p; p = p.parent) { if (!p.visible) visible = false; }
      if (!visible) continue;
      while (o && !o.userData.partId) { if (!sub && o.userData.sub) { sub = o.userData.sub; subObj = o; } o = o.parent; }
      if (!o) continue;
      if (!sub && o.userData.sub) { sub = o.userData.sub; subObj = o; }
      return { id: o.userData.partId, sub, obj: subObj || o, partObj: o, point: h.point };
    }
    return null;
  }

  /** Screen-space position (client px) of a part, for tests and callouts. */
  screenPosition(id) { return this.withLayers(() => this.projectPart(id)); }

  projectPart(id) {
    const obj = id === '@charger' ? this.charger : this.objs.get(id); if (!obj) return null;
    this.camera.updateMatrixWorld(); this.scene.updateMatrixWorld();
    const p = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3()).project(this.camera);
    const r = this.canvas.getBoundingClientRect();
    return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height };
  }

  setHover(hit, event) {
    const key = hit ? `${hit.id}|${hit.sub || ''}` : '';
    if (key !== (this.hover ? `${this.hover.id}|${this.hover.sub || ''}` : '')) {
      if (this.hover) { this.paint(this.hover.obj, null); if (this.guideIds.has(this.hover.id)) this.paintGuide(this.objectFor(this.hover.id)); }
      this.hover = hit;
      if (hit) this.paint(hit.obj, 'hover');
      this.canvas.style.cursor = hit ? 'pointer' : 'grab';
    }
    this.hooks.onHover?.(hit, event);
  }

  highlightClone(base, mode) {
    if (!base || !base.emissive || base === MAT.ledOn || base === MAT.ledAmber || base.emissiveMap) return base;
    const key = `${base.uuid}:${mode}`;
    let m = this.hiCache.get(key);
    if (!m) {
      m = base.clone(); const spec = { hover: HOVER, select: SELECT }[mode] || GUIDE;
      m.emissive = new THREE.Color(spec.color); m.emissiveIntensity = spec.intensity;
      m.userData.mode = mode;
      this.hiCache.set(key, m);
    }
    return m;
  }

  paint(root, mode) {
    root.traverse((o) => {
      if (!o.isMesh || !o.userData.baseMat) return;
      o.material = mode ? this.highlightClone(o.userData.baseMat, mode) : o.userData.baseMat;
    });
  }

  objectFor(id) { return id === '@charger' ? this.charger : this.objs.get(id); }

  /** Parts to pulse as "do this next". */
  setGuide(ids, mode = 'guide') {
    const next = new Set(ids);
    for (const id of this.guideIds) { const o = this.objectFor(id); if (o && this.hover?.partObj !== o) this.paint(o, null); }
    this.guideIds = next; this.guideMode = mode;
    for (const id of next) { const o = this.objectFor(id); if (o && this.hover?.partObj !== o) this.paintGuide(o); }
  }

  paintGuide(o) {
    let mode = this.guideMode;
    // a selected large assembly is left untinted: any glow on that much dark surface reads as a colour change
    if (mode === 'select' && new THREE.Box3().setFromObject(o).getBoundingSphere(new THREE.Sphere()).radius > 60) mode = null;
    this.paint(o, mode);
  }

  // ---------- small interactions ----------
  pressKey(code) {
    const keys = this.objs.get(this.model.system.roles.keys || this.model.system.roles.frame)?.userData.keys; if (!keys) return false;
    const mesh = keys.children.find((k) => k.userData.sub === `key:${code}`); if (!mesh) return false;
    const y = mesh.userData.restY;
    this.tweens.run(70, (k) => { mesh.position.y = y - 1.1 * k; }, linear).then(() => this.tweens.run(110, (k) => { mesh.position.y = y - 1.1 * (1 - k); }, easeOut));
    return true;
  }

  /** Replay the most recent physical motion without changing the simulation state. */
  replay() {
    const m = this.lastMotion; if (!m) return Promise.resolve(false);
    this.queue = this.queue.then(() => this.doReplay(m)).catch((err) => { console.error(err); return false; });
    return this.queue;
  }

  async doReplay(m) {
    if (m.type === 'flip') { this.setFlip(m.from); await this.tweens.wait(250); await this.tweens.run(1250, (k) => this.setFlip(m.from + (m.to - m.from) * k)); return true; }
    if (m.type === 'lid') { this.setLidVisual(m.from); await this.tweens.wait(250); await this.tweens.run(850, (k) => this.setLidVisual(m.from + (m.to - m.from) * k)); return true; }
    if (m.type === 'charger') { const want = this.visual.charger; this.charger.position.copy(this.chargerPose(!want)); this.visual.charger = !want; await this.tweens.wait(250); await this.syncCharger(); return true; }
    const obj = this.objs.get(m.part.id);
    if (m.type === 'pose') {
      obj.position.copy(m.from.pos); obj.quaternion.copy(m.from.quat); await this.tweens.wait(250);
      await this.animatePose(obj,m.part,m.from,m.to,true); return true;
    }
    if (m.type === 'remove' && obj.userData.place === 'bench') { await this.moveToDevice(m.part, obj, false); await this.tweens.wait(250); await this.moveToBench(m.part, obj, true); this.lastMotion = m; return true; }
    if (m.type === 'install' && obj.userData.place === 'device') { await this.moveToBench(m.part, obj, false); await this.tweens.wait(250); await this.moveToDevice(m.part, obj, true); this.lastMotion = m; return true; }
    return false;
  }

  setSpeed(v) { this.tweens.speed = v; }

  /** Export the device as currently assembled to a binary glTF (GLB) ArrayBuffer. */
  /**
   * Binary glTF of the device as it currently stands (parts on the bench are not part of it).
   * The live tree is exported with highlights and engine bookkeeping stripped for the duration of the
   * export, so the file carries clean materials and only { partId, sub } as extras.
   */
  exportGLB() {
    const saved = [];
    this.device.traverse((o) => {
      saved.push([o, o.userData, o.material]);
      const extras = {};
      if (o.userData.partId) extras.partId = o.userData.partId;
      if (o.userData.sub) extras.sub = o.userData.sub;
      if (o.isMesh && o.userData.baseMat) o.material = o.userData.baseMat;
      o.userData = extras;
    });
    const restore = () => { for (const [o, userData, material] of saved) { o.userData = userData; if (material) o.material = material; } };
    return new GLTFExporter().parseAsync(this.device, { binary: true, onlyVisible: true }).finally(restore);
  }

  frame(now) {
    if(this.fpsDisplay && this.canvas.clientWidth){
      this.sampleTime ??= now;
      this.frameCount=(this.frameCount || 0)+1;
      if(now-this.sampleTime>=750){
        this.fpsDisplay.textContent=Math.round(this.frameCount*1000/(now-this.sampleTime))+' FPS';
        this.frameCount=0; this.sampleTime=now;
      }
    }
    const dt = Math.min(now - this.clock, 4000); this.clock = now;
    this.tweens.update(dt);
    if (this.pendingMove) { const e = this.pendingMove; this.pendingMove = null; if (!this.tweens.busy) this.setHover(this.pick(e.clientX, e.clientY), e); }
    const s = this.sim?.state;
    if (s?.power.on) {
      for (const fan of s.power.boot?.hw.fans || []) {
        if (!fan.connected) continue;
        const rotor = this.objs.get(fan.part)?.userData.rotors?.[fan.rotor ?? 0]; if (rotor) rotor.rotation.y -= dt * 0.02;
      }
    }
    const pulse = 0.55 + 0.45 * Math.sin(now / 260);
    for (const m of this.hiCache.values()) if (m.userData.mode === 'guide') m.emissiveIntensity = GUIDE.intensity * pulse;
    this.controls.update();
    if (this.device && this.canvas.clientWidth) this.withLayers(this.drawScene);
  }
}

/** Stand-alone turntable preview of a single part (guided-mode preview dialog). */
export class PartPreview {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = createRenderer(canvas);
    this.renderer.shadowMap.enabled = false;
    this.scene = new THREE.Scene();
    addStudio(this.scene, this.renderer, 200);
    this.camera = new THREE.PerspectiveCamera(28, 1, 1, 4000);
    this.orbit = new OrbitControls(this.camera, canvas);
    this.orbit.enablePan = false;
    this.holder = new THREE.Group(); this.scene.add(this.holder);
    this.running = false;
  }

  show(part, ctx) {
    this.holder.clear();
    const obj = buildPart(part, {...ctx,inspect:true});
    const box = new THREE.Box3().setFromObject(obj); const centre = box.getCenter(new THREE.Vector3());
    obj.position.sub(centre);
    this.holder.add(obj);
    const radius = box.getBoundingSphere(new THREE.Sphere()).radius || 10;
    const dist = (radius / Math.sin((this.camera.fov / 2) * Math.PI / 180)) * 1.15;
    if(part.geo.type==='m2ssd')this.holder.rotation.y=Math.PI/2;
    else this.holder.rotation.y=0;
    this.camera.position.set(dist*.12, dist*.88, dist*.46); this.camera.lookAt(0, 0, 0);
    this.orbit.minDistance = radius * 1.1;
    this.orbit.maxDistance = dist * 3;
    this.orbit.update();
    this.camera.near = dist / 50; this.camera.far = dist * 10; this.camera.updateProjectionMatrix();
    if (!this.running) { this.running = true; const loop = (now) => { if (!this.running) return; this.render(now); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  }

  reveal(){
    const cover=this.holder.getObjectByName('Label');
    if(cover)cover.visible=!cover.visible;
  }

  async binary(){
    const root=new THREE.Group();
    root.scale.setScalar(.001);
    this.holder.updateWorldMatrix(true,true);
    this.holder.traverseVisible(m=>{
      if(!m.isMesh)return;
      const mesh=m.isInstancedMesh?new THREE.InstancedMesh(m.geometry,m.material,m.count):new THREE.Mesh(m.geometry,m.material);
      if(m.isInstancedMesh)mesh.instanceMatrix.copy(m.instanceMatrix);
      m.matrixWorld.decompose(mesh.position,mesh.quaternion,mesh.scale);
      mesh.name=m.name;root.add(mesh);
    });
    return new GLTFExporter().parseAsync(root,{binary:true});
  }

  render(now) {
    const w = this.canvas.clientWidth || 300; const h = this.canvas.clientHeight || 200;
    const pr = this.renderer.getPixelRatio();
    if (this.canvas.width !== Math.round(w * pr) || this.canvas.height !== Math.round(h * pr)) { this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
    this.orbit.update();
    this.renderer.render(this.scene, this.camera);
  }

  stop() { this.running = false; this.orbit.dispose(); this.holder.clear(); }
}
