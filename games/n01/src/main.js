// かぜと たこあげ — 進行と操作
import * as THREE from 'three';
import { clamp, damp, ease, lch, mix, noise3, rng, sat, smooth, PI, TAU } from './util.js';
import { Sky } from './sky.js';
import { Land, height } from './land.js';
import { CLOUD, CloudAtlas, CloudLayer } from './clouds.js';
import { Post } from './post.js';
import { DESIGNS, Flags, Kite, Line, RAIN, yarnGeo } from './kite.js';
import { Flock, MEET, TOTAL } from './flock.js';
import { FX, Trails } from './fx.js';
import { Balloon, CAST, Friend, gloveMesh, reelGeo } from './friends.js';
import { animalMaterial } from './animals.js';
import { softMat } from './kit.js';
import { Sound } from './audio.js';
import { DUSK, RING, Shows, ringAt } from './shows.js';
import { blinkGeo } from './props.js';
import { ready } from './store.js';

const V3 = THREE.Vector3, D2R = PI / 180, MAX = 12;
// 糸の長さは12段。段ごとに凧がとどく高さ
export const H = [5.6, 9, 13, 18, 24, 31, 38, 46, 54, 62, 71, 80, 90];
const zAt = h => 3 + 1.15 * h, START = 4.2;
const canvas = document.getElementById('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1.33, .6, 4200), post = new Post(renderer), sky = new Sky(scene), shared = sky.shared, sound = new Sound(), land = new Land(scene, sky, renderer), fx = new FX(scene), lines = new Trails(scene);
const G = { stage: 'load', step: 0, h: START, boost: 0, e: 0, wind: .3, taut: false, time: 0, t: 0, idle: 0, cycle: 0, demo: null, done: 0 };
let shows, eyes, kite, line, flags, yarn, flock, friends = [], balloons = [], family = [], reel, glove, mid, near, sea, far, nearC = [], midC = [], queue = [], qt = 0, W = 1, HH = 1, px = 1, quality = 1;
const C = { p: new V3(), r: 0, a: 0, w: 0, turn: 0, push: 0, form: 0, kind: 0, t: 0 }, budP = new V3(), hand = new V3(), tmp = new V3(), target = { x: 0, y: 0 }; let budT = .5, budS = 0;

// ---- 画面 ----
function resize() {
  W = Math.max(1, innerWidth); HH = Math.max(1, innerHeight); const dpr = Math.min(devicePixelRatio || 1, 2) * quality, w = Math.round(W * Math.min(dpr, 1920 * quality / W)), h = Math.round(w * HH / W);
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.size(w, h); camera.aspect = W / HH; camera.fov = clamp(2 * Math.atan(Math.tan(21 * D2R) * Math.max(1, 1.3 / camera.aspect)) / D2R, 20, 84); camera.updateProjectionMatrix(); px = h / (2 * Math.tan(camera.fov * D2R / 2)); fx.u.uPx.value = px;
}
function project(v) { const q = tmp.copy(v).applyMatrix4(camera.matrixWorldInverse), d = -q.z; q.applyMatrix4(camera.projectionMatrix); return { x: (q.x * .5 + .5) * W, y: (.5 - q.y * .5) * HH, ppu: HH / (2 * Math.tan(camera.fov * D2R / 2)) / Math.max(.1, d), d }; }
function onPlane(x, y, z) { const d = new V3(x / W * 2 - 1, 1 - y / HH * 2, .5).unproject(camera).sub(camera.position); const t = (z - camera.position.z) / d.z; return camera.position.clone().addScaledVector(d, t); }
const halfW = () => Math.tan(camera.fov * D2R / 2) * camera.aspect * 14;

// ---- 空の景色 ----
// 雲のどうぶつ：[横, 高さ, 奥行き, 大きさ, 向き]。1周ごとに顔ぶれが変わる。目の位置は形ごとに [横, 縦, 大きさ]
const ZOO = [[8.6, 32, -15, 5.4, 1], [-8.8, 39.5, -14, 5, 1], [9.2, 47, -13, 5, 1], [-8.2, 55, -13, 4.6, 1], [-13, 68, -24, 8, -1], [12.5, 77, -25, 7.4, 1], [12, 89, -34, 6.6, 1]], CAST2 = [[CLOUD.whale, CLOUD.rabbit, CLOUD.elephant, CLOUD.bear, CLOUD.dino, CLOUD.duck, CLOUD.star], [CLOUD.fish, CLOUD.bear, CLOUD.duck, CLOUD.butterfly, CLOUD.whale, CLOUD.elephant, CLOUD.heart], [CLOUD.duck, CLOUD.star, CLOUD.dino, CLOUD.heart, CLOUD.elephant, CLOUD.fish, CLOUD.rabbit], [CLOUD.elephant, CLOUD.duck, CLOUD.fish, CLOUD.rabbit, CLOUD.dino, CLOUD.whale, CLOUD.bear]], EYES = { [CLOUD.whale]: [[-.82, .06, 1.1]], [CLOUD.rabbit]: [[-.13, .2, .8], [.13, .2, .8]], [CLOUD.duck]: [[-.56, .52, .9]], [CLOUD.elephant]: [[-.42, .3, .9]], [CLOUD.dino]: [[-.86, .74, .75]], [CLOUD.fish]: [[-.6, .08, 1]], [CLOUD.star]: [[-.14, .08, .9], [.14, .08, .9]], [CLOUD.bear]: [[-.15, .34, .8], [.15, .34, .8]], [CLOUD.heart]: [[-.18, .1, 1], [.18, .1, 1]], [CLOUD.butterfly]: [[-.045, .46, .42], [.045, .46, .42]] };
// わたあめ色
const CANDY = { [CLOUD.whale]: [.66, .86, 1.04], [CLOUD.rabbit]: [1.05, .76, .85], [CLOUD.duck]: [1.06, .93, .56], [CLOUD.elephant]: [.86, .77, 1.05], [CLOUD.dino]: [.68, .97, .76], [CLOUD.fish]: [1.06, .78, .62], [CLOUD.star]: [1.08, .92, .5], [CLOUD.bear]: [1.0, .82, .64], [CLOUD.heart]: [1.08, .68, .78], [CLOUD.butterfly]: [.95, .76, 1.05] };
function zoo() { const L = midC.filter(c => c.shape), k = CAST2[G.cycle % 4]; L.sort((a, b) => a.y - b.y).forEach((c, i) => { c.kind = k[i]; c.tint = CANDY[k[i]]; }); }
function eyesUpdate(dt) {
  let n = 0; const y0 = camera.position.y, M = new THREE.Matrix4(), Q = camera.quaternion, S = new V3(); for (const c of midC) if (c.shape && c.a > .5 && (y0 < 60 || c.y > y0 - 16)) { c.wink -= dt; if (c.wink < 0) c.wink = 2 + Math.random() * 3.5; const shut = c.jig > 0 ? .16 : c.wink < .13 ? .12 : 1, k = c.w / 1.6, lx = clamp((kite.p.x - c.x) * .01, -.04, .04), ly = clamp((kite.p.y - c.y) * .006, -.03, .03); for (const [x, y, s] of EYES[c.kind] || []) { tmp.set(c.x + (x * c.flip + lx) * k * c.sx, c.y + (y + ly) * k * c.sy, c.z + .3); const r = .062 * s * k; eyes.setMatrixAt(n++, M.compose(tmp, Q, S.set(r, r * shut, r))); } } eyes.count = n; eyes.visible = n > 0 && camera.position.y < 100 && mid.u.uAll.value > .01; eyes.instanceMatrix.needsUpdate = true;
}
function skyscape(atlas) {
  const r = rng(12); far = new CloudLayer(atlas, shared, 40, 1); for (let i = 0; i < 30; i++) far.add({ x: (r() - .5) * 760, y: 34 + r() * 60, z: -230 - r() * 420, w: 34 + r() * 40, kind: [0, 1, 1, 2, 3, 4][r() * 6 | 0], flip: r() < .5 ? -1 : 1, haze: .8, v: .5 }); far.sort();
  sea = new CloudLayer(atlas, shared, 420, 2); for (let k = 0; k < 24; k++) { const z = 78 - Math.pow(k / 23, 1.7) * 760, w = 15 + k * 1.9, half = 60 + (110 - z) * .62, n = Math.ceil(half * 2 / (w * 1.12)); for (let i = 0; i < n; i++) sea.add({ x: ((i + .5 + (r() - .5) * .8) / n * 2 - 1) * half, y: 53.5 + r() * 5 - k * .1, z: z + (r() - .5) * 9, w: w * (.8 + r() * .55), kind: [1, 1, 3, 4, 0, 3][r() * 6 | 0], flip: r() < .5 ? -1 : 1, v: .35, sy: .92 + r() * .2 }); } sea.sort(); sea.u.uAll = { value: 0 }; sea.mesh.material.uniforms.uAll = sea.u.uAll; sea.u.uNear = { value: new THREE.Vector2(19, 34) }; sea.mesh.material.uniforms.uNear = sea.u.uNear; // 凧より手前の雲は消えて、凧をかくさない
  mid = new CloudLayer(atlas, shared, 60, 3); // どうぶつの雲と重なって見える場所には、ふつうの雲を置かない
  const clash = (x, y, z, w) => ZOO.some(([X, Y, dz, W]) => { const cam = zAt(Y) + 16, d = cam - z, D = 16 - dz; return d > 4 && Math.abs(x / d - X / D) < (w / d + W / D) * .82 && Math.abs((y - Y) / d) < (w / d + W / D) * .6; });
  for (let i = 0; i < 26; i++) { let y, x, z, w; const s = i % 2 ? 1 : -1; for (let k = 0; k < 60; k++) { y = 33 + r() * 30; x = s * (11 + r() * 34); z = zAt(y) - 14 - r() * 60; w = 6 + r() * 8; if (!clash(x, y, z, w)) break; } midC.push(mid.add({ x, y, z, w, kind: [0, 1, 2, 4, 5][r() * 5 | 0], flip: r() < .5 ? -1 : 1, v: .4 + r() * .4 })); }
  // どうぶつの形の雲。さわるとふるえる
  for (const [x, y, dz, w, flip] of ZOO) midC.push(mid.add({ x, y, z: zAt(y) + dz, w, kind: 0, flip, v: .1, shape: true, wink: Math.random() * 5 })); zoo();
  mid.sort(); near = new CloudLayer(atlas, shared, 24, 5); near.u.uNear = { value: new THREE.Vector2(1, 5) }; near.mesh.material.uniforms.uNear = near.u.uNear; for (const l of [far, sea, mid, near]) scene.add(l.mesh);
}
// 雲の上へ出るにつれて、地上はうすい霧の底へ溶けていく
let mist; function mistFloor() {
  mist = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: { ...shared, uA: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vR; void main(){ vec4 w=modelMatrix*vec4(position,1.); vR=w.xyz-cameraPosition; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'varying vec3 vR; uniform vec3 uFog,uGlow,uSunDir; uniform float uA; void main(){ vec3 r=normalize(vR); gl_FragColor=vec4((uFog+uGlow*pow(max(dot(r,uSunDir),0.),7.)*.5)*mix(.9,1.,smoothstep(.5,.0,-r.y)),uA); }' })); mist.position.set(0, 45, -1500); mist.renderOrder = .5; mist.frustumCulled = false; mist.visible = false; scene.add(mist);
}
// 鳥がかくれている雲。凧がふれるとはじける
function hideouts() {
  near.items.length = 0; nearC = [[-4, 41], [4.2, 45], [-4.4, 49.5], [3.8, 54], [-3.6, 58.5], [4.4, 63]].map(([x, y], i) => near.add({ x, y, z: zAt(y) - 1.6, w: 3.1, kind: [CLOUD.puff, CLOUD.small, CLOUD.puff, CLOUD.heart, CLOUD.small, CLOUD.puff][i], flip: i % 2 ? 1 : -1, v: 0, x0: x, bird: null, gone: 0, a: 0 }));
  near.sort();
}
function popCloud(c) {
  if (c.gone) return; c.gone = .001; const p = new V3(c.x, c.y, c.z + .3), hi = shared.uCloudHi.value, sc = shared.uSunCol.value, col = [hi.r + sc.r * .5, hi.g + sc.g * .5, hi.b + sc.b * .5]; fx.puff(p, 22, 3.2, 1.7, col, .42); fx.spark(p, 12, 3.4, .5, [1.5, 1.5, 1.7]); sound.cloud(1); if (c.bird) flock.pop(c.bird); c.bird = null;
}

