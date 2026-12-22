import { WebGLRenderer, Scene, PerspectiveCamera, Vector3, Vector2, Raycaster, Plane, BufferGeometry, BufferAttribute, Sphere, Box3, Mesh, Color, Quaternion, Matrix4, PCFShadowMap, NoToneMapping, LinearSRGBColorSpace, SphereGeometry, CylinderGeometry, ConeGeometry, MeshStandardMaterial, Group, MeshBasicMaterial, CircleGeometry } from 'three';
import { NA, I, AX, vec, ING, Brew, derive, lab2lin, sat, visible, pourInto, lch } from './rules.js';
import { THINGS, INGM } from './models.js';
import { make } from './worker.js';
import { Thing, splatGeometry, anchorsOf, BOUNDS, smileM } from './thing.js';
import { G, NGL } from './shader.js';
import { Liquid, R as POTR } from './pot.js';
import { Particles, Butterflies, Post, T } from './fx.js';
import { Room, occ, NOCC, skyU, skyMaterial, RX, ZB } from './room.js';
import { potGeo, ladleGeo, standGeo } from './solid.js';
import { Sound, scale as pentaNote } from './audio.js';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t, rnd = Math.random;
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const cv = document.getElementById('c');
const POT = V(0, 1.0, 2.42), LIQ = 0.0; // なべの口の高さ

// ---------- 起動 ----------
const renderer = new WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
renderer.toneMapping = NoToneMapping; renderer.outputColorSpace = LinearSRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.info.autoReset = false;
const scene = new Scene(); scene.background = new Color(0.02, 0.015, 0.05);
const cam = new PerspectiveCamera(36, 4 / 3, 0.5, 40), post = new Post(renderer), snd = new Sound();
const fx = new Particles(1000), flies = new Butterflies(7); scene.add(fx.mesh, flies.g);
const kit = { t: 0, tmp: V(), deco: {}, furN: 12, eyeL: 1, lab2lin };
let room, liquid, pot, ladle, ladleG, brew = new Brew(), potion = brew.potion(), PD = derive(potion.v);
const things = [], ings = [], splats = [], blobs = [], byId = {}, GEO = {};
let mode = { q: 1, dprMax: 2 }, camK = { shake: 0 }, stirSp = 0, tod = 0.06, night = 0, elapsed = 0, vt = 0;

function toGeo(r) {
  const g = new BufferGeometry(), A = (k, a, n, u) => g.setAttribute(k, new BufferAttribute(a, n, u)); A('position', r.position, 3); A('normal', r.normal, 3); A('acol', r.acol, 4, true); A('aux', r.aux, 4, true); A('det', r.det, 4, true); A('top', r.top, 1);
  const n = r.position.length / 3; A('pa0', new Uint8Array(n * 4), 4, true); A('pa1', new Uint8Array(n * 4), 4, true); g.setIndex(new BufferAttribute(r.index, 1)); g.boundingBox = new Box3(V(...r.box.slice(0, 3)), V(...r.box.slice(3))); g.boundingSphere = g.boundingBox.getBoundingSphere(new Sphere()); return g;
}
// 形の計算は手分けして行う（できない環境では順番に）
function generate(keys) {
  return new Promise(done => {
    let left = keys.length, q = [...keys]; const got = (k, r) => { GEO[k] = toGeo(r); bar(1 - left / keys.length); if (--left === 0) done(); };
    const slow = () => { const k = q.shift(); if (!k) return; got(k, make(k)); setTimeout(slow, 0); };
    try {
      const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })), n = Math.min(4, Math.max(2, navigator.hardwareConcurrency || 4)); let dead = false;
      for (let i = 0; i < n; i++) { const w = new Worker(url); let cur = null; const next = () => { cur = q.shift(); if (cur) w.postMessage(cur); else w.terminate(); }; w.onmessage = e => { got(e.data.k, e.data.r); next(); }; w.onerror = e => { e.preventDefault && e.preventDefault(); if (cur) q.unshift(cur); cur = null; w.terminate(); if (!dead) { dead = true; slow(); } }; next(); }
    } catch (e) { slow(); }
  });
}
const bar = k => { const e = document.getElementById('lv'); if (e) e.style.transform = `translateY(${(1 - k) * 60}px)`; };

// 材料のならび（左右に8個ずつ、2段）
const ORDER = [['feather', 'jelly', 'honey', 'star'], ['strawberry', 'flower', 'pompom', 'egg'], ['moon', 'bell', 'mushroom', 'pea'], ['flame', 'snow', 'marble', 'stone']];
const TIER = [{ y: 1.0, z: 2.12, x0: 1.22, dx: 0.372 }, { y: 0.80, z: 2.72, x0: 1.18, dx: 0.322 }];
const LAYOUT = {
  shelf: [[-2.62, 0, -2.36], 0.16], window: [[-0.38, 1.6, ZB + 0.07], 0], garland: [[-0.38, 3.13, ZB + 0.09], 0], clock: [[1.12, 0, -2.42], -0.06], stove: [[2.85, 0, -2.2], -0.3], broom: [[1.86, 0, -2.42], 0.1], lamp: [[-1.52, 0, -2.0], 0],
  rug: [[-0.35, 0, -0.85], 0], table: [[1.62, 0, -1.2], 0], teapot: [[1.42, 0.8, -1.22], -0.5], cup: [[1.88, 0.8, -0.98], 0.4], chair: [[0.42, 0, -1.3], -0.25], cat: [[-0.5, 0, -0.75], 0.1], unicorn: [[2.75, 0, -0.95], -0.5], plant: [[-3.1, 0, -1.3], 0.3], pumpkin: [[-1.95, 0, -0.85], 0.25]
};
const NAT = { cat: { alive: 0.55 } };
const WAG = { cat: [0.13, 2.1], clock: [0.13, Math.PI], window: [0.06, 1.1], plant: [0.12, 1.2], garland: [0.1, 1.5], unicorn: [0.06, 1.7] };

function decoGeo() {
  const merge = list => { const P = [], N = [], C = [], X = []; for (const [g, c] of list) { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...c); } for (const i of g.index.array) X.push(i + o); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('acol', new BufferAttribute(new Float32Array(C), 3)); g.setIndex(X); return g; };
  const fl = []; for (let i = 0; i < 5; i++) { const s = new SphereGeometry(1, 8, 6); s.scale(0.34, 0.10, 0.46); s.rotateX(-0.38); s.translate(0, 0.62, 0.46); s.rotateY((i / 5) * Math.PI * 2); fl.push([s, [1, 1, 1]]); } const ce = new SphereGeometry(0.25, 10, 8); ce.scale(1, 0.7, 1); ce.translate(0, 0.60, 0); fl.push([ce, [1, 0.72, 0.12]]); const stm = new CylinderGeometry(0.06, 0.07, 0.6, 5); stm.translate(0, 0.28, 0); fl.push([stm, [0.18, 0.5, 0.16]]); for (const a of [0.6, 3.4]) { const l = new SphereGeometry(1, 6, 5); l.scale(0.17, 0.05, 0.42); l.rotateX(-0.5); l.translate(0, 0.22, 0.4); l.rotateY(a); fl.push([l, [0.22, 0.6, 0.2]]); }
  const ic = []; for (const [r, h, x, z, t] of [[0.3, 1.5, 0, 0, 0], [0.2, 0.95, 0.24, 0.1, -0.4], [0.17, 0.8, -0.2, 0.16, 0.42]]) { const b = new CylinderGeometry(r, r * 0.8, h * 0.7, 6, 1, true).toNonIndexed(), c = new ConeGeometry(r, h * 0.4, 6, 1, true).toNonIndexed(); b.translate(0, h * 0.35, 0); c.translate(0, h * 0.9, 0); for (const g of [b, c]) { g.computeVertexNormals(); g.rotateZ(t); g.translate(x, 0, z); g.setIndex([...Array(g.attributes.position.count).keys()]); ic.push([g, [1, 1, 1]]); } }
  const dr = new SphereGeometry(0.5, 14, 12), p = dr.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - y * 1.7; p.setX(i, p.getX(i) * Math.max(0.12, k)); p.setZ(i, p.getZ(i) * Math.max(0.12, k)); p.setY(i, y * 2.6); } p.setY(i, p.getY(i) - 0.9); } dr.computeVertexNormals();
  kit.deco = { flower: merge(fl), ice: merge(ic), drip: merge([[dr, [1, 1, 1]]]) };
}
const paintAll = (t, lab, a = 1) => { const c = lab2lin(lab).map(x => Math.round(Math.sqrt(x) * 255)); for (const k of ['pa0', 'pa1']) { const A = t.geo.attributes[k]; for (let i = 0; i < A.array.length; i += 4) { A.array[i] = c[0]; A.array[i + 1] = c[1]; A.array[i + 2] = c[2]; A.array[i + 3] = 235 * a; } A.needsUpdate = true; } t.colr = lab2lin(lab); t.lab = [...lab]; };

