import { WebGLRenderer, Scene, PerspectiveCamera, Vector3, Raycaster, InstancedMesh, Mesh, Object3D, Color, MeshBasicMaterial, Group, DynamicDrawUsage, Vector2, PlaneGeometry, AdditiveBlending, RingGeometry } from 'three';
import { makeLand, TAU, clamp, lerp, damp, ss, rnd, pick, candy, Geo, star, heart, sph, rbox, grid, seeded } from './kit.js';
import { setupEnv } from './stage.js';
import { KEYS, makeBuddy, makePrincess, makePony } from './buddies.js';
import * as P from './props.js';
import { Audio, SPB } from './audio.js';
import { Bud } from './bud.js';

const TILE = 1.15, FULL = 8, PC = -4.4, LANE_Z = [-2.5, 3.35], NK = 7;
const cv = document.getElementById('c');
const gl = new WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
const scene = new Scene(), stage = setupEnv(gl, scene), cam = new PerspectiveCamera(30, 4 / 3, .5, 400), au = new Audio();
const V = new Vector3(), V2 = new Vector3(), O = new Object3D(), C = new Color(), ray = new Raycaster(), ndc = new Vector2();
let W = 1, H = 1, dpr = 1;

// ---- state ---------------------------------------------------------------
const G = { phase: 'march', t: 0, run: 1, S: 0, round: 0, near: 0, lane: [], line: [], pool: [], hidden: [], idle: 0, touched: false, knocks: 0, arrive: 0, shots: 0, bloom: 0, time: 0, got: 0, mood: 'day', nextAmb: 1, title: 1, last: -1, camP: 0, zoom: 0, shake: 0, moon: 0 };
const zc = s => .42 * Math.sin(s * .19) + .2 * Math.sin(s * .37 + 2);
const roadZ = x => zc(x + G.S) * (1 - G.arrive), slotX = i => -TILE * (i + 1);

// ---- scene ---------------------------------------------------------------
const landM = makeLand(); scene.add(P.groundMesh(landM));
const princess = new Bud(makePrincess()), pony = new Bud(makePony()), wag = P.makeWagon(); wag.x = 0; wag.z = 0; wag.sqv = 0; wag.s = 0; wag.yaw = 0; wag.scale = 1;
scene.add(princess.rig.root, pony.rig.root, wag.root); princess.st = pony.st = 'on'; pony.tyaw = pony.yaw = 1.12; princess.tyaw = princess.yaw = .42; princess.x = princess.tx = .4;
const DRESS = ['#ff78b0', '#5cc3f5', '#a583f7', '#ffb92e', '#5fd0a8', '#ff6b6b']; let dressI = 0; const dressC = new Color(DRESS[0]);
const buds = {}; const bud = k => { if (!buds[k]) { const b = buds[k] = new Bud(makeBuddy(k)); b.rig.root.visible = false; scene.add(b.rig.root); } return buds[k]; };
// road
const tiles = new InstancedMesh(P.tileGeo(), candy, 30); tiles.castShadow = false; tiles.receiveShadow = true; tiles.frustumCulled = false; scene.add(tiles); const TC = ['#ffa9c9', '#ffe2a4', '#fff3e2', '#ffc58f'].map(c => new Color(c)), tPress = new Float32Array(64); for (let i = 0; i < 30; i++) tiles.setColorAt(i, TC[0]);
// sprinkles in the grass and flowers give the ground its motion
const NS = 160, spr = new InstancedMesh(P.sprinkleGeo(), candy, NS), sp = []; spr.frustumCulled = false; spr.receiveShadow = true; scene.add(spr); for (let i = 0; i < NS; i++) { sp.push({ x: rnd(-20, 14), z: i % 3 ? rnd(-15, -1.5) : rnd(1.5, 6.5), a: rnd(TAU), s: rnd(.7, 1.2) }); spr.setColorAt(i, C.set(pick(['#ff8fb8', '#ffffff', '#ffd23c', '#7fd0ff', '#c9a2ff', '#ffffff']))); }
const flM = [['#ff9cc8', '#ffe07a'], ['#ffffff', '#ffc62e'], ['#c7b0ff', '#fff0a8']].map(([a, b]) => { const m = new InstancedMesh(P.flowerGeo(a, b), candy, 20); m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; }), fl = [];
const flZ = i => i % 5 < 3 ? rnd(3.3, 10.4) : rnd(-5.5, -3), spZ = i => i % 3 ? rnd(-15, -1.5) : rnd(1.5, 10.4); for (let i = 0; i < 60; i++) fl.push({ k: i % 3, i: i / 3 | 0, x: rnd(-19, 13), z: flZ(i), b: 0, t: 0, v: 0, w: rnd(TAU), s: rnd(.85, 1.25) });
// scenery that rolls by
const items = []; { const mk = [() => P.tree('#ffcfe4', '#f58dbb', 3), () => P.lolly('#ff7fb5', '#fff6fa'), () => P.cane(), () => P.gumdrops(4), () => P.tree('#d8f5b0', '#86c964', 5), () => P.lolly('#5cc6f2', '#f2fbff', 1.6), () => P.cane('#58c9a0'), () => P.gumdrops(9), () => P.tree('#e6d6ff', '#a98be8', 11), () => P.lolly('#ffc02e', '#fff9e8', 2.3), () => P.gumdrops(13), () => P.lolly('#a97bf5', '#f8f2ff', 1.8)];
  mk.forEach((f, i) => { const m = f(); scene.add(m); items.push({ m, i, x: -16 + i * 3.1, z: i % 3 === 1 ? rnd(-6, -4.4) : rnd(-11, -5.5), sq: 0, sv: 0, r: [1.5, 1, .8, .9][i % 4], y: [2.4, 2.6, 1.6, .6][i % 4], s: rnd(.9, 1.2), k: i % 7, cd: 0 }); }); }
const far = []; const addFar = (m, x, y, z, s, par) => { m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); far.push({ m, x, par, z, y }); return m; };
addFar(P.hill('#c9f2b2', '#8fdca0', 34, 9, 5, landM), -30, -2.5, -62, 1, .1); addFar(P.hill('#ffdcea', '#ffb3d0', 30, 8, 7, landM), 34, -2.6, -66, 1, .1); addFar(P.hill('#e6fbc8', '#a6e59c', 26, 6, 9, landM), 6, -2.4, -50, 1, .12);
addFar(P.sundae('#ffe3ef', '#ff9fc9', '#6d2f14'), -18.5, -.4, -44, 1.35, .14); addFar(P.sundae('#d9f7e4', '#8fdcb8', '#b0305c'), -40, -.4, -58, 1.9, .1);
const clouds = [[-20, 17, 0], [-4, 21, 1], [14, 19, 2], [-34, 23, 3], [28, 24, 4]].map(([x, y, i]) => { const m = P.cloud(3 + i * 5); m.position.set(x, y, -58 - i * 3); m.scale.setScalar(1.9 + (i % 2) * .5); scene.add(m); return { m, x, y, sq: 0, sv: 0, cd: 0, s: m.scale.x }; });
// rainbow: one arc per friend, in that friend's colour
const bow = new Group(); scene.add(bow); const bands = []; for (let i = 0; i < FULL; i++) { const m = new Mesh(P.rainbowBand(i), new MeshBasicMaterial({ transparent: true, opacity: .94, fog: false, depthWrite: false })); m.geometry.setDrawRange(0, 0); m.visible = false; m.frustumCulled = false; bow.add(m); bands.push({ m, k: 0, on: false }); }
// castle
const FL = ['cookie', 'straw', 'choco', 'cream']; let castle, plaza = P.plazaMesh(); const cg = new Group(); scene.add(cg); cg.add(plaza); const mound = P.hill('#bdeeb0', '#8fdca0', 15, 4.2, 0, landM); mound.position.set(0, -3.6, -2); cg.add(mound); let splats = [];
function setCastle(i) { if (castle) { cg.remove(castle.root); castle.root.traverse(o => o.geometry && o.geometry.dispose()); } castle = P.makeCastle(FL[i % FL.length]); castle.root.scale.setScalar(.86); castle.root.position.z = -8; cg.add(castle.root); castle.sq = 0; castle.sv = 0; castle.open = 0; castle.openT = 0; castle.rattle = 0; splats = []; for (const m of stuck) m.count = 0; for (const m of stuck) castle.root.add(m); }
let cake = null; const moon = new Bud(P.makeMoon()); scene.add(moon.rig.root); moon.rig.root.visible = false;
const hand = P.makeHand(); scene.add(hand); hand.visible = false; hand.renderOrder = 5; const ring = new Mesh(new RingGeometry(.82, 1, 48), new MeshBasicMaterial({ color: '#fff6c0', transparent: true, opacity: .9, depthTest: false, depthWrite: false, fog: false })); scene.add(ring); ring.visible = false; ring.renderOrder = 4;
const letters = P.makeTitle(), LW = letters[10].x - letters[0].x + 1.1; const lg = new Group(); scene.add(lg); letters.forEach((o, i) => { lg.add(o.m); o.i = i; o.y = 0; o.v = 0; o.rz = 0; o.rv = 0; o.out = 0; });
const wipe = new Group(); cam.add(wipe); scene.add(cam); wipe.visible = false; for (let i = 0; i < 7; i++) { const m = P.cloud(31 + i, i % 2 ? '#fff0f8' : '#ffffff'); m.position.set((i % 2) * 1.4, -4.4 + i * 1.5, -9 - (i % 3) * .3); m.scale.set(2.6, 1.5, 1.2); wipe.add(m); }

// ---- sweets --------------------------------------------------------------
const swG = P.sweets(), CAP = 90, swM = swG.map(g => { const m = new InstancedMesh(g, candy, CAP); m.castShadow = true; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(m); return m; }), stuck = swG.map(g => { const m = new InstancedMesh(g, candy, 48); m.frustumCulled = false; m.count = 0; return m; });
let sweets = [], pile = []; const stuckN = new Array(NK).fill(0), tally = new Array(NK).fill(0);
function sweet(k, x, y, z, vx = 0, vy = 0, vz = 0, o = {}) { if (sweets.length > 190) return null; const c = { k, st: 'air', x, y, z, vx, vy, vz, a: rnd(TAU), b: rnd(TAU), sa: rnd(-6, 6), sb: rnd(-6, 6), s: .2, ts: 1, t: 0, hits: 0, ...o }; sweets.push(c); return c; }
function collect(c, delay = 0) { if (c.st === 'fly' || c.st === 'pile' || c.st === 'shot') return false; c.st = 'fly'; c.t = -delay; c.fx = c.x; c.fy = c.y; c.fz = c.z; c.d = .55 + Math.abs(c.x - wag.x) * .02; return true; }
function toPile(c) { if (pile.length < wag.slots.length) { c.st = 'pile'; c.i = pile.length; pile.push(c); tally[c.k]++; G.got++; wag.sqv -= 1.5; au.sfx('pick'); fx('dot', wag.x, 1.5, wag.z, 3, KCOL[c.k], 2.2, .09); } else { G.got++; c.st = 'air'; c.x = wag.x + rnd(-.4, .4); c.y = 2.1; c.vx = rnd(-2.6, 2.6); c.vy = rnd(4, 6); c.vz = rnd(1, 3); c.over = true; wag.sqv -= 1.2; au.sfx('pick'); } }
const KCOL = P.KIND, PCOL = P.PAINT.map(c => new Color(c)), RCOL = P.ROOF.map(c => new Color(c));
function popFrom(b, n = 1) { for (let i = 0; i < n; i++) { const c = sweet(b.kind, b.x, b.y + b.h * .8, b.z, rnd(-1.2, 1.2), rnd(5, 7), rnd(-.4, 1), { auto: rnd(.35, .6) }); if (!c) return; } }

