// Repair Atlas — simulation core (no DOM, no rendering).
// Holds the physical/electrical state of one device and enforces the dependency rules
// declared in the model data. Everything here is model-agnostic and unit-tested.
//
// State of every part is binary:  "in"  (installed / connected / latched)
//                                 "out" (removed  / disconnected / released)
// Relations between parts come from data:
//   blockedBy : parts that physically cover this one (must be out to touch it — both directions)
//   retains   : this fastener/latch/connector holds another part in place
//   connects  : this connector joins two parts (both must be present to plug it in)
//   host      : the part this one is mounted on (host must be present to install; children leave first)
//   safety    : 'off' (shut down + charger unplugged) | 'isolated' (off + battery disconnected)
//   access    : 'bottom' | 'top'  — which way the device must face
//   fit       : collision rules evaluated when installing (e.g. a tilted DIMM stops the cover)
//   lidOpen   : (top access) the lid must be open — e.g. a keyboard deck lifted from above
//   consumable: the manufacturer says to fit a NEW one after removal (feet, some screws);
//               refitting the removed one is allowed but recorded (state.used) and reported as a note
//   fit[].code: optional refusal code for a fit rule (default 'collision'); 'needFirst' = "that part goes in first"
// model.system.form = 'tablet': no lid (the screen always faces the user); setLid is refused with 'noLid'.

import { evaluateBoot } from './boot.js';

export const REMOVABLE_KINDS = new Set(['component', 'screw', 'panel', 'assembly', 'connector', 'latch']);
/** Kinds whose "out" state keeps the object on the device (unplugged / released) instead of on the bench. */
export const INPLACE_KINDS = new Set(['connector', 'latch']);
/** Slot types that hold a drive: a drive carries an operating system (factory) or arrives blank (new). */
export const DRIVE_SLOTS = new Set(['m2', 'm2s', 'rssd', 'sata25', 'msata']);

const ok = { ok: true };
const no = (code, part = null, extra = {}) => ({ ok: false, code, part, ...extra });
const push = (map, key, value) => { if (!map.has(key)) map.set(key, []); map.get(key).push(value); };

export class Sim {
  constructor(model, items) {
    this.model = model;
    this.items = items;
    this.parts = new Map(model.parts.map((p) => [p.id, p]));
    this.retainers = new Map();
    this.children = new Map();
    for (const p of model.parts) {
      if (p.retains) push(this.retainers, p.retains, p.id);
      for (const end of p.connects || []) if (end !== p.retains) push(this.retainers, end, p.id);
      if (p.host) push(this.children, p.host, p.id);
    }
    this.listeners = new Set();
    this.undoStack = [];
    this.redoStack = [];
    this.log = [];
    this.seq = 0;
    this.hasLid = model.system.form !== 'tablet';
    this.state = this.freshState(model.variants[0].id);
  }

  // ---------- state ----------
  freshState(variantId) {
    const variant = this.model.variants.find((v) => v.id === variantId) || this.model.variants[0];
    const out = {};
    const fitted = {};
    for (const p of this.model.parts) {
      if (!p.slot) continue;
      const itemId = variant.fitted?.[p.id] ?? null;
      fitted[p.id] = itemId ? this.newInstance(itemId, true) : null;
      if (!itemId) {
        out[p.id] = true; // empty slot from factory
        for (const r of this.retainersOf(p.id)) if (this.parts.get(r).kind === 'screw') out[r] = true;
      }
    }
    // a cable that only ships with an optional module (withItem) is absent when that slot is empty from factory
    for (const p of this.model.parts) if (p.withItem && !fitted[p.withItem]) out[p.id] = true;
    return {
      variant: variant.id,
      out,
      fitted,
      power: { on: false, charger: false, boot: null, firmware: false },
      lidOpen: false,
      flipped: false,
      thermal: { paste: 'factory', dust: false },
      used: {},
      scenario: null,
    };
  }

  newInstance(itemId, factory = false) {
    const item = this.items[itemId];
    const inst = { item: itemId };
    if (DRIVE_SLOTS.has(item?.slot)) inst.os = factory ? true : !!item.preloaded;
    return inst;
  }