// ---- 鳥 ----
const env = { get kite() { return kite; }, circle: C, lines, perches: [], lawn: [], chirp(b, v) { const q = project(b.at || b.p); sound.voice(b.s.v, clamp((q.x / W - .5) * 1.4, -.7, .7), v); }, onJoin(b) { const n = flock.count; fx.ring(b.p, 2.6, [1.4, 1.2, .8]); fx.spark(b.p, 12, 2.6, .5); sound.joined(n); env.chirp(b, 1); G.happy = 1; if (G.h < 20) friends.forEach((f, i) => { if (i === n % friends.length) f.cheer(); }); } };
function meet(dt) {
  qt -= dt; if (!queue.length || qt > 0) return; const b = queue[0]; if (b.state !== 'away' && b.state !== 'perch') return; if (G.h < H[b.step] + .15 * (H[b.step + 1] - H[b.step]) && G.h < H[b.step + 1] - .5) return; queue.shift(); qt = mix(2.2, .8, G.wind); if (b.met) return;
  const c = b.step >= 6 && b.step <= 8 && nearC.find(c => !c.bird && !c.gone && c.y > G.h + 1.5); if (c) { flock.hide(b, c); return; }
  const from = b.state === 'perch' && G.h < 26 ? b.p.clone() : null; flock.roam(b, b.i % 2 ? 1 : -1); if (from) { b.p.copy(from); b.v.set(0, 5, 2); }
}

