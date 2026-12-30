// 村ひとつ分の景色をまとめる
import * as T from 'three';
import { U, casters, rng, ss, clamp } from './common.js';
import { blob, textures, heightTex, BASE } from './assets.js';
import { buildVillage, Props } from './village.js';
import { buildTerrain, Ground } from './terrain.js';
import { buildSky, buildFar, buildWater, setDay, Day } from './sky.js';
import { Scatter, Grass, readImage } from './flora.js';
import { Post, Shadows } from './post.js';

export async function makeWorld(canvas, tick = () => {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!new URLSearchParams(location.search).get('shot') }); r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.info.autoReset = false; r.sortObjects = true;
  const scene = new T.Scene(); scene.matrixWorldAutoUpdate = true; const cam = new T.PerspectiveCamera(46, 4 / 3, .12, 2400); cam.layers.set(0);
  const [W, L, G0, G2] = await Promise.all([blob('world'), fetch(BASE + 'layout.json').then(q => q.json()), readImage(BASE + 'ground0.webp'), readImage(BASE + 'ground2.webp'), textures(r, tick)]); tick();
  const h = heightTex(W), ground = new Ground(W, h), V = buildVillage(W, scene), ter = buildTerrain(W, h, scene), sky = buildSky(scene); buildFar(W, scene); buildWater(W, scene); tick();
  const R = rng(9), gy = (x, z) => ground.y(x, z), grassAt = (x, z) => clamp(1 - G0.at(x, z, 0) - G0.at(x, z, 1) - G0.at(x, z, 2) - G2.at(x, z, 0));
  // 木
  const KN = ['linden', 'apple', 'poplar', 'olive'], trees = new Scatter(W, scene, KN, L.trees.map(([x, z, k, s]) => { const c = .9 + .2 * R(); return { x, y: gy(x, z) - .03, z, k, s, r: R() * 6.283, c: [c * (.95 + .12 * R()), c, c * .95] }; }), { near: 19, sway: .16, tr: .55, cast: true, trunk: true });
  const ft = W.get(W.farTrees), far = []; for (let i = 0; i < ft.length; i += 6) far.push({ x: ft[i], y: ft[i + 1], z: ft[i + 2], s: ft[i + 3] / 3.1 * (.8 + .4 * R()), h: .9 + .3 * R(), r: ft[i + 4], k: ft[i + 5], c: [.8 + .3 * R(), .9 + .2 * R(), .8] });
  const farT = new Scatter({ ...W, flora: { farA: W.flora.farA, farA_1: W.flora.farA_1 || W.flora.farA, farB: W.flora.farB, farB_1: W.flora.farB_1 || W.flora.farB } }, scene, ['farA', 'farB'], far, { near: 95, sway: .05, tr: .2, cast: false });
  // 麦
  const F = L.field, cr = Math.cos(F.rot), sr = Math.sin(F.rot), wheat = []; const st = .36; for (let v = -F.d / 2 + .3; v < F.d / 2 - .2; v += st) for (let u = -F.w / 2 + .3; u < F.w / 2 - .2; u += st) { const a = u + (R() - .5) * st * .9, b = v + (R() - .5) * st * .9, x = F.c[0] + a * cr + b * sr, z = F.c[1] - a * sr + b * cr; if (G0.at(x, z, 2) < .45) continue; const c = .86 + .28 * R(); wheat.push({ x, y: gy(x, z) - .02, z, u: R(), k: (R() * 3) | 0, s: .82 + .3 * R(), r: R() * 6.283, c: [c, c * (.96 + .08 * R()), c * .95], d: 0, fu: a, fv: b }); }
  const crop = new Scatter(W, scene, ['wheat0', 'wheat1', 'wheat2'], wheat, { near: 9, sway: .55, tr: .75, def: { CROP: 1 }, cull: 1.3, thin: .62 });
  // 花：g は咲く順の組（営みがひとつ戻るごとに一組ずつ咲く）
  const FL = ['poppy', 'daisy', 'corn', 'lav'], fl = []; const lane = (x, z) => G0.at(x, z, 1); let tries = 0; while (fl.length < 1500 && tries++ < 60000) { const a = R() * 6.283, q = 13 + 50 * Math.sqrt(R()), x = Math.cos(a) * q, z = Math.sin(a) * q; if (grassAt(x, z) < .8) continue; let near = 0; for (const [dx, dz] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6], [2.6, 2.6], [-2.6, 2.6]]) near = Math.max(near, lane(x + dx, z + dz), G0.at(x + dx, z + dz, 0) * .8); if (R() > near * .9 + .05) continue; const k = R() < .34 ? 0 : R() < .55 ? 1 : R() < .6 ? 2 : 3, n = 3 + R() * 6 | 0; for (let i = 0; i < n; i++) { const e = R() * 6.283, w = .12 + .5 * R(), X = x + Math.cos(e) * w, Z = z + Math.sin(e) * w; if (grassAt(X, Z) < .7) continue; fl.push({ x: X, y: gy(X, Z) - .01, z: Z, k, s: .75 + .5 * R(), r: R() * 6.283, c: [1, 1, 1], d: 0, u: R(), g: (R() * 5) | 0 }); } }
  const flowers = new Scatter(W, scene, FL, fl, { near: 8, far: 42, sway: .5, tr: .7, def: { CROP: 1 }, cull: .8, thin: .7 }); const grass = new Grass(scene, grassAt); tick();
  const post = new Post(r), shd = new Shadows(r), fr = new T.Frustum(), pm = new T.Matrix4(), tmp = new T.Vector3(); let frame = 0, sunKey = 0;
  const w = { r, scene, cam, W, L, V, ground, gy, G0, grassAt, trees, crop, wheat, flowers, fl, grass, ter, post, shd, sky, Day, setDay, focus: new T.Vector3(), q: { dpr: 1, ms: 4, grass: 1, lod: 1 }, white: 0, casters, R,
    resize(W0, H0, dpr) { r.setPixelRatio(1); r.setSize(Math.round(W0 * dpr), Math.round(H0 * dpr), false); cam.aspect = W0 / H0; post.size(Math.round(W0 * dpr), Math.round(H0 * dpr), w.q.ms); },
    update(dt) { cam.updateMatrixWorld(); cam.updateProjectionMatrix(); U.uCam.value.setFromMatrixPosition(cam.matrixWorld); fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const c = U.uCam.value; sky.update(); ter.update(c, w.q.lod); trees.update(c, null, w.q.lod); farT.update(c); crop.update(c, fr, w.q.lod); flowers.update(c, fr, w.q.lod); grass.update(c, fr, gy, w.q.grass); },
    render() { r.info.reset(); const k = Day.t; const wide = frame % 16 === 0 || Math.abs(k - sunKey) > .004; if (wide) sunKey = k; frame++; V.sailShadow(); shd.render(scene, casters, w.focus, wide); r.setRenderTarget(post.hdr); r.autoClear = true; r.clear(); r.render(scene, cam);
      tmp.copy(U.uSk.value).multiplyScalar(500).add(U.uCam.value).project(cam); const vis = tmp.z < 1 ? ss(1.7, .6, Math.max(Math.abs(tmp.x), Math.abs(tmp.y))) : 0; const low = ss(.62, .2, U.uSk.value.y) * ss(-.12, .06, U.uSk.value.y);
      post.finish({ exp: Day.exp * (w.exp || 1), rays: vis * low * .10, sx: tmp.x * .5 + .5, sy: tmp.y * .5 + .5, white: w.white }); } };
  return w;
}
export { Props };