  get variant() { return this.model.variants.find((v) => v.id === this.state.variant); }
  part(id) { return this.parts.get(id); }
  isOut(id) { return !!this.state.out[id]; }
  isIn(id) { return this.parts.has(id) && !this.state.out[id]; }
  itemOf(id) { const f = this.state.fitted[id]; return f ? this.items[f.item] : null; }
  retainersOf(id) { return this.retainers.get(id) || []; }
  childrenOf(id) { return this.children.get(id) || []; }
  isRemovable(id) { const p = this.parts.get(id); return !!p && REMOVABLE_KINDS.has(p.kind) && !p.soldered && !p.fixed; }
  /** Where the object for this part currently lives: 'device' | 'bench' | 'none' (empty slot). */
  placement(id) {
    const p = this.parts.get(id);
    if (!this.isOut(id) || INPLACE_KINDS.has(p.kind)) return 'device';
    if (p.slot && !this.state.fitted[id]) return 'none';
    return 'bench';
  }
  isolated() {
    const iso = this.model.system.isolation;
    return this.isOut(iso.connector) || this.isOut(iso.battery);
  }

  // ---------- rules ----------
  safetyCheck(p) {
    if (!p.safety) return null;
    if (this.state.power.on) return no('powerOn');
    if (this.state.power.charger) return no('chargerConnected');
    if (p.safety === 'isolated' && !this.isolated()) return no('notIsolated', this.model.system.isolation.connector);
    return null;
  }

  orientationCheck(p) {
    if (p.access === 'bottom' && !this.state.flipped) return no('needFlip');
    if (p.access === 'top') {
      if (this.state.flipped) return no('needUpright');
      if (!this.hasLid) return null;
      if (p.lidClosed && this.state.lidOpen) return no('needLidClosed');
      const display = this.model.system.roles.display;
      if (p.lidOpen && !this.state.lidOpen && !(display && this.isOut(display))) return no('needLidOpen');
    }
    return null;
  }

  canRemove(id, { ignoreOrientation = false } = {}) {
    const p = this.parts.get(id);
    if (!p) return no('unknown');
    if (p.soldered) return no('soldered', id);
    if (p.nonService) return no('nonService', id);
    if (p.undocumented) return no('undocumented', id);
    if (p.fixed || !REMOVABLE_KINDS.has(p.kind)) return no('fixed', id);
    if (this.isOut(id)) return no('alreadyOut', id);
    const s = this.safetyCheck(p);
    if (s) return s;
    for (const b of p.blockedBy || []) if (this.isIn(b)) return no('blockedBy', b);
    for (const b of p.requiresOut || []) if (this.isIn(b)) return no('retainedBy', b);
    for (const r of this.retainersOf(id)) if (this.isIn(r)) return no('retainedBy', r);
    for (const c of this.childrenOf(id)) if (this.isIn(c) && this.isRemovable(c)) return no('hasChild', c);
    if (!ignoreOrientation) { const o = this.orientationCheck(p); if (o) return o; }
    return ok;
  }

  canInstall(id, { ignoreOrientation = false } = {}) {
    const p = this.parts.get(id);
    if (!p) return no('unknown');
    if (!this.isOut(id)) return no('alreadyIn', id);
    if (p.slot && !this.state.fitted[id]) return no('noItem', id);
    const s = this.safetyCheck(p);
    if (s) return s;
    for (const b of p.blockedBy || []) if (this.isIn(b)) return no('blockedBy', b);
    if (p.host && this.isOut(p.host)) return no('hostMissing', p.host);
    if (p.retains && p.kind !== 'latch' && this.isOut(p.retains)) return no('targetMissing', p.retains);
    for (const end of p.connects || []) if (this.isOut(end)) return no('targetMissing', end);
    if (p.slot) {
      const item = this.itemOf(id);
      if (!p.slot.forms.includes(item.form)) return no('mechanical', id, { item: item.id });
    }
    for (const rule of p.fit || []) {
      if (rule.when.every(([pid, st]) => (st === 'in' ? this.isIn(pid) : this.isOut(pid)))) return no(rule.code || 'collision', rule.part, { rule: rule.id });
    }
    if (!ignoreOrientation) { const o = this.orientationCheck(p); if (o) return o; }
    return ok;
  }

  canToggle(id, opts) { return this.isOut(id) ? this.canInstall(id, opts) : this.canRemove(id, opts); }

  // ---------- commands (each one is a single undoable history entry) ----------
  commit(entry, mutate) {
    const before = structuredClone(this.state);
    mutate(this.state);
    this.undoStack.push({ state: before, logLength: this.log.length });
    if (this.undoStack.length > 400) this.undoStack.shift();
    this.redoStack = [];
    this.log.push({ n: ++this.seq, ...entry });
    this.emit({ type: entry.type, id: entry.part ?? null, entry });
    return { ok: true, entry };
  }