// ---- 糸 ----
const gapOK = () => H[G.step] - G.h < .8 * (H[G.step] - (G.step ? H[G.step - 1] : START));
function extend() {
  if (G.stage !== 'fly') return false; if (G.step >= MAX || !gapOK()) { line.pluck(.16); sound.pluck(G.step % 5); return false; }
  const i = G.step++; flags.add(i, budT * line.len); G.boost = .4 * (H[G.step] - H[G.step - 1]); G.taut = false; line.pluck(.1); fx.ring(budP, 2.2, RAIN[i].map(v => v * 1.7)); fx.spark(budP, 14, 2.6, .5, RAIN[i].map(v => v * 1.8)); sound.extend(i); sound.whoosh(.05); G.reel = 1; budS = -.35;
  for (const id of MEET[i]) { const b = flock.birds.find(b => b.id === id && b.step === i && !queue.includes(b) && !b.met); if (b) queue.push(b); } if (G.h < 24) friends.forEach((f, k) => { if (k === (i % friends.length) || i === 0) f.cheer(.6); }); if (i === 0) sound.mode = 'fly'; return true;
}
function gust(p, k = 1) { fx.ring(p, 1.8 * k, [.9, 1, 1.1]); for (let i = 0; i < 2; i++) windLine(p.clone().add(new V3(-2 - i, (i - .5) * .8, -2)), true); sound.whoosh(.045); G.e = Math.min(1, G.e + .3); if (G.h < 30) fx.drift(p, 5, 1.6, .2, PETALS); else { fx.spark(p, 6, 2, .4, [1.5, 1.45, 1.3]); fx.puff(p, 5, 1.8, .8, [1, 1, 1.02], .22); } }
const PETALS = [lch(.9, .07, 355), lch(.84, .1, 355), lch(.95, .03, 0)], winds = [];
// 風の線：くるりと輪を描きながら流れていく
function windLine(p, strong) { const t = lines.get({ w: strong ? .05 : .035, c: [1, 1, 1.02], every: .022, fade: 2.2, aTo: strong ? .75 : .3 + G.wind * .3 }); if (t) winds.push({ t, p, life: 0, max: 1.5 + Math.random() * .8, loop: Math.random() < .55 ? .5 + Math.random() * .3 : 9, s: Math.random() * 9, sp: 9 + G.wind * 6 }); }

// ---- 操作 ----
const ptr = { id: null, x: 0, y: 0, sx: 0, sy: 0, down: false, drag: false, moved: 0, t: 0, used: false };
canvas.addEventListener('pointerdown', e => { e.preventDefault(); sound.start(); G.idle = 0; if (ptr.down) { tap(e.clientX, e.clientY); return; } try { canvas.setPointerCapture(e.pointerId); } catch { } Object.assign(ptr, { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, down: true, drag: false, moved: 0, t: G.time, used: false }); if (onBud(e.clientX, e.clientY)) { ptr.used = true; extend(); } }, { passive: false });
addEventListener('pointermove', e => { if (!ptr.down || e.pointerId !== ptr.id) return; const dx = e.clientX - ptr.x; ptr.moved += Math.hypot(dx, e.clientY - ptr.y); ptr.x = e.clientX; ptr.y = e.clientY; G.idle = 0; if (ptr.moved > 14) ptr.drag = true; if (G.stage === 'circle' || G.stage === 'bloom') { C.push = Math.min(1.6, C.push + Math.abs(dx) / W * 1.6); if (Math.random() < .3) { const p = onPlane(ptr.x, ptr.y, C.p.z); fx.spark(p, 1, .6, .6, [1.8, 1.3, .7]); } } });
const release = e => { if (e.pointerId !== ptr.id) return; const was = ptr.down && !ptr.drag && !ptr.used; ptr.down = false; ptr.id = null; sound.start(); if (was && e.type !== 'pointercancel') tap(e.clientX, e.clientY); };
document.addEventListener('touchend', () => sound.start()); // iPadは指を離した時にだけ音を許す
addEventListener('pointerup', release); addEventListener('pointercancel', release);
for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { sound.ctx?.suspend?.(); ptr.down = false; ptr.id = null; } else { sound.ctx?.resume?.(); last = performance.now(); } });
const near2 = (v, x, y) => { const q = project(v); return q.d > .5 ? Math.hypot(q.x - x, q.y - y) : 1e9; }, U = () => Math.min(W, HH) / 1024;
const onBud = (x, y) => G.stage === 'fly' && G.step < MAX && gapOK() && near2(budP, x, y) < 88 * U();
function onLine(x, y) { let m = 1e9; for (let i = 0; i < 40; i++) m = Math.min(m, near2(line.at(Math.pow(i / 40, 1.9)), x, y)); return m; }
function tap(x, y) {
  G.idle = 0; G.hit = 'sky'; const hit = n => { G.hit = n; }; if (onBud(x, y)) { hit('yarn'); return extend(); } let b = null, bd = 1e9; for (const o of flock.birds) if (o.at && o.state !== 'away' && o.state !== 'hide') { const q = project(o.at), d = Math.hypot(q.x - x, q.y - y), R = Math.max(44 * U(), o.size * q.ppu * .75); if (q.d > 1 && d < R && d < bd) { b = o; bd = d; } }
  if (G.stage === 'circle' || G.stage === 'bloom') { const p = onPlane(x, y, C.p.z + 2); shows.tap(p, { x, y, u: U() }); const f = b || flock.flying.sort((a, c) => a.p.distanceToSquared(p) - c.p.distanceToSquared(p))[0]; if (f) { flock.greet(f); env.chirp(f, .8); } C.push = Math.min(1.6, C.push + .3); return; }
  const str = G.stage === 'fly' && onLine(x, y) < 46 * U(), kd = near2(kite.p, x, y); if (b && bd < 40 * U() && !(str && G.taut)) { hit('bird'); return bird(b); } if (kd < 100 * U()) { hit('kite'); return tapKite(); }
  for (const f of friends) if (G.h < 34 && near2(new V3(f.p.x, f.p.y + f.size * .55, f.p.z), x, y) < Math.max(40 * U(), f.size * .5 * project(f.p).ppu)) { hit('animal'); f.cheer(1); sound.critter(f.voice); fx.spark(new V3(f.p.x, f.p.y + f.size * 1.1, f.p.z), 6, 1.4, .3, [1.7, 1, 1.1]); return; }
  if (str) { hit('line'); return extend(); } if (b) { hit('bird'); return bird(b); }
  for (const o of balloons) if (o.near) { const q = project(new V3(o.g.position.x, o.g.position.y + 5, o.g.position.z)); if (q.d > 3 && Math.hypot(q.x - x, (q.y - y) * .8) < 3.6 * q.ppu) { hit('balloon'); o.tap(); sound.horn(); sound.whoosh(.05); return; } }
  for (const c of nearC) if (!c.gone && c.a > .3) { const q = project(new V3(c.x, c.y, c.z)); if (q.d > 3 && Math.hypot((q.x - x) * .8, q.y - y) < c.w * .62 * q.ppu) { hit('near'); return popCloud(c); } }
  for (let i = midC.length - 1; i >= 0; i--) { const c = midC[i], q = project(new V3(c.x, c.y, c.z)); if (q.d > 6 && Math.hypot((q.x - x) * .72, q.y - y) < c.w * .55 * q.ppu) { hit('cloud'); c.jig = 1; sound.cloud(i % 5); if (c.shape) sound.boing(i % 4); fx.puff(onPlane(x, y, c.z + 1), 8, 2.4, c.w * .3, [1, 1, 1.02], .3); if (c.kind === CLOUD.heart) fx.spark(new V3(c.x, c.y, c.z + 2), 16, 4, .8, [1.8, .8, 1]); return; } }
  if (G.h < 24) { let pi = -1; land.pin.forEach((p, i) => { if (near2(new V3(p.x, p.y + p.h, p.z), x, y) < 46 * U()) pi = i; }); if (pi >= 0) { land.gust(pi); const p = land.pin[pi]; sound.spark(pi); fx.spark(new V3(p.x, p.y + p.h, p.z + .3), 8, 2, .35, RAIN[pi * 2].map(v => v * 1.6)); return; } if (near2(land.sakuraTop, x, y) < 2.4 * project(land.sakuraTop).ppu) { fx.drift(land.sakuraTop.clone().add(new V3(0, 0, 2)), 40, 3.4, .24, PETALS, 2, 4); sound.whoosh(.06); sound.spark(2); flock.birds.forEach(b => { if (b.state === 'perch' && !b.ground && Math.random() < .6) flock.greet(b); }); return; } }
  gust(onPlane(x, y, kite.p.z - 1));
}
function bird(b) { if (b.state === 'roam') flock.join(b); else env.chirp(b, 1); flock.greet(b); fx.spark(b.at, 7, 2, .4, [1.6, 1.3, .8]); }
function tapKite() { if (G.stage === 'fly' && G.step === 0) { kite.set(kite.i + 1); fx.puff(kite.p, 12, 2.4, 1.2); fx.spark(kite.p, 18, 3.2, .5); sound.pop(kite.i * 2); sound.spark(kite.i); } else { kite.spinT = TAU; fx.spark(kite.p, 16, 3.4, .5); sound.boing(2); sound.whoosh(.06); } }
function bloomAt(p) { const c = RAIN[Math.random() * 12 | 0].map(v => v * 1.5); fx.ring(p, 5, c, .9); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; fx.add(p.x, p.y, p.z, Math.cos(a) * 5, Math.sin(a) * 5, 0, .95, 1.5, c, 1, 1, -.8, 1.7); } fx.drift(p, 8, 2.4, .42, [[1, 1, 1], c.map(v => .62 + v * .26)], 4, 3); sound.spark(Math.random() * 6 | 0); }