function buildWorld() {
  room = new Room(scene, renderer); decoGeo();
  for (const id in LAYOUT) { const d = { ...THINGS[id], nat: NAT[id], wag: WAG[id] }, t = new Thing(id, d, GEO['thing/' + id], kit, { pos: LAYOUT[id][0], yaw: LAYOUT[id][1] }); t.pts = anchorsOf(t.geo, 26, () => true).p; things.push(t); byId[id] = t; scene.add(t.root); }
  { const w = byId.window, g = new CircleGeometry(1, 4).toNonIndexed(); const n = 18, P = [], X = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(-0.61 + (i / n) * 1.22, 0.12 + (j / n) * 1.24, -0.005); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; X.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); q.setIndex(X); const m = new Mesh(q, skyMaterial(w.u)); m.frustumCulled = false; w.root.add(m); }
  // 台
  const SG = standGeo();
  for (const s of [-1, 1]) for (const [k, T0] of TIER.entries()) { const t = new Thing('stand', { mass: 9 }, SG, kit, { size: 1 }); t.root.position.set(s * (T0.x0 + T0.dx * 1.5 + 0.13), T0.y - 0.06, T0.z + 0.02); t.root.rotation.y = -s * 0.10; t.u.uKo.value.w = 0.6; scene.add(t.root); }
  ORDER.forEach((row, r) => { const s = r < 2 ? -1 : 1, T0 = TIER[r % 2]; row.forEach((id, i) => { const c = s < 0 ? 3 - i : i, d = ING.find(x => x.id === id), m = { ...INGM[id], mass: 0.25, r: 0.14, v: d.v, lab: d.lab, wag: [0.18, id === 'flame' ? 5 : 2] }; const x = s * (T0.x0 + T0.dx * c), nat = vec(d.v); if (id === 'marble') nat[I.clear] = 0.25; if (id === 'mushroom') nat[I.big] = 0.3; if (id === 'pea') nat[I.small] = 0.35; if (id === 'stone') nat[I.heavy] = 0.6; if (id === 'moon' || id === 'star') nat[I.glow] = 0.4; if (id === 'strawberry') nat[I.sweet] = 0; if (id === 'honey') nat[I.goo] = 0; if (id === 'flower') nat[I.bloom] = 0; if (id === 'snow') nat[I.cold] = 0.35; if (id === 'flame') nat[I.hot] = 0.7;
    const t = new Thing(id, m, GEO['ing/' + id], kit, { kind: 'ing', nat, motion: 0.16, size: [1.08, 0.98][r % 2], pos: [x, T0.y, T0.z - Math.abs(x) * 0.0 + (Math.abs(x) - 1.9) * 0.10], yaw: -x * 0.16, furF: id === 'pompom' ? 120 : undefined }); t.ing = d; t.pts = anchorsOf(t.geo, 8, () => true).p; ings.push(t); byId[id] = t; scene.add(t.root); if (id === 'pompom') t.def.furLen = 0.05; }); });
  { const t = new Thing('jug', { ...INGM.jug, mass: 0.4, r: 0.18, v: {}, lab: lch(0.86, 0.075, 218) }, GEO['ing/jug'], kit, { kind: 'ing', motion: 0.2, size: 1.15, pos: [-0.98, 0.62, 3.2], yaw: 0.2 }); t.jug = true; t.pts = anchorsOf(t.geo, 8, () => true).p; ings.push(t); byId.jug = t; scene.add(t.root); }
  // なべも「もの」。中の薬の性質が、少しだけ体にうつる
  pot = new Thing('pot', { mass: 3, r: 0.9, fixed: 'floor', piv: -0.98, face: { p: [0, -0.13, 0.885], s: 0.12, gap: 0.2 }, coat: 0.3 }, potGeo(), kit, { kind: 'pot', pos: [POT.x, POT.y, POT.z], motion: 0.09 }); pot.H = 1.05; pot.u.uSw.value.z = 1.05; scene.add(pot.root); byId.pot = pot;
  liquid = new Liquid(kit); liquid.g.position.y = LIQ - 0.045; pot.root.add(liquid.g); liquid.f.fill(potion.lab);
  liquid.onPop = (x, y, r) => { if (rnd() < 0.55) snd.bubble(PD); const w = potW(x, y), c = lab2lin(liquid.f.at(x, y)); fx.emit({ type: T.bubble, x: w.x, y: w.y, z: w.z, vy: 0.35 + 0.5 * PD.up, s: r * 0.7, s1: r * 1.6, life: 0.35, c: [c[0] + 0.3, c[1] + 0.3, c[2] + 0.3], a: 0.8 }); if (rnd() < 0.4 + PD.steam + PD.hotN) fx.emit({ type: T.puff, x: w.x, y: w.y + 0.1, z: w.z, vy: 0.45, s: 0.07, s1: 0.26, life: 1.5, c: [0.6 + c[0] * 0.4, 0.6 + c[1] * 0.4, 0.62 + c[2] * 0.4], a: 0.15, sway: 0.1 }); bubbleExtra(w, c); };
  ladle = new Thing('ladle', { mass: 0.3 }, ladleGeo(), kit, { kind: 'tool', size: 1 }); ladleG = ladle.root; scene.add(ladleG);
  for (let i = 0; i < 5; i++) { const t = new Thing('blob', { mass: 0.2, face: { p: [0, 0.02, 0.12], s: 0.03, gap: 0.05 } }, splatGeometry(GEO['st/blob']), kit, { kind: 'blob', motion: 0.3 }); t.hide = true; t.root.visible = false; t.busy = false; scene.add(t.root); blobs.push(t); }
  scoop = blobs.pop();
  wisp = new Group(); const wg = flies.b[0], wm = new MeshBasicMaterial({ color: new Color(2.4, 2.1, 1.2) }); wisp.add(new Mesh(new SphereGeometry(0.045, 14, 10), wm)); const wingM = new MeshStandardMaterial({ color: '#fff6d8', transparent: true, opacity: 0.75, side: 2, emissive: '#ffe9a8', emissiveIntensity: 0.6 }); wisp.wings = [-1, 1].map(s => { const m = new Mesh(wg.l.geometry, wingM); m.scale.set(s * 0.12, 0.12, 0.12); wisp.add(m); return m; }); wisp.position.set(1.4, 2.4, 0.8); scene.add(wisp);
}
let scoop, wisp;
const potW = (x, y, o = V()) => o.set(x * POTR, LIQ - 0.045 + liquid.height(x, y), y * POTR).applyMatrix4(pot.root.matrixWorld);

// ---------- なべ ----------
function refresh() {
  potion = brew.potion(); PD = derive(potion.v); if (!pot) return;
  const k = { light: 0.35, heavy: 0.4, soft: 0.55, big: 0.22, small: 0.3, song: 0.9, alive: 1, cold: 0.35, hot: 0.08, glow: 0.12 }; for (let i = 0; i < NA; i++) pot.v[i] = potion.v[i] * (k[AX[i]] || 0); pot.setU(1, pot.v); pot.dirty = true; save();
}
function enterPot(v, lab, note, x = (rnd() - 0.5) * 0.7, y = (rnd() - 0.5) * 0.5 + 0.1, w = 1, big = 1) {
  brew.add(v, lab, w, note); refresh(); const f = liquid.f; f.dye(x, y, 0.42 * big, lab); f.burst(x, y, 0.45, 2.4); f.dent(x, y, 0.24, -4.5 * big); f.force(0.45, 0, 0.5, 0, 1.6); f.force(-0.45, 0, 0.5, 0, -1.6); liquid.flash = 1; pot.sv -= 1.4 * big; pot.bvx += (rnd() - 0.5) * 2;
  snd.plop(note, PD, big); const p = potW(x, y), c = lab2lin(lab); burstDrops(p, c, 16 * big, 2.3, derive(v)); const d = derive(v); celebrate(p, d, c, 0.8);
}
function washPot() { brew.clear(); refresh(); const f = liquid.f; for (let i = 0; i < 6; i++) { const a = rnd() * 6.28; f.burst(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.5, 1.2); } }
const drip = c => c.map(x => Math.min(1, x * 0.9 + 0.08));
function burstDrops(p, c, n, sp, D) { const k = drip(c), v = Math.min(1, D.visc); for (let i = 0; i < n * (1 - 0.4 * v); i++) { const a = rnd() * 6.283, s = sp * (0.35 + rnd() * 0.65) * (1 - 0.35 * v); fx.emit({ type: T.drop, x: p.x, y: p.y + 0.03, z: p.z, vx: Math.cos(a) * s * 0.45, vz: Math.sin(a) * s * 0.45, vy: s * (0.8 + rnd() * 0.5), g: 7.5 * (1 - 0.65 * D.up + 0.5 * D.down), s: 0.012 + rnd() * 0.022 * (1 + v), life: 0.55 + 0.4 * D.up + rnd() * 0.3, c: k, add: 0.25 + 0.5 * D.glow, drag: 0.4 }); } }
// 薬の性質がそのまま祝いの粒になる
function celebrate(p, D, c, k = 1) {
  const E = (n, o) => { for (let i = 0; i < n * k; i++) { const a = rnd() * 6.283, s = 0.35 + rnd() * 0.9; fx.emit({ x: p.x + Math.cos(a) * 0.1, y: p.y + rnd() * 0.15, z: p.z + Math.sin(a) * 0.1 + 0.05, vx: Math.cos(a) * s, vz: Math.sin(a) * s * 0.7, vy: 0.5 + rnd() * 0.9, drag: 1.6, ...(typeof o === 'function' ? o(i) : o) }); } }; const sc = c.map(x => 0.25 + x * 0.85);
  E(5, { type: T.spark, s: 0.05, s1: 0.0, life: 0.7, c: sc, add: 0.9, vr: 2 });
  E(D.sweet * 9, { type: T.heart, s: 0.05 + rnd() * 0.03, life: 1.4, c: [1, 0.35, 0.5], r: 0, vr: 0, g: -0.3 }); E(D.up * 9, { type: T.feather, s: 0.06, life: 2.2, c: [0.85, 0.94, 1], g: -0.25, sway: 0.4, vr: 0.6 }); E(D.sparkle * 12, { type: T.star, s: 0.035, life: 1.1, c: [1, 0.85, 0.35], add: 0.7, vr: 3 }); E(D.glow * 8, { type: T.glow, s: 0.16, life: 1.3, c: sc, add: 1, g: -0.2 }); E(D.cold * 9, { type: T.snow, s: 0.045, life: 1.5, c: [0.85, 0.95, 1], g: 0.5, vr: 1 }); E(D.hotN * 6 + D.steam * 9, { type: T.puff, s: 0.1, s1: 0.4, life: 1.4, c: [1, 0.95, 0.92], a: 0.4, g: -0.7 }); E(D.hotN * 7, { type: T.dot, s: 0.03, life: 0.9, c: [1, 0.5, 0.15], add: 1, g: -0.9 }); E(D.bloom * 9, i => ({ type: T.petal, s: 0.045, life: 2, c: [[1, 0.6, 0.8], [1, 0.8, 0.45], [0.8, 0.7, 1]][i % 3], g: 0.4, flip: 5, sway: 0.4, vr: 1 })); E(D.song * 6, i => ({ type: T.note, s: 0.07, life: 1.5, c: [[1, 0.6, 0.7], [0.6, 0.85, 1], [1, 0.85, 0.4]][i % 3], r: 0, g: -0.3 })); E((D.softRaw + D.clear) * 6, { type: T.bubble, s: 0.05, life: 1.3, c: sc, g: -0.4 }); E(D.fluff * 8, { type: T.puff, s: 0.07, s1: 0.12, life: 1.6, c: sc, a: 0.6, sway: 0.3 }); E(D.down * 8, { type: T.puff, s: 0.09, s1: 0.2, life: 0.8, c: [0.75, 0.65, 0.75], a: 0.4, vy: 0.1 });
}
function bubbleExtra(w, c) { const D = PD, o = { x: w.x, y: w.y + 0.05, z: w.z }; const sc = c.map(x => 0.3 + x * 0.8), r = rnd(); if (D.sweet > 0.1 && r < D.sweet * 0.5) fx.emit({ ...o, type: T.heart, s: 0.035, s1: 0.06, vy: 0.55, life: 1.7, c: [1, 0.5, 0.62], r: 0, sway: 0.2 }); else if (D.up > 0.1 && r < D.up) fx.emit({ ...o, type: T.bubble, s: 0.05 + rnd() * 0.05, vy: 0.6, life: 3.4, c: sc, sway: 0.25, g: -0.05 }); else if (D.song > 0.1 && r < D.song) fx.emit({ ...o, type: T.note, s: 0.06, vy: 0.65, life: 1.7, c: sc, r: 0, sway: 0.3 }); else if (D.bloom > 0.1 && r < D.bloom) fx.emit({ ...o, type: T.petal, s: 0.04, vy: 0.7, life: 2.2, c: [1, 0.65, 0.85], sway: 0.4, flip: 4, g: 0.15 }); else if (D.sparkle > 0.1) fx.emit({ ...o, type: T.star, s: 0.035, vy: 0.8, life: 1.3, c: [1, 0.86, 0.4], add: 0.8, vr: 2 }); else if (D.coldN > 0.1) fx.emit({ ...o, type: T.snow, s: 0.035, vy: 0.4, life: 1.8, c: [0.9, 0.97, 1], sway: 0.2, vr: 1 }); if (D.glow > 0.1) fx.emit({ ...o, type: T.glow, s: 0.14, vy: 0.5, life: 1.8, c: sc, add: 1, sway: 0.2 }); }