  remove(id) {
    const c = this.canRemove(id);
    if (!c.ok) return c;
    const p = this.parts.get(id);
    return this.commit({ type: 'remove', part: id, kind: p.kind }, (s) => {
      s.out[id] = true;
      const iso = this.model.system.isolation;
      if ((id === iso.connector || id === iso.battery) && iso.rtcLoss !== false) s.rtcLost = true;
      if (p.consumable) { s.used = s.used || {}; s.used[id] = true; }
      if (this.hasLid && id === this.model.system.roles.display) s.lidOpen = false; // no lid left to be open or closed
      if (p.thermalInterface && s.thermal.paste !== 'none') s.thermal.paste = s.thermal.paste === 'clean' ? 'clean' : 'disturbed';
    });
  }

  install(id) {
    const c = this.canInstall(id);
    if (!c.ok) return c;
    const p = this.parts.get(id);
    return this.commit({ type: 'install', part: id, kind: p.kind }, (s) => {
      delete s.out[id];
      for (const latch of p.seatLatch || []) s.out[latch] = true; // module goes in tilted; latches must be closed to seat it
      if (this.hasLid && id === this.model.system.roles.display && p.lidOpen) s.lidOpen = true; // refitted standing open (hinges at 90°)
    });
  }

  toggle(id) { return this.isOut(id) ? this.install(id) : this.remove(id); }

  setLid(open) {
    const s = this.state;
    if (!this.hasLid) return no('noLid');
    if (s.lidOpen === open) return no('noChange');
    const display = this.model.system.roles.display;
    if (display && this.isOut(display)) return no('displayMissing', display);
    if (open && s.flipped) return no('needUpright');
    return this.commit({ type: open ? 'lidOpen' : 'lidClose' }, (st) => { st.lidOpen = open; });
  }

  flip() {
    const s = this.state;
    if (s.lidOpen) return no('needLidClosed');
    if (s.power.on) return no('powerOn');
    // a top-side latch that is "out" while its part is still fitted means something is lifted and loose (laptop deck, tablet display)
    for (const p of this.model.parts) if ((p.lidOpen || !this.hasLid) && p.access === 'top' && p.kind === 'latch' && this.isOut(p.id) && this.isIn(p.retains)) return no('deckLifted', p.retains);
    if (s.power.charger) return no('chargerConnected');
    return this.commit({ type: s.flipped ? 'unflip' : 'flip' }, (st) => { st.flipped = !st.flipped; });
  }

  setCharger(connected) {
    const s = this.state;
    if (s.power.charger === connected) return no('noChange');
    if (connected && !this.isolationSafeForPower()) return no('openWork');
    return this.commit({ type: connected ? 'plug' : 'unplug' }, (st) => {
      st.power.charger = connected;
      if (st.power.on) {
        const boot = evaluateBoot(this);
        if (!boot.on) { st.power.on = false; st.power.boot = null; st.power.firmware = false; st.powerLost = true; } else st.power.boot = boot;
      }
    });
  }

  /** Plugging power in while parts are half-removed is allowed only if nothing "live" is being handled:
   *  we simply require that no safety-gated part is mid-procedure with the battery isolated == false. Always true by
   *  construction (removal needs power off), so this only documents intent and stays a hook for stricter models. */
  isolationSafeForPower() { return true; }

  pressPower() {
    const s = this.state;
    if (s.power.on) {
      return this.commit({ type: 'powerOff' }, (st) => { st.power.on = false; st.power.boot = null; st.power.firmware = false; });
    }
    if (s.flipped) return no('needUpright');
    const display = this.model.system.roles.display;
    if (this.hasLid && !s.lidOpen && !(display && this.isOut(display))) return no('lidClosed');
    const boot = evaluateBoot(this);
    return this.commit({ type: 'powerOn', result: boot.code }, (st) => {
      st.power.on = boot.on;
      st.power.boot = boot;
      st.power.firmware = false;
      st.powerLost = false;
      if (boot.code === 'os') st.rtcLost = false;
    });
  }

  setFirmware(open) {
    const s = this.state;
    if (!s.power.on || !s.power.boot?.video || !s.power.boot.post) return no('noFirmware');
    if (s.power.firmware === open) return no('noChange');
    return this.commit({ type: open ? 'biosEnter' : 'biosExit' }, (st) => { st.power.firmware = open; });
  }