// ---- 段階1・2：上がる ----
function flyUpdate(dt) {
  const K = kite.p, lim = Math.min(6.6, halfW() - 1.3); G.t += dt; if (ptr.down && !ptr.used && (ptr.drag || G.time - ptr.t > .16)) { const w = onPlane(ptr.x, ptr.y, K.z); target.x = clamp(w.x, -lim, lim); target.y = clamp(w.y + .7 - G.h, -Math.min(2, (G.h - 3.4)), 2.6); G.hold = 1; } else if (G.demo) { target.x = G.demo.x; target.y = 0; } else { target.x = damp(target.x, Math.sin(G.time * .5) * .9 + (G.step ? 0 : 2), .5, dt); target.y = damp(target.y, 0, 1.4, dt); }
  G.vx = (G.vx || 0) + ((target.x - K.x) * 30 - (G.vx || 0) * 8.6) * dt; K.x += G.vx * dt; G.oy = damp(G.oy || 0, target.y, 5, dt); const v = Math.abs(G.vx), en = sat((v - .6) / 6); G.e = damp(G.e, en, en > G.e ? 5 : .9, dt);
  const Hs = H[G.step], Hp = G.step ? H[G.step - 1] : START, sh = Hs - Hp, gap = Hs - G.h; let up = (.035 + .36 * G.e) * Math.max(sh, gap * .7) * dt; const b = G.boost * (1 - Math.exp(-3.2 * dt)); G.boost -= b; up = Math.min(up + b, gap * (1 - Math.exp(-3.6 * dt))); G.h += up; G.up = damp(G.up || 0, up / dt, 4, dt);
  const was = G.taut; G.taut = G.step < MAX && H[G.step] - G.h < .1 * sh; if (G.taut && !was) { sound.taut(); line.pluck(.12); }
  // 動かすのに夢中で毛糸玉に気づかない子には、うさぎが糸を送ってくれる
  G.tt = G.taut ? (G.tt || 0) + dt : 0; if (G.tt > 10 && ptr.drag && G.idle < 2) { extend(); friends[0].cheer(1); }
  K.y = G.h + G.oy + Math.sin(G.time * 1.7) * .1; K.z = damp(K.z, zAt(G.h), 6, dt); pose(dt, clamp(-G.vx * .085, -.75, .75)); meet(dt);
  for (const c of nearC) { if (c.gone) continue; c.a = damp(c.a, Math.abs(c.y - G.h) < 17 && c.y > 40 - 3 * (G.step < 5) ? 1 : 0, 1.6, dt); const d = Math.hypot(K.x - c.x, K.y - c.y); if (c.a > .4 && (d < 2.5 || (c.bird && G.h > c.y + 5))) popCloud(c); }
  if (G.step === MAX && H[MAX] - G.h < .8) { G.done += dt; if ((G.done > 1.6 && flock.count >= 8 && !flock.birds.some(b => b.state === 'roam' || b.state === 'hide')) || G.done > 7) startCircle(); } else G.done = 0;
  if (G.e > .25 && !G.wing) G.wing = [lines.get({ w: .05, every: .02, fade: 5 }), lines.get({ w: .05, every: .02, fade: 5 })]; if (G.wing) { G.wing.forEach((t, i) => { if (!t) return; tmp.set(i ? 1.1 : -1.1, .2, 0).applyMatrix4(kite.g.matrixWorld); t.aTo = sat(G.e * 1.5 - .3) * .7; lines.push(t, tmp.x, tmp.y, tmp.z, dt); }); if (G.e < .12) dropWing(); }
}
const dropWing = () => { if (G.wing) { G.wing.forEach(t => lines.end(t)); G.wing = null; } };
function pose(dt, roll) { kite.roll = damp(kite.roll, roll + Math.sin(G.time * 1.3) * .05, 6, dt); kite.pitch = damp(kite.pitch, -.2 - G.e * .16, 4, dt); kite.yaw = damp(kite.yaw, clamp((G.vx || 0) * .03, -.3, .3), 4, dt); if (kite.spinT > 0) kite.spinT = Math.max(0, kite.spinT - dt * TAU / .9); kite.spin = kite.spinT ? kite.spinT : 0; }

