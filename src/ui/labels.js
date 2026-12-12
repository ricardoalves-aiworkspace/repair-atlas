import { Box3, Vector3 } from 'three';
import { h } from './dom.js';

// Called while the temporary inspection transforms are active.
export function makeLabels(root, scene, enabled, name, select) {
  const box = new Box3(), point = new Vector3();
  const tags = new Map();
  let last = 0;
  return () => {
    const active = enabled() && scene.layer !== 'normal';
    root.hidden = !active;
    if (!active || performance.now() - last < 80) return;
    last = performance.now();
    const r = scene.model.system.roles;
    const ids = new Set([...scene.guideIds, r.battery, r.storage?.[0]?.part, r.fans?.[0]?.part, r.board, r.heatsink]);
    const { clientWidth:w, clientHeight:hgt } = scene.canvas;
    const placed = [];
    for (const [id, tag] of tags) {
      if (!ids.has(id)) { tag.remove(); tags.delete(id); } else tag.hidden = true;
    }
    for (const id of ids) {
      const obj = scene.objs.get(id);
      if (!obj?.visible || obj.userData.place !== 'device') continue;
      box.setFromObject(obj).getCenter(point).project(scene.camera);
      if (Math.abs(point.z) > 1) continue;
      const x = Math.round((1 + point.x)*w/2);
      const y = Math.round((1 - point.y)*hgt/2);
      const width = w < 600 ? 106 : 150;
      if (x < width/2 || x > w-width/2 || y < 104 || y > hgt-55) continue;
      if (placed.some(p => Math.abs(x-p.x) < width && Math.abs(y-p.y) < 40)) continue;
      placed.push({x,y});
      if (!tags.has(id)) {
        const tag = h('button', { onclick:() => select(id) });
        root.append(tag); tags.set(id, tag);
      }
      const tag = tags.get(id);
      const title = name(id);
      if (tag.title !== title) tag.textContent = tag.title = title;
      tag.style.left = x+'px'; tag.style.top = y+'px';
      tag.hidden = false;
    }
  };
}
