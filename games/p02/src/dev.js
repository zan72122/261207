// 開発用：生きものと本をならべて見る（?dev のときだけ読む）
import * as THREE from 'three';
import { BirdMesh, FishMesh, Whale, Owl, BookMesh } from './game/creatures.js';
export function dev(G) {
  const { R, world, cast } = G, V = (x, y, z) => new THREE.Vector3(x, y, z), q = (y, x = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
  const B = new BirdMesh(R, cast, 64, 40), S = { n: 32, a: new Float32Array(256), q: new Float32Array(256), b: new Float32Array(256), c: new Float32Array(256) }; for (let i = 0; i < 32; i++) { const sp = i % 4, row = i >> 2, perch = row % 2, x = (sp - 1.5) * .32, y = perch ? .75 : 1.05 + (row >> 1) * .12, z = 17 + (row >> 1) * .7; S.a.set([x + (row >> 1) * .13, y, z, 1], i * 4); const k = q((row >> 1) * .9 + .5 - row * .2); S.q.set([k.x, k.y, k.z, k.w], i * 4); S.b.set([sp + (i % 7) / 8, i * 1.3, perch ? 0 : 1, perch], i * 4); S.c.set([perch ? Math.sin(i) * .6 : 0, 0, 0, 0], i * 4); } G.drawBirds = () => B.draw(S, R.cam.position); G.birdS = S;
  const F = new FishMesh(R, cast, 8); for (let i = 0; i < 6; i++) { F.at.iA.array.set([(i - 2.5) * .5, 1.5, 15.6, .35], i * 4); const k = q(1.2 + i * .1); F.at.iQ.array.set([k.x, k.y, k.z, k.w], i * 4); F.at.iB.array.set([i % 4, i, 1, 0], i * 4); } F.commit(6);
  const W = new Whale(R, cast); W.mesh.visible = true; W.mesh.position.set(-7, 1.5, 24); W.mesh.rotation.y = 1.9; G.whale = W; const O = new Owl(R, cast); O.group.position.set(-1.1, .72, 17.2); O.group.rotation.y = .3; O.update(.1, V(-.5, 1.2, 19)); G.owl = O;
  const K = new BookMesh(R, cast, world.tex, 'book0', 8); const up = q(0, 0, 0); for (let i = 0; i < 5; i++) K.put(i, V(1.3 + i * .42, 1.0, 17.2), [0, .25, .6, 1, 1.15][i], q(0, .9), .20, .30, .05, [6, 2, 4, 5, 0][i], .8, i > 3 ? -.2 : 0, i * .3, i % 4); K.commit(5); void up;
}
