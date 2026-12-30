// 画面の組み立て（統合者）。Game の状態を読み、奥から順に描く。遊びの規則は持たない。
import { Renderer } from './gl.js';
import { BodyPass } from './bodies.js';
import { ParticlePass } from './particlepass.js';
import { Tank } from './tank.js';
import { Friend, FRIENDS } from './friend.js';
import { Cloud, Hint } from './cloud.js';
import s0 from './scenes/s0.js'; import s1 from './scenes/s1.js'; import s2 from './scenes/s2.js'; import s3 from './scenes/s3.js';

export const SCENES = [s0, s1, s2, s3];
const MARKS = [143, 338, 559, 780], lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const FLOOR_MARGIN = 64;

// 場面の切り替え中だけ使う、不透明度を掛ける薄い包み
class Fade {
  constructor(d) { this.d = d; this.a = 1; this.dy = 0; this.dz = 0; this.o = {}; this.s = { dx: 0, dy: 0, zoom: 1 }; }
  space(n, o) { const s = this.s; s.dx = o?.dx ?? 0; s.dy = (o?.dy ?? 0) + (n === 'scene' ? this.dy : 0); s.zoom = (o?.zoom ?? 1) + (n === 'scene' ? this.dz : 0); this.d.space(n, s); }
  sprite(t, x, y, w, h, o) { const q = this.o; for (const k in q) delete q[k]; if (o) for (const k in o) q[k] = o[k]; q.alpha = (o?.alpha ?? 1) * this.a; this.d.sprite(t, x, y, w, h, q); }
  tex(c, o) { return this.d.tex(c, o); }
}

export class View {
  constructor(canvas, R, opt = {}) {
    this.R = R; this.canvas = canvas; this.draw = new Renderer(canvas, opt);
    this.cam = { x: 0, y: 450, s: 1 }; this.viewH = 0; this.fade = new Fade(this.draw);
    this.rnd = Array.from({ length: 64 }, () => R());
    this.scene = 0; this.prev = -1; this.mix = 1; this.rise = 0; this.sway = 0;
    this.sst = SCENES.map(() => ({ p: 0, excite: 0, chain: 0, rnd: this.rnd }));
    this.env = { key: [0, 0, 0], keyDir: [0, 0, 1], sky: [0, 0, 0], ground: [0, 0, 0], shadow: [0, 0, 0], glow: 0 };
    this.tst = { marks: MARKS, level: 0, reached: 0, open: 0, plug: 0, plugPull: 0, t: 0, env: this.env, finale: 0 };
    this.bo = { pattern: 0, lit: 0, eye: 0, ao: 0, squash: 0, seed: 0, scale: 1, look: null };
    this.fo = { scale: 1, alpha: 1 }; this.io = { rot: 0, alpha: 1 }; this.lo = { dx: 0, dy: 0, zoom: 1.05 };
    this.fly = null; this.tick = 0;
    this.draw.onRestore = () => this.rebuild();
  }
  async load(progress = () => {}, pause = () => new Promise(r => setTimeout(r, 0))) {
    this.layers = []; this.small = [];
    this.buildActors(); progress(0.15); await pause();
    for (let k = 0; k < 4; k++) { this.buildScene(k); progress(0.15 + 0.85 * (k + 1) / 4); await pause(); }
  }
  buildActors() {
    const d = this.draw;
    this.bodies = new BodyPass(d); this.pp = new ParticlePass(d); this.tank = new Tank(d);
    this.cloud = new Cloud(d); this.hint = new Hint(d);
    this.friends = Array.from({ length: FRIENDS }, (_, k) => new Friend(d, k)); this.icons = this.friends.map((_, k) => Friend.icon(d, k));
  }
  buildScene(k) {
    const d = this.draw, S = SCENES[k];
    this.layers[k] = S.layers(this.R).map(l => ({ tex: d.tex(l.canvas), par: l.par }));
    const sp = S.sprites(this.R), o = {}; for (const n in sp) o[n] = d.tex(sp[n]); this.small[k] = o;
  }
  rebuild() { this.buildActors(); for (let k = 0; k < 4; k++) this.buildScene(k); }

