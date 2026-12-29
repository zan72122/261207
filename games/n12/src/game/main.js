import * as THREE from 'three';
import { loadFirst, loadRest, LOAD, GEO } from './assets.js';
import { World } from './world.js';
import { G } from './mats.js';
import { Water } from './water.js';
import { Post } from './post.js';
import { Fx } from './fx.js';
import { Ship } from './ship.js';
import { Rider } from './crew.js';
import { Climax } from './climax.js';
import { Audio } from './audio.js';
import { V3, toy } from './kit.js';
import { Play } from './play.js';
import { Sea } from './sea.js';
import { KINDS, ISLES, byId, isleH } from './shared.js';
import { clamp, lerp, ss, sin, cos, exp, PI, TAU, max, min, abs, hypot, floor, atan2 } from './util.js';
import { POSES } from './poses.js';
const PACKS = ['far', 'sea', 'palm', 'snow', 'mead', 'mush', 'volc', 'light'], DBG = /[#&]dbg/.test(location.hash), KEY = 'n12-fune';
class Cam {
  constructor(c, g) { this.c = c; this.g = g; this.p = new V3; this.l = new V3; this.f = 40; this.t = this.d = 1; this.sway = 1; this.n = 'home'; this.cut('home'); }
  ev(n) { const q = POSES[n](this.g); return q; }
  cut(n) { this.n = n; this.t = this.d = 1; this.fr = null; const q = this.ev(n); this.p.set(q[0], q[1], q[2]); this.l.set(q[3], q[4], q[5]); this.f = q[6]; }
  to(n, d = 2) { if (n === this.n) return; const s = this.g.ship; this.fr = [this.p.x - s.x, this.p.y, this.p.z - s.z, this.l.x - s.x, this.l.y, this.l.z - s.z, this.f]; this.n = n; this.t = 0; this.d = d; }
  tick(dt, t, asp) {
    this.t = min(this.d, this.t + dt); const u = this.t / this.d, k = u * u * u * (u * (u * 6 - 15) + 10), q = this.ev(this.n), s = this.g.ship, r = this.fr; if (r && k < 1) { { const x0 = r[0], z0 = r[2], x1 = q[0] - s.x, z1 = q[2] - s.z, a0 = atan2(x0, z0), da = ((atan2(x1, z1) - a0 + PI * 3) % TAU) - PI, R0 = hypot(x0, z0), R1 = hypot(x1, z1), a = a0 + da * k, R = lerp(R0, R1, k) + abs(da) * 1.1 * sin(k * PI); this.p.set(s.x + sin(a) * R, lerp(r[1], q[1], k), s.z + cos(a) * R); } this.l.set(lerp(r[3] + s.x, q[3], k), lerp(r[4], q[4], k), lerp(r[5] + s.z, q[5], k)); { const h = sin(k * PI) * .62 * min(1, abs(this.p.x - this.l.x) + abs(this.p.z - this.l.z)); this.l.x += (s.x - this.l.x) * h; this.l.z += (s.z - this.l.z) * h; this.l.y += (2.6 - this.l.y) * h * .5; } this.f = lerp(r[6], q[6], k); } else { this.p.set(q[0], q[1], q[2]); this.l.set(q[3], q[4], q[5]); this.f = q[6]; }
    const c = this.c; c.position.copy(this.p); c.position.x += .07 * sin(t * .31); c.position.y = max(.5, c.position.y + .05 * sin(t * .43)); const f = this.f * PI / 180, A = 1.40; c.fov = (asp < A ? 2 * Math.atan(Math.tan(f / 2) * A / asp) : f) * 180 / PI; c.aspect = asp; c.lookAt(this.l); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
}
class Game {
  constructor() {
    loadFirst('harbor'); const cv = this.cv = document.getElementById('c'), r = this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.time = 0; this.fl = 0; this.voyage = 0; this.pool = {}; this.world = new World(r); const sc = this.world.scene; this.water = new Water(r); sc.add(this.water.mesh); this.fx = new Fx(sc); this.post = new Post(r); this.audio = new Audio; this.ship = new Ship(sc, this.water, this.fx); this.climax = new Climax(this); this.sea = new Sea(this); this.play = new Play(this); this.cam = new Cam(this.world.cam, this);
    this.q = min(devicePixelRatio || 1, 2); this.qs = min(this.q, 1.6); this.resize(); addEventListener('resize', () => this.resize()); addEventListener('orientationchange', () => setTimeout(() => this.resize(), 250));
    document.addEventListener('visibilitychange', () => { this.last = 0; if (document.hidden) { this.audio.c && this.audio.c.suspend && this.audio.c.suspend(); } else if (this.audio.c) this.audio.unlock(); }); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 300); });
    this.ft = 16; this.fn = 0; this.load(); this.play.begin(true);
  }
  // one toy per kind lives in the pool; a second copy is made only when the same kind has to be in two places
  riderFor(i, n = 0) { const k = i + '/' + n; return this.pool[k] ||= new Rider(i, this.world.scene); }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.play.data())); } catch (e) { } }
  load() { if (/[?&#]reset/.test(location.href)) { try { localStorage.removeItem(KEY); } catch (e) { } return; } if (DBG) return; try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) this.play.restore(s); } catch (e) { } }
  flash(k) { this.fl = k; }
  resize() { const w = innerWidth, h = innerHeight; this.w = w; this.h = h; this.r.setPixelRatio(this.qs); this.r.setSize(w, h, false); const W = max(2, floor(w * this.qs)), H = max(2, floor(h * this.qs)); this.post.size(W, H); this.water.size(W, H); }
  update(dt) {
    const t = this.time += dt, w = this.world, s = this.ship; G.uTime.value = t; this.play.update(dt, t); this.climax.update(dt); s.update(dt, t); this.cam.tick(dt, t, this.w / this.h); for (const k in this.pool) this.pool[k].update(dt, t, this.world.cam);
    this.water.mesh.position.set(s.x, 0, s.z); this.water.mesh.material.uniforms.uShip.value.set(s.x, s.z, cos(s.ry), sin(s.ry)); this.water.mesh.material.uniforms.uTop.value = s.y; this.water.tick(dt); this.sea.update(dt, t); w.update(dt, t, w.cam); this.fx.tick(dt); this.fl *= exp(-dt * 3); this.audio.tick(dt, { speed: s.spd, swell: .5 + .5 * sin(t * .6), rough: this.rough ?? 1 });
  }
  render() { const p = this.post.fin.uniforms, c = this.world.cam; p.flash.value = this.fl + (this.fade || 0) * 1.6; p.time.value = this.time % 10; this.fx.px(this.h * this.qs / Math.tan(c.fov * PI / 360) * .5); this.r.info.reset(); this.water.reflect(this.world.scene, c); this.post.render(this.world.scene, c); }
  frame(now) {
    if (!this.last) this.last = now; const raw = now - this.last; this.last = now; const dt = min(raw / 1000, .05); if (dt > 0) { this.update(dt); this.render(); }
    if (raw > 0 && raw < 250) { this.ft += (raw - this.ft) * .05; if (++this.fn > 90) { const want = this.ft > 21 ? this.qs * .86 : this.ft < 17.4 && this.fn > 420 ? this.qs * 1.08 : this.qs, q = clamp(want, .7, min(this.q, 1.75)); if (abs(q - this.qs) > .03) { this.qs = q; this.resize(); } if (this.ft > 21 || this.fn > 420) this.fn = 0; } }
  }
}
let g; const boot = () => {
  g = new Game; const pl = document.getElementById('p'); if (pl) { pl.className = 'o'; setTimeout(() => pl.remove(), 1200); } window.__game = { state: () => ({ t: +g.time.toFixed(2), ...g.play.state(), cam: g.cam.n, q: +g.qs.toFixed(2), draws: g.r.info.render.calls, tris: g.r.info.render.triangles }) };
  if (DBG) { window.__g = g; window.__THREE = THREE; window.__H = { isleH, G, KINDS, ISLES, byId, POSES, GEO, toy, V3, Rider }; window.__step = (s, d = 1 / 30) => { for (let i = 0; i < Math.round(s / d); i++) g.update(d); g.render(); return window.__game.state(); }; g.render(); loadRest(PACKS); window.__load = LOAD; return; }
  loadRest(PACKS); const loop = n => { requestAnimationFrame(loop); g.frame(n); }; requestAnimationFrame(loop);
}; requestAnimationFrame(() => setTimeout(boot, 30));