// ---- 段階3：夕日の輪 ----
function startCircle() {
  dropWing(); for (const b of flock.birds) if (b.state === 'roam' || b.state === 'hide') flock.join(b); queue.length = 0; G.stage = 'circle'; G.t = 0; C.p.set(0, 95, zAt(90) - 2); C.r = 1.5; C.a = Math.atan2(kite.p.y - C.p.y, kite.p.x - C.p.x); C.turn = 0; C.w = .4; C.push = 0; C.form = 0; C.kind = kite.i; flock.circle(C); shows.start(kite.i); sound.mode = 'circle'; sound.show = kite.i; sound.finale(); G.kt = lines.get({ w: .3, c: [1.9, 1.25, .55], every: .05, fade: 1.6 }); G.kt2 = lines.get({ w: .1, c: [2, 1.9, 1.5], every: .05, fade: 1.6 });
}
function circleUpdate(dt) {
  G.t += dt; const K = kite.p, bloom = G.stage === 'bloom'; C.push = Math.max(0, C.push - dt * .55); C.t = G.t; C.form = bloom ? smooth(0, 1.5, G.t) * smooth(8.2, 7.2, G.t) : 0; C.w = damp(C.w, (bloom ? .62 : .82) + C.push * .75, 2.2, dt); C.a += C.w * dt; C.turn += C.w * dt; C.r = damp(C.r, RING[C.kind], bloom ? 4 : .85, dt);
  const { x, y, z } = ringAt(C, 0, 0, tmp), nx = ringAt(C, -.05, 0, new V3()); const k = 1 - Math.exp(-dt * mix(1.6, 14, smooth(0, 2.4, bloom ? 9 : G.t))); K.x += (x - K.x) * k; K.y += (y - K.y) * k; K.z += (z - K.z) * k; G.vx = 0; G.e = .35; const want = Math.atan2(nx.y - y, nx.x - x) - PI / 2; let d = (want - kite.roll) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; kite.roll += d * (1 - Math.exp(-dt * mix(.8, 7, smooth(0, 2.2, bloom ? 9 : G.t)))); kite.pitch = damp(kite.pitch, -.08, 3, dt); kite.yaw = damp(kite.yaw, 0, 3, dt); kite.spin = 0;
  for (const t of [G.kt, G.kt2]) { if (t) t.aTo = shows.hide ? 0 : 1; lines.push(t, K.x - (nx.x - x) * 2.2, K.y - (nx.y - y) * 2.2, K.z - .7, dt); } if (Math.random() < dt * 22) fx.spark(K, 1, .7, .7, [1.9, 1.3, .6], 1.3); if (Math.random() < dt * 5) { const f = flock.flying; const b = f[Math.random() * f.length | 0]; if (b) { fx.spark(b.p, 2, .8, .6, b.line.map(v => v * 1.6), 1.2); } }
  if (Math.random() < dt * .7) { const f = flock.flying, b = f[Math.random() * f.length | 0]; if (b) env.chirp(b, .4); }
  if (!bloom && C.turn > 3.1 * TAU && G.t > 14) { G.stage = 'bloom'; G.t = 0; G.b1 = G.b2 = false; shows.boom = 1; shows.bloom(0); sound.whoosh(.05); } if (bloom) { if (!G.b2 && G.t > 4.3) { G.b2 = true; shows.bloom(1); if (!C.kind) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5; bloomAt(new V3(C.p.x + Math.cos(a) * 5, C.p.y + Math.sin(a) * 5, C.p.z + 1)); } flock.flying.forEach(b => { b.spin = TAU; b.happy = 1; }); } if (!G.b1 && G.t > 1.7) { G.b1 = true; sound.finale(); G.flash = 1; if (!C.kind) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; bloomAt(new V3(C.p.x + Math.cos(a) * 8.6, C.p.y + Math.sin(a) * 8.6, C.p.z + 1)); } fx.drift(C.p, 60, 9, .55, [[1.05, 1, .95], [1.1, .8, .7], [1.1, .95, .6]], 4, 6); flock.flying.forEach(b => { b.spin = TAU; b.happy = 1; }); friends.forEach(f => f.cheer()); } if (G.t > 8) startDown(); }
}
function startDown() { shows.end(); G.stage = 'down'; G.t = 0; lines.end(G.kt); lines.end(G.kt2); for (const b of flock.birds) if (b.state === 'circle') { flock.set(b, 'flock'); if (b.trail) { lines.end(b.trail); b.trail = null; } } let r = kite.roll % TAU; if (r > PI) r -= TAU; if (r < -PI) r += TAU; kite.roll = r; G.h0 = 90; G.homed = false; sound.mode = 'down'; target.x = 0; G.vx = 0; G.h = 90; }

// ---- 帰り道：雲をくぐると新しい朝 ----
function downUpdate(dt) {
  G.t += dt; const T = 18.5, u = sat(G.t / T), K = kite.p, lim = Math.min(6.6, halfW() - 1.3); G.h = mix(90, START, u < .5 ? 2 * u * u * .9 + u * .1 : 1 - (2 * (1 - u) * (1 - u) * .9 + (1 - u) * .1)); if (ptr.down && ptr.drag) target.x = clamp(onPlane(ptr.x, ptr.y, K.z).x, -lim, lim); else target.x = damp(target.x, Math.sin(G.time * .8) * 2.4, 1, dt);
  const bl = smooth(0, 2.6, G.t); G.vx += ((target.x - K.x) * 14 - G.vx * 6.4) * dt * bl; K.x += G.vx * dt; K.y = damp(K.y, G.h, mix(1.4, 12, bl), dt); K.z = damp(K.z, zAt(G.h), mix(1.4, 10, bl), dt); G.e = damp(G.e, .25, 2, dt); pose(dt, clamp(-G.vx * .085, -.7, .7));
  while (G.step > 0 && G.h < H[G.step - 1] + 1.5 && G.t > 1) { G.step--; flags.f[G.step].on = 0; sound.pluck(G.step - 3); G.reel = -1; }
  if (!G.homed && G.h < 27) { G.homed = true; flock.home(); } if (u >= 1) nextCycle();
}
function nextCycle() {
  G.stage = 'fly'; G.t = 0; G.cycle++; G.step = 0; G.h = START; G.done = 0; G.idle = 0; sound.mode = 'ground'; flags.f.forEach(f => { f.on = 0; }); queue.length = 0; flock.reset(); hideouts(); zoo(); friends.forEach(f => f.cheer(1));
  // 遊び終えた凧は、柵につないで風に泳がせておく
  const k = new Kite(scene, shared, kite.i, .56), s = (G.cycle - 1) % 4, q = land.posts[[2, 7, 4, 9][s]]; k.home = new V3(q[0], q[1] + 1.1, q[2]); k.lift = [3.5, 3.9, 5.1, 2.9][s]; k.ln = new Line(scene, G.soft, 14); if (family[s]) { family[s].remove(); scene.remove(family[s].ln.mesh); family[s].ln.mesh.geometry.dispose(); } family[s] = k; k.p.copy(k.home).add(new V3(0, k.lift, 1.6)); fx.puff(k.p, 8, 1.6, .8); fx.spark(k.p, 10, 2, .4); kite.set(kite.i + 1); fx.puff(kite.p, 14, 2.6, 1.3); fx.spark(kite.p, 20, 3.2, .5); sound.pop(3); sound.spark(3);
}

