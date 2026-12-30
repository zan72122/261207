// もりの おとあつめ — 本体。時計はいつも音楽。絵は音楽の出来事に従う。
import { WebGLRenderer, Scene, PerspectiveCamera, NeutralToneMapping, PCFSoftShadowMap, Vector3, Group, Mesh, SphereGeometry, BufferGeometry, BufferAttribute, Line, Points, Color } from 'three';
import { U, initShade, lam, raw } from './shade.js';
import { World, at, ang, PHI, R, TOP, H, walkY } from './world.js';
import { BUILD } from './cast.js';
import { FX, Wheel, COLOR, colOf } from './fx.js';
import { makePlace, ORDER } from './places.js';
import { PathFlowers, Nature, Dream, moodTint } from './living.js';
import { Music } from './music.js';
import { TRACKS, ROLE, MOODS } from './score.js';
const { sin, cos, abs, PI, min, max, floor, exp, hypot, random } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const Q = new URLSearchParams(location.search), MANUAL = Q.has('manual');

// ── 描画の土台
const cv = document.getElementById('c'); const rd = new WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: MANUAL });
rd.toneMapping = NeutralToneMapping; rd.toneMappingExposure = 1.05; rd.shadowMap.enabled = true; rd.shadowMap.type = PCFSoftShadowMap; rd.setClearColor('#c9bfd8');
const scene = new Scene(), cam = new PerspectiveCamera(40, 1.4, .1, 300); let W = 1, HH = 1, dpr = min(devicePixelRatio || 1, +Q.get('dpr') || 1.75);
function size() { W = innerWidth; HH = innerHeight; rd.setPixelRatio(dpr); rd.setSize(W, HH, false); cam.aspect = W / HH; cam.fov = W / HH < 1.2 ? 40 * min(1.6, 1.25 / (W / HH)) : 40; cam.updateProjectionMatrix(); if (fx) fx.uS.uS.value = HH * dpr / (2 * Math.tan(cam.fov * PI / 360)); }
initShade(); const world = new World(scene, 1); world.first(); const fx = new FX(scene), wheel = new Wheel(scene); size(); addEventListener('resize', size);

// ── 音の時計。音が止まっても森の時間は進む
let ctx = null, music = null, gt = 0, off = 0, live = false, lastC = 0;
const clock = { now: () => gt };
function makeAudio() {
  const A = window.AudioContext || window.webkitAudioContext; ctx = new A({ latencyHint: 'interactive' });
  music = new Music(ctx, { now: clock.now, toCtx: t => t - off, live: () => MANUAL || ctx.state === 'running', where, mood: (store.rounds || 0) % MOODS.length }); wheel.music = music;
}
function unlock() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
  if (ctx && ctx.state !== 'running' && !MANUAL) ctx.resume().catch(() => { });
}
function tickClock(dt) { if (ctx && ctx.state === 'running' && !MANUAL) { const c = ctx.currentTime; if (!live) { off = gt - c; live = true; lastC = c; } const w = c + off; gt = c === lastC ? gt + min(dt, .02) * .5 : max(gt, w); lastC = c; if (gt > w + .06) gt = w + .06; } else { live = false; gt += dt; if (ctx) off = gt - ctx.currentTime; } }
const LAT = () => ctx && ctx.state === 'running' ? clamp((ctx.outputLatency || ctx.baseLatency || .01), 0, .08) : 0;

// ── 状態
const S = { mode: 'title', phi: PHI[0] - .2, tphi: PHI[0] - .2, dir: 1, sdir: 1, spd: 0, camPhi: PHI[0] - .03, n: 0, tk: .1, tkT: .1, bloom: .06, round: 0, idle: 0, near: null, focus: 0, sec: '', A0: 0, solo: null, stage: 0, awaitT: 0, base: 0, encT: 0, flash: 0 };
const store = (() => { try { return JSON.parse(localStorage.getItem('o01')) || {}; } catch { return {}; } })(); store.songs = Array.isArray(store.songs) ? store.songs.filter(s => s && s.p).slice(-6) : []; const save = () => { try { localStorage.setItem('o01', JSON.stringify(store)); } catch { } };
moodTint((store.rounds || 0) % MOODS.length, 1); const TV = new Vector3(), beatNow = () => music && music.started ? music.beatPos(gt - LAT()) : gt / .5556;
const pol = (phi, r) => at(phi, r, walkY(phi, r));

// ── うごく登場人物
class Actor {
  constructor(name) { this.name = name; this.e = BUILD[name](); this.p = this.e.root.position; this.yaw = 0; this.tyaw = 0; this.sing = 0; this.joy = 0; this.mv = 0; this.state = 'hide'; this.peek = 0; this.vis = 1; this.lookY = 0; this.wob = 0; this.sc = .92; this.seed = name.length * 1.7 + name.charCodeAt(0); scene.add(this.e.root); }
  face(target, k, dt) { let d = ang(target - this.yaw); this.yaw += d * (1 - exp(-k * dt)); }
  pose(b, dt, groove) {
    const e = this.e, q = e.q, f = b - floor(b), hop = this.mv, sg = this.sing; this.sing *= exp(-dt * 5); this.joy = max(0, this.joy - dt); const bounce = abs(sin(PI * b)), sq = hop > .05 ? (.13 * (bounce - .55)) * hop : groove * .055 * cos(2 * PI * (b + .5)); const up = hop * bounce * .3 + (this.air || 0) + sg * .13;
    q.position.y = up; q.scale.set(1 - sq * .55 - sg * .05, 1 + sq + sg * .12, 1 - sq * .55 - sg * .05); q.rotation.z = groove * .05 * sin(PI * b + this.seed) * (1 - hop) + this.wob * sin(gt * 30) * .1; this.wob *= exp(-dt * 6); q.rotation.x = hop * .1;
    e.head.rotation.x = -.3 * sg + groove * .06 * cos(2 * PI * b) + (this.nod || 0); e.head.rotation.z = groove * .09 * sin(PI * b + this.seed * .3); e.head.rotation.y = damp(e.head.rotation.y, clamp(this.lookY, -.9, .9), 7, dt);
    e.blink -= dt; if (e.blink < 0) e.blink = 2 + random() * 3.5; const bl = e.blink < .12 ? .1 : 1, joy = this.joy > 0 || sg > .35, slp = this.sleep ? 1 : 0; e.head.eyes.forEach((y, i) => { y.scale.y = y.userData.s * (slp ? .13 : bl); y.visible = !joy || slp; e.head.joy[i].visible = joy && !slp; }); if (e.head.open) { const o = sg > .22; e.head.open.visible = o; e.head.smile.visible = !o; if (o) e.head.open.scale.y = (e.head.open.userData.s ||= e.head.open.scale.y) * (.5 + sg); }
    if (e.beak) { e.beak[0].rotation.x = -.5 * sg; e.beak[1].rotation.x = .6 * sg; }
    const P = e.parts, A = P.arm, L = P.leg, w = P.wing; if (L) L.forEach((l, i) => { const s = l.userData.s; l.rotation.x = hop * sin(PI * b + (s > 0 ? 0 : PI)) * .8; }); if (A) A.forEach(a => { const s = a.userData.s; a.rotation.z = s * (.12 + sg * 1.9 + (this.joy > 0 ? 1.7 + .35 * sin(gt * 14) : 0) + groove * .12 * (1 + cos(2 * PI * b)) + hop * .35); a.rotation.x = hop * sin(PI * b + (s > 0 ? PI : 0)) * .7 - sg * .3; }); if (w) w.forEach(a => { const s = a.userData.s; a.rotation.z = s * (.05 + sg * 1.5 + (this.joy > 0 ? 1 + .7 * sin(gt * 26) : 0) + groove * .1 * (1 + cos(2 * PI * b)) + hop * (.5 + .4 * sin(gt * 22)) + (this.air > .1 ? 1 + .8 * sin(gt * 30) : 0)); });
    if (e.ears) e.ears.forEach(a => { const s = a.userData.s; a.rotation.z = -s * (.02 + sg * .35 + hop * .15 * sin(2 * PI * b)); a.rotation.x = -.12 - hop * .35 * bounce + .1 * sin(gt * 1.7 + s) + sg * .25; }); if (e.tail) e.tail.rotation.y = sin(PI * b + 1) * (.12 * groove + .25 * hop) + .06 * sin(gt * 1.3); if (e.throat) e.throat.scale.setScalar(.03 + sg * .2); if (e.braids) e.braids.forEach(a => { a.rotation.z = a.userData.s * (.08 + hop * .5 * bounce + .05 * sin(gt * 1.6)); a.rotation.x = hop * .3; }); if (e.hat) e.hat.position.y = .25 + hop * .07 * max(0, sin(PI * b * 2)) + sg * .05;
    if (this.name === 'wood' && sg > .05) e.head.rotation.x = .55 * sin(gt * 46) * sg; if (this.name === 'leaf' && sg > .05) q.rotation.z += sin(gt * 52) * .1 * sg; if (this.name === 'owl' && sg > .02) { q.scale.x += sg * .12; q.scale.z += sg * .1; }
    e.root.rotation.y = this.yaw; e.root.scale.setScalar(this.sc * this.vis); e.root.visible = this.vis > .02;
  }
}
const girl = new Actor('girl'); girl.sc = 1.06; const bear = new Actor('bear'); bear.sc = 1; bear.sleep = true; const ani = {}, places = {}, follow = [];
bear.p.set(0, TOP, 0);
function hideAt(a) { const P = places[a.name]; a.state = 'hide'; a.hp = P.hide; a.p.copy(P.hide); a.yaw = P.phi + (P.info.yaw || 0); a.sleep = !!P.info.sleep; a.sc = P.info.big ? .9 : .95; a.peek = 0; a.pt = 0; a.air = 0; a.mv = 0; }
// 重い準備は、題名を見せながら少しずつ
const jobs = [() => world.second(), ...ORDER.map(k => () => { places[k] = makePlace(k, scene); }), ...ORDER.map(k => () => { ani[k] = new Actor(k); hideAt(ani[k]); }), () => makeAudio(), () => stageProps(), () => { flowers = new PathFlowers(scene); nature = new Nature(world); dream = new Dream(bear.e.bubble); }]; let flowers, nature, dream; let ready = false, warm = null;
function where(k) { const P = places[k]; if (!P) return { pan: 0, gain: .2 }; const d = ang(P.phi - S.camPhi); return { pan: clamp(sin(d) * 1.5, -.9, .9), gain: max(.13, 1 / (1 + (d / .5) ** 2)), d: abs(d) }; }