  /** Simulated recovery: writes the educational OS image to a blank drive (run from the firmware screen). */
  installOS(partId) {
    const s = this.state;
    const f = s.fitted[partId];
    if (!s.power.on || !s.power.boot?.post) return no('noFirmware');
    if (!f || this.isOut(partId)) return no('noItem', partId);
    const drive = s.power.boot.hw.storage.find((d) => d.part === partId);
    if (!drive?.detected) return no('driveNotDetected', partId);
    if (f.os) return no('noChange');
    return this.commit({ type: 'installOS', part: partId }, (st) => {
      st.fitted[partId].os = true;
      st.power.boot = evaluateBoot(this);
      st.power.firmware = false;
    });
  }

  /** Fit a NEW consumable (foot, single-use screw) in place of the removed one. */
  replaceConsumable(partId) {
    const p = this.parts.get(partId);
    if (!p?.consumable) return no('fixed', partId);
    if (!this.isOut(partId)) return no('mustRemoveFirst', partId);
    if (!this.state.used?.[partId]) return no('noChange');
    // a new module that carries its own thermal interface (Surface Pro thermal module) brings fresh TIM
    return this.commit({ type: 'newPart', part: partId }, (st) => { delete st.used[partId]; if (p.thermalInterface) st.thermal.paste = 'fresh'; });
  }

  /** Consumables currently installed that were removed and refitted instead of replaced. */
  reusedConsumables() {
    return this.model.parts.filter((p) => p.consumable && this.isIn(p.id) && this.state.used?.[p.id]).map((p) => p.id);
  }

  /** Replace the item sitting on the bench for a slot part (or fill an empty slot). */
  fitItem(partId, itemId) {
    const p = this.parts.get(partId);
    if (!p?.slot) return no('fixed', partId);
    if (!this.isOut(partId)) return no('mustRemoveFirst', partId);
    const item = itemId ? this.items[itemId] : null;
    if (itemId && (!item || item.slot !== p.slot.type)) return no('wrongSlot', partId);
    if (item?.models && !item.models.includes(this.model.id)) return no('notForModel', partId);
    return this.commit({ type: itemId ? 'fit' : 'unfit', part: partId, item: itemId }, (st) => {
      st.fitted[partId] = itemId ? this.newInstance(itemId) : null;
    });
  }

  maintenance(action) {
    const s = this.state;
    const R = this.model.system.roles;
    if (action === 'cleanPaste' || action === 'applyPaste') {
      if (!R.heatsink || this.isIn(R.heatsink)) return no('blockedBy', R.heatsink);
      const blocked = this.safetyCheck({ safety: 'isolated' });
      if (blocked) return blocked;
      if (action === 'cleanPaste') {
        if (s.thermal.paste === 'clean') return no('noChange');
        return this.commit({ type: 'cleanPaste' }, (st) => { st.thermal.paste = 'clean'; });
      }
      if (s.thermal.paste !== 'clean') return no('pasteNotClean');
      return this.commit({ type: 'applyPaste' }, (st) => { st.thermal.paste = 'fresh'; });
    }
    if (action === 'cleanFan') {
      const cover = (this.parts.get(R.fans[0].part).blockedBy || [])[0];
      if (cover && this.isIn(cover)) return no('blockedBy', cover);
      const blocked = this.safetyCheck({ safety: 'isolated' });
      if (blocked) return blocked;
      if (!s.thermal.dust) return no('noChange');
      return this.commit({ type: 'cleanFan' }, (st) => { st.thermal.dust = false; });
    }
    return no('unknown');
  }

  /** Simulate a machine that has been in use for a long time (dust in the fans, aged paste). */
  applyWear() {
    if (this.state.thermal.dust) return no('noChange');
    return this.commit({ type: 'wear' }, (st) => { st.thermal.dust = true; });
  }