  resize(vw, vh, dpr) { this.vw = vw; this.vh = vh; this.draw.resize(vw, vh, dpr); this.viewH = 0; }
  get top() { return this.viewH - FLOOR_MARGIN; }
  toWorld(px, py) { const c = this.cam; return [(px - this.vw / 2) / c.s + c.x, (this.vh / 2 - py) / c.s + c.y]; }
  sceneToWorld(x, y) { const k = Math.max(this.vw / 1600, this.vh / 1200) * 1.05; return this.toWorld(this.vw / 2 + (x - 800) * k, this.vh / 2 + (y - 600) * k); }

  // 1歩（1/60秒）進める
  step(g, input) {
    this.tick++;
    // カメラ: 溜まるほどゆっくり引く
    const aspect = this.vw / this.vh, full = g.phase !== 'play' && g.phase !== 'rest', want = Math.max(1385 / aspect, full ? 1480 : lerp(1035, 1390, g.total * g.total));
    this.viewH = this.viewH ? this.viewH + (want - this.viewH) * 0.02 : want;
    const c = this.cam; c.s = this.vh / this.viewH; c.x = 0; c.y = -FLOOR_MARGIN + this.viewH / 2;
    g.cloud.y = this.top - 118;
    // 場面: 昇っていくように、新しい景色が上から降りてくる
    if (g.stage !== this.scene) { this.prev = this.scene; this.scene = g.stage; this.mix = 0; }
    if (this.mix < 1) this.mix = Math.min(1, this.mix + 1 / 100);
    this.rise += (g.p - this.rise) * 0.03; if (this.mix < 0.02) this.rise = 0;
    this.sway += (g.cloud.x / 620 - this.sway) * 0.02;
    for (let k = 0; k < 4; k++) { const s = this.sst[k]; if (k === this.scene) s.p += (Math.max(g.p, g.phase === 'play' ? 0 : 1) - s.p) * 0.05; else if (k > this.scene) s.p = 0; s.excite += (g.excite - s.excite) * 0.1; s.chain += ((g.chaining ? 1 : 0) - s.chain) * 0.1; }
    this.mixEnv(ease(this.mix));
    // 役者
    const cl = g.cloud; this.cst = this.cst || {}; const cs = this.cst;
    this.aside = (this.aside || 0) + ((full ? 1 : 0) - (this.aside || 0)) * 0.03; // 祝いの間は月の前を空ける
    cs.x = lerp(cl.x, -430, this.aside); cs.y = cl.y; cs.pouring = cl.pouring; cs.charge = cl.charge; cs.stage = g.stage; cs.look = input.look; this.cloud.step(cs);
    this.hint.step();
    const f = this.friends[g.friendKind], fs = this.fst || (this.fst = {}), w = g.world, i = g.friend;
    fs.look = input.look || cl;
    if (i >= 0) { fs.vx = w.vx[i]; fs.vy = w.vy[i]; fs.ground = Math.abs(w.vy[i]) < 0.8; fs.covered = !!g.friendCovered; fs.mood = g.excite > 0.6 || g.chaining ? 'joy' : input.idle > 900 ? 'sleepy' : 'play'; this.fx0 = w.x[i]; this.fy0 = w.y[i]; this.fly = null; f.step(fs); }
    else if (g.friendAway) {
      if (!this.fly) this.fly = { t: 0, x: this.fx0 ?? 0, y: this.fy0 ?? 700 };
      this.fly.t = Math.min(1, this.fly.t + 1 / 200); fs.vx = 0; fs.vy = this.fly.t < 1 ? 3 : 0; fs.ground = this.fly.t >= 1; fs.covered = false; fs.mood = 'joy'; f.step(fs);
    }
    // 水槽
    const t = this.tst; t.t = this.tick / 60; t.level += (g.level - t.level) * 0.08; t.reached = g.phase === 'play' ? g.stage : g.phase === 'rest' ? 0 : 4; t.open = g.floor;
    t.plug += ((g.phase === 'plug' ? 1 : 0) - t.plug) * 0.1; t.plugPull = input.pull; t.finale += ((g.phase === 'finale' ? 1 : 0) - t.finale) * 0.05;
  }
  mixEnv(m) {
    const a = SCENES[this.prev < 0 ? this.scene : this.prev].env, b = SCENES[this.scene].env, e = this.env;
    for (const k of ['key', 'keyDir', 'sky', 'ground', 'shadow']) for (let i = 0; i < 3; i++) e[k][i] = lerp(a[k][i], b[k][i], m);
    e.glow = lerp(a.glow, b.glow, m);
  }

