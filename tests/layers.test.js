import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh } from 'three';
import { AtlasScene } from '../src/engine/scene.js';
import { MODELS } from '../src/data/catalog.js';
import { Sim } from '../src/core/sim.js';
import { ITEMS } from '../src/data/items.js';

// Exercise the real layer transformation with lightweight objects and no WebGL context.
for (const model of MODELS.filter(m => m.status === 'modeled')) {
  test(model.id + ': inspection restores the original assembly and simulation', () => {
    const sim = new Sim(model, ITEMS);
    const scene = new Group(), flipPivot = new Group(), service = new Group();
    scene.add(flipPivot);
    flipPivot.add(service);
    const objs = new Map();
    for (const p of model.parts) {
      const obj = new Mesh();
      (p.frame === 'top' ? flipPivot : service).add(obj);
      objs.set(p.id, obj);
    }
    const bench = Object.assign(Object.create(AtlasScene.prototype), {
      scene, model, sim, flipPivot, frames: { service }, objs, spacing: 30,
      tray: new Group(), charger: new Group()
    });
    const roles = model.system.roles;
    const cover = objs.get(sim.hasLid ? roles.cover : roles.display);
    const original = JSON.stringify(sim.state);
    const material = cover.material;
    bench.layer = 'inside';
    bench.withLayers(() => assert.equal(cover.visible, false));
    assert.equal(cover.visible, true);
    bench.layer = 'spread';
    bench.withLayers(() => assert.equal(Math.abs(cover.position.y), 120));
    bench.layer = 'xray';
    bench.drawScene = () => {
      assert.equal(cover.material.transparent, true);
      throw new Error('interrupted');
    };
    assert.throws(() => bench.withLayers(bench.drawScene), /interrupted/);
    assert.equal(cover.material, material);
    assert.equal(flipPivot.rotation.z, 0);
    assert.equal(flipPivot.position.y, 0);
    assert.ok(bench.tray.visible && bench.charger.visible);
    for (const obj of objs.values()) assert.ok(obj.visible && obj.position.y === 0);
    assert.equal(JSON.stringify(sim.state), original);
  });
}
