// Store the physical simulation independently of camera, transient UI and undo history.
const key = id => 'repair-atlas:bench:v1:' + id;

export function readProgress(model, items) {
  try {
    const record = JSON.parse(localStorage.getItem(key(model.id)));
    const state = record?.state;
    if (!state || !model.variants.some(v => v.id === state.variant)) return null;
    if (!state.power || !state.thermal || !state.used || !state.out || !state.fitted) return null;
    if (state.scenario && !model.faults.some(f => f.id === state.scenario)) return null;
    if (Object.keys(state.out).some(id => !model.parts.some(p => p.id === id))) return null;
    if (Object.values(state.fitted).some(f => f && !Object.hasOwn(items, f.item))) return null;
    if (state.power.boot && !state.power.boot.hw) return null;
    return record;
  } catch { return null; }
}

export function saveProgress(sim, challenge, ids) {
  try {
    const record = {
      time: Date.now(), state: sim.state, challenge,
      done: ids.filter(id => sim.isOut(id)).length, total: ids.length
    };
    localStorage.setItem(key(sim.model.id), JSON.stringify(record));
    return true;
  } catch { return false; }
}

export function score({ hint, errors }) {
  return Math.max(0, 100 - (hint ? 25 : 0) - errors * 5);
}
