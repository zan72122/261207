// 町の配置と組み立て
import * as THREE from 'three';
import { buildGround, h0, heightAt, initSnow, paintPath, stampAO, stampAOBox, keepBox, addLight, field, STEP, POND, RAMPS, terraceOf, markAll } from './terrain.js';
import { buildHouse, mailbox, HUE, snowMaterial } from './houses.js';
import { treeGeos, Forest, bigTree, lampPost, fence, rocks, mountains } from './nature.js';
import { buildSky } from './sky.js';
import { FX } from './fx.js';
import { mats, U } from './look.js';
import { oklch, rng, clamp, lerp, TAU, V, noise2 } from './util.js';
const C = oklch;

export const STAGES = [
  { pal: 'morning', y: 0, z: 0, sled: [0, 5.5], home: [-4.0, 3.75], houses: [['rabbit', -5.35, -1.1, .24], ['bear', -1.35, -2.1, .06], ['cat', 5.35, -1.1, -.24]], area: { x: 8.6, z0: 7.2, z1: -3.6 }, cam: { p: [0, 10.0, 21.5], l: [0, 2.55, -2.2] } },
  { pal: 'dusk', y: STEP, z: -14, sled: [0, -8.15], home: [-4.15, -9.95], houses: [['penguin', -6.15, -15.0, .34], ['pig', -2.75, -17.0, .10], ['fox', 3.75, -16.9, -.10], ['mouse', 7.0, -14.7, -.34]], area: { x: 8.9, z0: -6.7, z1: -17.4 }, cam: { p: [.1, 12.3, 7.4], l: [.1, 4.2, -16.0] } },
  { pal: 'night', y: STEP * 2, z: -28, sled: [0, -22.15], home: [-4.15, -24.0], houses: [['owl', -6.35, -28.0, .34], ['deer', -3.35, -31.0, .12], ['squirrel', 3.95, -30.9, -.12], ['sheep', 6.95, -27.9, -.34]], area: { x: 9.0, z0: -20.9, z1: -31.6 }, cam: { p: [.1, 12.1, -5.6], l: [.1, 8.45, -30.0] } },
];
export const TREE = { x: .35, z: -32.2, r: 1.5 };