function useIngredient(t, delay = 0) {
  if (t.busy) return; t.busy = true; t.held = null; if (t.jug) return pourJug(t); const x = (rnd() - 0.5) * 0.6, y = (rnd() - 0.5) * 0.4 + 0.1; snd.whoosh(t.D.up);
  const D = t.D; t.flyTo(potW(x, y), { T: 0.5 * (1 + 0.45 * D.up) * (1 - 0.2 * D.down), h: 0.85 + 0.3 * D.up, s0: Math.max(1, t.fly ? 1 : 1.12), s1: 0.85, spin: 5, done: () => {
    const v = vec(t.ing.v); for (let i = 0; i < NA; i++) v[i] += t.v[i] * 0.5; enterPot(v, t.magic ? t.lab : t.ing.lab, t.ing.note, x, y); uses++; t.hide = true; t.root.visible = false; after(0.75, () => { t.hide = false; t.pos.copy(t.home); t.pos.y += 0.12; t.vel.set(0, 0, 0); t.sc = 0.02; t.scv = 0; t.busy = false; fx.emit({ type: T.ring, x: t.home.x, y: t.home.y + 0.12, z: t.home.z + 0.1, s: 0.05, s1: 0.2, life: 0.4, c: [1, 0.95, 0.8], add: 0.6, a: 0.7 }); }); } });
}
function pourJug(t) {
  snd.whoosh(0.5); t.flyTo(V(POT.x - 0.5, POT.y + 0.72, POT.z + 0.1), { T: 0.55, h: 0.35, done: () => { t.pour = 1.35; t.tilt = -1.15; snd.pour(); after(0.45, () => washPot()); after(1.35, () => { t.tilt = 0; t.flyTo(t.home.clone(), { T: 0.6, h: 0.5, done: () => { t.busy = false; t.pour = 0; } }); }); } }); t.hyaw0 = t.hyaw;
}
// ---------- 薬をかける ----------
const later = []; const after = (s, f) => later.push({ t: s, f });
function throwPotion(target, from) { // target: {thing, hit(ワールド)} または {surf, p, n}
  const b = blobs.find(x => !x.busy); if (!b) return; const P = brew.potion(), D = derive(P.v); b.busy = true; b.hide = false; const c = scoopLab(); P.lab = c; b.nat.set(P.v); b.nat[I.big] *= 0.2; b.nat[I.light] = 0; b.v.fill(0); b.vs.fill(0); b.natU(); b.dirty = true; paintAll(b, c); b.pos.copy(from || potW(0, 0.1)); b.vel.set(0, 0, 0); b.sc = 0.4; b.hyaw = b.yaw = 0; const to = target.thing ? target.hit.clone() : target.p.clone();
  if (!from) { const w = to.x / 3; liquid.f.dent(0, 0.1, 0.25, 3); snd.whoosh(D.up); ladleFl = 1; pot.bvx += w * 2; } pours++;
  b.flyTo(to, { T: (from ? 0.22 : 0.52) * (1 + 0.45 * D.up) * (1 + 0.3 * Math.min(1, D.visc)) * (1 - 0.2 * D.down), h: from ? 0.05 : 0.75 * (1 + 0.6 * D.up) * (1 - 0.35 * D.down), s1: 1.15, done: () => { b.busy = false; b.hide = true; b.root.visible = false; land(target, P, D, to); } });
}
function scoopLab(x = 0, y = 0.1) { const a = [0, 0, 0]; let n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = liquid.f.at(x + i * 0.25, y + j * 0.25); for (let k = 0; k < 3; k++) a[k] += q[k]; n++; } return a.map((v, k) => mix(v / n, potion.lab[k], 0.55)); }
function land(tg, P, D, to) {
  const c = lab2lin(P.lab); let th = tg.thing; if (!th) th = splatAt(tg, P); if (!th) return; const l = th.root.worldToLocal(to.clone()); const d = th.receive(P, l); th.dirty = true; if (P.n < 0.01) { snd.splash(D, [0, 12]); th.twv += 9; after(0.18, () => (th.twv -= 9)); for (let i = 0; i < 12; i++) fx.emit({ type: T.bubble, x: to.x + (rnd() - 0.5) * 0.5, y: to.y + (rnd() - 0.3) * 0.5, z: to.z + 0.1, vy: 0.4 + rnd() * 0.5, s: 0.03 + rnd() * 0.05, life: 1 + rnd(), c: [0.85, 0.95, 1], sway: 0.2 }); if (th.kind === 'splat') { th.goneT = 0; after(0.7, () => dropSplat(th)); } }
  else { snd.splash(D, P.notes); snd.voice(th.voice[0], th.voice[1], d.voice, 0.2, snd.ok ? snd.now + 0.32 : 0); after(0.4, () => { if (D.down > 0.1) th.kick(2.6 * Math.sqrt(D.down)); else th.kick(1.2 + D.up + D.softRaw); }); }
  burstDrops(to, c, 18, 2.0, D); celebrate(to, D, c, 1.2); th.poke({ x: Math.sign(to.x - th.pos.x || 1) * -0.6, z: -0.8 }, 1.3); th.joy = 1.2; liveSplat(th); save();
}
// 床・壁のしみ
let splN = 0;
function splatAt(s, P) {
  if (P.n < 0.01) { return null; } const near = splats.find(q => q.goneT > 0 && q.home.distanceTo(s.p) < 0.36 && q.surf === s.n); if (near) { near.size = Math.min(1.35, near.size * 1.1); return near; }
  if (splats.length >= 14) { const o = splats[0]; o.goneT = 0; dropSplat(o); }
  const k = splN++ % 4, wall = s.n !== 'floor', t = new Thing('splat' + splN, { mass: 0.3, r: 0.34, voice: ['soft', [0, 4, 7, 9][k]], face: { p: [0, 0.07, 0.06], s: 0.06, gap: 0.09, up: 1 }, plat: wall ? null : [{ y: 0.06, r: 0.36 }], flat: 0, coat: 0.5 }, splatGeometry(GEO['splat/' + k]), kit, { kind: 'splat', pos: [s.p.x, s.p.y, s.p.z], yaw: wall ? 0 : rnd() * 0.8 - 0.4, size: 0.86, sc0: 0.25 }); t.surf = s.n; t.H = wall ? 0.35 : 0.14; t.u.uSw.value.z = t.H; t.pts = anchorsOf(t.geo, 10, () => true).p;
  if (wall) { t.wall = true; const n = s.n === 'back' ? V(0, 0, 1) : V(s.n === 'left' ? 1 : -1, 0, 0); t.wallQ = new Quaternion().setFromUnitVectors(V(0, 1, 0), n); if (s.n !== 'back') { t.wallQ.premultiply(new Quaternion()); t.wz = 0; t.wx = n.x; } }
  t.lab = [...P.lab]; scene.add(t.root); t.root.position.copy(t.pos); t.root.updateMatrixWorld(true); if (t.wallQ) { t.root.quaternion.copy(t.wallQ); t.root.updateMatrixWorld(true); } splats.push(t); return t;
}
function liveSplat() {}
function dropSplat(t) { const i = splats.indexOf(t); if (i < 0) return; splats.splice(i, 1); after(0.6, () => { scene.remove(t.root); t.root.traverse(o => { if (o.material && o.geometry && o.material.dispose && o.material.type !== 'MeshBasicMaterial' && !SHARED.has(o.material)) o.material.dispose(); if (o.customDepthMaterial) o.customDepthMaterial.dispose(); }); t.geo.dispose(); }); t.dying = 0.6; dying.push(t); }
const dying = [], SHARED = new Set([smileM]);

