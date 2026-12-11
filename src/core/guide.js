// Repair Atlas — step resolver and procedures (no DOM, no rendering).
// Turns a goal ("get this part out", "put everything back", "boot it") into the next single physical
// action, derived from the same rules that block the user in free mode. Nothing here is scripted per
// model: the steps come out of the dependency data.
//
// A step is one of:
//   { kind: 'sys', op }            op ∈ powerOff | powerOn | plug | unplug | flip | lidOpen | lidClose
//   { kind: 'out', id }            remove / disconnect / release a part
//   { kind: 'in', id }             install / connect / latch a part
//   { kind: 'fit', part, item }    swap the item that belongs to a slot (done on the bench)
//   { kind: 'act', action }        maintenance action (cleanPaste | applyPaste | cleanFan)
//   { kind: 'blocked', id, check } nothing can be done automatically; `check` says why

const sys = (op) => ({ kind: 'sys', op });
const MAX_DEPTH = 40;

/** Step needed before the device can be turned over (or back). */
function toFlip(sim) {
  const s = sim.state;
  // a deck lifted on its magnets must be seated first — after reconnecting whatever cable it carries
  const lifted = sim.model.parts.find((p) => p.kind === 'latch' && p.lidOpen && p.access === 'top' && sim.isOut(p.id) && sim.isIn(p.retains));
  if (lifted) {
    const cable = sim.model.parts.find((p) => p.kind === 'connector' && p.retains === lifted.retains && sim.isOut(p.id) && sim.canInstall(p.id).ok);
    if (cable) return { kind: 'in', id: cable.id };
    if (!s.lidOpen) return sys('lidOpen');
    return { kind: 'in', id: lifted.id };
  }
  if (s.lidOpen) return sys('lidClose');
  if (s.power.on) return sys('powerOff');
  if (s.power.charger) return sys('unplug');
  return sys('flip');
}

/** Step needed to face the device the right way for a part, or null when it already is. */
export function orientFor(sim, part) {
  const s = sim.state;
  if (part.access === 'bottom' && !s.flipped) return toFlip(sim);
  if (part.access === 'top') {
    if (s.flipped) return toFlip(sim);
    if (part.lidClosed && s.lidOpen) return sys('lidClose');
    const display = sim.model.system.roles.display;
    if (part.lidOpen && !s.lidOpen && !(display && sim.isOut(display))) return sys('lidOpen');
  }
  return null;
}

export function stepToRemove(sim, id, depth = 0) {
  if (depth > MAX_DEPTH) return { kind: 'blocked', id, check: { ok: false, code: 'unknown', part: id } };
  const c = sim.canRemove(id, { ignoreOrientation: true });
  if (c.ok) return orientFor(sim, sim.part(id)) || { kind: 'out', id };
  switch (c.code) {
    case 'alreadyOut': return null;
    case 'powerOn': return sys('powerOff');
    case 'chargerConnected': return sys('unplug');
    case 'notIsolated':
    case 'blockedBy':
    case 'retainedBy':
    case 'hasChild':
      return stepToRemove(sim, c.part, depth + 1) || { kind: 'blocked', id, check: c };
    default: return { kind: 'blocked', id, check: c };
  }
}

export function stepToInstall(sim, id, depth = 0) {
  if (depth > MAX_DEPTH) return { kind: 'blocked', id, check: { ok: false, code: 'unknown', part: id } };
  const c = sim.canInstall(id, { ignoreOrientation: true });
  if (c.ok) return orientFor(sim, sim.part(id)) || { kind: 'in', id };
  switch (c.code) {
    case 'alreadyIn': return null;
    case 'powerOn': return sys('powerOff');
    case 'chargerConnected': return sys('unplug');
    case 'notIsolated':
    case 'blockedBy':
      return stepToRemove(sim, c.part, depth + 1) || { kind: 'blocked', id, check: c };
    case 'hostMissing':
    case 'targetMissing':
      return stepToInstall(sim, c.part, depth + 1) || { kind: 'blocked', id, check: c };
    case 'needFirst':
    case 'collision': {
      // something under this part is not seated: secure it first (close its latches / fit its screw)
      const rule = (sim.part(id).fit || []).find((r) => r.id === c.rule);
      for (const [pid, st] of rule?.when || []) {
        if (st !== 'out') continue;
        const step = stepToInstall(sim, pid, depth + 1);
        if (step) return step;
      }
      return { kind: 'blocked', id, check: c };
    }
    default: return { kind: 'blocked', id, check: c };
  }
}

/** Next step to put the whole device back together, or null when it is assembled. */
export function stepToAssemble(sim) {
  // Always work on the innermost missing part: anything that has to come off to reach it is later in
  // the order and goes back afterwards, so the guide can never oscillate between opening and closing.
  let blocked = null;
  for (const id of sim.pendingInstalls()) {
    const step = stepToInstall(sim, id);
    if (!step) continue;
    if (step.kind !== 'blocked') return step;
    blocked ??= step;
  }
  return blocked;
}

/** Next step to turn the device upright, open it and press the power button. */
export function stepToBoot(sim) {
  const s = sim.state;
  if (s.power.on) return null;
  if (s.flipped) return toFlip(sim);
  const display = sim.model.system.roles.display;
  if (sim.hasLid && !s.lidOpen && !(display && sim.isOut(display))) return sys('lidOpen');
  return sys('powerOn');
}

