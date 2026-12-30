import * as THREE from 'three';
import { Dog, Crab, Ship, Chest, makeTreasure, GEMS, SHELLS, castleParts, castMesh, makeBottle } from '../../src/cast.js';
import { THEMES } from '../../src/world.js';
window.EXTRA = () => {
  const g = (o, x = 0, z = 0, s = 1, r = 0) => { const p = new THREE.Group(); o.position.x += x; o.position.z += z; o.scale.multiplyScalar(s); o.rotation.y += r; p.add(o); return p; };
  const dogs = ['idle', 'dig', 'happy', 'run'].map((s, i) => { const d = new Dog(); d.yaw = [0.35, 0.9, -0.3, 1.1][i]; d.set(s); if (s === 'run') d.speed = 2; for (let k = 0; k < 40; k++) d.update(1 / 60, 0); return g(d.root, 0, 0, 1.5); });
  const crab = new Crab(); crab.update(0.1); const ship = new Ship(); ship.update(0.01); const ch = new Chest(4); ch.lit(2); ch.lid.rotation.x = -1.3;
  const cas = new THREE.Group(); castleParts(THEMES[0]).forEach((p, i) => { cas.add(castMesh(p.geo)); const s = castMesh(SHELLS[i % 4]()); s.position.set(...p.shell); s.scale.setScalar(p.shell[3]); cas.add(s); });
  const gems = new THREE.Group(); GEMS.forEach((q, i) => { const m = castMesh(q.g()); m.position.set((i % 3 - 1) * 0.35, 0.12, (i / 3 | 0) * 0.4); m.scale.setScalar(1.5); gems.add(m); }); SHELLS.forEach((q, i) => { const m = castMesh(q()); m.position.set((i - 1.5) * 0.42, 0.25, -0.5); gems.add(m); });
  const tr = [0, 1, 2, 3].map((i) => g(makeTreasure(i), 0, 0, 1.3));
  return [...dogs, g(crab.root, 0, 0, 2), g(ship.root, 0, 0, 0.75), new THREE.Group(), g(ch.root, 0, 0, 1.3), cas, gems, ...tr, g(makeBottle())];
};