// ---- sparkles ------------------------------------------------------------
const FXN = 420, fxG = { star: new Geo().add(star(1, .3, .5), '#ffffff').build(), heart: new Geo().add(heart(1.7, .25), '#ffffff').build(), dot: new Geo().add(sph(.8, .8, .8, 10, 8), '#ffffff').build(), flake: new Geo().add(rbox(1.5, .9, .12, .05, 1), '#ffffff').build() }, fxS = {};
const glowM = new MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, blending: AdditiveBlending }); glowM.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position.xy;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat r2=dot(vP,vP);diffuseColor.rgb*=max(0.,1.-r2)*max(0.,1.-r2)*.3+smoothstep(.05,.0,r2)*.4;'); };
{ const m = new InstancedMesh(new PlaneGeometry(2, 2), glowM, FXN); m.frustumCulled = false; m.count = 0; m.renderOrder = 3; m.setColorAt(0, C.set('#fff')); scene.add(m); fxS.glow = { m, a: [] }; }
for (const k in fxG) { const m = new InstancedMesh(fxG[k], new MeshBasicMaterial({ fog: false }), FXN); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(DynamicDrawUsage); m.setColorAt(0, C.set('#fff')); scene.add(m); fxS[k] = { m, a: [] }; }
function p1(kind, x, y, z, vx, vy, vz, size, color, life, grav = -5, drag = 1.2) { const s = fxS[kind]; if (s.a.length >= FXN) s.a.shift(); s.a.push({ x, y, z, vx, vy, vz, s: size, c: new Color(color), t: 0, l: life, g: grav, d: drag, a: rnd(TAU), w: rnd(-7, 7), b: rnd(TAU) }); }
function fx(kind, x, y, z, n, color, v = 3, size = .12, life = .8, grav = -5) { for (let i = 0; i < n; i++) { const a = rnd(TAU), u = rnd(-1, 1), q = Math.sqrt(1 - u * u), w = v * rnd(.5, 1.1); p1(kind, x, y, z, Math.cos(a) * q * w, u * w + v * .35, Math.sin(a) * q * w * .7, size * rnd(.7, 1.3), Array.isArray(color) ? pick(color) : color, life * rnd(.7, 1.2), grav); } }
const RB = ['#ff5f8f', '#ffb52e', '#fff07a', '#8fe07c', '#6fd0ff', '#c39bff', '#ffffff'];
function firework(k, x, y, z, big = 1) { // a bright shell in the sweet's own shape, soft glow behind every spark
  const kind = k === 1 ? 'star' : k === 5 || k === 0 ? 'heart' : 'dot', n = Math.round((k === 6 ? 40 : 32) * Math.sqrt(big)); p1('glow', x, y, z, 0, 0, 0, 2.2 * big, '#ffe9c0', .3, 0);
  for (let i = 0; i < n; i++) { const a = i / n * TAU, v = 8.4 * big * rnd(.95, 1.03); let vx = Math.cos(a) * v, vy = Math.sin(a) * v; if (kind === 'heart') { vx = Math.sin(a) ** 3 * 8.6 * big; vy = (.95 * Math.cos(a) - .36 * Math.cos(2 * a) - .14 * Math.cos(3 * a) - .06 * Math.cos(4 * a) + .1) * 8.2 * big; } else if (kind === 'star') { const q = .62 + .38 * Math.abs(((i / n * 5) % 1) * 2 - 1); vx *= q * 1.12; vy *= q * 1.12; } else if (k === 6) { const u = i / n; if (u > .56) { const e = u > .78 ? 1 : -1, w = ((u - .56) % .22) / .22 * TAU; vx = e * 6.1 * big + Math.cos(w) * 2.9 * big; vy = 6.3 * big + Math.sin(w) * 2.9 * big; } else { const w = u / .56 * TAU; vx = Math.cos(w) * 7 * big; vy = Math.sin(w) * 6.4 * big; } } else if (k === 3) { const q = .62 + .38 * Math.abs(Math.sin(a * 2.5)); vx *= q * 1.15; vy *= q * 1.15; } else if (k === 2) { const q = i % 2 ? 1 : .55; vx *= q; vy *= q; } else if (k === 4) { const q = .3 + .75 * (i / n), w = i / n * TAU * 2; vx = Math.cos(w) * v * q; vy = Math.sin(w) * v * q; } const l = rnd(1.15, 1.55), vz = rnd(-.5, .5), c = i % 3 ? KCOL[k] : '#fff6d8'; p1(kind, x, y, z, vx, vy, vz, .21 * big, c, l, -1.5, 1.9); if (i % 2 === 0) p1('glow', x, y, z - .1, vx, vy, vz, .5 * big, KCOL[k], l * .9, -1.5, 1.9); }
  for (let i = 0; i < 12 * big; i++) { const a = rnd(TAU), v = rnd(1, 5) * big; p1('glow', x, y, z, Math.cos(a) * v, Math.sin(a) * v, 0, rnd(.14, .28), pick(['#fff3c0', '#ffd0e8', KCOL[k]]), rnd(.9, 1.7), -2, 1.7); } au.sfx('boom'); G.shake = Math.max(G.shake, .12 * big); }

// ---- notes ---------------------------------------------------------------
const noteM = P.noteGeo.map(f => { const m = new InstancedMesh(f(), candy, 16); m.frustumCulled = false; m.castShadow = false; m.count = 0; m.setColorAt(0, C.set('#fff')); scene.add(m); return m; }); let notes = [];
function addNote(b, i) { if (notes.length > 14) return; notes.push({ x: b.x + .3, y: b.h * 1.02 + .3, z: b.z + .2, c: b.rig.color, k: b.kind, g: i % 2, i, t: 0, vx: rnd(-.2, .5), ph: rnd(TAU), l: 3.4 }); }

// ---- casting --------------------------------------------------------------
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
const LS = [{ f: .98, z: 0 }, { f: .43, z: 1 }, { f: -.5, z: 1 }, { f: 0, z: 1 }]; // resting spots for friends who walk alongside
function cast(first) { G.pool = first ? ['cake', 'bear', 'ice', ...shuffle(KEYS.filter(k => !['cake', 'bear', 'ice'].includes(k)))] : shuffle(KEYS.slice()); G.lane = []; G.line = []; G.hidden = []; G.nextIn = 0; }
function enter(imm) { const used = G.lane.map(b => b.spot), spot = [1, 0, 2, 3].find(i => !used.includes(i)); if (spot === undefined || !G.pool.length) return; const b = bud(G.pool.shift()); b.spot = spot; b.st = 'lane'; b.rig.root.visible = true; b.scale = b.tscale = 1; b.jy = b.jv = 0; b.slot = -1; b.y = 0; b.ground = 0; const v = view(); b.z = b.tz = LANE_Z[LS[spot].z]; b.tx = v.cx + v.hw * LS[spot].f; b.x = imm ? b.tx : v.cx + v.hw + 2.2; b.tyaw = -.1; b.yaw = 0; b.wave = true; G.lane.push(b); return b; }
function view() { return { cx: camS.x, hw: camS.d * Math.tan(cam.fov * Math.PI / 360) * cam.aspect }; }

function join(b, idx = G.line.length) {
  const li = G.lane.indexOf(b); if (li >= 0) G.lane.splice(li, 1); const fresh = !b.wasIn; b.wasIn = true;
  idx = clamp(idx, 0, G.line.length); G.line.splice(idx, 0, b); b.st = 'arc'; b.arcT = 0; b.arcD = .56; b.ax = b.x; b.ay = b.y + b.jy; b.az = b.z; b.jy = 0; b.jv = 0; b.wave = false; b.tyaw = .5; b.happy = .8; relabel(); au.sfx('whoosh'); au.sfx('voice', b.key);
  if (fresh) { G.nextIn = Math.max(G.nextIn, G.line.length < 3 ? 2.2 : 3.2); if (G.title > 0 && G.title === 1) G.title = .999; }
}
function relabel() { G.line.forEach((b, i) => b.slot = i); au.line = G.line.map(b => b.key); }
function landed(b) { // the moment a friend lands in the line
  const n = G.line.length; b.st = 'line'; b.y = 0; b.squash(3); au.sfx('join'); fx('heart', b.x, 1.1, b.z + .3, 9, ['#ff7fae', '#ffffff', b.rig.color], 3.2, .12); popFrom(b, 2);
  G.line.forEach((q, i) => { const d = Math.abs(i - b.slot); if (d) later(.1 * d, () => { if (q.st === 'line') { q.jump(3.4); } }); }); later(.12 * n + .1, () => { pony.jump(3); wag.sqv -= 3; }); princess.happy = .8; princess.jump(2.4);
  if (n > G.peak) { G.peak = n; au.level = n; const B = bands[n - 1]; if (B && !B.on) { B.on = true; B.k = 0; B.m.visible = true; B.col = b.rig.band; B.p = 1; B.m.material.color.set(b.rig.band); } if (n % 2 === 0) { levelUp(); } }
  if (n >= FULL && G.phase === 'march') { G.phase = 'full'; G.t = 0; }
}
function levelUp() { for (const f of fl) f.t = 1; for (const it of items) { it.sv += 5; } for (const c of clouds) c.sv += 3; G.zoom = 1; if (G.line.length >= 4) stage.go('noon', 5); }
const Q = []; const later = (t, f) => Q.push({ t, f });

// a hop runs down the line from the friend who was touched; each hop pops a sweet
function ripple(from) { const L = G.phase === 'march' || G.phase === 'full' ? G.line : [...G.line, ...G.hidden]; const i0 = L.indexOf(from); L.forEach((b, i) => { const d = Math.abs(i - i0); later(d * .105, () => { if (b.st !== 'line' && b.st !== 'plaza') return; b.jump(i === i0 ? 6.4 : 5.2); if (G.time - b.popT > .8) { b.popT = G.time; popFrom(b); au.sfx('drop', d); } }); }); if (G.run) later(L.length * .105, () => { pony.jump(3.4); wag.sqv -= 3; }); }
const ACT = { cake: 'top', pudding: 'wobble', bear: 'flip', ice: 'tall', donut: 'roll', cotton: 'puff', candy: 'top', cookie: 'flip', hotcake: 'flip', choco: 'wobble' };
function perform(b) { b.do(ACT[b.key], b.key === 'ice' || b.key === 'pudding' || b.key === 'candy' ? 1.1 : .8); b.happy = 1.2; b.sing = .6; b.tv = 7; au.sfx('voice', b.key); au.sfx('boing', b.slot % 3); fx('star', b.x, b.h * .8, b.z + .4, 8, [b.rig.color, '#ffffff', '#ffe36b'], 3.6, .11); ripple(b); }

function magic() { // princess: twirl, new dress, sweets from the sky, every flower opens
  princess.spin += TAU; princess.jump(4.4); princess.happy = 1.4; princess.armT = 1; later(.7, () => princess.armT = 0); dressI = (dressI + 1) % DRESS.length; dressC.set(DRESS[dressI]); au.sfx('magic'); const w = wandTip(); fx('star', w.x, w.y, w.z, 22, RB, 4.6, .13, 1); fx('dot', princess.x, 1, princess.z, 14, [DRESS[dressI], '#ffffff'], 3.4, .08);
  for (const f of fl) if (Math.random() < .6) f.t = 1; if (G.time - (G.lastRain || -9) < .5) return; G.lastRain = G.time; const n = 5, v = view(); for (let i = 0; i < n; i++) later(.1 + i * .08, () => sweet(rnd(NK) | 0, lerp(G.run ? wag.x + 1 : v.cx - 4, princess.x + 1.6, (i + rnd()) / n), rnd(6.5, 8), princess.z * .3 + rnd(-.4, .6), 0, -1, 0, { auto: 2.2 }));
}
function wandTip() { const w = princess.rig.wand; w.updateWorldMatrix(true, false); return V.set(0, 1.06, 0).applyMatrix4(w.matrixWorld); }
function spill() { // the wagon erupts; sweets bounce off heads and come back with friends of their own
  wag.sqv -= 7; pony.jump(4.6); pony.happy = 1; au.sfx('burst'); fx('star', wag.x, 1.7, wag.z, 10, RB, 4, .1); if (Math.random() < .5) au.sfx('neigh'); const n = Math.min(pile.length, 10); for (let i = 0; i < n; i++) { const c = pile.pop(); tally[c.k]--; G.got--; c.st = 'air'; c.x = wag.x + rnd(-.5, .5); c.y = 1.6 + i * .04; c.z = wag.z; const T = G.run ? rnd(.6, -wag.x + .5) : rnd(-7, 2); c.vy = rnd(8.5, 11); const f = 2 * c.vy / 13; c.vx = T / f; c.vz = (G.run ? rnd(-.4, .4) : rnd(-6, -2.5)) / f; c.hits = 0; c.auto = f + .5; c.spill = true; c.s = 1; }
  if (!n) for (let i = 0; i < 3; i++) sweet(rnd(NK) | 0, wag.x, 1.6, wag.z, rnd(-1, 2), rnd(6, 8), 0, { auto: .9 });
}