// ---------- なべにどぼん（家具だって材料になる） ----------
function dunk(t) {
  t.held = null; t.busy = true; const x = 0, y = 0.05, s1 = Math.min(0.9, 0.8 / Math.max(t.H, t.r * 2) / (t.sc || 1)); snd.whoosh(0); t.flyTo(potW(x, y), { T: 0.42, h: 0.7, s1, done: () => {
    const v = vec(t.def.v); for (let i = 0; i < NA; i++) v[i] += t.v[i] * 0.4; enterPot(v, t.lab, t.voice[1], x, y, 1, 1.5); t.hide = true; t.root.visible = false; t.pos.copy(potW(0, 0)); t.pos.y -= 0.3;
    after(0.95, () => { const P = brew.potion(); t.hide = false; t.sc = 0.2; t.receive(P, V(0, t.H * 0.5, 0)); t.front = t.maxR; t.magic = 1; liquid.f.dent(0, 0, 0.4, 6); burstDrops(potW(0, 0), lab2lin(P.lab), 26, 3, PD); celebrate(potW(0, 0), PD, lab2lin(P.lab), 1.4); snd.splash(PD, P.notes); snd.voice(t.voice[0], t.voice[1], derive(t.total).voice, 0.22, snd.ok ? snd.now + 0.2 : 0); t.goneT = 1;
      t.flyTo(t.home.clone().add(V(0, 0.15, 0)), { T: 0.95, h: 1.0, s0: 0.35, s1: 1, spin: 6.283, done: () => { t.busy = false; t.vel.set(0, -1, 0); save(); } }); }); } });
}

// ---------- 世界の問い合わせ窓口 ----------
const W = {
  beat: 0, look: V(0, 1.4, 5), t: 0,
  support(a, S) {
    if (a.kind === 'ing' || a.kind === 'pot') return { y: a.home.y, thing: null }; let y = 0, th = null; if (a.def.fixed) return { y, thing: null };
    for (const L of [things, splats]) for (const b of L) { const pl = b.def.plat; if (!pl || !pl.length || b === a || b.hide || b.sup === a || b.fly) continue; if (a.def.flat && b.kind !== 'splat') continue; const s = b.sc * b.size, dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z; for (const q of pl) { const R = (q.r || 0) * s; let inn; if (q.rx) { const c = Math.cos(b.yaw), n = Math.sin(b.yaw), lx = c * dx - n * dz, lz = n * dx + c * dz; inn = (lx / (q.rx * s)) ** 2 + (lz / (q.rz * s)) ** 2 < 1; } else inn = dx * dx + dz * dz < R * R; if (!inn) continue; const ty = b.pos.y + q.y * s * b.sq + (b.kind === 'splat' ? 0 : 0); if (ty > y && ty < BOUNDS.ceil - a.H * S - 0.2 && a.pos.y > ty - (a.sup === b ? 0.5 : 0.16)) { y = ty; th = b; } } }
    a.sup = th; return { y, thing: th };
  },
  land(a, v, S) { if (a.kind === 'ing' || a.kind === 'blob' || a.kind === 'pot') return; const D = a.D, m = Math.min(1, v * 0.22); if (v > 1.1) snd.voice(a.voice[0], a.voice[1], { ...D.voice, alive: 0, shimmer: 0, thud: Math.min(1, D.voice.thud + (m > 0.6 ? 0.15 : 0)) }, 0.09 * m + 0.03 * D.down); if (D.down > 0.12 && v > 1.4) { W.quake(a, D.quake * m); } if (v > 1.6) for (let i = 0; i < 5 + D.down * 9; i++) { const an = rnd() * 6.28; fx.emit({ type: T.puff, x: a.pos.x + Math.cos(an) * a.r * S, y: a.pos.y + 0.03, z: a.pos.z + Math.sin(an) * a.r * S, vx: Math.cos(an) * 0.8, vz: Math.sin(an) * 0.8, vy: 0.15, drag: 3, s: 0.05, s1: 0.16 + 0.1 * D.down, life: 0.6, c: [0.95, 0.86, 0.8], a: 0.32 }); } },
  quake(a, p) { camK.shake = Math.min(0.5, camK.shake + p * 0.10); for (const L of [things, ings]) for (const b of L) if (b !== a && !b.fly && !b.held) { const d = b.pos.distanceTo(a.pos), k = p * Math.exp(-d * 0.35); if (k > 0.05) after(d * 0.05, () => { b.kick(Math.min(2.2, k * 1.5) * Math.sqrt(b.k)); b.sv += k; }); } liquid.f.dent((rnd() - 0.5), (rnd() - 0.5), 0.4, 2 * p); },
  hop(a, S) { const D = a.D; if (rnd() < 0.55) snd.voice(a.voice[0], a.voice[1] + [0, 4, 7][(rnd() * 3) | 0], { ...D.voice, alive: rnd() < 0.3 ? D.alive : 0, shimmer: 0, thud: 0 }, 0.035); },
  attractor(a) { let best = null, s = 0; for (const L of [things, splats]) for (const b of L) if (b !== a && !b.hide && b.pos.y < 1.2) { const w = (b.D.attract - 0.15) * rnd(); if (w > s) { s = w; best = b; } } return best; },
  sing(a, b, S) { const vol = 0.085 * a.D.dance / Math.sqrt(1 + singers * 0.5); snd.sing(a.voice[0], a.voice[1], a.D.voice, b, a.sid ?? (a.sid = (a.seed * 7) | 0), vol); if (b % 2 === 0 && rnd() < 0.7) { const c = a.center(V()); fx.emit({ type: T.note, x: c.x + (rnd() - 0.5) * a.r, y: c.y + a.H * 0.5 * S, z: c.z + 0.2, vy: 0.5, s: 0.07, life: 1.6, c: [[1, 0.55, 0.68], [0.55, 0.82, 1], [1, 0.82, 0.4], [0.7, 0.95, 0.65]][(rnd() * 4) | 0], r: 0, sway: 0.35 }); } }
};
let singers = 0;