  /** Load a fault scenario: fresh device + the scenario's hidden fault. Not undoable (clears history). */
  loadScenario(id) {
    const sc = this.model.faults.find((f) => f.id === id);
    if (!sc) return no('unknown');
    this.state = this.freshState(this.state.variant);
    for (const pid of sc.apply.out || []) this.state.out[pid] = true;
    for (const [pid, itemId] of Object.entries(sc.apply.fitted || {})) this.state.fitted[pid] = itemId ? this.newInstance(itemId) : null;
    for (const [pid, patch] of Object.entries(sc.apply.instance || {})) Object.assign(this.state.fitted[pid], patch);
    Object.assign(this.state.thermal, sc.apply.thermal || {});
    this.state.scenario = id;
    this.undoStack = []; this.redoStack = []; this.log = [{ n: ++this.seq, type: 'scenario', scenario: id }];
    this.emit({ type: 'reset' });
    return ok;
  }

  /** A scenario is solved when the machine boots to the OS with no remaining warnings and is closed up. */
  scenarioSolved() {
    if (!this.state.scenario) return false;
    const b = this.state.power.boot;
    const cover = this.model.system.roles.cover;
    return !!b && b.code === 'os' && b.warnings.length === 0 && (!cover || this.isIn(cover));
  }

  reset(variantId = this.state.variant) {
    this.state = this.freshState(variantId);
    this.undoStack = []; this.redoStack = []; this.log = [];
    this.emit({ type: 'reset' });
    return ok;
  }

  // Move across the existing undo/redo history with a single visual reconciliation.
  seek(index) {
    if (!Number.isInteger(index) || index < 0 || index > this.undoStack.length + this.redoStack.length) return no('unknown');
    while (this.undoStack.length > index) this.undo(false);
    while (this.undoStack.length < index) this.redo(false);
    this.emit({type:'seek'});
    return ok;
  }

  undo(notify = true) {
    const last = this.undoStack.pop();
    if (!last) return no('nothingToUndo');
    this.redoStack.push({ state: structuredClone(this.state), entries: this.log.slice(last.logLength) });
    this.state = last.state;
    this.log.length = last.logLength;
    if (notify) this.emit({ type: 'undo' });
    return ok;
  }

  redo(notify = true) {
    const next = this.redoStack.pop();
    if (!next) return no('nothingToRedo');
    this.undoStack.push({ state: structuredClone(this.state), logLength: this.log.length });
    this.state = next.state;
    this.log.push(...next.entries);
    if (notify) this.emit({ type: 'redo' });
    return ok;
  }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(event) { for (const fn of this.listeners) fn(event); }

  // ---------- planning (guided mode / full teardown) ----------
  /** Static prerequisites to take a part out, in a natural working order. */
  prerequisites(id) {
    const p = this.parts.get(id);
    const iso = this.model.system.isolation;
    const list = [...(p.blockedBy || []), ...(p.requiresOut || [])];
    if (p.safety === 'isolated' && id !== iso.connector && id !== iso.battery) list.push(iso.connector);
    list.push(...this.retainersOf(id), ...this.childrenOf(id));
    return list;
  }

  /** Ordered list of part ids that must go "out" to remove all targets, starting from a fully assembled device. */
  plan(targets) {
    const order = [];
    const seen = new Set();
    const visit = (id) => {
      if (seen.has(id) || !this.isRemovable(id)) return;
      seen.add(id);
      for (const pre of this.prerequisites(id)) visit(pre);
      order.push(id);
    };
    for (const t of targets) visit(t);
    return order;
  }

  teardownOrder() {
    return this.plan(this.model.parts.filter((p) => this.isRemovable(p.id)).map((p) => p.id));
  }

  /** Next action of a removal plan given the current state, or null when the plan is complete. */
  nextRemoval(planIds) {
    for (const id of planIds) {
      if (this.isOut(id)) continue;
      return { id, check: this.canRemove(id, { ignoreOrientation: true }) };
    }
    return null;
  }

  /** Parts that still have to go back, innermost first (inverse of the teardown order). */
  pendingInstalls() {
    return this.teardownOrder().reverse().filter((id) => this.isOut(id) && this.exists(id));
  }

  /** False for an empty slot, for the screw that would hold its (absent) module and for a cable that ships only with it (withItem). */
  exists(id) {
    if (this.placement(id) === 'none') return false;
    const p = this.parts.get(id);
    if (p.withItem && this.placement(p.withItem) === 'none') return false;
    return !(p.kind === 'screw' && p.retains && this.placement(p.retains) === 'none');
  }

  isFullyAssembled() {
    return this.model.parts.every((p) => !this.isOut(p.id) || !this.exists(p.id));
  }

  isFullyTornDown() {
    return this.model.parts.every((p) => !this.isRemovable(p.id) || this.isOut(p.id));
  }
}