// ---- castle: throwing sweets, painting, the door, the cake ---------------
function throwAt(px, py) {
  cg.updateMatrixWorld();  ndc.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(ndc, cam); const hits = ray.intersectObjects([castle.wall, castle.roof, castle.trim], false), h = hits[0]; let k, src, free = false; const was = h ? G.parts[partAt(h.object, h.face.a, castle.root.worldToLocal(V2.copy(h.point)))] - 1 : -1; let at = pile.length - 1; while (at > 0 && pile[at].k === was) at--; const c0 = pile.splice(Math.max(0, at), 1)[0]; // tapping the same piece again always brings another colour
 
  if (c0) { k = c0.k; tally[k]--; src = c0; src.x = wag.x; src.y = 2.0; src.z = wag.z; } else { free = true; k = G.freeK = ((G.freeK || 0) + 1) % NK; const w = wandTip(); src = sweet(k, w.x, w.y, w.z); if (!src) return; princess.armT = 1; later(.25, () => princess.armT = 0); }
  G.shots++; src.st = 'shot'; src.free = free; src.t = 0; src.fx = src.x; src.fy = src.y; src.fz = src.z; wag.sqv -= 1.6; src.s = 1;
  if (h) { src.hit = true; src.o = h.object; src.fi = h.face.a; src.p = h.point.clone(); src.n = h.face.normal.clone().transformDirection(h.object.matrixWorld); src.d = .5; }
  else { const o = ray.ray.origin, d = ray.ray.direction; if (d.y * 40 + o.y < .5) { const t = -o.y / d.y; src.p = o.clone().addScaledVector(d, Math.min(t, 40)); src.ground = true; src.d = .55; } else { const t = (-15 - o.z) / d.z; src.p = o.clone().addScaledVector(d, t); src.d = .62; } }
  au.sfx('whoosh');
}
function splash(c) { // a sweet reaches its target
  if (c.hit) { const k = c.k; V.copy(c.p); castle.root.worldToLocal(V); paintPart(partAt(c.o, c.fi, V), k, V); castle.sv += 1.6; au.sfx('splat', G.shots); fx(k === 5 || k === 0 ? 'heart' : k === 1 ? 'star' : 'dot', c.p.x, c.p.y, c.p.z + .3, 9, [KCOL[k], '#ffffff'], 3.4, .13, .7); fx('star', c.p.x, c.p.y, c.p.z + .3, 4, '#fff6c0', 2.6, .1);
    { const M = stuck[k], i = stuckN[k]++ % 48; V2.copy(c.n); O.position.copy(V).addScaledVector(V2, .1); O.lookAt(V.clone().addScaledVector(V2, 2)); O.rotateZ(rnd(-.4, .4)); O.scale.setScalar(c.free ? 1.5 : 2.0); O.updateMatrix(); M.setMatrixAt(i, O.matrix); M.count = Math.max(M.count, i + 1); M.instanceMatrix.needsUpdate = true; } c.st = 'gone'; }
  else if (c.ground) { c.st = 'air'; c.x = c.p.x; c.y = .3; c.z = c.p.z; c.vx = rnd(-1, 1); c.vy = 5; c.vz = 0; c.auto = 1.4; au.sfx('drop'); for (const b of G.line) if (Math.hypot(b.x - c.x, b.z - c.z) < 2) b.jump(5); }
  else { firework(c.k, c.p.x, c.p.y, c.p.z, c.free ? .72 : 1); c.st = 'gone'; }
}
// one sweet colours one whole piece of the castle: the colour runs out from the spot that was hit
function partAt(o, fi, p) { if (o === castle.wall || o === castle.roof) return o.userData.part[fi]; let best = 1e9, id = 12; for (const M of [castle.wall, castle.roof]) { const a = M.geometry.attributes.position.array, q = M.userData.part; for (let i = 0; i < a.length; i += 9) { const d = (a[i] - p.x) ** 2 + (a[i + 1] - p.y) ** 2 + (a[i + 2] - p.z) ** 2; if (d < best) { best = d; id = q[i / 3]; } } } return id; }
function paintPart(id, k, from) {
  const M = id > 4 && id < 10 ? castle.roof : castle.wall, a = M.geometry.attributes.position.array, q = M.userData.part, L = []; let cx = 0, cy = 0, n = 0; if (!from) { for (let i = 0; i < q.length; i++) if (q[i] === id) { cx += a[i * 3]; cy = Math.min(n ? cy : 99, a[i * 3 + 1]); n++; } from = { x: cx / n, y: cy, z: 1 }; }
  for (let i = 0; i < q.length; i++) if (q[i] === id) L.push([Math.hypot(a[i * 3] - from.x, a[i * 3 + 1] - from.y, a[i * 3 + 2] - from.z), i * 3]); L.sort((x, y) => x[0] - y[0]);
  splats = splats.filter(s => s.id !== id); splats.push({ M, L, i: 0, id, t: 0, q: (M === castle.roof ? RCOL : PCOL)[k] }); G.parts[id] = k + 1; if (!G.whole && G.parts.every(v => v)) { G.whole = true; later(.75, wholeCastle); }
}
function paint(dt) { if (!splats.length) return; for (const s of splats) { s.t += dt; const e = clamp(s.t / .7), r = s.L[s.L.length - 1][0] * (e * (1.6 - .6 * e)) + .05, c = s.M.geometry.attributes.color.array; while (s.i < s.L.length && s.L[s.i][0] <= r) { const j = s.L[s.i++][1]; c[j] = s.q.r; c[j + 1] = s.q.g; c[j + 2] = s.q.b; } s.M.geometry.attributes.color.needsUpdate = true; } splats = splats.filter(s => s.i < s.L.length); }
function wholeCastle() { au.sfx('fan'); castle.sv += 7; for (let i = 0; i < 70; i++) later(i * .012, () => p1(i % 2 ? 'star' : 'glow', PC + rnd(-6.5, 6.5), rnd(1, 12), -5 + rnd(-1, 1), 0, rnd(.5, 2), 0, i % 2 ? rnd(.1, .24) : rnd(.3, .6), pick(RB), rnd(.7, 1.5), -.6, .5)); [[-4.9, 8.2], [4.9, 8.2], [-2.7, 10.6], [2.7, 10.6], [0, 13]].forEach(([x, y], i) => later(.12 + i * .13, () => firework(i, PC + x, y, -9, .8))); for (const b of [...G.line, ...G.hidden, princess, pony]) later(rnd(.4), () => { b.jump(6.5, TAU); b.happy = 2; }); }
// after the candles the cake is for everybody: a tap serves one quarter, somebody munches it, and an empty plate bakes a new cake
const bites = []; let feed = 1;
function onCake(x, y) { if (!cake || cake.s < .9) return false; const [, y0] = scr(PC, .1, cake.z), [, y1] = scr(PC, .1 + (cake.top + .15) * cake.s, cake.z), [cx] = scr(PC, 1, cake.z), w = 1.55 * cake.s * ppu(cake.z), k = clamp((y0 - y) / (y0 - y1)); return y > y1 && y < y0 + 10 && Math.abs(x - cx) < w * (1 - k * .5) + 8; }
function serve(to) {
  if (to && (!cake || cake.s < .9 || !cake.parts.some(p => p.on) || bites.some(q => q.b === to))) return; cake.sv += 5; if (!G.bloom) { au.sfx('boing', 1); fx('dot', PC, 2.4, cake.z + 1.6, 6, ['#ffffff', '#ffd0e2'], 2.6, .1); return; }
  const left = cake.parts.filter(p => p.on); if (!left.length) return; const T = Math.max(...left.map(p => p.t)), p = left.find(q => q.t === T); p.on = false; const all = [...G.line, ...G.hidden, princess, pony]; let who = all.filter(b => b.fed !== feed); if (!who.length) { feed++; who = all; } const F = who.filter(b => b.z > -.5), b = to || pick(F.length ? F : who); b.fed = feed; scene.attach(p.m); bites.push({ p, b, t: 0, x: p.m.position.x, y: p.m.position.y, z: p.m.position.z, s: p.m.scale.x, n: 0 }); au.sfx('whoosh'); G.served = (G.served || 0) + 1; b.jump(3);
  if (left.length === 1) later(2.6, bake);
}
function bake() { if (!cake) return; au.sfx('fan'); fx('star', PC, 1.6, cake.z + 1.2, 24, RB, 5, .15); cake.parts.forEach((p, i) => later(i * .06, () => { if (!cake) return; const b = bites.findIndex(q => q.p === p); if (b >= 0) bites.splice(b, 1); cake.root.add(p.m); p.m.position.copy(p.home); p.m.rotation.set(0, 0, 0); p.g = .01; p.on = true; p.m.visible = true; cake.sv += 1; au.sfx('pop'); })); later(1, () => firework(5, PC, 11, -9, 1.3)); }
function bitesUpdate(dt) {
  for (const q of bites) { const m = q.p.m, b = q.b; q.t += dt; const k = clamp(q.t / .7), e = k * k * (3 - 2 * k), hx = b.x, hy = b.y + b.ground + b.jy + b.h * .5, hz = b.z + (b.rig.r || .6) * b.scale * .95; m.position.set(lerp(q.x, hx, e), lerp(q.y, hy, e) + Math.sin(k * Math.PI) * 1.7, lerp(q.z, hz, e)); m.rotation.y = e * TAU + .5; const n = q.t < .7 ? 0 : 1 + Math.floor((q.t - .7) / .2);
    if (n > q.n && n <= 4) { q.n = n; b.squash(2.6); b.sing = .16; b.happy = 1; au.sfx('munch', n); fx('dot', hx, hy, hz + .1, 5, ['#fff6e6', '#ffd98e', '#ff9ab8'], 1.9, .08); if (n === 4) { b.jump(5.4, TAU); b.happy = 2.2; fx('heart', hx, hy + .5, hz, 9, ['#ff7fae', '#ffffff'], 3, .14); au.sfx('voice', b.key); } }
    m.scale.setScalar(q.s * lerp(1, .62, e) * [1, .8, .58, .34, 0][Math.min(4, n)] + .0001); m.visible = n < 4; }
  for (let i = bites.length - 1; i >= 0; i--) if (bites[i].t > 1.5) bites.splice(i, 1);
}
// the rainbow is a harp
let bowT = -9; function traceBow(x, y) {
  const [wx, wy] = plane(x, y, bow.position.z), rr = Math.hypot((wx - bow.position.x) / bow.scale.x, (wy - bow.position.y) / bow.scale.y), N = bands.filter(b => b.on).length; if (!N || wy < bow.position.y || rr > 21.6 || rr < 20.5 - N * .84 - .7) return false; const i = clamp(Math.round((20.5 - rr) / .84), 0, N - 1), b = bands[i]; if (G.time - bowT < .07 && i === G.bowI) return true; bowT = G.time; G.bowI = i; b.p = 1; au.sfx('note', i % 8); const [a, c, d] = plane(x, y, -5); for (let k = 0; k < 5; k++) p1(k % 2 ? 'star' : 'glow', a + rnd(-.3, .3), c + rnd(-.3, .3), d, rnd(-1, 1), rnd(-1.5, 1.2), 0, k % 2 ? rnd(.12, .24) : rnd(.16, .34), k % 3 ? b.col : '#fffbe0', rnd(.6, 1.2), -2.5, 1); if (G.time - (G.bowS || -9) > .22) { G.bowS = G.time; const [e, f] = plane(x, y, .8); sweet(rnd(NK) | 0, e, Math.min(f, 9), .8, rnd(-.5, .5), .5, 0, { auto: 1.7 }); } return true;
}
function knock() { if (G.phase !== 'gate' || castle.openT) return; G.knocks++; castle.rattle = 1; au.sfx('knock'); const y = 2; fx('star', PC, y, -6, 7, ['#ffe36b', '#ffffff'], 3, .13); castle.sv += 1; for (const b of [...G.line, princess, pony]) if (Math.random() < .5) b.jump(2.6); for (const b of G.hidden) { b.happy = .7; b.jump(2.5); } if (G.knocks >= 3) openDoor(); else later(.32, () => au.sfx('giggle', 2 + G.knocks)); }
function openDoor() { castle.openT = 1; G.phase = 'party'; G.t = 0; stage.go('night', 6); au.sfx('door'); au.sfx('cheer'); au.party = 1; au.level = 8; for (let i = 0; i < 60; i++) p1(i % 3 ? 'flake' : 'star', PC + rnd(-1, 1), rnd(1, 3), -5.6, rnd(-6, 6), rnd(3, 11), rnd(2, 10), rnd(.1, .17), pick(RB), rnd(1.4, 2.6), -6, 1);
  const order = [...Array(NK).keys()].sort((a, b) => tally[b] - tally[a]), n = pile.length; cake = P.makeCake(n >= 36 ? 4 : n >= 16 ? 3 : 2, order.slice(0, 3)); cake.z = -7.4; cake.s = .3; cake.sq = 0; cake.sv = 0; cake.tilt = 0; scene.add(cake.root);
  for (const b of [...G.line, princess, pony]) { b.jump(rnd(5, 7), TAU); b.happy = 1.5; }
  G.hidden.forEach((b, i) => later(.55 + i * .3, () => { b.st = 'arc'; b.arcT = 0; b.arcD = .95; b.ax = b.x; b.ay = 0; b.az = b.z; b.tx = PC + (i ? 2.4 : -2.4); b.tz = 3; b.arcH = 3.4; b.happy = 2; b.tscale = 1.22; b.out = true; au.sfx('voice', b.key); au.sfx('giggle', 5); fx('heart', b.x, 1.6, b.z, 12, ['#ff7fae', '#ffffff'], 4, .16); })); }