// ---------- 性質ごとの空気（粒子）。どの「もの」も同じ式 ----------
const chance = (r, dt) => rnd() < r * dt;
function aura(a, dt, sc = 1) {
  const D = a.D, S = a.sc * a.size; if (a.hide || a.gone < 0.5) return; const R = a.def.wide ? 1.0 : a.r * S, h = a.H * S; const at = (o, top) => { const an = rnd() * 6.283, q = Math.sqrt(rnd()); return { x: a.pos.x + Math.cos(an) * R * q, y: a.pos.y + (top ? h : rnd() * h), z: a.pos.z + Math.sin(an) * R * q * 0.6 + R * 0.4, ...o }; }; const c = a.colr.map(x => 0.3 + 0.8 * x);
  if (chance(D.up * 1.6 * sc, dt)) fx.emit(at({ type: T.bubble, y: a.pos.y - 0.05, vy: -0.25, s: 0.03 + rnd() * 0.02, life: 1.4, c: [0.85, 0.95, 1], sway: 0.15, a: 0.7 }));
  if (chance(D.hotN * 2.2 * sc + D.steam * 2.4 * sc, dt)) fx.emit(at({ type: T.puff, vy: 0.55, s: 0.07, s1: 0.28, life: 1.8, c: [1, 0.96, 0.94], a: 0.24, sway: 0.15 }, 1)); if (chance(D.hotN * 3 * sc, dt)) fx.emit(at({ type: T.dot, vy: 0.6, s: 0.018, life: 1.1, c: [1, 0.5, 0.15], add: 1, sway: 0.3 }));
  if (chance(D.coldN * 2.6 * sc, dt)) fx.emit(at({ type: T.snow, vy: -0.22, s: 0.022 + rnd() * 0.02, life: 2.2, c: [0.9, 0.97, 1], sway: 0.2, vr: 1 }, 1)); if (chance(D.sweet * 0.9 * sc, dt)) fx.emit(at({ type: T.heart, vy: 0.35, s: 0.035, s1: 0.055, life: 1.8, c: [1, 0.45, 0.58], r: 0, sway: 0.18 }, 1));
  if (chance(D.glow * 1.6 * sc, dt)) fx.emit(at({ type: T.glow, vy: 0.18, s: 0.07, life: 2.2, c, add: 1, sway: 0.2 })); if (chance(D.sparkle * 3.4 * sc, dt)) fx.emit(at({ type: T.spark, vy: 0.05, s: 0.05 + rnd() * 0.04, s1: 0.01, life: 0.7, c: [1, 0.93, 0.7], add: 1, vr: 1.5 })); if (chance(D.bloom * 0.9 * sc, dt)) fx.emit(at({ type: T.petal, vy: 0.05, g: 0.16, s: 0.03, life: 2.8, c: [[1, 0.65, 0.82], [1, 0.85, 0.5], [0.8, 0.72, 1]][(rnd() * 3) | 0], flip: 4, sway: 0.35, vr: 1 })); if (chance(D.fluff * 0.5 * sc, dt)) fx.emit(at({ type: T.puff, vy: 0.1, s: 0.03, life: 2.4, c, a: 0.7, sway: 0.25 }, 1)); if (chance(D.rain * 1.2 * sc, dt)) fx.emit(at({ type: T.star, vy: 0.3, s: 0.028, life: 1.4, c: [[1, 0.45, 0.5], [1, 0.8, 0.3], [0.5, 0.95, 0.55], [0.45, 0.75, 1], [0.8, 0.55, 1]][(rnd() * 5) | 0], vr: 2, add: 0.4, sway: 0.2 }));
}
// 窓にかけた薬は、部屋の空気ぜんぶに効く
function weather(dt) {
  const D = byId.window.D, k = 1; const P = o => ({ x: (rnd() - 0.5) * 6.6, y: 3.9, z: -2.4 + rnd() * 3.6, drag: 0.2, ...o });
  if (chance(D.coldN * 16, dt)) fx.emit(P({ type: T.snow, vy: -0.55, s: 0.02 + rnd() * 0.03, life: 7, c: [0.93, 0.97, 1], sway: 0.3, vr: 0.8, drag: 0, floor: 0.02 })); if (chance(D.bloom * 9, dt)) fx.emit(P({ type: T.petal, vy: -0.45, s: 0.04, life: 8, c: [1, 0.7, 0.85], sway: 0.6, flip: 3, vr: 0.8, drag: 0, floor: 0.02 })); if (chance(D.up * 5, dt)) fx.emit(P({ type: T.bubble, y: 0.2, vy: 0.5, s: 0.05 + rnd() * 0.08, life: 6, c: [0.85, 0.95, 1], sway: 0.3, drag: 0 })); if (chance(D.sweet * 5, dt)) fx.emit(P({ type: T.heart, vy: -0.4, s: 0.05, life: 8, c: [1, 0.55, 0.68], r: 0, sway: 0.35, drag: 0, floor: 0.05 })); if (chance(D.sparkle * 10, dt)) fx.emit(P({ type: T.star, vy: -0.7, s: 0.035, life: 6, c: [1, 0.86, 0.42], add: 0.7, vr: 2, sway: 0.2, drag: 0, floor: 0.02 })); if (chance(D.glow * 5, dt)) fx.emit(P({ type: T.glow, y: rnd() * 3, vy: 0.08, s: 0.12, life: 5, c: byId.window.colr.map(x => 0.35 + 0.8 * x), add: 1, sway: 0.3, drag: 0 })); if (chance(D.hotN * 8, dt)) fx.emit(P({ type: T.dot, y: rnd() * 1.5, vy: 0.5, s: 0.02, life: 4, c: [1, 0.55, 0.2], add: 1, sway: 0.4, drag: 0 })); if (chance(D.goo * 6, dt)) fx.emit(P({ type: T.drop, vy: -0.9, s: 0.03, life: 6, c: byId.window.colr, drag: 0, floor: 0.02 })); if (chance(D.rain * 6, dt)) fx.emit(P({ type: T.star, vy: -0.5, s: 0.04, life: 7, c: [[1, 0.45, 0.5], [1, 0.8, 0.3], [0.5, 0.95, 0.55], [0.45, 0.75, 1], [0.8, 0.55, 1]][(rnd() * 5) | 0], vr: 2, sway: 0.4, drag: 0, floor: 0.02 })); if (chance(D.fluff * 4, dt)) fx.emit(P({ type: T.puff, vy: -0.25, s: 0.06, life: 9, c: [1, 1, 1], a: 0.7, sway: 0.4, drag: 0, floor: 0.02 })); if (chance(D.softRaw * 5 + D.clear * 5, dt)) fx.emit(P({ type: T.bubble, vy: -0.3, s: 0.06, life: 8, c: byId.window.colr.map(x => 0.5 + x * 0.6), sway: 0.4, drag: 0, floor: 0.02 })); if (chance(D.song * 3, dt)) fx.emit(P({ type: T.note, vy: -0.35, s: 0.07, life: 8, c: [0.7, 0.85, 1], r: 0, sway: 0.5, drag: 0, floor: 0.05 }));
  if (chance(1.6, dt)) fx.emit({ type: T.dot, x: (rnd() - 0.6) * 5, y: 0.5 + rnd() * 2.6, z: -1.8 + rnd() * 2.6, vx: 0.05, vy: 0.03, s: 0.008 + rnd() * 0.007, life: 6, c: [1, 0.9, 0.7], add: 1, a: 0.5 * (1 - night), sway: 0.06, drag: 0 });
}
// ---------- 光 ----------
const gl = Array.from({ length: NGL }, () => ({ t: null, k: 0 }));
function glows(dt) {
  const L = []; const add = (t, s, c, y) => { t.glS = s; t.glC = c; t.glY = y; if (s > 0.03) L.push(t); };
  for (const Q of [things, splats, ings]) for (const t of Q) { if (t.hide) { t.glS = 0; continue; } const D = t.D; let s = D.glow * 1.1 + D.hotN * 0.45, c = t.colr; if (Q === ings) { s *= 0.32; c = t.ing ? t.ingC || (t.ingC = lab2lin(t.ing.lab)) : c; } if (D.hotN > D.glow) c = [1, 0.45, 0.15]; if (t.id === 'lamp') { s += 0.35 + 0.75 * night; if (D.glow < 0.1) c = [1, 0.72, 0.4]; } if (t.id === 'stove') { s += 0.35 + 0.35 * night; if (D.glow < 0.1) c = [1, 0.5, 0.2]; } add(t, s * (0.6 + 0.4 * Math.min(1.5, t.sc)), c, t.id === 'stove' ? 0.5 : t.H * 0.6 * t.sc); }
  add(pot, 0.25 + PD.glow * 1.3 + liquid.flash * 0.8 + PD.hotN * 0.3, lab2lin(potion.lab), 0.42); add(wispT, 0.3, [1, 0.85, 0.5], 0);
  L.sort((a, b) => b.glS - a.glS); const top = L.slice(0, NGL); for (const g of gl) if (g.t && !top.includes(g.t)) { g.k -= dt * 4; if (g.k <= 0) g.t = null; } for (const t of top) if (!gl.some(g => g.t === t)) { const g = gl.find(g => !g.t); if (g) { g.t = t; g.k = 0; } } gl.forEach((g, i) => { const p = G.uGp.value[i], c = G.uGc.value[i]; if (!g.t) { p.w = 0; return; } if (top.includes(g.t)) g.k = Math.min(1, g.k + dt * 3); const m = Math.max(0.2, ...g.t.glC), q = g.t.pos; p.set(q.x, q.y + g.t.glY, q.z + (g.t === pot ? 0 : g.t.wall || g.t.def.fixed === 'wall' ? 0.35 : 0.12), g.t.glS * g.k * (0.55 + 0.5 * night)); c.set(...g.t.glC.map(x => x / m * 0.9 + 0.1)); });
}
const wispT = { pos: V(), glS: 0, def: {} };
function shadows() { let i = 0; for (const L of [things, splats]) for (const t of L) { if (t.hide || t.def.fixed === 'wall' || t.wall || i >= NOCC - 4) continue; const S = t.sc * t.size, h = t.pos.y, f = Math.exp(-h * 1.1); occ.value[i++].set(t.pos.x, t.pos.z, (t.r * S * (t.id === 'shelf' ? 1.0 : 1.12) + h * 0.22) * (t.kind === 'splat' ? 1.0 : 1), (t.kind === 'splat' ? 0.25 : t.def.flat ? 0.22 : 0.62) * f * (1 - t.D.clear * 0.6)); } occ.value[i++].set(0, 2.4, 1.15, 0.7); occ.value[i++].set(-2.0, 2.4, 1.3, 0.6); occ.value[i++].set(2.0, 2.4, 1.3, 0.6); for (; i < NOCC; i++) occ.value[i].w = 0; }

// ---------- 押し合い ----------
function separate(dt) { const A = [...things, ...splats.filter(s => s.D.up > 0.1)]; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j]; if (a.fly || b.fly || a.hide || b.hide || a.def.flat || b.def.flat || a.sup === b || b.sup === a || a.def.fixed === 'wall' || b.def.fixed === 'wall') continue; const sa = a.sc * a.size, sb = b.sc * b.size; if (a.pos.y > b.pos.y + b.H * sb * 0.95 || b.pos.y > a.pos.y + a.H * sa * 0.95) continue; const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz) || 0.01, r = Math.min(0.75, a.r * sa) * 0.85 + Math.min(0.75, b.r * sb) * 0.85; if (d > r) continue; const ma = a.def.fixed ? 40 : a.D.mass + 0.1, mb = b.def.fixed ? 40 : b.D.mass + 0.1, k = Math.min(1, dt * 7) * (r - d) / d, wa = mb / (ma + mb), wb = ma / (ma + mb); if (!a.held) { a.pos.x -= dx * k * wa; a.pos.z -= dz * k * wa; a.bvx += dx * k * wa * 14 * a.D.give; } if (!b.held) { b.pos.x += dx * k * wb; b.pos.z += dz * k * wb; b.bvx -= dx * k * wb * 14 * b.D.give; } } }