export function buildWorld(scene) {
  const prop = mats.prop(), W = { prop, houses: [], trees: [], lamps: [], obstacles: [], scene };
  scene.add(buildSky(), mountains());
  // 道を先に描く
  STAGES.forEach((S, si) => { for (const [k, x, z, ry] of S.houses) { const dx = x + Math.sin(ry) * 2.4, dz = z + Math.cos(ry) * 2.4; paintPath([[S.sled[0], S.sled[1] - .5], [lerp(S.sled[0], dx, .55), lerp(S.sled[1], dz, .62)], [dx, dz], [x + Math.sin(ry) * 1.4, z + Math.cos(ry) * 1.4]], .62); } if (!si) paintPath([[-15, 5.3], [-9, 5.75], [-3, 5.9], [4, 5.75], [9, 5.95], [15, 5.5]], 1.05); });
  for (const R of RAMPS) paintPath([[R.x, R.z0 + 3.4], [R.x, R.z0 + .6]], .7);
  paintPath([[0, -24], [TREE.x, -29.4]], .8);
  STAGES.forEach((S, si) => S.houses.forEach(([k, x, z, ry], hi) => {
    const y = h0(x, z), H = buildHouse(k, x, z, ry, y - .02, prop); H.stage = si; H.idx = W.houses.length; W.houses.push(H); scene.add(H.group);
    const mx = H.w / 2 - .05 + .18, mb = mailbox(k, prop), side = x > 3 ? -1 : 1; const mp = H.toWorld(V(side * mx, 0, H.zf + 1.0)); mb.group.position.set(mp.x, h0(mp.x, mp.z), mp.z); mb.group.rotation.y = ry * .6; scene.add(mb.group); H.mb = mb; H.mbPos = mp;
    H.doorW = H.toWorld(V(0, 0, H.zf + .2)); H.stand = H.toWorld(V(-side * 1.05, 0, H.zf + 1.45)); H.mat = H.toWorld(V(0, 0, H.zf + 1.25)); H.standR = H.toWorld(V(0, k === 'mouse' ? .04 : .12, H.zf + (k === 'mouse' ? .98 : .42))); H.slideW = H.slides.map(([a, b]) => H.toWorld(V(a, 0, b)));
    const hw = H.w / 2, hd = H.d ? H.d / 2 : hw * .95; stampAOBox(x, z, hw, hd, ry, 1.5, .50); stampAO(mp.x, mp.z, .5, .35); keepBox(x, z, hw + .1, hd + .1, ry, .9, .25); const f = H.toWorld(V(0, 0, H.zf + .55)); keepBox(f.x, f.z, .55, .55, ry, .5, .35);
    W.obstacles.push({ x, z, r: Math.max(hw, hd) + .28 });
    H.light = addLight(f.x, f.z + .3, 4.1, .82); H.lightB = addLight(x, z, 3.2, .42);
  }));
  W.sledL = STAGES.map(S => addLight(S.sled[0], S.sled[1] - .3, 4.6, .30));
  W.heroL = addLight(.35, -25.8, 5.6, .55);
  buildGround(scene); scene.add(rocks(prop));
  // 木
  const r = rng(21), near = [[], [], []], T3 = [
    [[-8.3, -2.9, 1.15], [-3.35, -3.7, .92], [7.9, -3.0, 1.1], [-9.6, .9, 1.25], [9.7, .6, 1.2], [.75, -4.3, .72], [3.9, -4.0, .78], [-7.0, -4.2, .9], [9.0, -4.6, 1.0], [-10.2, 4.3, 1.1], [10.4, 4.0, 1.15], [-6.3, -5.0, 0.7]],
    [[-8.9, -15.6, 1.1], [-4.55, -18.5, .95], [1.75, -18.7, .70], [-.80, -18.9, .72], [5.75, -18.0, .95], [9.5, -15.8, 1.1], [-9.8, -11.6, 1.2], [10.1, -11.2, 1.15], [-8.0, -18.7, .95], [8.4, -18.4, 1.0], [-10.4, -7.9, 1.05], [10.8, -7.6, 1.1]],
    [[-9.0, -28.7, 1.1], [-5.3, -32.7, 1.05], [-1.6, -34.4, 1.15], [2.4, -34.3, 1.1], [5.95, -32.5, 1.0], [9.7, -28.6, 1.15], [-10.0, -24.6, 1.2], [10.3, -24.3, 1.15], [-8.2, -32.9, 1.2], [8.6, -32.4, 1.2], [-10.7, -21.4, 1.0], [10.9, -21.2, 1.05]]];
  T3.forEach((L, s) => L.forEach(([x, z, sc]) => { const y = h0(x, z); near[s].push({ x, y: y - .03, z, s: sc, snow: [.35, .55, .7][s], stage: s }); stampAO(x, z, 1.5 * sc, .42, .1); W.obstacles.push({ x, z, r: .55 * sc }); }));
  const gn = treeGeos(4, 32, 5, 30, 5), gf = treeGeos(3, 16, 2, 14, 2);
  W.forests = near.map(L => { const f = new Forest(L, gn, true); scene.add(f.g, f.c); W.trees.push(...L); return f; });
  const far = []; for (let i = 0; i < 9000 && far.length < 178; i++) { const x = r.range(-34, 34), z = r.range(-50, 4), ax = Math.abs(x); const side = ax > 12.0 + r() * 1.2, back = z < -36.8 && ax > 2.6 - (z + 37) * -.25; if (!(side || back)) continue; if (z < -37 ? r() < .25 : ax > 26) continue; if (far.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 2.3)) continue; far.push({ x, z, y: h0(x, z) + .15, s: r.range(.85, 1.55) * (z < -37 ? .85 : 1), snow: r.range(.6, 1) }); }
  const ff = new Forest(far, gf, false); scene.add(ff.g, ff.c); W.far = ff;
  // 大木
  const bt = bigTree(prop); bt.group.position.set(TREE.x, h0(TREE.x, TREE.z) - .05, TREE.z); scene.add(bt.group); W.big = bt; stampAO(TREE.x, TREE.z, 2.6, .5, .2); W.obstacles.push({ x: TREE.x, z: TREE.z, r: 1.7 }); bt.group.updateMatrixWorld();
  // 街灯・柵
  const lg = lampPost(prop), LP = [[-7.9, 2.0, 0], [7.8, 2.0, 0], [.95, -2.3, 0], [-8.7, -10.6, 1], [9.0, -10.4, 1], [1.66, -16.0, 1], [-8.7, -24.9, 2], [9.0, -24.7, 2], [-8.0, -30.4, 2], [8.75, -30.2, 2]];
  for (const [x, z, s] of LP) { const m = new THREE.Mesh(lg, prop); m.castShadow = m.receiveShadow = true; m.position.set(x, h0(x, z), z); scene.add(m); stampAO(x, z, .45, .4); W.lamps.push({ mesh: m, x, z, stage: s, y: h0(x, z), light: addLight(x, z, 3.0, .75) }); W.obstacles.push({ x, z, r: .32 }); }
  const fg = [fence(2.4, 1), fence(1.5, 2)]; for (const [x, z, ry, k] of [[-10.9, 2.6, .10, 0], [8.5, 2.35, -.10, 0], [-10.6, -9.6, .18, 0], [8.9, -9.15, -.18, 0], [-10.8, -23.6, .18, 0], [9.2, -23.2, -.18, 0], [-8.2, -.2, 1.35, 1], [7.7, .9, 1.75, 1]]) { const m = new THREE.Mesh(fg[k], prop); m.position.set(x, h0(x, z) - .02, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; scene.add(m); }
  W.fx = new FX(scene, snowMaterial({}, false));
  wireLights(W);
  return W;
}
export function wireLights(W) {
  const warm = C(.78, .155, 65), warm2 = C(.86, .125, 78), fx = W.fx;
  for (const H of W.houses) {
    H.gl = H.glows.map(g => fx.glows.add(H.toWorld(g.p), warm, g.s * 1.5, .85)); H.gl.push(fx.glows.add(H.toWorld(H.doorLocal.clone().add(V(0, .65, .15))), warm, 1.35, .9)); H.lampGl = H.lamps.map(p => fx.glows.add(H.toWorld(p), warm2, .85, 1.2)); H.lampB = H.lamps.map(p => fx.bulbs.add(H.toWorld(p), C(.92, .10, 82), .060));
    H.bulbs = H.garland.bulbs.map(b => ({ i: fx.bulbs.add(H.toWorld(b.p), b.c, .060), g: fx.glows.add(H.toWorld(b.p), b.c, .34, .8) })); H.smoke = fx.addSmoke(H.toWorld(H.chim));
  }
  for (const L of W.lamps) { const p = V(L.x, L.y + 2.43, L.z); L.gl = fx.glows.add(p, warm2, 1.7, 1.1); L.b = fx.bulbs.add(p, C(.92, .10, 82), .105); }
  const bt = W.big; bt.bulbs = bt.lights.map((p, i) => { const q = p.clone().applyMatrix4(bt.group.matrixWorld), c = [C(.90, .10, 85), C(.72, .19, 25), C(.70, .13, 245), C(.78, .15, 150)][i % 4]; return { i: fx.bulbs.add(q, c, .062), g: fx.glows.add(q, c, .36, .75), y: p.y }; }); bt.starGl = fx.glows.add(V(0, bt.star.position.y, .1).applyMatrix4(bt.group.matrixWorld), C(.88, .13, 85), 3.4, 1.2);
  bt.light = addLight(TREE.x, TREE.z + 1.4, 5.5, .8);
}