/** Execute one step on the simulation. Returns the command result ({ ok } or a reason). */
export function perform(sim, step) {
  switch (step.kind) {
    case 'sys':
      switch (step.op) {
        case 'powerOff': return sim.state.power.on ? sim.pressPower() : { ok: false, code: 'noChange' };
        case 'powerOn': return sim.state.power.on ? { ok: false, code: 'noChange' } : sim.pressPower();
        case 'plug': return sim.setCharger(true);
        case 'unplug': return sim.setCharger(false);
        case 'flip': return sim.flip();
        case 'lidOpen': return sim.setLid(true);
        case 'lidClose': return sim.setLid(false);
        default: return { ok: false, code: 'unknown' };
      }
    case 'out': return sim.remove(step.id);
    case 'in': return sim.install(step.id);
    case 'fit': return sim.fitItem(step.part, step.item);
    case 'act': return sim.maintenance(step.action);
    default: return { ok: false, code: step.check?.code || 'unknown', part: step.check?.part ?? null };
  }
}

/** The part (or pseudo-part) a step acts on — what the 3D view should highlight. */
export function stepTarget(sim, step) {
  if (!step) return null;
  if (step.kind === 'out' || step.kind === 'in' || step.kind === 'blocked') return step.id;
  if (step.kind === 'fit') return step.part;
  if (step.kind === 'act') return step.action === 'cleanFan' ? sim.model.system.roles.fans[0].part : sim.model.system.roles.cpu;
  if (step.kind === 'sys') {
    if (step.op === 'plug' || step.op === 'unplug') return '@charger';
    if (step.op === 'lidOpen' || step.op === 'lidClose') return sim.model.system.roles.display;
    return sim.model.system.roles.frame;
  }
  return null;
}

const ACTION_NEEDED = {
  cleanPaste: (s) => s.thermal.paste !== 'clean' && s.thermal.paste !== 'fresh',
  applyPaste: (s) => s.thermal.paste !== 'fresh',
  cleanFan: (s) => !!s.thermal.dust,
};

/**
 * A procedure is an ordered list of goals (phases). The current step is always recomputed from the
 * simulation state, so the user may do things by hand, undo, or wander off and the guide stays correct.
 *
 * spec: { remove?: [partId], fit?: [{ part, item }], actions?: [action], assemble?: bool, boot?: bool }
 * (a `fit` is followed by an `install` phase that opens the machine as far as needed and seats the new part)
 */
export class Procedure {
  constructor(sim, spec) {
    this.sim = sim;
    this.spec = spec;
    this.phases = [];
    if (spec.remove?.length) this.phases.push('remove');
    if (spec.fit?.length) this.phases.push('fit', 'install');
    if (spec.actions?.length) this.phases.push('act');
    if (spec.assemble) this.phases.push('assemble');
    if (spec.boot) this.phases.push('boot');
    this.index = 0;
    this.bootTried = false;
    this.steps = 0;
  }

  phaseStep(phase) {
    const sim = this.sim; const spec = this.spec;
    if (phase === 'remove') {
      for (const id of spec.remove) if (sim.isIn(id)) return stepToRemove(sim, id);
      return null;
    }
    if (phase === 'fit') {
      for (const { part, item } of spec.fit) {
        if ((sim.state.fitted[part]?.item ?? null) === item) continue;
        if (sim.isIn(part)) return stepToRemove(sim, part);
        return { kind: 'fit', part, item };
      }
      return null;
    }
    if (phase === 'install') {
      for (const { part } of spec.fit) if (sim.isOut(part) && sim.placement(part) !== 'none') return stepToInstall(sim, part);
      return null;
    }
    if (phase === 'act') {
      for (const action of spec.actions) if (ACTION_NEEDED[action]?.(sim.state)) return { kind: 'act', action };
      return null;
    }
    if (phase === 'assemble') return stepToAssemble(sim);
    if (phase === 'boot') return this.bootTried ? null : stepToBoot(sim);
    return null;
  }

  /** { phase, step } for the next thing to do, or { done: true }. Phases never go backwards. */
  current() {
    while (this.index < this.phases.length) {
      const phase = this.phases[this.index];
      const step = this.phaseStep(phase);
      if (step) return { phase, step, done: false };
      this.index++;
    }
    return { phase: null, step: null, done: true };
  }

  get phase() { return this.phases[Math.min(this.index, this.phases.length - 1)] ?? null; }

  /** Perform the current step. */
  advance() {
    const cur = this.current();
    if (cur.done) return { ok: false, code: 'noChange' };
    if (cur.step.kind === 'blocked') return cur.step.check;
    const res = perform(this.sim, cur.step);
    if (res.ok) {
      this.steps++;
      if (cur.phase === 'boot' && cur.step.op === 'powerOn') this.bootTried = true;
    }
    return res;
  }

  /** Progress of the current phase as { done, total } part counts (null for phases without a count). */
  progress() {
    const sim = this.sim; const phase = this.phases[this.index];
    if (phase === 'remove') {
      const plan = sim.plan(this.spec.remove).filter((id) => sim.exists(id));
      return { done: plan.filter((id) => sim.isOut(id)).length, total: plan.length };
    }
    if (phase === 'assemble') {
      const all = sim.teardownOrder().filter((id) => sim.exists(id));
      return { done: all.filter((id) => sim.isIn(id)).length, total: all.length };
    }
    return null;
  }

  /** Run to completion synchronously (tests, "instant" mode). Returns the number of steps performed. */
  runAll(limit = 2000) {
    let n = 0;
    while (n < limit) {
      const cur = this.current();
      if (cur.done || cur.step.kind === 'blocked') break;
      const res = this.advance();
      if (!res.ok) break;
      n++;
    }
    return n;
  }
}