// ---------- さわる ----------
const ray = new Raycaster(), ptr = new Map(), PV = V(), PW = V(); let vw = 1, vh = 1, uses = 0, pours = 0, idle = 0, ladleFl = 0, stirP = null, carry = null, unit = 1;
const toScr = (p, o = PV) => { o.copy(p).project(cam); o.x = (o.x * 0.5 + 0.5) * vw; o.y = (0.5 - o.y * 0.5) * vh; return o; };
const setRay = (x, y) => ray.setFromCamera(new Vector2((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam);
let mouth = { x: 0, y: 0, rx: 1, ry: 1 };
function mouthUpdate() { const c = toScr(PW.set(POT.x, POT.y, POT.z)), x = c.x, y = c.y, a = toScr(PW.set(POT.x + 0.84, POT.y, POT.z)).x - x, b = toScr(PW.set(POT.x, POT.y, POT.z + 0.84)).y - toScr(PW.set(POT.x, POT.y, POT.z - 0.84)).y; mouth = { x, y, rx: a, ry: b / 2 }; }
const inMouth = (x, y, k = 1) => ((x - mouth.x) / (mouth.rx * k)) ** 2 + ((y - mouth.y) / (mouth.ry * k)) ** 2 < 1;
const onPot = (x, y) => inMouth(x, y, 1.15) || (y > mouth.y && Math.abs(x - mouth.x) < mouth.rx * 1.02);
function potUV(x, y) { setRay(x, y); const p = ray.ray.intersectPlane(new Plane(V(0, 1, 0), -(POT.y - 0.04)), V()); if (!p) return [0, 0]; let a = (p.x - POT.x) / POTR, b = (p.z - POT.z) / POTR; const l = Math.hypot(a, b); if (l > 0.86) { a *= 0.86 / l; b *= 0.86 / l; } return [a, b]; }
function scrDist(t, x, y) { let d = 1e9; for (let i = 0; i < t.pts.length; i += 3) { t.root.localToWorld(PW.set(t.pts[i], t.pts[i + 1], t.pts[i + 2])); const s = toScr(PW); d = Math.min(d, Math.hypot(s.x - x, s.y - y)); } return d; }
function pickIng(x, y) { let b = null, d = 62 * unit; for (const t of ings) { if (t.busy) continue; const e = scrDist(t, x, y); if (e < d) { d = e; b = t; } } return b; }
function pickRoom(x, y) {
  setRay(x, y); let best = null, bd = 1e9; const hits = []; for (const L of [things, splats]) for (const t of L) { if (t.busy || t.hide) continue; const h = []; t.mesh.raycast(ray, h); if (h.length) { h.sort((a, b) => a.distance - b.distance); hits.push([t, h[0]]); } } hits.sort((a, b) => a[1].distance - b[1].distance);
  if (hits.length) { best = hits[0][0]; }
  // 小さいものは、近くをさわれば当たる
  if (!best || best.def.flat || best.r > 0.45 || best.kind === 'splat') for (const t of things) { if (t.busy || t.hide || t.def.flat || (t.r > 0.4 && !t.def.wide && best)) continue; const e = scrDist(t, x, y) + (best ? 14 * unit : 0); if (e < 34 * unit && e < bd) { bd = e; best = t; } }
  if (best) { const h = hits.find(q => q[0] === best); const p = h ? h[1].point.clone() : nearPt(best, x, y); return { thing: best, hit: p }; }
  const o = ray.ray, C = []; const hit = (n, c, nm, f) => { const p = o.intersectPlane(new Plane(n, c), V()); if (p && f(p)) C.push({ p, n: nm, d: p.distanceTo(cam.position) }); }; hit(V(0, 1, 0), 0, 'floor', p => p.z > ZB); hit(V(0, 0, 1), -ZB, 'back', p => Math.abs(p.x) < RX && p.y > 0); hit(V(1, 0, 0), RX, 'left', p => p.z > ZB && p.y > 0); hit(V(-1, 0, 0), RX, 'right', p => p.z > ZB && p.y > 0); C.sort((a, b) => a.d - b.d); const s = C[0] || { p: V(0, 0, 0), n: 'floor' };
  if (s.n === 'floor') { s.p.z = clamp(s.p.z, -2.2, 0.1); s.p.x = clamp(s.p.x, -3.3, 3.3); s.p.y = 0.004; } else { s.p.y = clamp(s.p.y, 0.25, 4.05); if (s.n === 'back') { s.p.x = clamp(s.p.x, -3.4, 3.4); s.p.z += 0.015; } else { s.p.z = clamp(s.p.z, -2.4, 1.2); s.p.x += s.n === 'left' ? 0.015 : -0.015; } } return s;
}
function nearPt(t, x, y) { let d = 1e9, b = V(); for (let i = 0; i < t.pts.length; i += 3) { t.root.localToWorld(PW.set(t.pts[i], t.pts[i + 1], t.pts[i + 2])); const w = PW.clone(), s = toScr(PW), e = Math.hypot(s.x - x, s.y - y) + w.distanceTo(cam.position) * 8; if (e < d) { d = e; b = w; } } return b; }
function planePt(x, y, z) { setRay(x, y); const o = ray.ray, p = o.intersectPlane(new Plane(V(0, 0, 1), -z), V()) || V(); if (p.y < 0.02) { const f = o.intersectPlane(new Plane(V(0, 1, 0), 0), V()); if (f) return f; } return p; }
const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

function down(id, x, y) {
  snd.unlock(); idle = 0; if (wState.auto) wState.abort = true; const p = { x, y, x0: x, y0: y, t: vt, mv: 0 }; ptr.set(id, p); setRay(x, y); const tp = ray.ray.at(3.4, V()); fx.emit({ type: T.ring, x: tp.x, y: tp.y, z: tp.z, s: 0.03, s1: 0.13, life: 0.35, c: [1, 0.96, 0.85], add: 0.8, a: 0.8, drag: 0 }); for (let i = 0; i < 4; i++) fx.emit({ type: T.spark, x: tp.x, y: tp.y, z: tp.z, vx: (rnd() - 0.5) * 0.7, vy: (rnd() - 0.3) * 0.7, s: 0.022, life: 0.5, c: [1, 0.92, 0.65], add: 1, vr: 2 });
  const g = pickIng(x, y), im = inMouth(x, y, 1.05); if (g && !im) { p.m = 'ing'; p.o = g; g.poke({ x: 0, z: 0 }, 1); snd.voice(g.jug ? 'glass' : 'soft', g.jug ? 0 : g.ing.note, g.D.voice, 0.2); return; }
  if (onPot(x, y)) { p.m = 'stir'; p.uv = potUV(x, y); stirP = p; if (im) { liquid.f.dent(p.uv[0], p.uv[1], 0.2, -2.2); snd.bubble(PD); } else { pot.poke({ x: (x - mouth.x) / mouth.rx, z: -0.5 }, 1); snd.voice('metal', -12, pot.D.voice, 0.2); } return; }
  const r = pickRoom(x, y); p.m = 'room'; p.tg = r; if (r.thing) { r.thing.poke({ x: (r.thing.pos.x - r.hit.x) * 2, z: -0.6 }, 0.8); snd.voice(r.thing.voice[0], r.thing.voice[1], r.thing.D.voice, 0.13); }
}
function move(id, x, y) {
  const p = ptr.get(id); if (!p) return; idle = 0; const dx = x - p.x, dy = y - p.y; p.mv = Math.max(p.mv, Math.hypot(x - p.x0, y - p.y0)); p.x = x; p.y = y; setRay(x, y); const n = Math.min(3, Math.hypot(dx, dy) / 14); for (let i = 0; i < n; i++) { const tp = ray.ray.at(3.4, V()); fx.emit({ type: T.spark, x: tp.x + (rnd() - 0.5) * 0.05, y: tp.y + (rnd() - 0.5) * 0.05, z: tp.z, vy: -0.1, s: 0.022 + rnd() * 0.012, life: 0.5, c: [1, 0.92, 0.7], add: 1, vr: 1 }); }
  if (p.m === 'ing') { if (p.mv > 10 * unit && !p.o.busy) p.o.held = planePt(x, y - 26 * unit, 2.95); if (p.o.held) p.o.held.y = Math.max(p.o.held.y - 0.13, 0.3); }
  else if (p.m === 'stir') { if (inMouth(x, y, 1.22) || y > mouth.y + mouth.ry * 0.4 && Math.abs(x - mouth.x) < mouth.rx) { const uv = potUV(x, y); stirMove(p.uv, uv, 1 / 60); p.uv = uv; } else if (!carry) { p.m = 'ladle'; carry = p; if (stirP === p) stirP = null; const c = scoopLab(...p.uv); scoop.nat.set(potion.v); scoop.nat[I.big] *= 0.2; scoop.nat[I.light] = 0; scoop.natU(); scoop.dirty = true; paintAll(scoop, c); scoop.hide = false; scoop.sc = 0.2; liquid.f.dent(p.uv[0], p.uv[1], 0.25, 4); snd.plop(5, PD, 0.6); } }
  else if (p.m === 'ladle') { if (inMouth(x, y, 0.95)) { p.m = 'stir'; stirP = p; p.uv = potUV(x, y); carry = null; scoop.hide = true; scoop.root.visible = false; liquid.f.dent(p.uv[0], p.uv[1], 0.25, -3); snd.plop(0, PD, 0.6); } }
  else if (p.m === 'room' && p.mv > 16 * unit) { const t = p.tg.thing; if (t && t.kind === 'thing' && !t.busy && (p.grab || !t.held)) { p.grab = true; t.held = planePt(x, y, t.def.fixed ? t.home.z : clamp(t.pos.z, -2, 0.6)); t.held.y = Math.max(t.def.fixed === 'wall' ? 0.2 : 0, t.held.y - t.H * t.sc * 0.45); t.held.x = clamp(t.held.x, -3.6, 3.6); } }
}
function up(id, x, y, cancel) {
  const p = ptr.get(id); if (!p) return; ptr.delete(id); idle = 0; snd.unlock();
  if (p.m === 'ing') useIngredient(p.o); else if (p.m === 'stir') { if (stirP === p) stirP = null; }
  else if (p.m === 'ladle') { carry = null; scoop.hide = true; scoop.root.visible = false; if (cancel) return; userPours++; const r = pickRoom(x, y); throwPotion(r, scoop.pos.clone()); }
  else if (p.m === 'room') { const t = p.tg.thing; if (p.grab && t) { const held = t.held; t.held = null; if (inMouth(x, y, 1.1) || (held && onPot(x, y) && y < mouth.y + mouth.ry * 2)) { if (!(t.def.fixed && t.D.mass > 2)) { userPours++; return dunk(t); } } if (!t.def.fixed) { t.vel.clampLength(0, 3.2); t.vel.z = clamp(t.vel.z, -1, 1); t.home.x = clamp(t.pos.x + t.vel.x * 0.25, -3, 3); t.home.z = clamp(t.pos.z, -2.0, -0.35); t.home.y = 0; } save(); return; } if (cancel) return; userPours++; throwPotion(p.tg.thing ? p.tg : p.mv > 24 * unit ? pickRoom(x, y) : p.tg); }
}
function stirMove(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-4) return; const n = Math.ceil(l / 0.1); for (let i = 0; i < n; i++) liquid.f.force(a[0] + dx * (i / n), a[1] + dy * (i / n), 0.26, (dx / n) * 16, (dy / n) * 16); liquid.f.dent(b[0], b[1], 0.16, -l * 9); stirSp = Math.min(1.6, stirSp + l * 1.1); stirA += l; if (stirA > 0.55) { stirA = 0; const N = potion.notes; if (snd.ok) snd.tone(261.63 * 2 * Math.pow(2, N[stirN % N.length] / 12) * PD.voice.pitch, snd.now, { type: 'triangle', g: 0.09, d: 0.5 * PD.voice.len, wob: PD.voice.wob, gl: PD.voice.gliss * 0.3, rv: 0.6, lp: PD.voice.muffle > 0.1 ? 1800 : 0 }); stirN++; } }
let stirA = 0, stirN = 0;
if (window.PointerEvent) { const o = { passive: false }; cv.addEventListener('pointerdown', e => { e.preventDefault(); if (ready && ptr.size < 6) down(e.pointerId, ...pos(e)); }, o); addEventListener('pointermove', e => { if (ptr.has(e.pointerId)) { e.preventDefault(); move(e.pointerId, ...pos(e)); } }, o); addEventListener('pointerup', e => up(e.pointerId, ...pos(e)), o); addEventListener('pointercancel', e => { const p = ptr.get(e.pointerId); if (p) up(e.pointerId, p.x, p.y, true); }, o); }
for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
for (const n of ['touchend', 'touchcancel']) document.addEventListener(n, e => { snd.unlock(); if (!e.touches.length) for (const [k, p] of [...ptr]) up(k, p.x, p.y, true); }); // 離れた指の取り残しを防ぐ document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const [k, p] of [...ptr]) up(k, p.x, p.y, true); if (snd.c) snd.c.suspend().catch(() => {}); } else if (snd.c) snd.c.resume().catch(() => {}); last = 0; });

// ---------- 光の精：遊び方を、やって見せる ----------
const wState = { auto: null, abort: false, t: 0, q: [], tg: V(1.4, 2.4, 0.8), n: 0 };
const DEMO = [['feather', 'chair'], ['jelly', 'shelf'], ['strawberry', 'pumpkin'], ['moon', 'plant'], ['egg', 'table'], ['flower', 'clock'], ['pompom', 'lamp'], ['bell', 'unicorn']];
function wispStep(dt) {
  const t = vt, w = wisp.position; if (wState.abort) { wState.abort = false; wState.auto = null; wState.t = 0; }
  if (!wState.auto) { if (idle > (pours === 0 && wState.n === 0 ? 3.2 : 11)) { const [a, b] = DEMO[wState.n++ % DEMO.length]; wState.auto = { a: byId[a], b: byId[b], s: 0, t: 0, real: userPours === 0 }; } else { const q = t * 0.35; wState.tg.set(Math.sin(q) * 2.3, 2.3 + Math.sin(q * 2.3) * 0.5, 0.3 + Math.cos(q * 1.3) * 0.8); } }
  const A = wState.auto; if (A) { A.t += dt; const near = w.distanceTo(wState.tg) < 0.22; const ring = p => { fx.emit({ type: T.ring, x: p.x, y: p.y, z: p.z + 0.15, s: 0.05, s1: 0.3, life: 0.55, c: [1, 0.93, 0.6], add: 1, drag: 0 }); for (let i = 0; i < 6; i++) fx.emit({ type: T.spark, x: p.x, y: p.y, z: p.z + 0.15, vx: (rnd() - 0.5), vy: rnd() - 0.3, s: 0.04, life: 0.6, c: [1, 0.9, 0.55], add: 1, vr: 2 }); };
    if (A.s === 0) { wState.tg.copy(A.a.home).add(V(0, 0.32, 0.1)); if (near) { ring(A.a.home.clone().add(V(0, 0.15, 0))); A.a.poke({ x: 0, z: 0 }, 1.4); if (A.real) useIngredient(A.a); else { A.a.kick(1.2); } A.s = 1; A.t = 0; } } else if (A.s === 1) { const q = t * 5; wState.tg.set(POT.x + Math.cos(q) * 0.45, POT.y + 0.28, POT.z + Math.sin(q) * 0.35); if (A.t > 0.9) { const uv = [Math.cos(q) * 0.55, Math.sin(q) * 0.55]; if (A.uv) stirMove(A.uv, uv); A.uv = uv; } if (A.t > 3.2) { A.s = 2; A.t = 0; } } else if (A.s === 2) { A.b.center(wState.tg); wState.tg.z += A.b.r + 0.15; if (near || A.t > 3) { const c = A.b.center(V()); c.z += A.b.r * 0.7; ring(c); A.b.poke({ x: 0.5, z: -0.5 }, 1); if (A.real) { throwPotion({ thing: A.b, hit: c }); } A.s = 3; A.t = 0; } } else if (A.t > 2.5) { wState.auto = null; idle = 4; } }
  const d = PW.copy(wState.tg).sub(w), l = d.length(); w.addScaledVector(d, Math.min(1, dt * (A ? 3.4 : 1.2))); w.y += Math.sin(t * 3) * 0.0025; const fl = Math.sin(t * 26) * 0.7; wisp.wings[0].rotation.set(0.9, 0.3, fl); wisp.wings[1].rotation.set(0.9, -0.3, -fl); wispT.pos.copy(w); if (chance(9 + l * 22, dt)) fx.emit({ type: T.spark, x: w.x, y: w.y, z: w.z, vx: (rnd() - 0.5) * 0.15, vy: -0.12, s: 0.026, s1: 0, life: 0.9, c: [1, 0.88, 0.55], add: 1, vr: 1 }); fx.emit({ type: T.glow, x: w.x, y: w.y, z: w.z, s: 0.16, life: 0.09, c: [1, 0.85, 0.5], add: 1, a: 0.8, drag: 0 });
}
let userPours = 0;

// ---------- 1歩すすめる ----------
const tmpM = new Matrix4(), attr = { get: null };
function step(dt) {
  vt += dt; kit.t = vt; G.uT.value = vt; idle += dt; elapsed += dt; if (ptr.size) idle = 0; W.beat = snd.ok && snd.c.state === 'running' ? (snd.step - Math.max(0, snd.next - snd.now) / (30 / snd.bpm)) / 2 : vt * snd.bpm / 60; G.uBeat.value = W.beat;
  for (let i = later.length - 1; i >= 0; i--) { const q = later[i]; q.t -= dt; if (q.t <= 0) { later.splice(i, 1); q.f(); } }
  // 昼 → 夕 → 夜 → 朝（約5分でひとめぐり）
  tod = (tod + dt / 300) % 1; const a = 0.5 - 0.5 * Math.cos(tod * Math.PI * 2); night = clamp((a - 0.22) / 0.62, 0, 1); night = night * night * (3 - 2 * night); room.light(night); post.mc.uniforms.night.value = night * 0.8; post.mc.uniforms.ex.value = 1.16 + 0.16 * night; kit.eyeL = 0.95 - 0.12 * night; byId.lamp.u.uLit.value.x = 1.3 + 1.5 * night; byId.stove.u.uLit.value.x = 1.4 + 0.5 * night; { const w = byId.window, D = w.D, U = skyU.uW.value; skyU.uDay.value = night; U[0].set(D.glow, D.sparkle, D.cold, D.hot); U[1].set(D.fluff, D.clear, Math.min(1, D.goo), D.soft); U[2].set(D.sweet, D.rain, D.bloom, D.song); U[3].set(D.up, D.down, D.alive, D.scale - 1); skyU.uPcol.value.setRGB(...(w.magic ? w.colr : [0.6, 0.6, 0.6])); }
  // ゆびの先を目で追う
  let lk = null; for (const p of ptr.values()) lk = p; if (lk) { setRay(lk.x, lk.y); ray.ray.at(4.6, PW); W.look.lerp(PW, Math.min(1, dt * 10)); } else W.look.lerp(PW.copy(wisp.position), Math.min(1, dt * 3));
  singers = 0; for (const L of [things, splats]) for (const t of L) if (t.D.dance > 0.05) singers++;
  for (const t of splats) t.step(dt, W); for (const t of things) if (t.def.plat && t.def.plat.length) t.step(dt, W); for (const t of things) if (!(t.def.plat && t.def.plat.length)) t.step(dt, W); for (const t of ings) t.step(dt, W); for (let i = dying.length - 1; i >= 0; i--) { const t = dying[i]; t.goneT = 0; t.step(dt, W); if ((t.dying -= dt) <= 0) dying.splice(i, 1); } separate(dt);
  pot.step(dt, W); pot.root.updateMatrixWorld(true); for (const b of blobs) if (b.busy) { b.step(dt, W); const D = b.D; if (chance(45, dt)) fx.emit({ type: T.drop, x: b.pos.x, y: b.pos.y, z: b.pos.z, vy: 0.1, g: 5 * (1 - 0.7 * D.up), s: 0.016 + rnd() * 0.02, life: 0.5, c: drip(b.colr), add: 0.2 + 0.6 * D.glow }); aura(b, dt, 8); }
  // かきまぜ
  stirSp = Math.max(0, stirSp - dt * 1.5); if (stirP && inMouth(stirP.x, stirP.y, 1.2)) { const f = liquid.f; } snd.stir(Math.min(1, stirSp), PD); liquid.update(dt, vt, PD, potion, Math.min(1, stirSp)); if (stirSp > 0.9 && chance(8, dt)) { const an = rnd() * 6.28, p = potW(Math.cos(an) * 0.7, Math.sin(an) * 0.7); burstDrops(p, lab2lin(potion.lab), 2, 1.3, PD); }
  ladleStep(dt); for (const t of things) aura(t, dt, t === byId.window ? 0.25 : 1); for (const t of splats) aura(t, dt, 0.8); for (const t of ings) if (!t.busy) aura(t, dt, 0.10); weather(dt); for (const t of ings) if (t.pour > 0) { t.pour -= dt; const q = t.root.localToWorld(PW.set(0.18, 0.41, 0)); for (let i = 0; i < 3; i++) fx.emit({ type: T.drop, x: q.x + (rnd() - 0.5) * 0.04, y: q.y, z: q.z + (rnd() - 0.5) * 0.04, vx: 0.35, vy: -0.4, g: 7, s: 0.024 + rnd() * 0.016, life: 0.45, c: [0.6, 0.85, 1], add: 0.3, floor: POT.y }); if (chance(20, dt)) liquid.f.dent((rnd() - 0.7) * 0.5, (rnd() - 0.5) * 0.4, 0.15, -2.5); }
  flies.update(dt, vt, () => { const L = [...things, ...splats].filter(t => !t.hide && t.D.attract > 0.12); if (L.length && rnd() < 0.8) { const s = L.reduce((q, t) => q + t.D.attract, 0); let r = rnd() * s, th = L[0]; for (const t of L) { r -= t.D.attract; if (r <= 0) { th = t; break; } } const o = V((rnd() - 0.5) * 1.6, rnd() * 0.35 + 0.05, 0.25 + rnd() * 0.3); return { get: v => { th.center(v); v.x += o.x * th.r * th.sc; v.y += (th.H * 0.5) * th.sc + o.y; v.z += o.z + th.r * 0.5; } }; } const p = V((rnd() - 0.5) * 6, 1.3 + rnd() * 1.9, -1.8 + rnd() * 2.4); return { get: v => v.copy(p) }; }, night * 0.8); wispStep(dt); glows(dt); shadows(); fx.update(dt); if (snd.ok) snd.tickMusic(singers, night);
  const tk = Math.floor(vt); if (tk !== step.tk) { step.tk = tk; if (byId.clock.D.dance < 0.05) snd.tick(tk % 2); if (tk % 5 === 0) save(); }
  camK.shake *= Math.exp(-dt * 5); placeCam();
}
const LP = V(0.3, 1, 2.4), LQ = { rz: -0.35, ry: 0 };
function ladleStep(dt) {
  ladleFl = Math.max(0, ladleFl - dt * 2.4); const k = 1 - Math.exp(-dt * 14); let rz = -0.42;
  if (carry) { const p = planePt(carry.x, carry.y - 10 * unit, 2.1); p.z = clamp(2.5 - (POT.y + 1.2 - p.y) * 0, -1, 2.4); LP.lerp(planePt(carry.x, carry.y - 8 * unit, 2.0), 1 - Math.exp(-dt * 20)); rz = -0.55; scoop.pos.set(LP.x, LP.y + 0.01, LP.z); scoop.size = 0.8; scoop.vel.set(0, 0, 0); scoop.fly = { from: scoop.pos, to: scoop.pos, t: 0, T: 1e9, h: 0, s0: 1, s1: 1, sc: 1, spin: 0, y0: 0 }; scoop.step(dt, W); aura(scoop, dt, 5); if (chance(5, dt)) fx.emit({ type: T.drop, x: LP.x, y: LP.y - 0.1, z: LP.z, g: 5, s: 0.018, life: 0.9, c: drip(scoop.colr), add: 0.2 + 0.6 * PD.glow }); }
  else { let u, v; if (stirP && stirP.uv) [u, v] = stirP.uv; else { const q = vt * 0.85 * (1 - 0.4 * Math.min(1, PD.visc)); u = Math.cos(q) * 0.42; v = Math.sin(q) * 0.36; if (!stirP) liquid.f.force(u, v, 0.2, -Math.sin(q) * dt * 3, Math.cos(q) * dt * 3); } const p = potW(u, v); p.y += 0.035 + ladleFl * 0.55; LP.lerp(p, k); rz = -0.42 - u * 0.25 - ladleFl * 0.5; }
  LQ.rz += (rz - LQ.rz) * k; ladleG.position.copy(LP); ladleG.rotation.set(0.12, LQ.ry, LQ.rz);
}
// ---------- カメラ ----------
function placeCam() { const s = camK.shake, asp = vw / vh; const f = asp < 1.333 ? 2 * Math.atan(Math.tan((CAM.f * Math.PI) / 360) * (1.333 / asp)) * 57.2958 : CAM.f; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.set(Math.sin(vt * 0.13) * 0.05 + (rnd() - 0.5) * s * 0.12, CAM.y + Math.sin(vt * 0.17) * 0.03 + (rnd() - 0.5) * s * 0.14, CAM.z); cam.lookAt(0, CAM.ty, CAM.tz); cam.updateMatrixWorld(); mouthUpdate(); }
const CAM = { y: 4.25, z: 7.15, ty: 1.2, tz: 0, f: 39.5 };
let dpr = 1.5;
function resize() { vw = Math.max(1, innerWidth); vh = Math.max(1, innerHeight); unit = Math.min(vw / 1366, vh / 1024) * 0.35 + 0.65; const d = Math.min(devicePixelRatio || 1, dpr); renderer.setPixelRatio(1); renderer.setSize(Math.round(vw * d), Math.round(vh * d), false); post.size(Math.round(vw * d), Math.round(vh * d)); cam.aspect = vw / vh; cam.updateProjectionMatrix(); if (pot) placeCam(); }
cv.addEventListener('webglcontextrestored', () => location.reload()); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));