function blow(i) { const c = cake.candles[i]; if (!c.lit) return; c.lit = false; G.blown = (G.blown || 0) + 1; au.sfx('blow', G.blown - 1); c.m.getWorldPosition(V); V.y += .95; { const x = V.x, y = V.y, z = V.z; for (let k = 0; k < 9; k++) later(k * .12, () => p1('dot', x + rnd(-.05, .05), y - .2, z, rnd(-.15, .15), rnd(.7, 1.1), 0, rnd(.09, .16), '#f3ecff', 1.1, .2, .3)); } fx('dot', V.x, V.y, V.z, 8, ['#ffffff', '#d9d0ff'], 1.6, .13, 1, 1.5); const x = V.x, y = V.y, z = V.z, tx = PC + (i - 1) * 3.2 * .86 * (i === 1 ? 0 : 1), ty = i === 1 ? 13.2 : 10.7; // a wish star flies to the towers
  for (let k = 0; k < 26; k++) later(k * .022, () => { const t = k / 25, e = t * t * (3 - 2 * t); p1('star', lerp(x, tx, e) + Math.sin(t * 9) * .5, lerp(y, ty, e), lerp(z, -9, e), 0, 0, 0, .2 * (1 - t * .3), pick(['#ffe36b', '#fffbe0']), .7, 0); }); later(.6, () => { firework(1, tx, ty + 1, -10, .7); castle.sv += 3; }); for (const b of [...G.line, ...G.hidden]) later(rnd(.3), () => b.jump(5)); if (G.blown >= 3) later(1.0, bloom); }
function bloom() { G.phase = 'bloom'; G.t = 0; G.bloom = 1; const used = [...new Set(G.parts.filter(v => v).map(v => v - 1))], cs = used.length > 1 ? used : shuffle([0, 1, 2, 3, 4, 5, 6]); [12, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !G.parts[i]).forEach((id, j) => later(.4 + j * .17, () => { if (!G.parts[id]) { paintPart(id, cs[(j * 3 + 1) % cs.length]); castle.sv += 1; au.sfx('note', j % 8); } })); au.party = 2; au.sfx('fan'); later(.5, () => au.sfx('cheer')); castle.sv += 7; for (const b of [...G.line, ...G.hidden, princess, pony]) { b.jump(8, TAU * 2); b.happy = 3; }
  for (let i = 0; i < 10; i++) later(i * .5, () => firework(i % NK, PC + rnd(-9.5, 9.5), rnd(8.5, 14.5), -15, rnd(.95, 1.45))); for (let i = 0; i < 26; i++) later(.8 + i * .06, () => sweet(i % NK, PC + rnd(-7, 7), rnd(11, 14), rnd(-1, 5), 0, -1, 0, { auto: rnd(1.8, 3) })); for (let i = 0; i < 110; i++) later(i * .025, () => p1('flake', PC + rnd(-10, 10), rnd(11, 14), rnd(-4, 7), rnd(-1, 1), rnd(-2, 0), 0, rnd(.09, .15), pick(RB), rnd(3, 4.4), -2.2, 1.6)); }

// ---- phases --------------------------------------------------------------
const seat = i => { const s = i % 2 ? 1 : -1, k = i / 2 | 0; return [PC + s * (2.9 + k * 1.62), -2.1 + k * .62]; };
function toPlaza() { // the whole line hops into an arc in front of the castle
  G.phase = 'arrive'; G.t = 0; stage.go('eve', 5); au.sfx('fan'); }
function startRound(first) {
  princess.rig.root.visible = true; G.phase = 'march'; G.t = 0; G.run = 1; G.near = 0; G.arrive = 0; G.knocks = 0; G.blown = 0; G.bloom = 0; G.shots = 0; G.peak = 0; G.parts = new Array(13).fill(0); G.whole = false; G.served = 0; feed++; splats = []; for (const q of bites) scene.remove(q.p.m); bites.length = 0; G.S = Math.round(G.S / TILE) * TILE + (au.beat % 1) * TILE; moon.rig.root.visible = false; if (cake) { scene.remove(cake.root); cake.root.traverse(o => o.geometry && o.geometry.dispose()); cake = null; }
  for (const b of [...G.line, ...G.hidden, ...G.lane]) { b.st = 'off'; b.rig.root.visible = false; b.hop = false; b.wasIn = false; b.out = false; b.tscale = b.scale = 1; } au.party = 0; au.level = 0; for (const B of bands) { B.on = false; B.k = 0; B.m.visible = false; } stuckN.fill(0); if (!first) { G.round++; setCastle(G.round); } else setCastle(0);
  princess.tx = .4; princess.tz = 0; princess.tyaw = .16; pony.tyaw = 1.12; princess.tscale = pony.tscale = 1; wag.scale = 1; if (!first) { princess.x = -1; princess.z = 0; pony.x = -4; pony.z = 0; wag.x = -6; wag.z = 0; camS.x = -1; camS.d = 15.5; camS.y = 4.2; camS.py = 2.2; stage.go(['day', 'dawn', 'noon'][G.round % 3], .01); for (const it of items) { it.x = rnd(-17, 14); it.z = rnd(-11, -4.4); } for (const f of fl) { f.x = rnd(-19, 13); f.z = flZ(f.i * 3 + f.k); f.t = 0; f.b = 0; } sp.forEach((q, i) => { q.x = rnd(-20, 14); q.z = spZ(i); }); }
  sweets = sweets.filter(c => c.st === 'pile'); cast(first); relabel(); place(0, true); enter(true); enter(true); enter(true); }
function leave() { // good night: everyone hops over the cake, in through the door, and the castle goes to sleep
  if (G.phase === 'leave') return; G.phase = 'leave'; G.t = 0; au.party = 0; au.level = 1; au.sfx('moon'); moon.jump(5); moon.happy = 3; G.bedShut = false; [...G.line, ...G.hidden].sort((a, b) => a.z - b.z).forEach((b, i) => { b.st = 'bed'; b.bt = -.25 - i * .15; b.ax = b.x; b.az = b.z; b.wave = true; b.happy = 1; }); for (const b of [princess, pony]) { b.happy = 1; b.jump(4); }
}
function bed(b, i, dt, beat) { b.bt += dt; if (b.bt > 0 && !b.hop) { b.hop = true; au.sfx('drop', i % 5); } const k = clamp(b.bt / .8), dx = PC + (i % 3 - 1) * .5; if (b.bt > 0) { b.x = lerp(b.ax, dx, k); b.z = lerp(b.az, -5.2, k) - ss(.85, 1.35, b.bt) * 2.4; b.y = Math.sin(k * Math.PI) * (b.az > -1 ? 3.6 : 1.8); b.tyaw = 0; b.happy = 1; } if (b.bt > 1.45) b.rig.root.visible = false; b.update(dt, beat, 1, 0, TILE); }

// ---- camera --------------------------------------------------------------
const camS = { x: -1, d: 15.5, y: 4.2, py: 2.2 };
function place(dt, snap) {
  const L = (G.line.length ? slotX(G.line.length - 1) : 0) - TILE - .35 - 2.0 - 1.35, R = 2.95; let hw = Math.max((R - L) / 2, 5.2), x = (R + L) / 2, asp = cam.aspect, k = Math.tan(cam.fov * Math.PI / 360); let d = Math.max(hw / (k * asp), 13.2), y = 4.15 + (d - 15) * .1, py = y - d * .131 + Math.max(0, d - 15) * .15, e = G.arrive;
  if (e > 0) { const hw2 = 9.4, party = G.phase === 'party' || G.phase === 'bloom' || G.phase === 'free' || G.phase === 'leave'; let d2 = Math.max(28.6, hw2 / (k * asp)); d2 -= party ? .5 : 0; const y2 = 7.7, b = Math.sin(G.time * .16) * (party ? .45 : .3); x = lerp(x, PC + b, e); d = lerp(d, d2, e); y = lerp(y, y2, e); py = lerp(py, y2 - d2 * .088, e); }
  if (snap) Object.assign(camS, { x, d, y, py }); const q = 2.6; camS.x = damp(camS.x, x, q, dt); camS.d = damp(camS.d, d, q, dt); camS.y = damp(camS.y, y, q, dt); camS.py = damp(camS.py, py, q, dt); G.zoom = damp(G.zoom, 0, 3, dt); G.shake = damp(G.shake, 0, 6, dt);
  const sh = G.shake * Math.sin(G.time * 60) * .35; cam.position.set(camS.x + .5 * (1 - e) + Math.sin(G.time * .3) * .12, camS.y + sh, camS.d - G.zoom * .35); cam.lookAt(camS.x, camS.py + sh * .5, 0); cam.updateMatrixWorld();
  const s = stage.sun; s.target.position.set(camS.x, 0, -2 * e); s.position.set(camS.x - 9, 17, 13); s.target.updateMatrixWorld();
}