  // 描く。al = 前の歩と今の歩の間の割合
  render(g, P, al = 1) {
    const d = this.draw, t = (this.tick + al) / 60; d.camera(this.cam); d.begin();
    const m = ease(this.mix);
    if (this.mix < 1 && this.prev >= 0) { this.drawScene(this.prev, 1, m * 170, m * 0.26, t, g); this.drawScene(this.scene, clamp(m * 1.3, 0, 1), (m - 1) * 170, (1 - m) * 0.26, t, g); }
    else this.drawScene(this.scene, 1, 0, 0, t, g);
    d.space('world'); this.tank.back(this.tst);
    // 物
    const B = this.bodies, w = g.world, o = this.bo; B.begin();
    for (let k = 0; k < w.n; k++) {
      const i = w.list[k]; if (i === g.friend) continue;
      o.pattern = g.pattern[i]; o.lit = g.lit[i]; o.eye = g.eye[i]; o.ao = g.ao[i]; o.squash = g.squash[i]; o.seed = g.seed[i]; o.scale = g.scale[i];
      B.push(w.px[i] + (w.x[i] - w.px[i]) * al, w.py[i] + (w.y[i] - w.py[i]) * al, w.pa[i] + (w.a[i] - w.pa[i]) * al, w.r[i], g.kind[i], g.color[i], o);
    }
    B.shadows(); B.flush(this.env, t);
    d.space('world');
    const fr = this.friends[g.friendKind], f = g.friend; this.fo.scale = 1; this.fo.alpha = 1;
    if (f >= 0) fr.draw(w.px[f] + (w.x[f] - w.px[f]) * al, w.py[f] + (w.y[f] - w.py[f]) * al, 44, w.a[f], this.fo);
    this.tank.front(this.tst);
    if (f < 0 && this.fly && g.friendAway) {
      const s = this.seat(g.done.length % 4), u = ease(this.fly.t); this.fo.scale = lerp(1, 0.8, u) * (1 + Math.sin(u * Math.PI) * 0.7);
      fr.draw(lerp(this.fly.x, s[0], u), lerp(this.fly.y, s[1], u) + Math.sin(u * Math.PI) * 60, 44, Math.sin(u * 12) * 0.15 * (1 - u), this.fo);
    }
    this.cloud.draw(); this.pp.night = this.env.glow; this.pp.flush(P, t, al); d.space('world'); this.hint.draw(); d.end();
  }
  // 月の上の席（世界座標）
  seat(k) { const m = SCENES[3].moonAt(this.sst[3]), a = Math.PI / 2 + [0.32, -0.32, 0.95, -0.95][k], y = m.y - Math.sin(a) * m.r, x = m.x + Math.cos(a) * m.r; const p = this.sceneToWorld(x, y); p[1] += 34; return p; }
  drawScene(k, alpha, dy, dz, t, g) { // dy ずらした分は dz の拡大で覆い、絵の端を見せない
    const d = this.draw, F = this.fade, S = SCENES[k], L = this.layers[k], lo = this.lo; F.a = alpha; F.dy = dy; F.dz = dz;
    for (let i = 0; i < L.length; i++) {
      const p = L[i].par; lo.dx = -this.sway * 30 * p; lo.dy = this.rise * 46 * p; lo.zoom = 1.05; F.space('scene', lo);
      this.io.alpha = 1; F.sprite(L[i].tex, 800, 600, 1600, 1200, this.io);
      if (S.after) S.after(i, alpha < 1 || dy ? F : d, this.small[k], t, this.sst[k]); // 層の間に挟む動く物（層と同じ視差のまま）
    }
    lo.dx = lo.dy = 0; F.space('scene', lo); S.draw(alpha < 1 || dy ? F : d, this.small[k], t, this.sst[k]);
    // 先に月へ着いたおともだち
    if (k === 3 && g.done.length) { d.space('world'); const n = Math.min(4, g.done.length); for (let i = 0; i < n; i++) { const s = this.seat(i), z = 98 + Math.sin(t * 2 + i) * 1.5; this.io.alpha = alpha; d.sprite(this.icons[g.done[i]], s[0], s[1], z, z, this.io); } }
  }
}