// ---------- 覚えておく ----------
let saveT = 0; const KEY = 'o30-magic-pot-v1';
function save() { if (!ready || TEST) return; try { const f = a => [...a].map(x => +x.toFixed(2)); localStorage.setItem(KEY, JSON.stringify({ tod, b: brew.items.map(i => ({ v: f(i.v), l: f(i.lab), w: i.w, n: i.note })), t: things.filter(t => t.magic).map(t => ({ i: t.id, v: f(t.v), l: f(t.lab), p: t.def.fixed ? 0 : f([t.home.x, t.home.y, t.home.z]) })), s: splats.filter(t => t.goneT > 0).map(t => ({ v: f(t.v), l: f(t.lab), p: [t.home.x, t.home.y, t.home.z].map(x => +x.toFixed(3)), n: t.surf })) })); } catch (e) {} }
function load() { if (TEST) return; try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!d) return; tod = d.tod || tod; for (const i of d.b) brew.items.push({ v: Float32Array.from(i.v), lab: i.l, w: i.w, note: i.n }); refresh(); liquid.f.fill(potion.lab); const put = (t, o) => { t.receive({ v: Float32Array.from(o.v), lab: o.l, n: 1, notes: [] }, V(0, t.H * 0.5, 0)); t.front = t.maxR * 2; }; for (const o of d.t) { const t = byId[o.i]; if (!t) continue; if (o.p) t.pos.set(...o.p), t.home.set(...o.p); put(t, o); } for (const o of d.s) { const t = splatAt({ p: V(...o.p), n: o.n }, { v: o.v, lab: o.l, n: 1 }); put(t, o); } if (d.t.length) userPours = 1; } catch (e) {} }