// ---- touch ---------------------------------------------------------------
const PT = new Map(); function scr(x, y, z) { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H]; }
const ppu = z => H / (2 * Math.tan(cam.fov * Math.PI / 360) * Math.max(1, cam.position.z - z)); // pixels per world unit at depth z
function findBud(px, py, list, pad = 1.12) { let best = null, bs = 1; for (const b of list) { if (!b.rig.root.visible || b.st === 'arc' || b.st === 'in') continue; const [x, y] = scr(b.x, b.y + b.jy + b.h * .5, b.z), u = ppu(b.z), dx = (px - x) / (b.rig.r * b.scale * u * pad + 12), dy = (py - y) / (b.h * .5 * u * pad + 12), s = dx * dx + dy * dy; if (s < bs) { bs = s; best = b; } } return best; }
function near(px, py, x, y, z, r, pad = 14) { const [a, b] = scr(x, y, z); return Math.hypot(px - a, py - b) < r * ppu(z) + pad; }
function touchDown(id, x, y) {
  au.unlock(); G.idle = 0; G.touched = true; const T = { x, y, x0: x, y0: y, t: G.time, mode: 'sweep', lx: x, ly: y, ls: G.time }; PT.set(id, T); const pl = G.arrive > .5, all = [...G.line, ...G.lane, ...G.hidden];
  if (G.phase === 'leave') return;
  if (moon.rig.root.visible && near(x, y, moon.x, moon.y, moon.z, 1.7, 26)) { leave(); return; }
  if (cake && cake.s > .9) for (let i = 0; i < 3; i++) { const c = cake.candles[i]; if (!c.lit) continue; c.m.getWorldPosition(V2); if (near(x, y, V2.x, V2.y + .9, V2.z, .42, 22)) { blow(i); T.mode = 'blow'; return; } }
  const n = grabNote(x, y); if (n) return; let b = findBud(x, y, all); if (b && b.z < 0 && onCake(x, y)) b = null;
  if (b) { T.mode = 'press'; T.b = b; b.held = true; b.happy = .6; au.sfx('pop'); return; }
  if (findBud(x, y, [princess], 1.05)) { magic(); T.mode = 'done'; return; }
  if (sweep(x, y, T, 40)) return; if (onCake(x, y)) { serve(); T.mode = 'done'; return; }
  if (near(x, y, wag.x, 1.2, wag.z, .95 * wag.scale) || findBud(x, y, [pony])) { spill(); T.mode = 'done'; return; }
  if (G.phase === 'gate') { const [ax, ay] = scr(PC, 3.7, -6), [bx, by] = scr(PC, .1, -6), w = 1.45 * ppu(-6); if (Math.abs(x - ax) < w && y > ay - 6 && y < by + 14) { knock(); T.mode = 'done'; return; } }
  if (pl) { T.mode = 'throw'; throwAt(x, y); T.ls = G.time; return; }
  if (G.title > 0) for (const o of letters) { const [a, c] = letterAt(o); if (Math.hypot(x - a, y - c) < 46) { o.v += 4; o.rv += rnd(-9, 9); au.sfx('note', o.i % 6); fx('star', o.wx, o.wy, .4, 6, RB, 2.6, .09); T.mode = 'letters'; return; } }
  for (const it of items) if (near(x, y, it.x, it.y * it.s, it.z, it.r * it.s, 6) && it.m.visible) { bump(it); T.mode = 'done'; return; }
  if (traceBow(x, y)) { T.mode = 'bow'; return; }
  for (const c of clouds) if (near(x, y, c.m.position.x, c.y, c.m.position.z, 2.6 * c.s * .7, 4)) { c.sv += 6; au.sfx('boing', 2); if (G.time - c.cd > .8) { c.cd = G.time; const v = view(), wx = v.cx + (x / W * 2 - 1) * v.hw * .92; for (let i = 0; i < 4; i++) later(i * .09, () => sweet(rnd(NK) | 0, wx + rnd(-.8, .8), 7.5, rnd(-.2, 1.4), 0, -1, 0, { auto: 1.7 })); } T.mode = 'done'; return; }
  fx('star', ...plane(x, y, 1.5), 5, RB, 2.2, .08); au.sfx('note', (1 - y / H) * 6 | 0);
}
function bump(it) { it.sv += 7; au.sfx('boing', it.i % 3); if (G.time - it.cd < .6) return; it.cd = G.time; for (let i = 0; i < 4; i++) sweet((it.k + i) % NK, it.x + rnd(-.7, .7), it.y * it.s + rnd(-.3, .4), it.z + .5, rnd(-.6, 1.8) + (G.run ? 1.5 : 0), rnd(3, 6), rnd(2, 4) - it.z * .35, { auto: 1.5 }); fx('star', it.x, it.y * it.s, it.z + 1, 6, RB, 3, .13); }
const plane = (px, py, z) => { ndc.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(ndc, cam); const o = ray.ray.origin, d = ray.ray.direction, t = (z - o.z) / d.z; return [o.x + d.x * t, o.y + d.y * t, z]; };
function letterAt(o) { o.m.getWorldPosition(V2); o.wx = V2.x; o.wy = V2.y; return scr(V2.x, V2.y, V2.z); }
function grabNote(x, y) { for (const n of notes) { const [a, b] = scr(n.x, n.y, n.z); if (Math.hypot(a - x, b - y) < 44) { notes.splice(notes.indexOf(n), 1); au.sfx('note', n.i % 6); fx('star', n.x, n.y, n.z, 10, [n.c, '#ffffff'], 3, .11); const c = sweet(n.k, n.x, n.y, n.z, 0, 2, 0, { s: 1 }); if (c) collect(c, .12); return true; } } return false; }
function sweep(x, y, T, r = 52) { let hit = 0; for (const c of sweets) if ((c.st === 'air' || c.st === 'rest') && c.t > .12) { const [a, b] = scr(c.x, c.y, c.z); if (Math.hypot(a - x, b - y) < r) { if (collect(c, hit * .05)) { hit++; fx('dot', c.x, c.y, c.z, 3, KCOL[c.k], 2, .07); } } } return hit; }
function touchMove(id, x, y) {
  const T = PT.get(id); if (!T) return; const dx = x - T.x, dy = y - T.y; T.x = x; T.y = y; G.idle = 0; const mv = Math.hypot(x - T.x0, y - T.y0);
  if (T.mode === 'press') { const b = T.b; if (mv > 26 && (b.st === 'line' || b.st === 'lane') && G.phase === 'march') { T.mode = 'drag'; b.held = false; T.from = b.st === 'line' ? b.slot : -1; if (T.from >= 0) { G.line.splice(T.from, 1); relabel(); } else G.lane.splice(G.lane.indexOf(b), 1); b.st = 'hold'; b.jy = b.jv = 0; b.ax = b.x; G.gap = -1; au.sfx('giggle', b.kind); b.sqv += 5; T.vx = 0; } else { T.rub = (T.rub || 0) + Math.hypot(dx, dy); if (T.rub > 60) { T.rub = 0; b.happy = 1; b.sv += dx > 0 ? 3 : -3; au.sfx('giggle', b.kind); fx('heart', b.x, b.h, b.z + .3, 3, '#ff8fb8', 1.8, .1); } } }
  if (T.mode === 'drag') T.vx = dx; if (T.mode === 'bow' || (T.mode === 'sweep' && G.arrive < .5)) { const L = Math.hypot(dx, dy), k = Math.max(1, Math.ceil(L / 26)); for (let i = 1; i <= k; i++) traceBow(x - dx * (1 - i / k), y - dy * (1 - i / k)); }
  if (T.mode === 'sweep' || T.mode === 'letters' || T.mode === 'done') { T.mode === 'done' || 0; const d = Math.hypot(x - T.lx, y - T.ly); if (d > 16) { T.lx = x; T.ly = y; sweep(x, y, T); grabNote(x, y); if (d > 0) { const [a, b, c] = plane(x, y, 2.4); p1('star', a, b, c, rnd(-.4, .4), rnd(-.2, .6), 0, rnd(.05, .1), pick(RB), .6, -1.5); } for (const f of fl) if (!f.t) { const [a, b] = scr(f.x, .5, f.z); if (Math.hypot(a - x, b - y) < 44) openFlower(f); } if (T.mode === 'letters') for (const o of letters) { const [a, c] = letterAt(o); if (Math.hypot(x - a, y - c) < 44 && Math.abs(o.v) < 1) { o.v += 4; o.rv += rnd(-8, 8); au.sfx('note', o.i % 6); } } } }
  if (T.mode === 'blow' || T.mode === 'throw') { if (cake && cake.s > .9) for (let i = 0; i < 3; i++) { const c = cake.candles[i]; if (!c.lit) continue; c.m.getWorldPosition(V2); if (near(x, y, V2.x, V2.y + .9, V2.z, .4, 12)) blow(i); } }
  if (T.mode === 'throw' && Math.hypot(x - T.lx, y - T.ly) > 34 && G.time - T.ls > .11) { T.lx = x; T.ly = y; T.ls = G.time; throwAt(x, y); }
}
function openFlower(f) { f.t = 1; au.sfx('note', f.i % 5); fx('star', f.x, .8, f.z, 4, RB, 2, .08); if (Math.random() < .4) sweet(rnd(NK) | 0, f.x, .7, f.z, 0, 5, 0, { auto: .8 }); }
function touchUp(id, cancel) {
  const T = PT.get(id); if (!T) return; PT.delete(id); const b = T.b; if (!b) return; b.held = false;
  if (T.mode === 'press' && !cancel) { if (b.st === 'lane') { if (G.phase === 'march' && G.line.length < FULL) { join(b); } else perform(b); } else if (b.st === 'line' || b.st === 'plaza') { perform(b); if (G.bloom) serve(bites.some(q => q.b === b) && onCake(T.x, T.y) ? undefined : b); } }
  if (T.mode === 'drag') { const i = G.gap >= 0 ? G.gap : T.from; G.gap = -1; if (i >= 0 && G.line.length < FULL && G.phase === 'march') { if (T.from >= 0) { b.wasIn = true; } join(b, i); } else if (T.from >= 0) join(b, T.from); else { b.st = 'lane'; b.jy = b.y; b.y = 0; b.z = b.tz; b.jv = 0; G.lane.push(b); } }
}
const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* synthetic */ } touchDown(e.pointerId, ...pos(e)); });
cv.addEventListener('pointermove', e => { e.preventDefault(); touchMove(e.pointerId, ...pos(e)); });
cv.addEventListener('pointerup', e => { e.preventDefault(); au.unlock(); touchUp(e.pointerId, false); });
for (const t of ['pointercancel', 'lostpointercapture']) cv.addEventListener(t, e => touchUp(e.pointerId, t === 'pointercancel'));
for (const t of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(t, e => { e.preventDefault(); if (t === 'touchend') au.unlock(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const id of [...PT.keys()]) touchUp(id, true); if (au.ctx) au.ctx.suspend().catch(() => { }); } else if (au.ctx) { au.ctx.resume().catch(() => { }); lastT = 0; } });

// ---- per beat ------------------------------------------------------------
function onBeat(B) {
  const i = ((B % 8) + 8) % 8, march = G.run > .5;
  if (march) for (let k = -1; k < G.line.length + 2; k++) tPress[(k + 60) % 60] = 1; // whole line lands on the beat
  const b = G.line[i]; if (b && (b.st === 'line' || b.st === 'plaza') && G.phase !== 'arrive') { b.sing = .42; b.jump(G.phase === 'party' || G.phase === 'bloom' ? 4.4 : 3.6); if (au.party ? B % 2 === 0 : true) addNote(b, i); }
  if (B % 4 === 3 && G.line.length >= 6 && march) for (const q of G.line) if (q.st === 'line') q.spin = TAU;
  if (au.party) { const c = B % 8; for (const q of [...G.line, ...G.hidden]) if (q.st === 'plaza') { if (c === 3) q.spin = TAU; if (c === 7) q.jump(6.2); } if (c === 7) { princess.jump(4); pony.jump(4); } castle.sv += c % 2 ? .5 : .9; if (G.bloom && B % 2 === 0) castle.sv += 1.2; if (cake) cake.sv -= .9; }
  if (G.phase === 'free' && B % 6 === 0) firework(B / 6 % NK | 0, PC + rnd(-9, 9), rnd(9, 14), -15, rnd(.7, 1.1));
  if (B % 2 === 0) for (const it of items) if (G.line.length >= 2) it.sv += .4 + G.line.length * .12; for (const q of G.lane) if (q.st === 'lane' && Math.random() < .3) q.jump(rnd(3, 5)); wag.sqv -= .5;
}