// ---- お手本の手 ----
function hintUpdate(dt) {
  G.idle += dt; G.demo = null; let on = 0; const first = G.cycle === 0 && G.step < 2, u = G.ht = (G.ht || 0) + dt, K = kite.p; const show = (v, s) => { on = s; if (glove.scale.x < .03) hand.copy(v); hand.lerp(v, 1 - Math.exp(-dt * 11)); };
  if (G.stage === 'fly' && G.step < MAX && ((G.idle > (first ? 2.2 : 7) && !ptr.down) || G.tt > 4)) {
    const q = project(K), s = 118 * U() / q.ppu; if (G.taut) { const c = u % 1.5, d = c < .5 ? ease(c / .5) : c < .62 ? 1 : 1 - ease((c - .62) / .6); const qb = project(budP), sb = 118 * U() / qb.ppu; show(new V3(budP.x + .16 * sb, budP.y - (.98 - .3 * d) * sb, budP.z + .5), sb); if (c < dt * 1.01 + .5 && c >= .5 && !G.tk) { G.tk = 1; fx.ring(budP, 2, [1.5, 1.4, 1.1]); G.taps = (G.taps || 0) + 1; if (first && G.taps >= 3) { G.taps = 0; extend(); G.idle = 1; } } if (c > .7) G.tk = 0; }
    else { const x = Math.sin(u * 1.9) * 3.4; if (first) G.demo = { x }; show(new V3(first ? x + .25 : K.x + Math.sin(u * 2) * 2.4, K.y - 1.35 * s, K.z + .9), s); G.taps = 0; }
  } else if (G.stage === 'circle' && G.t > 5 && G.idle > 6 && G.idle < 13) { const j = Math.floor(u / 1.9) * 2.4, p = new V3(C.p.x + Math.cos(j) * 4.5, C.p.y - 1 + Math.sin(j) * 3.4, C.p.z + 3), s = 118 * U() / project(p).ppu, c = u % 1.9; show(p, s); p.y += .9 * s; if (c < .5) G.tk = 0; else if (!G.tk) { G.tk = 1; shows.tap(p, { ...project(p), u: U() }); } glove.userData.dip = c > .35 && c < .75 ? 1 : 0; } else G.taps = 0;
  const s = damp(glove.scale.x, on, 9, dt); glove.scale.setScalar(s); glove.visible = s > .02; glove.position.copy(hand); glove.rotation.set(-.12, -.2, .16 + Math.sin(u * 1.9 + .4) * .06);
}

// ---- 次の段の毛糸玉 ----
function budUpdate(dt) {
  const L = line.len; let t = .42; if (G.h > 7) { for (let i = 4; i < 60; i++) { const q = i / 60; if (project(line.at(q)).y > HH * .75) { t = q; break; } } t = clamp(t, .06, .7); } budT = damp(budT, t, 5, dt); line.at(budT, budP); const q = project(budP), on = G.stage === 'fly' && G.step < MAX, ok = gapOK(), base = 33 * U() / q.ppu / .36, pul = G.taut ? 1.16 + .16 * Math.sin(G.time * 6) : ok ? .86 : .5; budS = damp(budS, on ? pul : 0, 7, dt); yarn.visible = budS > .02; yarn.position.copy(budP); yarn.scale.setScalar(base * Math.max(0, budS)); yarn.rotation.set(G.time * .7, G.time * (G.taut ? 2.2 : .6), 0);
  const c = RAIN[Math.min(G.step, MAX - 1)]; yarn.material.color.setRGB(...c); if (G.taut) { G.rt = (G.rt || 0) + dt; if (G.rt > .85) { G.rt = 0; fx.ring(budP, 3.2 * base * .5, c.map(v => v * 1.5 + .2), .8); } } void L;
}

// ---- カメラ ----
const cam = { x: 0, y: 3, z: 22, p: 0, r: 0, dist: 14, k: 0 };
function cameraUpdate(dt, snap) {
  const K = kite.p, k = snap ? 1e3 : 1; let T; if (G.stage === 'circle' || G.stage === 'bloom') { const d = 29 * Math.max(1, 1.3 / camera.aspect * .9); T = { x: 0, y: C.p.y - d * Math.tan(7.2 * D2R), z: C.p.z + d, p: 3.2 * D2R, s: 1.0 }; }
  else { const h = G.h, p = (mix(3, -9, smooth(5, 30, h)) + 5 * smooth(58, 74, h)) * D2R, d = 14 + 3.4 * sat(flock.flying.length / 18); T = { x: K.x * .34, y: h - d * Math.tan(p + 3.6 * D2R), z: zAt(h) + d, p, s: G.stage === 'down' && G.t < 3 ? 1.2 : 5 }; T.y = Math.max(T.y, 2.6); }
  cam.s = damp(cam.s ?? T.s, T.s, 1.2 * k, dt); cam.x = damp(cam.x, T.x, 2.4 * k, dt); cam.y = damp(cam.y, T.y, cam.s * k, dt); cam.z = damp(cam.z, T.z, cam.s * k, dt); cam.p = damp(cam.p, T.p, 1.4 * k, dt); cam.r = damp(cam.r, clamp((G.vx || 0) * .0045, -.03, .03), 2, dt); camera.position.set(cam.x, cam.y + Math.sin(G.time * .6) * .05, cam.z); camera.rotation.set(cam.p, 0, cam.r, 'YXZ'); camera.updateMatrixWorld();
}