/*@意味 舞台の灯り*/ // ── 舞台のかざり（合奏の夜だけ灯る）
let lamps, stageG; function stageProps() {
  stageG = new Group(); scene.add(stageG); const N = 26, P = new Float32Array(N * 3), C = new Float32Array(N * 3), I = new Float32Array(N), cs = ['#ffb84a', '#ff7f6a', '#ffd86a', '#8fe6c8', '#ff9fd0', '#9fc4ff'], V = (i, n, s) => { const u = i / (n - 1), x = lerp(-7.4, 7.4, u); return [x, 7.6 - 2.1 * (1 - (u * 2 - 1) ** 2) + s * .9 - .2, -2.6 + s * 3.6 - 1.2 * (1 - (u * 2 - 1) ** 2)]; }; const cord = [];
  for (let s = 0; s < 2; s++) { const L = []; for (let i = 0; i <= 40; i++) L.push(...V(i, 41, s)); const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(L), 3)); const l = new Line(g, raw({ transparent: true, v: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', f: 'varying vec3 w; uniform float uStar; void main(){ gl_FragColor=vec4(.12,.08,.07,.8*step(.02,uStage.w)); }'.replace('uniform float uStar; ', '') })); l.frustumCulled = false; stageG.add(l); for (let i = 0; i < 13; i++) { const k = s * 13 + i, v = V(i, 13, s); P.set([v[0], v[1] - .2, v[2]], k * 3); const c = new Color(cs[k % 6]); C.set([c.r, c.g, c.b], k * 3); I[k] = abs(i - 6) * 2 + s; } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('col', new BufferAttribute(C, 3)); g.setAttribute('ix', new BufferAttribute(I, 1)); lamps = new Points(g, raw({ transparent: true, add: true, uniforms: { uS: fx.uS.uS, uL: lampU }, v: 'attribute vec3 col; attribute float ix; varying vec3 c; varying float k; uniform float uS,uL; void main(){ vec4 m=viewMatrix*modelMatrix*vec4(position,1.); k=clamp(uL*16.-ix,0.,1.)*(.8+.2*sin(uT*3.+ix*4.)+.45*uPulse*max(0.,sin(uBeat*3.14159+ix*1.57))); c=col; gl_Position=projectionMatrix*m; gl_PointSize=1.5*uS/-m.z; }', f: 'varying vec3 c; varying float k; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); if(d>1.) discard; float b=smoothstep(.2,.15,length(q*vec2(1.,.86))); gl_FragColor=vec4((c*(b*1.1+pow(1.-d,3.)*.75)+vec3(1.,.95,.8)*smoothstep(.13,.02,d)*.6)*k,1.);\n#include <colorspace_fragment>\n}' })); lamps.frustumCulled = false; lamps.renderOrder = 6; stageG.add(lamps); }
const lampU = { value: 0 };
const SEAT = { owl: [-2.0, 1, .1], wood: [2.0, 1, .1], bird: [-1.25, 1, 1.75], drop: [1.25, 1, 1.75], bell: [-3.75, 0, 1.5], acorn: [3.75, 0, 1.5], frog: [-2.5, 0, 3.5], leaf: [2.5, 0, 3.5], girl: [0, 0, 5.1] };
const seat = k => { const [x, s, z] = SEAT[k], a = S.A0, v = new Vector3(x * cos(a) + z * sin(a), 0, -x * sin(a) + z * cos(a)); v.y = s ? TOP : H(v.x, v.z); return v; };

// ── 画面の指
const ptr = new Map(), scr = (v, o = {}) => { TV.copy(v).project(cam); o.x = (TV.x * .5 + .5) * W; o.y = (-.5 * TV.y + .5) * HH; o.z = TV.z; return o; };
const pxAt = v => HH / (2 * Math.tan(cam.fov * PI / 360)) / max(1, cam.position.distanceTo(v));
function pick(x, y, slide) { let b = null, bd = 1; const o = {}, base = min(W, HH);
  const tr = (v, r, d) => { scr(v, o); if (o.z > 1) return; const rr = slide ? r * .8 : r + base * .045, q = hypot(o.x - x, o.y - y) / rr; if (q < bd) { bd = q; b = d; } };
  if (S.mode === 'walk') for (const k of ORDER) { const P = places[k]; if (!P || !ani[k] || abs(ang(P.phi - S.camPhi)) > .75) continue; P.T.forEach((t, i) => tr(t.wp, pxAt(t.wp) * .62, { P, i })); if (!slide && ani[k].state === 'hide') tr(ani[k].p.clone().setY(ani[k].p.y + .6), pxAt(ani[k].p) * .7, { P, i: -1 }); }
  if (!slide || S.mode !== 'walk') for (const k in ani) { const a = ani[k]; if (a.state !== 'follow' && a.state !== 'seat') continue; TV2.copy(a.p).y += .55; tr(TV2, pxAt(TV2) * .6, { a }); } TV2.copy(bear.p).y += 1.5; if (!slide) { tr(TV2, pxAt(TV2) * 1.35, { bear: 1 }); TV2.copy(girl.p).y += .7; tr(TV2, pxAt(TV2) * .6, { girl: 1 }); }
  return b; }
const TV2 = new Vector3();
function worldAt(x, y, d = 14) { return new Vector3(x / W * 2 - 1, 1 - y / HH * 2, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d).add(cam.position); }
const panX = x => clamp((x / W - .5) * 1.5, -.8, .8);
/*@意味 指：音のする物をさわる*/ function hitPlace(P, i, x) {
  if (i < 0) i = floor(random() * P.T.length); const t = P.T[i], c = P.track, info = P.info; P.tap(i); t.glow = 1; const s = music.tap(c, i, panX(x)); const a = ani[c]; a.pt = 1; a.sleep = false; a.wob = 1; S.idle = 0; if (P.gone) a.sing = 1; else { P.hot = gt; S.focus = 1; S.near = P; }
  fx.ring(t.wp, c, 1.25); fx.spark(t.wp, c, 9, { speed: 2.2, size: .3 }); if (info.water) { world.ripple(t.wp.x, t.wp.z, 1.3); fx.bits(t.wp, info.bits, 7, { kind: 2, size: .1, up: 2.8, grav: 5, life: .9, side: .45 }); } else fx.bits(t.wp, info.bits, info.leafy ? 26 : 9, { kind: info.bk ?? 0, size: info.leafy ? .24 : .15, up: info.leafy ? 3 : 1.5, spread: info.leafy ? 1 : .3, grav: 1.3, life: 2 });
  if (s >= 0) fx.toss(t.wp, wheel.slot(c, s), c, .85, v => { const L = music.pat.get(c); if (L) wheel.sync(c, L); else if (((music.rec.get(c) || {}).notes || L0).has(s)) wheel.set(c, s, 1); wheel.fl[TRACKS.indexOf(c) * 16 + s] = 1; fx.spark(v, c, 5, { speed: 1, size: .35 }); bearStir(.4); });
  if (!P.gone) { const q = ang(P.phi - S.phi), w = P.info.water ? .2 : .17; if (abs(abs(q) - w) > .06) S.tphi = P.phi - (q < 0 && abs(q) < .34 ? -w : w); else S.tphi = S.phi; S.hold = false; }
}
/*@意味 指：なかまをさわる*/ function hitAnimal(a, x) { S.idle = 0; a.joy = .7; a.wob = .6; const n = ROLE[a.name].lanes.length; a.lane = ((a.lane ?? -1) + 1) % n; TV2.copy(a.p).y += a.e.h * .8; fx.ring(TV2, a.name, 1.2); fx.spark(TV2, a.name, 8, { speed: 1.8, up: 1 });
  if (music.scene === 'finale' || music.scene === 'await' || music.scene === 'fermata') { music.cheer(a.name); a.sing = 1; return; }
  a.sing = 1; const s = music.tap(a.name, a.lane, panX(x)); const from = TV2.clone(); fx.toss(from, wheel.slot(a.name, s), a.name, .8, v => { const P = music.pat.get(a.name); if (P) wheel.sync(a.name, P); fx.spark(v, a.name, 5, { speed: 1, size: .35 }); }); }
let stir = 0; const bearStir = v => { stir = max(stir, v); };
function start() { S.mode = 'walk'; document.body.classList.add('go'); unlock(); if (!music.started) music.start(gt + .06); fx.spark(girl.p.clone().setY(1.2), 'girl', 16, { speed: 2.4 }); girl.joy = .9; const c = [79, 84, 88, 91]; c.forEach((m, i) => music.play('fx', `bell:${m}`, gt + .02 + i * .09, .13)); }
/*@意味 指：せーの・じゃん*/ function cue() { music.cue(); girl.sing = 1; girl.cueT = gt; TV2.copy(girl.p).y += 1.4; fx.ring(TV2, 'girl', 3); fx.spark(TV2, 'girl', 26, { speed: 4, size: .4 }); S.flash = 1; }
function down(id, x, y) {
  unlock(); S.idle = 0; S.touchT = gt; if (!ready) { S.want = 1; return; } if (S.mode === 'title') { start(); ptr.set(id, { x, y, x0: x, y0: y, t: gt, kind: 'none' }); return; }
  const o = { x, y, x0: x, y0: y, t: gt, kind: 'walk', last: null }; ptr.set(id, o); const sc = music.scene;
  if (sc === 'await' || sc === 'fermata') { o.kind = 'sky'; cue(); return; }
  const h = pick(x, y); if (h && h.P) { o.kind = 'play'; o.soft = h.P.gone; o.last = h.P.T[h.i]; hitPlace(h.P, h.i, x); if (h.P.gone && atEdge(x)) { o.kind = 'walk'; walkTo(x); S.hold = true; } return; } if (h && h.a) { o.kind = 'play'; o.last = h.a; hitAnimal(h.a, x); return; }
  if (S.mode === 'walk') { if (h && h.bear) { bearStir(1); music.play('bear', 'snore:0', gt, .12, { rate: 1.25, stop: .3 }); TV2.copy(bear.p).y += 2.4; fx.ring(TV2, 'bear', 1.6); o.kind = 'forest'; return; } /*@意味 指：女の子をさわる*/ if (h && h.girl) { girl.joy = .8; girl.sing = .8; music.play('hum', `hum:${[71, 74, 79][floor(random() * 3)]}:0`, gt, .2, { hand: true }); music.roll(); o.kind = 'girl'; return; } if (touchForest(x, y, o)) { o.kind = 'forest'; return; } walkTo(x, y); S.hold = true; return; }
  o.kind = 'sky'; if (h && h.bear) { hitBear(); return; } if (S.mode === 'encore' && moonHit(x, y)) { dawn(); return; } sky(x, y, 1, o);
}
// 森にふれる：花・木・しげみ・きのこは鳴り、遠くの空はやまびこを返す。true なら歩かない（なぞると、ふれた物が順に鳴る）
function touchForest(x, y, f, slide) { const stay = !atEdge(x); // 画面のはしは、何にふれてもそちらへ歩く
  /*@意味 指：おとの花をさわる*/ { let b = -1, bd = min(W, HH) * .055; const o = {}; for (let i = 0; i < 128; i++) if (flowers.on[i] && abs(ang(flowers.phi[i] - S.camPhi)) < .6) { scr(flowers.head(i, TV3), o); const d = hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = i; } } if (b >= 0) { if (f.last !== b) { f.last = b; ringFlower(b); } return stay; } }
  /*@意味 指：木やきのこをさわる*/ { const o = nature.pick(x, y, S.camPhi, scr, pxAt, cam.position); if (o) { if (f.last === o) return stay; f.last = o; const s = o.s ?? 1, big = clamp(1 - (s - .6) / (o.k === 'tree' ? .8 : 1), 0, 1); music.nature(o.k, big, panX(x)); nature.shake(o, gt, 1); nature.top(o, TV3); const m = music.moodI;
    if (o.k === 'tree') { fx.bits(TV3, [['#9ccb4a', '#c9dd62', '#6fae3c'], ['#ff8a3c', '#ffc24a', '#e8622c'], ['#8fd6e0', '#c9b6ff', '#6fb8d0']][m], 9, { spread: 2.2, up: .3, grav: .5, life: 3.4, size: .19 }); fx.spark(TV3, '#fff0b8', 7, { speed: 1.6, size: .26 }); } else if (o.k === 'bush') { fx.bits(TV3, [['#9ccb4a', '#c9dd62'], ['#ff9a3c', '#ffd24a'], ['#8fd6e0', '#c9b6ff']][m], 7, { spread: .7, up: 1.9, grav: 1.1, life: 1.6, size: .15 }); fx.spark(TV3, '#fff0b8', 4, { speed: 1.2, size: .2 }); } else { fx.ring(TV3, '#ffd9a0', .8, { life: .6 }); fx.spark(TV3, '#ffd9a0', 8, { speed: 1.8, size: .24 }); }
    return o.k !== 'tree' && stay; } }
  if (slide) return null;
  /*@意味 指：遠くの空へよぶ*/ if (y < HH * .3) { const v = worldAt(x, y, 24); music.yodel(1 - y / (HH * .3), panX(x)); girl.sing = 1; girl.joy = .5; TV2.copy(girl.p).y += 1.5; fx.ring(TV2, 'girl', 1.8, { life: 1 }); fx.spark(v, 'girl', 8, { speed: 1.4, size: .4 }); return stay; }
  return false;
}
const atEdge = x => abs(x / W - .5) > .3, TV3 = new Vector3(), L0 = new Map(), laneOf = (k, s) => { const P = music.pat.get(k) || (music.rec.get(k) || {}).notes; return (P && P.get(s)) ?? 0; };
function ringFlower(i) { const k = TRACKS[i >> 4], s = i & 15; if (flowers.st[i * 3 + 2] > .6) return; flowers.hit(k, s); music.voice(k, laneOf(k, s), music.chordAt(music.stepN - 1), 0, gt, .95, 1, null, false, 3); flowers.head(i, TV3); fx.ring(TV3, k, .9); fx.spark(TV3, k, 7, { speed: 1.5, size: .26 }); const a = ani[k]; if (a && a.state === 'follow') a.sing = .8; }
/*@意味 指：くまをさわる*/ function hitBear() { bear.sing = 1; bear.joy = .5; const i = (S.bb = ((S.bb || 0) + 1) % 2); bear.hit = [gt, i]; const q = music.scene === 'finale' ? 0 : 0; music.play('bear', 'drum:' + i, gt + q, .5, { level: 1 }); TV2.copy(bear.p).y += 1.1; fx.ring(TV2, 'bear', 2.6); fx.spark(TV2, 'bear', 12, { speed: 3 }); }
function move(id, x, y) { const o = ptr.get(id); if (!o) return; const dx = x - o.x, dy = y - o.y; o.x = x; o.y = y; S.idle = 0; S.touchT = gt; if (S.mode === 'title') return;
  if (S.mode === 'walk') { const far = hypot(x - o.x0, y - o.y0), road = k => y > HH * k && far > 40;   // 女の子を引っぱる・道へすべらせる → 歩く
    if ((o.kind === 'girl' && far > 24) || (o.kind === 'forest' && road((o.miss || 0) > 5 ? .72 : .84)) || (o.kind === 'play' && o.soft && road(.78) && !(pick(x, y, 1) || L0).P)) { o.kind = 'walk'; S.hold = true; } }
  if (o.kind === 'walk' && S.mode === 'walk') { const h = pick(x, y, 1); if (h && h.P && h.i >= 0 && h.P.T[h.i] !== o.last && hypot(x - o.x0, y - o.y0) > 24) { o.last = h.P.T[h.i]; hitPlace(h.P, h.i, x); if (!h.P.gone) { o.kind = 'play'; return; } } walkTo(x, y); return; }
  if (o.kind === 'forest') { const h = pick(x, y, 1); if (h && h.P && h.i >= 0) { if (h.P.T[h.i] !== o.last) { o.last = h.P.T[h.i]; if (!h.P.gone) o.kind = 'play'; hitPlace(h.P, h.i, x); } o.miss = 0; return; } o.d = (o.d || 0) + hypot(dx, dy); if (o.d > 10) { o.d = 0; o.miss = touchForest(x, y, o, 1) === null ? (o.miss || 0) + 1 : 0; } return; }
  if (o.kind === 'play') { const h = pick(x, y, 1); if (h && h.P && h.i >= 0 && h.P.T[h.i] !== o.last) { o.last = h.P.T[h.i]; hitPlace(h.P, h.i, x); } else if (h && h.a && h.a !== o.last) { o.last = h.a; hitAnimal(h.a, x); } }
  if (o.kind === 'sky') { o.d = (o.d || 0) + hypot(dx, dy); if (o.d > 14) { o.d = 0; sky(x, y, 0, o); } } }
function up(id) { ptr.delete(id); if (![...ptr.values()].some(o => o.kind === 'walk')) S.hold = false; }
/*@意味 指：空をなでる*/ function sky(x, y, big, o) { if (music.scene === 'hush' || music.scene === 'gather') { fx.spark(worldAt(x, y, 12), 'girl', 3, { speed: .5, size: .2 }); return; } const v = worldAt(x, y, 12), h = Object.values(COLOR)[floor(clamp(1 - y / HH, 0, 1) * 7.99)], ok = music.gliss(1 - y / HH, panX(x)); girl.sing = max(girl.sing, .5); girl.aim = [x, y, gt]; if (big) { fx.ring(v, h, 1.5); fx.spark(v, h, 26, { speed: 3.4, size: .34, life: 1.2 }); fx.bits(v, ['#ffb5d6', '#fff2c4', '#bfe8ff'], 8, { kind: 1, up: 1, life: 3, grav: .8 }); } else { fx.spark(v, h, ok ? 6 : 2, { speed: .7, size: .32, life: 1.3 }); } }
/*@意味 指：道をさわる*/ function walkTo(x) { const dphi = (x / W - .5) * 2 * Math.tan(cam.fov * PI / 360) * cam.aspect * 10.6 / R; let t = S.camPhi + dphi; if (abs(ang(t - S.phi)) < .03) return; S.tphi = S.phi + ang(t - S.phi); }
const mouse = e => { if (e.pointerType === 'mouse' && e.buttons === 0 && e.type === 'pointermove') return; const x = e.clientX, y = e.clientY; if (e.type === 'pointerdown') { cv.setPointerCapture && (() => { try { cv.setPointerCapture(e.pointerId); } catch { } })(); down(e.pointerId, x, y); } else if (e.type === 'pointermove') move(e.pointerId, x, y); else up(e.pointerId); e.preventDefault(); };
for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) cv.addEventListener(k, mouse, { passive: false }); for (const k of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(k, e => { if (k === 'touchend') unlock(); e.preventDefault(); }, { passive: false }); for (const k of ['pointerup', 'click', 'keydown']) addEventListener(k, unlock); document.addEventListener('visibilitychange', () => { if (!document.hidden) { unlock(); lastR = 0; } ptr.clear(); S.hold = false; if (document.hidden && ctx && !MANUAL) ctx.suspend(); });

// ── 音楽の出来事 → 絵
function on(e) {
  const a = ani[e.track];
  switch (e.type) {
    case 'note': if (a && (a.state === 'follow' || a.state === 'seat' || a.state === 'leap')) { a.sing = max(a.sing, e.solo ? 1 : .8); a.dirty = 1; TV2.copy(a.p).y += a.e.h * .95; if (random() < .8) fx.spark(TV2, e.track, e.solo || e.fill ? 6 : 2, { speed: e.solo ? 1.8 : .7, up: .9, size: .24, life: .7 }); } if (e.s !== undefined) { wheel.hit(e.track, e.s); flowers && flowers.hit(e.track, e.s); } dream && dream.hit(e.track); break;
    case 'flower': { flowers.hit(e.track, e.s); if (a) a.sing = max(a.sing, .7); flowers.head(TRACKS.indexOf(e.track) * 16 + e.s, TV2); fx.ring(TV2, e.track, .8, { life: .7 }); fx.spark(TV2, e.track, 6, { speed: 1.2, up: .8, size: .26 }); break; }
    /*@意味 やまびこ*/ case 'echo': { const v = at(S.camPhi + PI + (e.pan > 0 ? .5 : -.5) * (1 - e.i * .12), 17 + e.i * 6, 11.4 + e.i * .8); for (let i = 0; i < 2; i++) fx.ring(v, 'girl', 6.5 - e.i * .8, { delay: i * .2, life: 1.5, a: 1 - e.i * .2 }); fx.spark(v, 'girl', 10 - e.i * 3, { speed: 1.4, size: .5 }); break; }
    /*@意味 地面の足音*/ case 'step': if (e.g === 2) fx.bits(TV2.copy(girl.p).setY(girl.p.y + .08), ['#e8562c', '#ff9a30', '#ffcf45'], 4, { kind: 1, up: 1.5, side: .6, size: .16, life: 1.1, grav: 1.6 }); else if (e.g === 1) { world.ripple(girl.p.x + cos(S.phi) * .4, girl.p.z - sin(S.phi) * .4 - .9, .6); } break;
    /*@意味 呼び声の輪*/ case 'call': { const P = places[e.track]; if (!P || P.gone) break; const w = P.world(0, 1.9, .6); for (let i = 0; i < 3; i++) fx.ring(w, e.track, 1.25 + i * .35, { delay: i * .24, life: 1.25, a: .8, thin: 1 }); P.T.forEach((t, i) => setTimeoutG(i * .12, () => { if (t.hit > .6) { t.hit = .12; t.glow = .8; fx.spark(t.wp, e.track, 2, { speed: .5, size: .3 }); } })); ani[e.track].pt = max(ani[e.track].pt || 0, .55); break; }
    case 'join': join(e); break;
    /*@意味 鼻ちょうちん*/ case 'snore': bear.sn = [e.t, e.k]; break;
    /*@意味 しずけさ*/ case 'hush': nature && nature.settle(); S.mode = 'hush'; S.sec = 'hush'; S.A0 = nearestA(S.camPhi); S.tkT = 4; S.hold = false; S.tphi = S.phi; for (const k in ani) ani[k].joy = 0; wheelMode(1); break;
    case 'wake': bear.sleep = false; bear.wokeT = gt; stir = 1; TV2.copy(bear.e.bubble.getWorldPosition(new Vector3())); fx.spark(TV2, '#bfeaff', 22, { speed: 2.6, size: .22 }); fx.ring(TV2, '#dff6ff', 1.2); bear.e.bubble.visible = false; break;
    case 'gather': S.sec = 'gather'; S.stageT = gt; ORDER.forEach((k, i) => run(ani[k], seat(k), .1 + i * .28, 4.2)); run(girl, seat('girl'), .2, 4.6); stageG.rotation.y = S.A0; break;
    case 'await': S.mode = 'stage'; S.sec = 'await'; S.awaitT = gt; break;
    case 'finale': S.mode = 'stage'; S.tkT = 5; break;
    case 'section': S.sec = e.name; S.secT = gt; if (e.name === 'C') { S.flash = 1; petals(60); for (const k in ani) ani[k].joy = 1.2; girl.joy = 1.2; } if (e.name === 'A') petals(20); break;
    case 'solo': S.solo = e.track; if (ani[e.track]) ani[e.track].joy = .5; break;
    case 'drum': { const i = e.i; bear.hit = [gt, i === 2 ? (S.rr = 1 - (S.rr || 0)) : i]; bear.sing = max(bear.sing, i === 0 ? .8 : .4); if (i === 0) { S.kick = 1; world.stumpU.uHit.value = 1; TV2.copy(bear.p); TV2.y = TOP + .06; fx.ring(TV2, 'bear', 4.4, { flat: 1, life: .8, a: .6 }); } break; }
    case 'bar': if (S.sec === 'C' || S.sec === 'end') burst(); break;
    case 'lead': if (S.mode === 'stage') { const u = (e.m - 64) / 20, v = new Vector3(lerp(-4.5, 4.5, random()), TOP + 3.2 + u * 2.6, -1.5).applyAxisAngle(UP, S.A0); fx.spark(v, '#ffe29a', 3, { speed: .5, size: .3, life: 1.1, grav: -.3 }); } break;
    case 'clap': world.clapU.uClap.value = max(world.clapU.uClap.value, e.v ?? 1); if (!e.v) for (const k in ani) if (random() < .5) ani[k].wob = .3; break;
    case 'fermata': S.sec = 'fermata'; S.awaitT = gt; break;
    case 'finish': S.sec = 'end'; S.flash = 1.4; S.secT = gt; petals(90); for (let i = 0; i < 6; i++) setTimeoutG(i * .22, burst); for (const k in ani) ani[k].joy = 5; girl.joy = 5; bear.joy = 5; break;
    case 'after': encore(); break;
  }
}
const UP = new Vector3(0, 1, 0), later = []; const setTimeoutG = (d, f) => later.push([gt + d, f]);
const nearestA = p => { let b = 0, d = 9; PHI.forEach(q => { const e = abs(ang(q - p)); if (e < d) { d = e; b = q; } }); return b; };
function join(e) { const a = ani[e.track], P = places[e.track]; P.gone = true; S.n = e.n; S.tkT = [.1, .62, 1, 1.4, 1.8, 2.15, 2.5, 2.85, 3.15][e.n]; wheel.sync(e.track, music.pat.get(e.track)); a.sleep = false; a.joy = 2.6; a.state = 'leap'; a.lt = 0; a.from = a.p.clone(); follow.push(a); a.slot = follow.length - 1; a.lane = -1; TV2.copy(a.p).y += .6; fx.ring(TV2, e.track, 3.2, { life: 1.1 }); fx.spark(TV2, e.track, 34, { speed: 4, size: .4, life: 1.2 }); fx.bits(TV2, P.info.bits, 22, { kind: P.info.bk ?? 0, up: 3, size: .2, life: 2.4, spread: .6 }); girl.joy = 1.6; for (const f of follow) f.joy = max(f.joy, 1); bearStir(1); S.focus = 0; }
function run(a, to, delay, dur) { a.state = 'run'; a.rt = -delay; a.rd = dur; a.from = a.p.clone(); a.to = to; }
/*@意味 花びらと光の花*/ function petals(n) { for (let i = 0; i < n; i++) { const v = new Vector3((random() - .5) * 13, TOP + 4 + random() * 4, (random() - .3) * 7).applyAxisAngle(UP, S.A0); fx.bits(v, ['#ffb5d6', '#ffe0ee', '#fff2c4', '#ffd98a', '#c4ecff'], 1, { kind: 1, size: .16, up: -.1, life: 5.5, grav: .75, delay: 1.5, side: .5 }); } }
function burst() { const v = new Vector3((random() - .5) * 13, TOP + 5.5 + random() * 3.2, -5 - random() * 4).applyAxisAngle(UP, S.A0), c = Object.values(COLOR)[floor(random() * 9)]; fx.spark(v, c, 44, { speed: 5.4, size: .5, life: 1.5, grav: 1 }); fx.spark(v, '#fff3c8', 14, { speed: 2.4, size: .4, life: 1.1 }); fx.ring(v, c, 2.6, { life: .7 }); }
let wm = 0; const wheelMode = v => { wm = v; };
function encore() { S.mode = 'encore'; S.sec = 'encore'; S.encT = gt; music.encore(gt + .1); const P = [...music.pat].map(([k, p]) => [k, [...p]]); store.songs.push({ m: music.moodI, p: P }); store.songs = store.songs.slice(-6); store.rounds = (store.rounds || 0) + 1; save(); addStar(store.songs[store.songs.length - 1], true); }
/*@意味 月*/ const moonV = new Vector3(), moonHit = (x, y) => { const o = scr(moonV); return o.z < 1 && hypot(o.x - x, o.y - y) < HH * .3 && gt - S.encT > 2; };
/*@意味 指：月をさわる*/ function dawn() { if (S.mode !== 'encore') return; S.mode = 'dawn'; S.dawnT = gt; S.tkT = 6; girl.joy = 1; music.play('fx', 'swell', gt, .08); [72, 76, 79, 84, 88, 91].forEach((m, i) => music.play('fx', `bell:${m}`, gt + i * .16, .12)); fx.spark(worldAt(W / 2, HH * .3, 13), '#ffe6a0', 40, { speed: 4, size: .4 }); }
function newRound() { S.round++; music.reset((store.rounds || S.round) % MOODS.length); for (const [k] of [...ani_()]) { wheel.sync(k, new Map()); } follow.length = 0; flowers.clear(); for (const k of ORDER) { const a = ani[k]; places[k].gone = false; fx.spark(a.p.clone().setY(a.p.y + .5), k, 14, { speed: 2.4 }); hideAt(a); a.vis = .01; } S.n = 0; S.tk = S.tkT = 0; S.tkT = .1; S.mode = 'walk'; S.sec = ''; S.phi = S.tphi = S.A0 - .36; S.camPhi = S.A0; S.base = min(.5, S.round * .2); bear.sleep = true; bear.e.bubble.visible = true; girl.state = 'walk'; wheelMode(0); S.solo = null; }
const places_leaf = () => PHI[ORDER.indexOf('leaf')];
const ani_ = () => Object.entries(ani);
/*@意味 空に残る曲*/ // ── 空に残る曲（ちいさな輪の星）
const stars = []; function addStar(song, fresh) { if (!wheel) return; const w = new Wheel(scene); w.m.scale.setScalar(.001); for (const [k, P] of song.p) w.sync(k, new Map(P)); const i = stars.length % 6; stars.push({ w, i, t: fresh ? 0 : 1, song }); if (stars.length > 6) { const o = stars.shift(); scene.remove(o.w.m); } }

// ── 1コマ
const C = { phi: S.camPhi, r: 27.5, y: 4.4, lx: 0, ly: 2.45, lz: 0, x: 0 }; let ready2 = false;
function camera(dt) {
  let t = { r: 27.5, y: 4.6, lx: 0, ly: 1.45, lz: 0, x: 0, k: 1.7 }, phi = S.camPhi; const T = gt - (S.secT || 0);
  if (S.mode === 'title') { t.y = 4.2; t.ly = 2.15; t.r = 27.2; }
  else if (S.mode === 'walk') { const f = S.focus; t.r = 27.5 - 2.2 * f; t.y = 4.6 - .25 * f; t.ly = 1.45 - .75 * f; t.k = 2; }
  else { phi = S.A0 + .035 * sin(gt * .21); t.r = 15; t.y = 4.7; t.ly = 4.15; t.k = 1.25;
    if (S.sec === 'hush') { t.r = 10.5; t.y = 4.1; t.ly = 3.6; t.k = .9; } if (S.sec === 'gather') { t.r = 15.5; t.y = 5; t.ly = 3.9; t.k = .8; }
    if (S.sec === 'drum') { t.r = 9.6; t.y = 3.9; t.ly = 3.75; t.k = 2.2; } if (S.sec === 'A') { phi = S.A0 + .16 * sin(T * .24); t.r = 14.6 - .4 * sin(T * .3); }
    if (S.sec === 'B') { const q = S.solo && SEAT[S.solo]; if (q) { t.r = 11.4; t.y = 4.2; t.x = q[0] * .42; t.lx = q[0] * .6; t.ly = 3.35; t.k = 2.6; } }
    if (S.sec === 'C') { phi = S.A0 + .2 * sin(T * .27); t.r = 16.2 + .8 * sin(T * .2); t.y = 5.3; t.ly = 4.7; t.k = 1.2; } if (S.sec === 'roll' || S.sec === 'fermata') { t.r = 11.4; t.y = 3.9; t.ly = 3.3; t.k = 1.6; } if (S.sec === 'end') { t.r = 16.6; t.y = 5.2; t.ly = 4.9; t.k = 3; }
    if (S.mode === 'dawn') { const u = ss(1.5, 6, gt - S.dawnT); t.r = lerp(15.5, 27.5, u); t.y = 4.7; t.ly = lerp(4.6, 1.5, u); } }
  C.phi += ang(phi - C.phi) * (1 - exp(-dt * (S.mode === 'walk' || S.mode === 'title' ? 60 : 1.6))); for (const k of ['r', 'y', 'lx', 'ly', 'lz', 'x']) C[k] = damp(C[k], t[k], t.k, dt);
  const c = cos(C.phi), s = sin(C.phi), pt = 1.06 - .06 * S.flash; cam.position.set(s * C.r + c * C.x, C.y + .05 * sin(gt * .5), c * C.r - s * C.x); cam.lookAt(c * C.lx + s * C.lz, C.ly - .05 * S.kick, -s * C.lx + c * C.lz); cam.updateMatrixWorld();
}
S.kick = 0;
function update(dt) {
  tickClock(dt); if (music) { music.tick(); for (const e of music.drain(gt - LAT())) on(e); } for (let i = later.length - 1; i >= 0; i--) if (later[i][0] <= gt) later.splice(i, 1)[0][1]();
  const b = beatNow(), playing = S.n > 0 || S.mode === 'stage', quiet = S.sec === 'hush', groove = quiet ? 0 : clamp(.25 + S.n * .11, 0, 1); S.idle += dt; S.kick *= exp(-dt * 6); S.flash *= exp(-dt * 2.2);
  U.uT.value = gt; U.uBeat.value = b % 64; U.uPulse.value = damp(U.uPulse.value, quiet ? 0 : clamp(S.n / 6, .12, 1.25), 2, dt); U.uSway.value = damp(U.uSway.value, quiet ? .05 : 1, 2, dt);
  S.tk = damp(S.tk, S.tkT, S.mode === 'dawn' ? .75 : .8, dt); world.time(S.tk); U.uBloom.value = damp(U.uBloom.value, clamp(S.base + .1 + S.n / 8, 0, 1.1), 1.2, dt); world.stumpU.uHit.value *= exp(-dt * 2.6);
  if (music) music.brook(S.mode === 'walk' ? exp(-((ang(PHI[4] - S.camPhi) / .33) ** 2)) : 0);
  // 歩く（スキップのはねは音楽の拍に合わせる）
  if (S.mode === 'walk' || S.mode === 'title') {
    const d = ang(S.tphi - S.phi), go = abs(d) > .012; if (go) { S.dir = d > 0 ? 1 : -1; } if (S.hold) for (const o of ptr.values()) if (o.kind === 'walk') walkTo(o.x);
    S.spd = damp(S.spd, go ? min(.2, abs(d) * 2.2) : 0, 7, dt); S.phi += clamp(d, -S.spd * dt, S.spd * dt); S.sdir = damp(S.sdir, S.dir, 2.4, dt); if (music) { music.walking = S.spd > .05; music.ground = abs(ang(S.phi - PHI[4])) < .105 ? 1 : abs(ang(S.phi - places_leaf())) < .2 ? 2 : 0; }
    if (flowers && S.mode === 'walk') { if (S.phi0 !== undefined) for (const i of flowers.passed(S.phi0, S.phi)) music.bloom(TRACKS[i >> 4], laneOf(TRACKS[i >> 4], i & 15), i & 15); S.phi0 = S.phi; }
    girl.mv = damp(girl.mv, S.spd > .04 ? 1 : 0, 8, dt); girl.p.copy(pol(S.phi, R)); girl.face(S.phi + (girl.mv > .3 ? S.dir * 1.12 : S.mode === 'walk' && S.near && S.nd < .4 ? (ang(S.near.phi - S.phi) > 0 ? .42 : -.42) : S.dir * .3), 8, dt);
    let nr = null, nd = 9; for (const k of ORDER) { const P = places[k]; if (!P || P.gone) continue; const q = abs(ang(P.phi - S.phi)); if (q < nd) { nd = q; nr = P; } } S.near = nr; S.nd = nd; const at_ = nr && nd < .4 && S.mode === 'walk'; S.focus = damp(S.focus, at_ ? (gt - nr.hot < 6 ? 1 : .35) : 0, 2.2, dt);
    girl.lookY = at_ && girl.mv < .4 ? ang(nr.phi - S.phi) * 2.2 - S.dir * .1 : girl.mv < .4 && S.mode === 'title' ? -.1 : 0;
    const tgt = S.mode === 'title' ? PHI[0] - .03 : at_ ? S.phi + ang(nr.phi - S.phi) * .88 : S.phi + S.sdir * .1; S.camPhi += ang(tgt - S.camPhi) * (1 - exp(-dt * 1.9));
    // しばらくさわらなければ、女の子が自分から次の音へ歩きだす
    if (S.mode === 'walk' && nr && nd > .3 && S.idle > 4.5 && !S.hold && !go) S.tphi = S.phi + ang(nr.phi - S.phi) * (1 - .17 / nd);
    /*@意味 道しるべの光*/ // 道しるべ：いちばん近い音へ、光が拍に合わせて跳ねていく
    if (S.mode === 'walk' && nr && !at_ && floor(b) !== S.gb && (S.idle > 2.5 || S.n < 1)) { S.gb = floor(b); const dr = ang(nr.phi - S.phi) > 0 ? 1 : -1, k = S.gb % 4; const v = pol(S.phi + dr * (.09 + k * .055), R - .3); v.y += .5 + .25 * (k % 2); fx.spark(v, nr.track, 5, { speed: .5, size: .4, up: .5 }); fx.ring(v, nr.track, .5, { life: .6 }); }
    if (S.mode === 'walk' && at_ && S.idle > 3 && floor(b) !== S.gb) { S.gb = floor(b); const t = nr.T[S.gb % nr.T.length]; t.hit = min(t.hit, .1); fx.ring(t.wp, nr.track, .95, { life: .8, a: .9 }); fx.spark(t.wp, nr.track, 2, { speed: .5 }); }
  }
  // 動物
  const stageOn = S.mode === 'stage' || S.mode === 'encore';
  for (const k in ani) { const a = ani[k], P = places[k];
    if (a.state === 'hide') { const rec = music && music.rec.has(k); a.pt = rec ? 1 : max(0, (a.pt || 0) - dt * .45); a.peek = damp(a.peek, rec ? 1 : a.pt > .05 ? .6 : .16 + .08 * sin(gt * 1.1 + a.seed), 7, dt); a.p.copy(a.hp); a.p.y += P.info.up * a.peek; a.yaw = P.phi; a.lookY = ang(Math.atan2(girl.p.x - a.p.x, girl.p.z - a.p.z) - a.yaw); a.vis = damp(a.vis, 1, 3, dt); a.pose(b, dt, rec ? .9 : .15); }
    else if (a.state === 'leap') { a.lt += dt; const u = min(1, a.lt / 1.15), s = slotPos(a); a.p.lerpVectors(a.from, s, ss(0, 1, u)); a.p.y = lerp(a.from.y, s.y, u) + sin(PI * u) * 2.3; a.yaw = P.phi + u * u * 6.283; a.air = .2; a.mv = 0; a.pose(b, dt, .4); if (u >= 1) { a.air = 0; a.state = 'follow'; a.yaw = P.phi; TV2.copy(a.p); fx.ring(TV2.setY(a.p.y + .06), k, 1.6, { flat: 1 }); fx.bits(a.p, ['#cfe89a', '#a9d66a', '#e8d7a8'], 6, { up: 1.6, size: .1 }); } }
    else if (a.state === 'follow') { const s = slotPos(a), dx = s.x - a.p.x, dz = s.z - a.p.z, d = hypot(dx, dz), v = min(d * 3.2, 5.2); if (d > .001) { a.p.x += dx / d * min(d, v * dt); a.p.z += dz / d * min(d, v * dt); } a.p.y = damp(a.p.y, max(s.y, walkY(Math.atan2(a.p.x, a.p.z), hypot(a.p.x, a.p.z))), 14, dt); a.mv = damp(a.mv, v > .7 ? 1 : 0, 7, dt); a.face(a.mv > .4 ? Math.atan2(dx, dz) : S.camPhi - clamp(ang(Math.atan2(a.p.x, a.p.z) - S.camPhi) * 2.2, -.6, .6), 7, dt); a.lookY = a.mv > .4 ? 0 : clamp(ang(Math.atan2(girl.p.x - a.p.x, girl.p.z - a.p.z) - a.yaw) * .5, -.6, .6); a.pose(b + a.slot * .0, dt, groove); }
    else if (a.state === 'run') { a.rt += dt; const u = clamp(a.rt / a.rd, 0, 1); a.p.lerpVectors(a.from, a.to, ss(0, 1, u)); a.p.y = lerp(max(H(a.p.x, a.p.z), -.1), a.to.y, ss(.8, 1, u)) + (a.to.y > 1.7 ? sin(PI * ss(.75, 1, u)) * .8 : 0); a.mv = u > 0 && u < 1 ? 1 : 0; a.face(u < 1 ? Math.atan2(a.to.x - a.from.x, a.to.z - a.from.z) : S.A0, 6, dt); a.pose(b, dt, .3); if (u >= 1) { a.state = 'seat'; a.p.copy(a.to); a.wob = .5; } }
    else if (a.state === 'seat') { a.mv = 0; const tc = Math.atan2(cam.position.x - a.p.x, cam.position.z - a.p.z); const wait = S.sec === 'await' || S.sec === 'fermata' || S.sec === 'roll'; a.face(wait ? tc : S.A0 - SEAT[k][0] * .1 + .25 * sin(b * PI / 4 + a.seed) * groove, 4, dt); a.lookY = S.sec === 'B' && S.solo && S.solo !== k ? clamp(ang(Math.atan2(ani[S.solo].p.x - a.p.x, ani[S.solo].p.z - a.p.z) - a.yaw), -.8, .8) : 0; const hot = S.sec === 'C' ? 1.5 : S.sec === 'B' && S.solo === k ? 1.7 : 1; a.air = S.sec === 'C' || S.sec === 'end' ? .22 * abs(sin(PI * b)) : 0; a.sc = damp(a.sc, (S.sec === 'B' && S.solo === k ? 1.42 : 1.16), 5, dt); a.pose(b, dt, wait ? .12 : groove * hot); }
  }
  // 女の子（森の奥では指揮者になる）
  if (S.mode !== 'walk' && S.mode !== 'title' && girl.state === 'run') { girl.rt += dt; const u = clamp(girl.rt / girl.rd, 0, 1); girl.p.lerpVectors(girl.from, girl.to, ss(0, 1, u)); girl.p.y = max(H(girl.p.x, girl.p.z), 0); girl.mv = u < 1 && u > 0 ? 1 : 0; girl.face(u < 1 ? S.A0 + PI * .85 : S.A0, 5, dt); if (u >= 1) girl.state = 'seat'; }
  if (girl.state === 'seat') { girl.mv = 0; const cueing = S.sec === 'await' || S.sec === 'fermata' || S.sec === 'roll' || S.sec === 'end' || S.mode === 'encore'; girl.face(S.A0 + (cueing ? .12 : PI * .78 + .35 * sin(b * PI / 8)), 4.5, dt); girl.air = S.sec === 'C' ? .16 * abs(sin(PI * b)) : 0; }
  girl.pose(b, dt, quiet ? .05 : max(.35, groove * .8)); { const A = girl.e.parts.arm[1], L = girl.e.parts.arm[0], w = girl.e.wand, on_ = girl.state === 'seat', cu = S.sec === 'await' || S.sec === 'fermata'; if (on_) { const k = cu ? 0 : 1, h = cu ? 2.5 + .06 * sin(gt * 3) : 1.5 + .85 * cos(PI * b); A.rotation.z = damp(A.rotation.z, h + girl.sing * .6, 18, dt); A.rotation.x = -.35 + k * .4 * sin(PI * b); L.rotation.z = -(cu ? .5 : 1.2 + .6 * cos(PI * b + 1)) - girl.sing * .5; } w.rotation.x = on_ ? .2 : 1.1; const g = cu ? .075 + .03 * sin(gt * 6) : .045 + .03 * girl.sing; girl.e.tip.scale.setScalar(g); if ((cu || girl.sing > .3) && random() < dt * 22) { fx.spark(girl.e.tip.getWorldPosition(TV2), 'girl', 1, { speed: .5, size: .34 }); } if (cu && floor(b) !== S.gb) { S.gb = floor(b); fx.ring(girl.e.tip.getWorldPosition(TV2), 'girl', 1.5 + (S.gb % 2) * .5, { life: 1 }); } }
  bearUp(b, dt, groove, stageOn);
  /*@意味 ひらく森*/ // 森がひらく／もどる
  { const t = S.mode === 'walk' || S.mode === 'title' || (S.mode === 'dawn' && gt - S.dawnT > 4) ? 0 : 1; S.part = clamp((S.part || 0) + (t ? dt / .95 : -dt / 1.1), 0, 1); if (S.part !== S.partO) { S.partO = S.part; const u = ss(0, 1, S.part); world.part(S.A0, u); for (const k of ORDER) { const P = places[k]; if (P && abs(ang(P.phi - S.A0)) < .68) { P.g.visible = u < .995; P.g.scale.setScalar(max(.001, 1 - u)); } } } }
  // 音の輪・月・灯り
  const wk = S.wk = damp(S.wk || 0, wm, .9, dt), a0 = S.mode === 'walk' || S.mode === 'title' ? S.camPhi : C.phi; wheel.u.uA.value = damp(wheel.u.uA.value, S.mode === 'title' ? 0 : quiet ? .25 : .85 + .1 * S.kick, 1.6, dt); wheel.u.uB.value = lerp(.12 + .24 * min(1, S.n / 3), .10, wk); wheel.u.uR.value.set(lerp(.44, .70, wk), lerp(.075, .041, wk)); wheel.m.rotation.set(0, a0, 0); const wz = lerp(0, -3.2, wk); wheel.m.position.set(sin(a0) * wz, lerp(7.15, 6.1, wk), cos(a0) * wz); wheel.m.scale.setScalar(lerp(2.5, 4.7, wk) * (1 + .02 * S.kick)); wheel.m.updateMatrixWorld(); wheel.update(dt, music && music.started ? music.pos(gt - LAT()) : gt * 1.8);
  const mu = S.mode === 'dawn' ? 1 - ss(0, 3.5, gt - S.dawnT) : S.sec === 'gather' || stageOn ? 1 : 0; U.uMoon.value = damp(U.uMoon.value, mu, .8, dt); moonV.set(-sin(C.phi) * 3.2, 6.1 - (1 - U.uMoon.value) * 5, -cos(C.phi) * 3.2); world.moonU.uMD.value.copy(moonV).sub(cam.position).normalize(); if (S.mode === 'encore' && gt - S.encT > 6 && floor(b / 8) !== S.mb) { S.mb = floor(b / 8); fx.ring(moonV, '#ffe9b0', 5.2, { life: 2.2, a: .5 }); }
  S.stage = damp(S.stage, S.sec === 'gather' || S.sec === 'await' ? .7 : stageOn || S.sec === 'end' ? 1.45 : 0, 1.1, dt); U.uStage.value.set(sin(S.A0) * 7.4, TOP + 4.6, cos(S.A0) * 7.4, S.stage * 1.45 * (1 + .28 * S.kick + .5 * S.flash)); lampU.value = damp(lampU.value, S.sec === 'gather' || stageOn || S.mode === 'stage' ? 1.7 : 0, .7, dt); if (stageG) stageG.visible = lampU.value > .02;
  if ((S.sec === 'C' || S.sec === 'end') && random() < dt * 9) petals(1); if (S.mode === 'encore' && gt - S.encT > 70 && S.idle > 30) dawn(); if (S.mode === 'dawn' && gt - S.dawnT > 5.2) newRound();
  stars.forEach((s, i) => { s.t = min(1, s.t + dt * .35); const a = a0 + [-.52, .5, -.95, .9, -.3, .3][s.i], v = s.w.m, u = ss(0, 1, s.t), y = 9.6 + [0, .7, .2, .4, 2.3, 2.6][s.i]; v.position.set(sin(a + PI) * lerp(3, 19, u), lerp(6, y, u), cos(a + PI) * lerp(3, 19, u)); v.rotation.set(0, a0, 0); v.scale.setScalar(lerp(4.7, 1.25, u) * (s.on ? 1.15 : 1)); s.w.u.uA.value = .5 + .4 * U.uStar.value; s.w.update(dt, music && music.started ? music.pos(gt) : gt * 1.8); });
  if (flowers) { flowers.m.visible = S.mode === 'walk' || S.mode === 'title' || S.mode === 'hush'; if (flowers.m.visible) flowers.update(dt, wheel, laneOf, S.camPhi); nature.update(gt); dream.update(dt, music.order, music.started ? music.pos(gt) / 16 : 0); moodTint(S.mode === 'dawn' ? (store.rounds || 0) % MOODS.length : music.moodI, 1 - exp(-dt * .9)); world.clapU.uClap.value *= exp(-dt * 7); }
  for (const k of ORDER) if (places[k]) places[k].update(dt, b, U.uPulse.value);
  if (random() < dt * .8 && S.mode !== 'stage') { const v = at(S.camPhi + (random() - .5) * .8, 10 + random() * 7, 6.5); fx.bits(v, ['#9ccb4a', '#c9dd62', '#e9d56a'], 1, { life: 7, up: -.1, grav: .55, size: .16 }); }
  fx.uF.uC.value.set(sin(S.camPhi) * 11, stageOn ? 1.4 : 0, cos(S.camPhi) * 11); fx.update(dt); camera(dt); world.follow(C.phi, at(C.phi, S.mode === 'walk' || S.mode === 'title' ? 13.5 : 3));
}
// 仲間の立ち位置：歩くときは列、音の場所では左右に広がっていっしょにのぞきこむ
const LOOKON = [[-.255, 16.5], [.195, 16.9], [.255, 16.2], [-.235, 15.5], [.185, 15.7], [.285, 17.15], [-.315, 17.0], [.315, 15.5]];
function slotPos(a) { const N = S.near; if (S.mode === 'walk' && N && S.nd < .27 && S.spd < .05) { const sg = ang(N.phi - S.phi) >= 0 ? 1 : -1, [o, r] = LOOKON[a.slot % 8]; return pol(N.phi + sg * o, r); }
  const i = a.slot, row = i >> 1, col = i & 1; return pol(S.phi - S.sdir * (.085 + row * .066 + col * .022), R + (col ? .62 : -.72) - (1 - abs(S.sdir)) * (row * .25 + .2)); }
function bearUp(b, dt, groove, on_) {
  const e = bear.e, A = e.parts.arm; bear.face(S.mode === 'walk' || S.mode === 'title' ? S.camPhi + .2 : C.phi, 1.2, dt); stir *= exp(-dt * 2.2); const nodT = bear.sleep ? .34 : 0; bear.nod = damp(bear.nod || 0, nodT, 3, dt); const g = bear.sleep ? 0 : groove * .8; bear.lookY = !bear.sleep && S.sec === 'B' && S.solo ? clamp(SEAT[S.solo][0] * .18, -.5, .5) : 0; bear.pose(b, dt, g); e.q.position.y = min(e.q.position.y, .14);
  if (bear.sleep) { const [t0, k] = bear.sn || [gt - 1, 0], u = clamp((gt - t0) / 1.9, 0, 1), br = k ? 1 - ss(0, 1, u) : ss(0, 1, u); e.q.scale.set(1 + br * .035, 1 + br * .045, 1 + br * .05); e.head.rotation.x = .34 - br * .1; e.head.rotation.z = .12 + stir * .12 * sin(gt * 22); const bs = (k ? .1 + .3 * ss(0, .9, u) : .4 - .28 * ss(0, .6, u)) * (1 + S.n * .1) * (1 + .12 * stir * sin(gt * 30)); e.bubble.scale.setScalar(bs); e.bubble.position.set(.2, -.2 - bs * .1, .66 + bs * .8); e.bubble.visible = true; A.forEach(a => { a.rotation.z = a.userData.s * .1; a.rotation.x = -.25; }); }
  else { const w = gt - (bear.wokeT || 0); if (w < 3.4 && S.sec === 'hush') { const y = ss(.3, 1.2, w) * (1 - ss(2.2, 3.2, w)); e.head.rotation.x = -.35 * y; e.head.open.visible = y > .1; e.head.smile.visible = y <= .1; e.head.open.scale.y = .1 + .2 * y; A.forEach(a => { a.rotation.z = a.userData.s * (.1 + 2.4 * y); }); e.head.eyes.forEach(q => q.scale.y = q.userData.s * (y > .2 ? .13 : 1)); }
    else if (on_ || S.sec === 'gather') { const h = bear.hit; A.forEach((a, i) => { const hit = h && h[1] === i ? exp(-(gt - h[0]) * 7) : 0, rdy = S.sec === 'gather' || S.mode === 'encore' ? .5 : 1; a.rotation.x = lerp(-.3, -1.35, rdy) + hit * .95; a.rotation.z = a.userData.s * (lerp(.1, .28, rdy) - hit * .75); if (bear.joy > .1 && S.sec === 'end') { a.rotation.z = a.userData.s * (2.3 + .3 * sin(gt * 12)); a.rotation.x = -.2; } }); const hh = h ? exp(-(gt - h[0]) * 9) : 0; e.q.scale.x += hh * .05; e.q.scale.z += hh * .06; e.q.scale.y -= hh * .05; } }
}

// ── 進行役
let lastR = 0, slow = 0, frames = 0, ji = 0, acc = 0, first = 0; const T0 = performance.now(); const perf = { boot: 0, ready: 0 };
function work(budget) { const t = performance.now(); while (ji < jobs.length && performance.now() - t < budget) jobs[ji++](); if (ji === jobs.length && !ready) { ready = true; perf.ready = performance.now(); store.songs.forEach(s => addStar(s)); document.body.classList.add('ready'); warm = music.warmList(); if (S.want) down(-1, W / 2, HH / 2); } else if (warm && warm.length) { while (warm.length && performance.now() - t < budget * .5) music.buf(warm.shift()); } }
function render() { rd.render(scene, cam); if (!first) { first = 1; perf.boot = performance.now(); document.body.classList.add('drawn'); } }
function loop(t) {
  requestAnimationFrame(loop); const dt = lastR ? min(.05, (t - lastR) / 1000) : .016; if (lastR && !document.hidden) { acc += t - lastR; if (++frames === 45) { const ms = acc / 45; frames = acc = 0; if (ready && (!warm || !warm.length)) { if (ms > 21) { if (++slow >= 2) { slow = 0; if (dpr > 1.05) { dpr = max(1, dpr * .84); size(); } else S.half = 1; } } else slow = 0; } perf.ms = ms; } } lastR = t;
  update(dt); if (S.half) { rd.shadowMap.autoUpdate = false; rd.shadowMap.needsUpdate = (S.hf = !S.hf); } render(); work(ready ? 5 : 14);
}
const api = window.__game = { S, perf, state: () => ({ mode: S.mode, sec: S.sec, n: S.n, scene: music && music.scene, t: gt, phi: S.phi, order: music ? [...music.order] : [], pats: music ? [...music.pat].map(([k, p]) => [k, [...p]]) : [], lift: music && music.lift, near: S.near && S.near.track, round: S.round, mood: music && music.moodI, songs: store.songs.length, beads: wheel.on.reduce((a, x) => a + (x ? 1 : 0), 0), calls: rd.info.render.calls, tris: rd.info.render.triangles, dpr, ctx: ctx && ctx.state }),
  step(sec, dt = 1 / 30) { for (let i = 0, n = Math.round(sec / dt); i < n; i++) update(dt); return gt; }, draw() { render(); }, finishLoad() { while (!ready) work(1e9); }, down, move, up, targets: k => places[k].T.map(t => scr(t.wp)), animal: k => scr(ani[k].p.clone().setY(ani[k].p.y + .55)), moon: () => scr(moonV), bearXY: () => scr(bear.p.clone().setY(bear.p.y + 1.5)), goto(k) { S.phi = S.tphi = PHI[ORDER.indexOf(k)] - .17; S.camPhi = PHI[ORDER.indexOf(k)] - .05; follow.forEach(a => a.p.copy(slotPos(a))); }, get music() { return music; }, get ani() { return ani; }, get living() { return { flowers, nature, dream }; }, girl, bear, world, fx, wheel, cam, rd, THREEinfo: rd.info };
if (!MANUAL) requestAnimationFrame(loop); else { update(.001); render(); }