// ---- update --------------------------------------------------------------
function update(dt, real) {
  G.time += dt; G.t += dt; G.idle += dt; const b0 = au.beat; au.update(real ?? dt); const dB = clamp(au.beat - b0, 0, 1.2), B = Math.floor(au.beat); if (B !== G.last) { G.last = B; onBeat(B); }
  for (let i = Q.length - 1; i >= 0; i--) if ((Q[i].t -= dt) <= 0) { const f = Q[i].f; Q.splice(i, 1); f(); }
  stage.update(dt); const n = G.line.length, dS = dB * TILE * G.run; G.S += dS; let dZ = 0;
  // phase machine
  if (G.phase === 'march') { G.nextIn -= dt; if (G.nextIn <= 0 && G.lane.length < 3 && G.pool.length && n + G.lane.length < 10) { enter(false); G.nextIn = 3; } G.nextAmb -= dt; if (G.nextAmb < 0 && G.touched) { G.nextAmb = rnd(1.3, 2.6); const v = view(); sweet(rnd(NK) | 0, v.cx + v.hw + 1, .17, Math.random() < .6 ? rnd(1.3, 2.3) : rnd(3.2, 4.2), 0, 0, 0, { st: 'rest', s: 1 }); } }
  if (G.phase === 'full' && G.t > 4.1) toPlaza();
  if (G.phase === 'arrive') { const e = ss(0, 5.2, G.t); G.near = e; dZ = dS * 1.1 * Math.sin(e * Math.PI); G.arrive = ss(1.4, 5.4, G.t); if (G.t > 4.9) G.run = damp(G.run, 0, 5, dt); if (G.t > 3.4 && !G.seated) { G.seated = true; for (const b of [...G.lane]) { b.st = 'run'; G.hidden.push(b); b.wave = true; b.tscale = 1; } while (G.hidden.length < 2 && G.pool.length) { const b = bud(G.pool.shift()); b.rig.root.visible = true; b.x = view().cx + view().hw + 2; b.z = 1; b.y = 0; b.st = 'run'; b.scale = b.tscale = 1; b.jy = b.jv = 0; G.hidden.push(b); } G.lane = [];
      G.hidden.forEach((b, i) => { b.tx = PC + (i % 2 ? .75 : -.75); b.tz = -5; b.tyaw = 0; b.go = 3.2; }); }
    if (G.t > 5.6) { G.phase = 'greet'; G.t = 0; G.run = 0; } }
  if (G.phase === 'greet') { G.run = 0; // the two who did not march wave, slip inside, and the door shuts
    if (G.t > .9 && !G.slip) { G.slip = true; castle.openT = .62; au.sfx('drop'); for (const b of G.hidden) { b.jump(4.5); b.happy = 1; } au.sfx('giggle', 4); } if (G.t > 1.6 && G.slip === true) { G.slip = 2; G.hidden.forEach((b, i) => { b.tz = -7.5; b.tx = PC + (i % 2 ? .5 : -.5); b.tyaw = 0; b.go = 5; }); } if (G.t > 2.9 && G.slip === 2) { G.slip = 3; castle.openT = 0; later(.35, () => { au.sfx('knock'); castle.rattle = .7; castle.sv += 1.5; }); } if (G.t > 3.6) { for (const b of G.hidden) b.st = 'in'; G.phase = 'gate'; G.t = 0; G.idle = 2; } }
  if (G.phase === 'gate') { if (Math.floor(G.t / 3.2) !== G.tk) { G.tk = Math.floor(G.t / 3.2); if (G.tk) { au.sfx('inside'); castle.rattle = .55; later(.5, () => au.sfx('giggle', 5)); } } if (G.idle > 24) { G.idle = 12; magic(); knock(); } }
  if ((G.phase === 'party') && cake) { cake.z = damp(cake.z, .1, 1.7, dt); cake.s = damp(cake.s, 1.32, 1.9, dt); }
  if (G.phase === 'party' && G.idle > 30 && G.t > 45) { const i = cake.candles.findIndex(c => c.lit); if (i >= 0) { blow(i); G.idle = 24; } }
  if (G.phase === 'bloom' && G.t > 7) { G.phase = 'free'; G.t = 0; moon.rig.root.visible = true; moon.st = 'on'; moon.x = PC - 11.9; moon.y = -3; moon.z = -13; moon.scale = moon.tscale = 1.45; moon.tyaw = moon.yaw = .25; }
  if (G.phase === 'free' || G.phase === 'leave') moon.y = damp(moon.y, G.phase === 'leave' ? 8.6 : 7.6, 1.5, dt);
  if (G.phase === 'leave') { if (G.t > 3.5 && !G.bedShut) { G.bedShut = true; castle.openT = 0; later(.3, () => { au.sfx('knock'); castle.sv += 2; for (let i = 0; i < 14; i++) p1(i % 2 ? 'heart' : 'star', PC + rnd(-5, 5), rnd(3, 9), -4.6, 0, rnd(.5, 1.1), 0, rnd(.14, .26), pick(['#ffd0e6', '#fff3c0', '#d9ccff']), rnd(1.2, 1.9), 0, .4); }); }
    const x = lerp(-24, 24, ss(4.2, 6.2, G.t)); wipe.visible = G.t > 4.1; wipe.position.x = x < -1 ? Math.min(0, x) : x; if (G.t > 5.2 && !G.swapped) { G.swapped = true; startRound(false); G.phase = 'leave2'; G.t = 2.1; } }
  if (G.phase === 'leave2') { wipe.visible = true; wipe.position.x = lerp(0, 34, ss(2.25, 3.4, G.t)); if (G.t > 3.4) { wipe.visible = false; G.swapped = false; G.phase = 'march'; G.t = 0; } }
  if (G.phase === 'march' && G.seated) { G.seated = false; G.slip = false; G.tk = 0; }

  // castle on the horizon comes closer with every friend
  const p = n / FULL * (G.arrive || G.phase !== 'arrive' ? 1 : 1); G.camP = damp(G.camP, G.phase === 'march' || G.phase === 'full' || G.phase === 'leave2' ? p : 1, 1.4, dt); const e = G.near = G.phase === 'march' || G.phase === 'full' || G.phase === 'leave2' ? 0 : G.phase === 'arrive' ? G.near : 1, q = G.camP;
  const cx = lerp(lerp(camS.x + 11.5, camS.x + 7.5, q), PC, e), cz = lerp(lerp(-74, -50, q), 0, 1 - (1 - e) ** 1.6), cs = lerp(lerp(.72, .92, q), 1, e); cg.position.set(cx, lerp(1.1, 0, ss(.5, 1, e)), cz); cg.scale.setScalar(cs); mound.visible = e < .9; mound.position.y = lerp(-3.6, -6, e); plaza.visible = e > .05; plaza.position.y = -cg.position.y / cs;
  castle.sv += (-castle.sq * 120 - castle.sv * 7) * dt; castle.sq += castle.sv * dt; const cq = castle.sq * .02 + (G.bloom ? Math.abs(Math.sin(au.beat * Math.PI)) * .035 : 0); castle.root.scale.set(.86 * (1 - cq * .5), .86 * (1 + cq), .86); castle.root.rotation.z = G.bloom ? Math.sin(au.beat * Math.PI) * .014 : 0; castle.rattle = Math.max(0, castle.rattle - dt * 2.4);
  castle.open = damp(castle.open, castle.openT > 0 ? castle.openT : castle.openT + (G.phase === 'gate' ? G.knocks * .07 : 0), castle.openT === 1 ? 5 : 9, dt); const rj = Math.sin(G.time * 55) * castle.rattle * .06; castle.doors[0].rotation.y = -castle.open * 1.95 + rj; castle.doors[1].rotation.y = castle.open * 1.95 - rj; castle.room.visible = e > .5; paint(dt);
  bow.position.set(lerp(cx - 3, PC, e), lerp(-4.2, -3, e), -92); bow.scale.setScalar(lerp(1, 1.95, e)); bow.scale.x *= lerp(1, 1.05, e); bands.forEach((b, i) => { if (b.on && b.k < 1) { b.k = Math.min(1, b.k + dt * .62); b.m.geometry.setDrawRange(0, Math.floor(ss(0, 1, b.k) * 90) * 48); } if (b.on) b.m.material.opacity = .9 + .1 * Math.sin(au.beat * Math.PI + i * .5); if (b.p > 0) { b.p = Math.max(0, b.p - dt * 1.6); b.m.material.color.set(b.col).lerp(WHITE, b.p * .6); } });

  // road, grass, scenery
  const base = G.S / TILE, fr = base - Math.floor(base), bi = Math.floor(base), vv = view(), i0 = Math.floor((vv.cx - vv.hw - 2) / TILE);
  for (let i = 0; i < 30; i++) { const x = (i0 + i - fr + 1) * TILE, abs = ((bi + i0 + i + 1) % 4 + 4) % 4, z = roadZ(x); let sc = 1; if (e > 0) { const dd = Math.hypot(x - cx, z - cz); sc = clamp((dd - 9.4) / 1.4) * (1 - ss(.55, .85, e)); } const sl = Math.round(-x / TILE), pr = G.run > .5 ? (sl >= -1 && sl < 58 ? tPress[(sl + 59) % 60] : 0) : 0, occ = sl >= 0 && sl <= n + 3 ? 1 : 0; O.position.set(x, .02 - pr * occ * .055 - (1 - sc) * .4, z); O.rotation.set(0, -Math.atan((roadZ(x + .1) - roadZ(x - .1)) / .2) * .9, 0); O.scale.set(sc || .0001, sc || .0001, sc || .0001); O.updateMatrix(); tiles.setMatrixAt(i, O.matrix); C.copy(TC[abs]); if (occ) C.lerp(WHITE, pr * .55); tiles.setColorAt(i, C); }
  for (let i = 0; i < 60; i++) tPress[i] = Math.max(0, tPress[i] - dt * 3.2); tiles.instanceMatrix.needsUpdate = true; tiles.instanceColor.needsUpdate = true; tiles.visible = e < .86;
  const wrapX = (o, m) => { const hw = vv.hw * (camS.d - o.z) / camS.d + m; o.x -= dS; o.z += dZ; if (o.x < vv.cx - hw) { o.x += hw * 2; return true; } if (o.x > vv.cx + hw + 1) o.x -= hw * 2; return false; };
  const hide = o => e > 0 ? clamp((Math.hypot(o.x - cx, o.z - cz) - 10) / 2) * (o.z > 5.5 && e > .3 ? 0 : 1) * (o.z > cz - 12 && Math.abs(o.x - cx) < 9 && e > .6 ? 0 : 1) : 1;
  for (let i = 0; i < NS; i++) { const s = sp[i]; if (wrapX(s, 1) && !dZ) s.z = spZ(i); if (s.z > 12) s.z -= 27; O.position.set(s.x, .035, s.z); O.rotation.set(0, s.a, 0); O.scale.setScalar(s.s * hide(s) + .0001); O.updateMatrix(); spr.setMatrixAt(i, O.matrix); } spr.instanceMatrix.needsUpdate = true;
  for (const f of fl) { if (wrapX(f, 1)) { f.t = 0; f.b = .0; } if (f.z > 12) f.z -= 25; f.v += ((f.t - f.b) * 120 - f.v * 11) * dt; f.b += f.v * dt; const s = f.s * (.5 + f.b * .62) * hide(f); O.position.set(f.x, 0, f.z); O.rotation.set(0, Math.sin(f.w) * .3 + f.b * 0, Math.sin(au.beat * Math.PI + f.w) * (.06 + n * .012)); O.scale.set(s + .0001, s * (1 + Math.sin(au.beat * TAU) * .03) + .0001, s + .0001); O.updateMatrix(); flM[f.k].setMatrixAt(f.i, O.matrix); } for (const m of flM) m.instanceMatrix.needsUpdate = true;
  for (const it of items) { if (wrapX(it, 2.4) && !dZ) { it.z = rnd(-11.5, -4.4); it.s = rnd(.9, 1.22); } if (it.z > 8) it.z = -26; it.sv += (-it.sq * 110 - it.sv * 5) * dt; it.sq += it.sv * dt; const h = hide(it); it.m.visible = h > .01; const k = it.sq * .055; it.m.position.set(it.x, 0, it.z); it.m.scale.set(it.s * h * (1 - k * .5), it.s * h * (1 + k), it.s * h * (1 - k * .5)); it.m.rotation.z = Math.sin(au.beat * Math.PI + it.i) * .02 * Math.min(4, n) * .5; }
  for (const f of far) { f.x -= dS * f.par; if (f.x < -62) f.x += 118; f.m.position.x = f.x + camS.x + 5; if (f.par < .125) f.m.position.y = f.y; else f.m.position.y = f.y - e * 0; f.m.visible = !(e > .4 && Math.abs(f.m.position.x - PC) < 13 && f.z > -60); }
  for (const c of clouds) { c.x -= dt * .12 + dS * .02; if (c.x < -52) c.x += 100; c.sv += (-c.sq * 80 - c.sv * 4) * dt; c.sq += c.sv * dt; const k = c.sq * .05; c.m.position.x = c.x + camS.x; c.m.scale.set(c.s * (1 - k), c.s * (1 + k), c.s); }
  // title letters stand in the sky, then hop away when the first friend joins
  if (G.title > 0) { if (G.title < 1) G.title = Math.max(0, G.title - dt * .55); const w = Math.min(vv.hw * 1.66, 13.5), k = w / LW; lg.position.set(vv.cx + .15, camS.py + camS.d * Math.tan(cam.fov * Math.PI / 360) * .67, 0); lg.scale.setScalar(k); for (const o of letters) { o.v += (-o.y * 90 - o.v * 6) * dt; o.y += o.v * dt; o.rv += (-o.rz * 70 - o.rv * 5) * dt; o.rz += o.rv * dt; const g = G.title < 1 ? ss(0, .35, (1 - G.title) * 1.35 - o.i * .06) : 0; o.m.position.set(o.x, o.y * .12 + Math.sin(au.beat * Math.PI - o.i * .55) * .05 + g * 5, 0); o.m.rotation.set(0, Math.sin(au.beat * Math.PI * .5 - o.i * .4) * .1, o.rz * .3 + g * 1.4 + Math.sin(o.i * 2.1) * .06); } if (G.title <= 0) { scene.remove(lg); } }

  cast2(dt, n, e); sweetsUpdate(dt, dS); fxUpdate(dt, dS); hint(dt); place(dt);
}
const WHITE = new Color('#fffbe0');
const ringAt = a => { a -= .3 * Math.sin(a); return [PC + .3 + Math.sin(a) * 5.7, .9 + Math.cos(a) * 3.6, .5 * Math.cos(a)]; };
function cast2(dt, n, e) {
  const plz = G.phase === 'greet' || G.phase === 'gate' || G.phase === 'party' || G.phase === 'bloom' || G.phase === 'free' || G.phase === 'leave' || (G.phase === 'arrive' && G.t > 3.4), beat = au.beat, step = au.party ? 4 : Math.min(3, n >> 1), sp0 = TILE;
  const ringing = au.party && G.t > 2.6 || G.phase === 'bloom' || G.phase === 'free' || G.phase === 'leave'; if (ringing) G.ringA = (G.ringA || 0) + dt * .21; else G.ringA = 0;
  if (G.phase === 'leave') [...G.line, ...G.hidden].forEach((b, i) => { if (b.st === 'bed') bed(b, i, dt, beat); });
  for (const b of G.line) {
    if (b.st === 'bed') continue; if (b.st === 'arc') { b.arcT += dt / b.arcD; const t = clamp(b.arcT), sx = slotX(b.slot), sz = roadZ(sx); b.x = lerp(b.ax, sx, t); b.z = lerp(b.az, sz, t); b.y = lerp(b.ay, 0, t) + Math.sin(t * Math.PI) * (b.arcH || 2.1); b.yaw += dt * 9; b.ground = .12 * t; if (t >= 1) { b.yaw = .5; landed(b); } }
    else if (b.st === 'line' && !plz) { let s = b.slot; if (G.gap >= 0 && s >= G.gap) s++; b.tx = slotX(s); b.x = damp(b.x, b.tx, 9, dt); b.z = roadZ(b.x); b.ground = .12; b.tyaw = .5; }
    else if (plz) { if (b.st !== 'plaza') { b.st = 'plaza'; b.go = 3; } let tx, tz; if (ringing) { const N = G.line.length + G.hidden.length, [X, Z, Y] = ringAt(b.slot / N * TAU + Math.PI + G.ringA); tx = X; tz = Z; b.tyaw = Y; } else { [tx, tz] = seat(b.slot); b.tyaw = (PC - tx) * .035; } b.tscale = 1.22; b.x = damp(b.x, tx, ringing ? 2.2 : 3, dt); b.z = damp(b.z, tz, ringing ? 2.2 : 3, dt); b.ground = damp(b.ground, .1, 5, dt); b.wave = G.phase === 'greet' || G.phase === 'leave'; }
    b.update(dt, beat, plz && !au.party ? 1 : step, plz ? 0 : 1, sp0);
  }
  G.hidden.forEach((b, i) => { if (b.st === 'bed') return; if (b.st === 'run' || b.st === 'in') { const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz), v = Math.min(d, (b.st === 'in' ? 4 : 5.6) * dt); if (d > .01) { b.x += dx / d * v; b.z += dz / d * v; } if (d > .5 && b.st === 'run') b.tyaw = Math.atan2(dx, dz) * .6; else b.tyaw = 0; b.ground = .1; b.wave = true; }
    else if (b.st === 'arc') { b.arcT += dt / b.arcD; const t = clamp(b.arcT); b.x = lerp(b.ax, b.tx, t); b.z = lerp(b.az, b.tz, t); b.y = Math.sin(t * Math.PI) * b.arcH; b.yaw += dt * 8; if (t >= 1) { b.st = 'plaza'; b.y = 0; b.squash(4); b.yaw = 0; } }
    else if (b.st === 'plaza') { let tx = b.tx, tz = b.tz; if (ringing) { const N = G.line.length + G.hidden.length, [X, Z, Y] = ringAt((G.line.length + i) / N * TAU + Math.PI + G.ringA); tx = X; tz = Z; b.tyaw = Y; } b.x = damp(b.x, tx, 2.2, dt); b.z = damp(b.z, tz, 2.2, dt); }
    b.update(dt, beat, b.st === 'run' ? 0 : au.party ? 4 : 1, b.st === 'run' ? 1 : 0, sp0); });
  for (const b of G.lane) { const v = view(); b.tx = v.cx + v.hw * LS[b.spot].f; b.tz = LANE_Z[LS[b.spot].z]; const d = b.tx - b.x; b.x += clamp(d, -4.6 * dt, 4.6 * dt); b.z = damp(b.z, b.tz, 5, dt); b.y = 0; b.ground = 0; b.tyaw = Math.abs(d) > .6 ? (d > 0 ? .9 : -.9) : Math.sin(G.time * .7 + b.phase) * .15 + .12; b.wave = Math.abs(d) < .6; b.armT = b.wave ? .82 : 0; b.update(dt, beat, Math.abs(d) > .6 ? 0 : 1, 0, sp0); }
  for (const T of PT.values()) if (T.mode === 'drag') { const b = T.b, [x, y] = plane(T.x, T.y + 40, 1.7); b.x = damp(b.x, x, 18, dt); b.y = damp(b.y, Math.max(.15, y - b.h * .72), 18, dt); b.z = damp(b.z, 1.7, 12, dt); b.ground = 0; b.sv += clamp(-T.vx * .22, -4, 4); b.swing = clamp(b.swing, -.55, .55); T.vx *= .6; b.tyaw = 0; const [, ry] = scr(0, .5, 0), up = y > 4.6 && T.y < H * .22; G.gap = !up && b.x < 2.4 && G.line.length < FULL ? clamp(Math.round(-b.x / TILE - .6), 0, G.line.length) : -1; b.update(dt, beat, 0, 0, sp0); }
  // princess, pony, wagon
  const late = au.party || G.phase === 'leave'; if (plz) { princess.tx = PC - (late ? 7.5 : .25); princess.tz = late ? 2.8 : 6.3; princess.tyaw = late ? .22 : .05; pony.tx = PC + (late ? 6.0 : 5.5); pony.tz = 6.4; pony.tyaw = .55; wag.tx = PC + (late ? 3.8 : 3.3); wag.tz = 6.9; princess.tscale = 1.12; pony.tscale = 1.12; if (G.phase === 'leave' && G.t > 1.2) { princess.tx = PC; princess.tz = G.t > 2.7 ? -8.4 : -5; princess.tyaw = 0; princess.rig.root.visible = princess.z > -7.4; pony.happy = .3; } } else { princess.tz = roadZ(.4); pony.tx = slotX(G.line.length + (G.gap >= 0 ? 1 : 0)) - .35; pony.tz = roadZ(pony.tx); pony.tyaw = 1.12; wag.tx = pony.tx - 2.0; wag.tz = roadZ(wag.tx); }
  const k = plz ? 2.6 : 5; princess.x = damp(princess.x, princess.tx, k, dt); princess.z = damp(princess.z, princess.tz, k, dt); pony.x = damp(pony.x, pony.tx, k, dt); pony.z = damp(pony.z, pony.tz, k, dt); const wx = wag.x; wag.x = damp(wag.x, wag.tx, k, dt); wag.z = damp(wag.z, wag.tz, k, dt); princess.ground = pony.ground = .12; princess.sing = Math.max(0, princess.sing); const st = plz ? (au.party ? 2 : 0) : Math.min(1, step); princess.update(dt, beat, st, plz ? 0 : 1, sp0); pony.update(dt, beat, au.party ? 1 : 0, plz ? 0 : 1, sp0);
  { const r = princess.rig, a = princess.armT || Math.max(.0, .62 + Math.sin(beat * Math.PI) * .22); G.wa = damp(G.wa ?? .6, a, 12, dt); r.aR.rotation.z = .5 + 1.75 * G.wa; r.aR.rotation.x = -.5; r.wand.rotation.z = -r.aR.rotation.z - .78 + Math.sin(beat * Math.PI) * .16; r.wand.rotation.x = .5; r.dressMat.color.lerp(dressC, 1 - Math.exp(-6 * dt)); r.head.rotation.y = -.16 + Math.sin(G.time * .9) * .1; r.head.rotation.z = Math.sin(beat * Math.PI) * .05; for (const t of r.tails) { t.rotation.z = t.userData.g * (.2 + princess.jy * .16 + Math.abs(princess.sq) * .5) + Math.sin(beat * Math.PI - .7) * .09; t.rotation.x = Math.sin(beat * TAU - .5) * .05; }
    if (Math.random() < dt * 5) { const w = wandTip(); p1('glow', w.x, w.y, w.z, 0, 0, 0, .36, '#ffcf5a', .35, 0); p1('star', w.x, w.y, w.z, rnd(-.5, .1) - 1 * G.run, rnd(-.3, .5), 0, rnd(.05, .09), pick(['#ffe36b', '#ffffff', '#ffb3d1']), .7, -1); } }
  { const r = pony.rig, a = beat * TAU, m = plz ? .22 : 1; r.legs.forEach((l, i) => l.rotation.x = Math.sin(a + (i === 0 || i === 3 ? 0 : Math.PI)) * .42 * m); r.head.rotation.y = -.42 + Math.sin(G.time * .8 + 1) * .12; r.head.rotation.x = Math.sin(a) * .06; r.tail.rotation.x = .1 + Math.sin(a) * .16; r.tail.rotation.y = Math.sin(a * .5) * .2; }
  wag.sqv += (-wag.s * 190 - wag.sqv * 11) * dt; wag.s = clamp(wag.s + wag.sqv * dt, -.3, .3); wag.scale = damp(wag.scale, plz ? 1.15 : 1, 4, dt); const bump2 = plz ? 0 : Math.abs(Math.sin(beat * Math.PI)) * .02; wag.root.position.set(wag.x, .12 + bump2, wag.z); wag.root.scale.setScalar(wag.scale); wag.yawT = plz ? .06 : -Math.atan((roadZ(wag.x + .2) - roadZ(wag.x - .2)) / .4); wag.yaw = damp(wag.yaw, wag.yawT, 6, dt); wag.root.rotation.y = wag.yaw; wag.sq.scale.set(1 - wag.s * .4, 1 + wag.s, 1 - wag.s * .4); const roll = (G.run ? dt / SPB * TILE * G.run : 0) + (wag.x - wx); for (const w of wag.wheels) w.rotation.z -= roll / .34;
  if (cake) { cake.sv += (-cake.sq * 150 - cake.sv * 8) * dt; cake.sq += cake.sv * dt; const s = cake.s; cake.root.position.set(PC, .1, cake.z); cake.root.scale.set(s * (1 - cake.sq * .025), s * (1 + cake.sq * .05), s * (1 - cake.sq * .025)); cake.root.rotation.y = Math.sin(G.time * .5) * .16; for (const [i, c] of cake.candles.entries()) { c.f.visible = c.lit; if (c.lit) { const q = 1.55; c.f.scale.set(q + Math.sin(G.time * 17 + i) * .2, q + Math.sin(G.time * 23 + i * 2) * .3, q); if (Math.random() < dt * 5) { c.m.getWorldPosition(V); p1('glow', V.x, V.y + 1, V.z - .1, 0, 0, 0, .42, '#c8641e', .4, 0); } } if (G.bloom) { const q = damp(c.m.scale.x, 0, 5, dt); c.m.scale.setScalar(q); c.m.visible = q > .03; } } for (const p of cake.parts) if (p.on && p.g < 1) { p.g = Math.min(1, p.g + dt * 3.2); p.m.scale.setScalar(p.g * (1 + .35 * Math.sin(p.g * Math.PI))); } }
  bitesUpdate(dt); if (moon.rig.root.visible) { moon.update(dt, beat, 0, 0, 0); const s = moon.rig.sq; s.rotation.z = Math.sin(beat * Math.PI * .5) * .1; moon.rig.eyes.visible = false; moon.rig.happy.visible = true; moon.rig.smile.visible = !moon.rig.open.visible; if (Math.random() < dt * 1.6) p1('star', moon.x + rnd(-1.8, 1.8), moon.y + rnd(-1.6, 1.8), moon.z + 1, 0, .4, 0, rnd(.1, .2), '#fff3c0', 1.2, 0); }
}
function sweetsUpdate(dt, dS) {
  const cnt = new Array(NK).fill(0), plz = G.arrive > .3; const heads = plz ? [...G.line, ...G.hidden, princess, pony] : [...G.line, princess, pony]; wag.root.updateMatrixWorld();
  for (const c of sweets) {
    c.t += dt; c.s = damp(c.s, c.ts, 10, dt);
    if (c.st === 'air') { c.vy -= 13 * dt; c.x += c.vx * dt - dS * .35; c.y += c.vy * dt; c.z += c.vz * dt; c.a += c.sa * dt; c.b += c.sb * dt; if (c.vy < 0 && c.hits < 3 && !c.over) for (const b of heads) if (b.st !== 'arc' && Math.abs(c.x - b.x) < .55 * b.scale && Math.abs(c.z - b.z) < .8 && c.y < b.y + b.ground + b.jy + b.h + .1 && c.y > b.h * .6) { c.vy = 5.4; c.vx = rnd(-1.4, 1.4); c.hits++; b.squash(2.2); b.happy = .7; au.sfx('boing', c.k % 3); fx('dot', c.x, c.y, c.z, 4, KCOL[c.k], 2, .07); if (b.kind !== undefined && G.time - b.popT > .5) { b.popT = G.time; later(.08, () => { b.jump(4); popFrom(b); }); } c.auto = Math.min(c.auto ?? 9, c.t + .45); break; }
      if (c.y < .17) { c.y = .17; if (c.over) c.st = 'gone'; else if (c.vy < -2.2) { c.vy *= -.48; c.vx *= .7; c.vz *= .6; au.sfx('drop', c.k); } else { c.vy = 0; c.vx *= .4; c.vz *= .4; c.st = 'rest'; } } }
    else if (c.st === 'rest') { c.x -= dS; c.y = .17 + Math.abs(Math.sin(au.beat * Math.PI + c.a)) * .06; c.b = Math.sin(c.t * 1.8) * .55; if (G.run && Math.abs(c.z) < 1.1 && c.x < .3 && c.t > .3) for (const b of G.line) if (Math.abs(b.x - c.x) < .4) { b.happy = .4; collect(c); break; } if (c.x < camS.x - view().hw - 2.5) c.st = 'gone'; }
    if (c.auto && c.t > c.auto && (c.st === 'air' || c.st === 'rest')) collect(c);
    if (c.st === 'fly') { const t = c.t / c.d; if (t > 0) { const k = clamp(t), e = k * k * (3 - 2 * k), y = 1.35 + pile.length * .008; c.x = lerp(c.fx, wag.x, e); c.z = lerp(c.fz, wag.z, e); c.y = lerp(c.fy, y, e) + Math.sin(k * Math.PI) * (1.5 + Math.abs(c.fx - wag.x) * .12); c.a += dt * 9; c.b += dt * 7; if (k >= 1) toPile(c); } }
    if (c.st === 'shot') { c.t += 0; const k = clamp(c.t / c.d), e = 1 - (1 - k) ** 1.6; c.x = lerp(c.fx, c.p.x, e); c.y = lerp(c.fy, c.p.y, e) + Math.sin(k * Math.PI) * (c.hit || c.ground ? 2.2 : 0); c.z = lerp(c.fz, c.p.z, e); c.a += dt * 14; c.s = lerp(1, c.free ? 1.7 : 2.4, k); if (Math.random() < .7) p1(c.k === 1 ? 'star' : 'dot', c.x, c.y, c.z, 0, 0, 0, .1, pick([KCOL[c.k], '#ffffff']), .4, -1); if (k >= 1) splash(c); }
    if (c.st === 'gone') continue; const i = cnt[c.k]; if (i >= CAP) continue; cnt[c.k]++;
    if (c.st === 'pile') { const s = wag.slots[Math.min(pile.indexOf(c), wag.slots.length - 1)]; O.position.set(s[0], s[1] * (1 + wag.s) + (wag.sqv < 0 ? -wag.sqv * .006 * s[1] : 0), s[2]); O.rotation.set(s[3], s[4], 0); O.scale.setScalar(damp(c.s, 1, 1, 0)); O.updateMatrix(); O.matrix.premultiply(wag.root.matrixWorld); }
    else { O.position.set(c.x, c.y, c.z); O.rotation.set(c.st === 'rest' ? .1 : c.a, c.b, 0); O.scale.setScalar(c.s * (c.st === 'rest' ? 1.35 : 1.15)); O.updateMatrix(); }
    swM[c.k].setMatrixAt(i, O.matrix);
  }
  if (sweets.some(c => c.st === 'gone')) sweets = sweets.filter(c => c.st !== 'gone'); swM.forEach((m, k) => { m.count = cnt[k]; m.instanceMatrix.needsUpdate = true; m.visible = cnt[k] > 0; });
}
function fxUpdate(dt, dS) {
  for (const k in fxS) { const { m } = fxS[k]; let a = fxS[k].a; for (const p of a) { p.t += dt; const d = Math.exp(-p.d * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt - dS * .3; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.w * dt; } a = fxS[k].a = a.filter(p => p.t < p.l && p.y > -.5); m.count = a.length; m.visible = a.length > 0;
    a.forEach((p, i) => { const s = p.s * Math.min(1, p.t * 14) * ss(0, .35, 1 - p.t / p.l); O.position.set(p.x, p.y, p.z); if (k === 'flake') O.rotation.set(p.a, p.b, p.a * .7); else if (k === 'glow') O.quaternion.copy(cam.quaternion); else O.rotation.set(0, k === 'dot' ? 0 : Math.sin(p.a) * .6, k === 'heart' ? Math.sin(p.a) * .3 : p.a * .4); O.scale.setScalar(s + .0001); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, p.c); }); if (a.length) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
  const nc = [0, 0]; for (const q of notes) { q.t += dt; q.x += (q.vx - G.run * .5) * dt; q.y += (1.05 - q.t * .12) * dt; const s = Math.min(1, q.t * 5) * ss(0, .25, 1 - q.t / q.l) * (G.arrive > .5 ? 1.5 : 1.15), i = nc[q.g]++; O.position.set(q.x + Math.sin(q.t * 2.4 + q.ph) * .22, q.y, q.z); O.rotation.set(0, Math.sin(q.t * 2 + q.ph) * .5, Math.sin(q.t * 3 + q.ph) * .22); O.scale.setScalar(s + .0001); O.updateMatrix(); noteM[q.g].setMatrixAt(i, O.matrix); noteM[q.g].setColorAt(i, C.set(q.c)); } notes = notes.filter(q => q.t < q.l); noteM.forEach((m, k) => { m.count = nc[k]; m.visible = nc[k] > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
}
// a white glove shows what can be touched when the player pauses
function hint(dt) {
  let t = null; const wait = G.touched ? 5 : 1.6; if (G.idle > wait && !PT.size) { if (G.phase === 'march') { const b = G.lane.find(q => q.st === 'lane' && Math.abs(q.tx - q.x) < .7 && q.spot === 1) || G.lane.find(q => Math.abs(q.tx - q.x) < .7); if (b) t = [b.x, b.h * .55, b.z + .7, .9]; } else if (G.phase === 'gate') t = [PC, 1.9, -5.7, 1.5]; else if (G.phase === 'party' && cake && G.t > 5) { if (G.shots < 6) { const a = (Math.floor(G.time / 2.4) % 3); t = [PC + [-4.6, 4.4, -2.7][a], [2.8, 6.2, 7.6][a], -6, 1.5]; } else { const c = cake.candles.find(q => q.lit); if (c) { c.m.getWorldPosition(V2); t = [V2.x, V2.y + .9, V2.z + .4, .9]; } } } else if (G.phase === 'free' && cake && (G.served || 0) < 2) t = [PC, 1.5, cake.z + 2, 1.3]; else if (G.phase === 'free') t = [moon.x, moon.y, moon.z + 1.6, 1.7]; }
  G.ha = damp(G.ha || 0, t ? 1 : 0, 9, dt); if (t) G.ht = t; hand.visible = ring.visible = G.ha > .02; if (!hand.visible || !G.ht) return; const [x, y, z, s] = G.ht, c = (G.time * .95) % 1, tap = c < .28 ? Math.sin(c / .28 * Math.PI) : 0; hand.position.set(x + .28 * s, y - .32 * s - tap * -.12 * s, z + .5 - tap * .25); hand.rotation.set(-.35 - tap * .35, 0, .32); hand.scale.setScalar(s * .92 * G.ha * (1 - tap * .08)); ring.position.set(x, y, z + .2); const r = c > .14 ? (c - .14) / .86 : 0; ring.scale.setScalar(s * (.25 + r * .75) * G.ha + .001); ring.material.opacity = (1 - r) * .95;
}

// ---- loop ----------------------------------------------------------------
function resize() { W = innerWidth; H = innerHeight; const cap = Math.min(devicePixelRatio || 1, 2), max = Math.sqrt(3.9e6 / (W * H)); G.maxD = Math.min(cap, Math.max(1, max)); dpr = Math.min(dpr === 1 ? G.maxD : dpr, G.maxD); gl.setPixelRatio(dpr); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
let lastT = 0, acc = 0, frames = 0;
function frame(t) {
  requestAnimationFrame(frame); if (document.hidden || G.stop) { lastT = 0; return; } const real = lastT ? Math.min(.5, (t - lastT) / 1000) : 1 / 60; lastT = t; update(Math.min(real, .05), real); gl.render(scene, cam);
  acc += real; if (++frames === 50) { const ms = acc / frames * 1000; if (ms > 21 && dpr > 1 && G.time > 2) { dpr = Math.max(1, dpr * .86); gl.setPixelRatio(dpr); gl.setSize(W, H, false); } acc = 0; frames = 0; }
}
resize(); startRound(true); while (pile.length < 14) { const c = sweet(pile.length % NK, 0, 1, 0, 0, 0, 0, { s: 1 }); c.st = 'pile'; pile.push(c); tally[c.k]++; } G.got = 14; place(0, true);
// read-only view of the state plus a clock hand for automated checks
window.__game = { state: () => ({ phase: G.phase, t: +G.t.toFixed(2), line: G.line.map(b => b.key), lane: G.lane.map(b => b.key), hidden: G.hidden.map(b => b.key), pool: G.pool.slice(), pile: pile.length, got: G.got, level: au.level, party: au.party, bands: bands.filter(b => b.on).length, knocks: G.knocks, served: G.served || 0, parts: G.parts.filter(v => v).length, whole: G.whole, shots: G.shots, blown: G.blown || 0, stuck: stuck.reduce((a, m) => a + m.count, 0), round: G.round, dress: dressI, notes: notes.length, sweets: sweets.length, beat: +au.beat.toFixed(2), dpr, geos: gl.info.memory.geometries, texs: gl.info.memory.textures, calls: gl.info.render.calls, tris: gl.info.render.triangles, audio: au.ctx ? au.ctx.state : 'none' }), where: k => { const m = { bigcake: () => cake && scr(PC, .8, cake.z), bow: () => scr(bow.position.x, bow.position.y + 20.2 * bow.scale.y, bow.position.z), princess: () => scr(princess.x, 1.2, princess.z), wagon: () => scr(wag.x, 1.2, wag.z), pony: () => scr(pony.x, 1, pony.z), door: () => scr(PC, 1.8, -6), moon: () => scr(moon.x, moon.y, moon.z), candle: () => { const c = cake && cake.candles.find(q => q.lit); if (!c) return null; c.m.getWorldPosition(V2); return scr(V2.x, V2.y + .9, V2.z); }, note: () => notes[0] && scr(notes[0].x, notes[0].y, notes[0].z), sweet: () => { const c = sweets.find(q => q.st === 'rest'); return c && scr(c.x, c.y, c.z); } }; if (m[k]) return m[k](); const b = buds[k]; return b && b.rig.root.visible ? scr(b.x, b.y + b.jy + b.h * .5, b.z) : null; }, scene, buds, advance(sec, h = 1 / 60, draw = true) { for (let t = 0; t < sec; t += h) update(h); if (draw) gl.render(scene, cam); }, pause(v) { G.stop = v; }, au, G };
gl.compile(scene, cam); requestAnimationFrame(t => { lastT = t; document.body.classList.add('on'); frame(t); });