// ---- 1コマ ----
let lastCam = null;
function tick(dt) {
  G.time += dt; const h = G.h; switch (G.stage) { case 'fly': flyUpdate(dt); break; case 'circle': case 'bloom': circleUpdate(dt); break; case 'down': downUpdate(dt); break; }
  // 高さが、風の強さ・時刻・景色を決める
  const alt = sat((h - START) / (90 - START)); G.wind = damp(G.wind, .28 + .72 * Math.pow(alt, .8), 1.5, dt); shared.uWind.value = sat(.34 + .2 * noise3(G.time * .35, 0, 0) + G.wind * .34 + G.e * .22); const down = G.stage === 'down';
  let day = h < 42 ? 0 : h < 63 ? smooth(42, 63, h) : 1 + smooth(63, 88, h); if (G.stage === 'circle') day = 2 + .12 * sat(G.t / 25); if (G.stage === 'circle') day += DUSK[C.kind] * smooth(2, 11, G.t); if (G.stage === 'bloom') day = 2.12 + DUSK[C.kind] + .2 * sat(G.t / 6); if (down) day = h > 53 ? 2.32 + .5 * smooth(88, 58, h) : 0; sky.day = down && Math.abs(sky.day - day) > .8 ? day : damp(sky.day, day, down ? 4 : 2.2, dt); sky.veil = down ? smooth(68, 57, h) * smooth(41, 49, h) : 0; shared.uRain.value = damp(shared.uRain.value, G.stage === 'fly' && h > 33 && h < 62 ? .95 : 0, .8, dt); sky.update(dt);
  cameraUpdate(dt); kite.update(dt, shared.uWind.value, h < 16 ? height : null);
  const f0 = friends[0], hx = f0.p.x, hy = f0.p.y + f0.size * .44, hz = f0.p.z + f0.size * .44; reel.position.set(hx, hy, hz); G.reel = damp(G.reel || 0, 0, 2, dt); G.ra = (G.ra || 0) + (G.reel * 26 + G.up * .6) * dt; reel.rotation.set(G.ra, 0, PI / 2);
  const a = kite.anchor(), L = a.distanceTo(reel.position), sl = G.stage === 'fly' ? sat((H[G.step] - G.h) / 9) : .5; G.sag = damp(G.sag ?? .1, L * (.035 + .05 * sl), 3, dt); line.update(dt, camera.position, a, tmp.copy(reel.position).add(new V3(0, .16, 0)), G.sag, px); budUpdate(dt); flags.update(dt, line, shared.uWind.value); flock.update(dt, G.wind, G); if (G.stage === 'fly' && G.happy > 0) G.happy -= dt;
  if (camera.position.y < 48) { const look = G.h < 46 ? kite.p : tmp.set(0, 40, 40); for (const f of friends) { f.mesh.visible = true; f.update(dt, look, shared.uWind.value); } } else for (const f of friends) f.mesh.visible = false; for (const b of balloons) b.update(dt, kite.p, shared.uWind.value);
  family.forEach((k, i) => { const v = camera.position.y < 40; k.g.visible = k.tail.mesh.visible = k.ln.mesh.visible = v; if (!v) return; const t = G.time * .8 + i * 2; k.p.set(k.home.x + Math.sin(t) * .5 + .7, k.home.y + k.lift + Math.sin(t * 1.7) * .22, k.home.z + 1.6); k.roll = Math.cos(t) * -.16; k.pitch = -.2; k.update(dt, shared.uWind.value, height); k.ln.update(dt, camera.position, k.anchor(), k.home, .16, px); });
  land.update(dt, camera.position.y, shared.uWind.value); cloudsUpdate(dt); windUpdate(dt); hintUpdate(dt); shows.update(dt); fx.update(dt, [2.4 * G.wind + .8, 0, 2.2 * G.wind + .8]); lines.update(dt); sound.alt = alt; sound.birds = flock.count; sound.update(dt); sound.wind(G.wind, G.stage === 'circle' ? .2 + C.push * .3 : G.e, dt);
}
function cloudsUpdate(dt) {
  const y = camera.position.y; for (const c of far.items) { c.x += c.v * dt; if (c.x > 400) c.x = -400; } far.flush(); sea.u.uAll.value = smooth(50, 64, y); mist.material.uniforms.uA.value = smooth(53, 65, y); mist.visible = y > 53; if (sea.u.uAll.value > .003) { for (const c of sea.items) { c.x += c.v * dt; } } sea.flush();
  for (const c of midC) { c.x += c.v * dt * .5; if (c.x > 52) c.x = -52; c.jig = Math.max(0, (c.jig || 0) - dt * 1.1); const j = Math.sin(c.jig * 19) * c.jig * .16; c.sx = 1 + j; c.sy = 1 - j; c.a = Math.abs(c.y - y) < 46 ? 1 : 0; } mid.flush(); for (const c of nearC) { if (c.gone) { c.gone += dt; c.a = Math.max(0, 1 - c.gone * 2.6); c.sx = 1 + c.gone * 1.4; c.sy = 1 + c.gone; } else { const s = Math.sin(G.time * 1.6 + c.y) * .03 + (c.bird ? Math.sin(G.time * 11) * .025 * (Math.sin(G.time * 1.9 + c.y) > .2) : 0); c.sx = 1 + s; c.sy = 1 - s; c.x = c.x0 + Math.sin(G.time * .5 + c.y) * .3; } } near.flush(); eyesUpdate(dt);
}
function windUpdate(dt) {
  if (Math.random() < dt * (.5 + G.wind * 1.5 + G.e * 2) && winds.length < 9) windLine(new V3(camera.position.x + (Math.random() - .75) * 17, G.h + (Math.random() - .35) * 9, kite.p.z - 7 - Math.random() * 5));
  for (let i = winds.length - 1; i >= 0; i--) { const w = winds[i]; w.life += dt; const u = w.life / w.max, lo = (u - w.loop) / .24, a = lo > 0 && lo < 1 ? lo * TAU : 0; let vx = Math.cos(a), vy = Math.sin(a) + Math.sin(w.life * 3 + w.s) * .22 * (a ? 0 : 1); w.p.x += vx * w.sp * dt * (a ? .8 : 1); w.p.y += vy * w.sp * dt * .8; w.p.z += w.sp * .3 * dt; lines.push(w.t, w.p.x, w.p.y, w.p.z, dt); if (u > 1) { lines.end(w.t); winds.splice(i, 1); } }
  const y = camera.position.y; if (y < 34 && Math.random() < dt * (2.5 + G.e * 7)) fx.add(camera.position.x - 9 + Math.random() * 11, y + 4 - Math.random() * 6, camera.position.z - 7 - Math.random() * 9, 2 + Math.random() * 2, -.3, 1.5, .13 + Math.random() * .1, 5, PETALS[Math.random() * 3 | 0], 1, 2, -.35, .5);
  if (y > 60 && Math.random() < dt * 4) fx.add(camera.position.x - 10 + Math.random() * 20, y + 5 - Math.random() * 9, camera.position.z - 9 - Math.random() * 12, .6, .1, .5, .3, 3.5, [1.7, 1.2, .7], .7, 1, .05, .4); if (y > 66 && Math.random() < dt * .8 && flock.flying.length) { const b = flock.flying[Math.random() * flock.flying.length | 0]; fx.add(b.p.x, b.p.y, b.p.z, 0, -.4, .5, .34, 4, [1, .98, .96], 1, 4, -.5, 1.4); }
}
let shadowTick = 0;
function draw() {
  const y = camera.position.y, h = G.h; renderer.info.reset(); if (y < 60) { sky.shadow(0, -h * .12, 3 - h * 1.25, 17 + h * 1.35); renderer.shadowMap.needsUpdate = shadowTick++ % 2 === 0; } G.flash = Math.max(0, (G.flash || 0) * .965 - .002);
  post.render(scene, camera, { exposure: sky.exposure * (1 + G.flash * .25), focus: camera.position.distanceTo(kite.p), range: mix(15, 60, smooth(8, 40, h)), night: .3, bloom: sky.bloom + G.flash * .12, time: G.time % 7 });
}
let last = 0, slow = 0, frames = 0, auto = true;
function loop(now) {
  requestAnimationFrame(loop); if (!auto || document.hidden) { last = now; return; } const raw = (now - last) / 1000; last = now; const dt = clamp(raw, .001, .05);
  // 重い端末では描画の細かさを自動で下げる
  if (G.time > 2) { frames++; slow += Math.min(raw, .1); if (frames >= 45 || slow > 1.6) { const a = slow / frames; if (a > .0235 && quality > .5) { quality = Math.max(.5, quality * .86); resize(); } frames = 0; slow = 0; } }
  tick(dt); draw();
}