// ---------- ループ ----------
let last = 0, ready = false, acc = 0, fN = 0, fT = 0, good = 0; const TEST = /[?&]test/.test(location.search);
function draw() { renderer.info.reset(); post.render(scene, cam); }
function loop(t) {
  requestAnimationFrame(loop); if (!ready || TEST) return; if (!last) last = t; const real = Math.min(0.1, (t - last) / 1000); last = t; const dt = Math.min(0.034, Math.max(0.004, real)); step(dt); draw();
  // 重いときは解像度を少し下げ、余裕があれば戻す
  fT += real; if (++fN >= 45) { const m = fT / fN; fN = fT = 0; if (m > 0.0205 && dpr > 0.85) { dpr = Math.max(0.85, dpr - 0.15); kit.furN = Math.max(7, kit.furN - 1); good = 0; resize(); } else if (m < 0.0172) { if (++good > 8 && dpr < Math.min(devicePixelRatio || 1, 1.75)) { good = 0; dpr += 0.1; kit.furN = Math.min(14, kit.furN + 1); resize(); } } else good = 0; }
}
async function boot() {
  resize(); post.check(); const keys = ['thing/shelf', ...Object.keys(THINGS).filter(k => k !== 'shelf').map(k => 'thing/' + k), ...Object.keys(INGM).map(k => 'ing/' + k), 'st/blob', 'splat/0', 'splat/1', 'splat/2', 'splat/3']; await generate(keys); buildWorld(); refresh(); load(); resize();
  // すべての見た目を先に一度つくっておく（初めての薬で引っかからないように）
  { const t = byId.cup, keep = [t.mat.transparent]; t.ensureDecor('flower'); t.ensureDecor('ice'); t.ensureDecor('drip'); t.ensureFace(); t.ensureFur(); t.nat[I.clear] = 1; t.natU(); t.dirty = true; ready = true; step(1 / 60); draw(); t.nat[I.clear] = 0; t.natU(); t.dirty = true; for (const k in t.deco) t.deco[k].k = 0; }
  for (let i = 0; i < 4; i++) step(1 / 60); draw(); const l = document.getElementById('load'); l.classList.add('off'); setTimeout(() => l.remove(), 900); requestAnimationFrame(loop);
}
const _throw = throwPotion;
window.__game = { // 自動検証用の窓口
  get ready() { return ready; }, byId, things, ings, splats, brew, snd, fx, CAM, step: (s, h = 1 / 60) => { for (let i = 0; i < Math.round(s / h); i++) step(h); }, draw, down, move, up, resize, use: id => useIngredient(byId[id]), put: id => { const d = ING.find(i => i.id === id); enterPot(vec(d.v), d.lab, d.note); }, wash: washPot, pour: (id, x, y) => { const t = byId[id]; userPours++; throwPotion({ thing: t, hit: t.center(V()).add(V(0, 0, t.r * 0.8)) }); }, splat: (x, y, z, n) => throwPotion({ p: V(x, y, z), n }), dunk: id => dunk(byId[id]), scr: id => { const s = toScr((byId[id].center ? byId[id].center(V()) : V())); return [s.x, s.y]; }, mouth: () => mouth, setTod: v => (tod = v), info: () => ({ ...renderer.info.render, prog: renderer.info.programs.length }), dpr: v => { dpr = v; resize(); }, get dprNow() { return dpr; },
  state: () => ({ pours, uses, night, pot: Object.fromEntries(AX.map((k, i) => [k, +potion.v[i].toFixed(2)]).filter(x => x[1])), n: brew.total, things: Object.fromEntries(things.map(t => [t.id, { p: t.pos.toArray().map(x => +x.toFixed(2)), sc: +t.sc.toFixed(2), sq: +t.sq.toFixed(2), v: Object.fromEntries(AX.map((k, i) => [k, +t.v[i].toFixed(2)]).filter(x => x[1])) }])), splats: splats.length, parts: fx.p.length }), rules: { derive, visible, pourInto, ING, Brew, vec, AX, NA }
};
boot();