// ---- 起動 ----
async function boot() {
  const el = document.getElementById('load'), gap = () => new Promise(r => setTimeout(r, 0)); let n = 0; const step = async (k = 1) => { n += k; el.style.setProperty('--p', Math.min(1, n / 18)); await gap(); }, go = async f => { f(); await step(); }; resize(); const mat = softMat(shared), soft = mat; await ready();
  await go(() => land.plan()); await go(() => land.paint()); await go(() => land.terrain()); await go(() => land.props()); await go(() => land.meadow()); await go(() => land.hilltop()); const atlas = new CloudAtlas(renderer); await atlas.load(step);
  await go(() => { skyscape(atlas); mistFloor(); hideouts(); }); env.perches = land.perches; env.lawn = [[-5.6, 3.2], [5.6, 3.6], [-7.2, 1.2], [7.8, 1.6], [4.4, 5.4], [-4.2, 5.6]].map(([x, z]) => new V3(x, height(x, z), z)); await go(() => { flock = new Flock(scene, shared, env); });
  shared.fur = animalMaterial(shared); for (const c of CAST) await go(() => { const f = new Friend(c, shared.fur, height(c.x, c.z)); scene.add(f.mesh); friends.push(f); });
  await go(() => { const L = (h, c = .16, l = .72) => lch(l, c, h); balloons = [new Balloon(scene, shared, soft, [L(28, .18, .66), L(88, .16, .87), lch(.97, .02, 90)], { sp: 'bear', v: 1 }, new V3(-11.5, 23, zAt(23) - 21)), new Balloon(scene, shared, soft, [L(245, .14, .68), L(195, .1, .82), lch(.97, .02, 90)], { sp: 'mouse', v: 0 }, new V3(13, 51, zAt(51) - 24)), new Balloon(scene, shared, soft, [L(350, .14, .74), L(60, .15, .8), L(320, .13, .7)], { sp: 'rabbit', v: 1 }, new V3(-12.5, 76, zAt(76) - 24))]; });
  kite = new Kite(scene, shared, 0); kite.p.set(2, START, zAt(START)); target.x = 2; line = new Line(scene, softMat(shared)); G.soft = soft; flags = new Flags(scene, shared); yarn = new THREE.Mesh(yarnGeo(), softMat(shared, { rim: 2 })); for (const m of [line.mesh, flags.m, yarn]) { m.material.transparent = true; m.renderOrder = 4; } /* 糸・旗・毛糸玉はいつも雲の前に */ reel = new THREE.Mesh(reelGeo(), soft); reel.scale.setScalar(.85); reel.castShadow = true; glove = gloveMesh(shared); scene.add(yarn, reel, glove); eyes = new THREE.InstancedMesh(blinkGeo(), softMat(shared, { rim: .5 }), 16); eyes.material.transparent = true; eyes.renderOrder = 3.5; eyes.frustumCulled = false; scene.add(eyes); await gap();
  shows = new Shows(scene, { shared, fx, lines, sound, C, G, bloomAt, proj: project, kite: () => kite, flock: () => flock, chirp: env.chirp }); await gap();
  G.stage = 'fly'; for (let i = 0; i < DESIGNS.length; i++) { kite.set(i); kite.update(1 / 60, .3); } kite.set(0); cameraUpdate(1, true); for (let i = 0; i < 20; i++) tick(1 / 60); // 一度すべてを描いて、遊び始めの引っかかりをなくす
  const all = []; scene.traverse(o => { if (o.isMesh || o.isPoints) { all.push([o, o.visible]); o.visible = true; } }); sea.u.uAll.value = .01; draw(); all.forEach(([o, v]) => { o.visible = v; }); await gap(); draw(); el.style.setProperty('--p', 1); G.idle = 0; el.classList.add('done'); setTimeout(() => el.remove(), 900); last = performance.now(); requestAnimationFrame(loop);
}
addEventListener('resize', () => { if (G.stage !== 'load') resize(); });
// 検証用の窓口。遊びの画面には何も出さない。
window.__game = {
  state: () => ({ stage: G.stage, step: G.step, h: +G.h.toFixed(2), taut: G.taut, wind: +G.wind.toFixed(2), birds: flock ? flock.count : 0, total: TOTAL, states: flock ? flock.birds.reduce((o, b) => (o[b.state] = (o[b.state] || 0) + 1, o), {}) : {}, kite: kite ? kite.p.toArray().map(v => +v.toFixed(2)) : null, design: kite?.i, flags: flags ? flags.f.filter(f => f.on).length : 0, family: family.filter(Boolean).length, cycle: G.cycle, day: +sky.day.toFixed(2), veil: sky.veil, turn: C.turn / TAU, time: G.time, idle: G.idle, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, quality }),
  step: (dt, n = 1, d = true) => { for (let i = 0; i < n; i++) tick(dt); if (d) draw(); }, manual: v => { auto = !v; last = performance.now(); }, at: (x, y, z) => project(new V3(x, y, z)), bud: () => ({ ...project(budP), s: budS }), kitePos: () => project(kite.p), bird: i => project(flock.birds[i].at || flock.birds[i].p), lineAt: t => project(line.at(t)), G, C, sound, land, sky, camera, cam, H, get flock() { return flock; }, get friends() { return friends; }, get balloons() { return balloons; }, get kite() { return kite; }, get shows() { return shows; }, zoo, get clouds() { return { near: nearC, mid: midC, sea: sea.items.length }; }, post, renderer, scene, lines, fx,
};
boot(); void lastCam;
