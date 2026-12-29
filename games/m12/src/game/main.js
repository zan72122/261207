import * as THREE from 'three';
import { loadModels, GEO } from './assets.js';
import { World, V3, CLAM, CHEST, RACK, DECK, toy } from './world.js';
import { G, SU, SKY, baseY, SEA, POOL } from './mats.js';
import { Post } from './post.js';
import { Fx } from './fx.js';
import { Bin } from './phys.js';
import { Climax, Wave, POSE } from './climax.js';
import { Audio } from './audio.js';
import { Play } from './play.js';
import { Crab } from './crab.js';
import { HUES, TYPES, CAP, THEMES } from './data.js';
import { clamp, lerp, ss, sin, cos, exp, PI, TAU, max, min, abs, hypot, easeIO, rnd, floor } from './util.js';

const DBG = /[#&]dbg/.test(location.hash), KEY = 'm12-sunahama';
class Cam {
  constructor(c) { this.c = c; this.a = POSE.sky; this.b = POSE.sky; this.t = 1; this.d = 1; this.w = 0; this.p = new V3; this.l = new V3; this.f = 40; this.name = 'sky'; this.cut('sky'); }
  cut(n) { const q = POSE[n]; this.p.copy(q[0]); this.l.copy(q[1]); this.f = q[2]; this.fr = this.to_ = [q[0].clone(), q[1].clone(), q[2]]; this.t = this.d = 1; this.w = 0; this.name = n; }
  to(n, d = 2, w = 0) { const q = POSE[n]; this.fr = [this.p.clone(), this.l.clone(), this.f]; this.to_ = q; this.t = 0; this.d = d; this.w = w; this.name = n; }
  tick(dt, t, asp) { if (this.w > 0) this.w -= dt; else this.t = min(this.d, this.t + dt); const u = clamp(this.t / this.d), k = u * u * u * (u * (u * 6 - 15) + 10); this.p.lerpVectors(this.fr[0], this.to_[0], k); this.l.lerpVectors(this.fr[1], this.to_[1], k); this.f = lerp(this.fr[2], this.to_[2], k); const c = this.c; c.position.copy(this.p); c.position.x += .05 * sin(t * .31); c.position.y += .035 * sin(t * .43); const f = this.f * PI / 180, A = 1.42; c.fov = (asp < A ? 2 * Math.atan(Math.tan(f / 2) * A / asp) : f) * 180 / PI; c.aspect = asp; c.lookAt(this.l); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
}
class Game {
  constructor() {
    loadModels(); const cv = this.cv = document.getElementById('c'), r = this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.time = 0; this.count = 0; this.round = 0; this.found = new Set; this.song = []; this.chestT = []; this.buried = []; this.fl = 0; this.swash = 0;
    this.world = new World(r); this.fx = new Fx(this.world.scene); this.post = new Post(r); this.audio = new Audio; this.cam = new Cam(this.world.cam); this.bin = new Bin(.915, .535, .10); this.climax = new Climax(this); this.wave = new Wave(this); this.play = new Play(this); this.crab = new Crab(this);
    this.world.theme(0, 0, 0); this.load(); this.q = min(devicePixelRatio || 1, 2); this.qs = min(this.q, 1.6); this.resize(); addEventListener('resize', () => this.resize()); addEventListener('orientationchange', () => setTimeout(() => this.resize(), 250));
    document.addEventListener('visibilitychange', () => { this.last = 0; if (document.hidden) { this.audio.c && this.audio.c.suspend && this.audio.c.suspend(); } else if (this.audio.c) this.audio.unlock(); });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 300); });
    this.cam.to('play', 3.4, .5); this.play.begin(); this.ft = 16; this.fn = 0;
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify({ f: [...this.found], r: this.round, k: this.world.kept.map(c => [c.song, c.pearlC]) })); } catch (e) { } }
  load() {
    if (/[?&#]reset/.test(location.href)) { try { localStorage.removeItem(KEY); } catch (e) { } return; } if (DBG) return;
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s) return; (s.f || []).forEach(i => { if (TYPES[i]) { this.found.add(i); this.play.showSlot(i, true); } }); this.full24 = this.found.size === TYPES.length; this.round = s.r | 0; this.world.theme(this.round, this.round, 0); (s.k || []).slice(-8).forEach((k, i) => this.play.restoreKept(k[0] || [], i)); } catch (e) { }
  }
  flash(k) { this.fl = k; }
  resize() { const w = innerWidth, h = innerHeight; this.w = w; this.h = h; this.r.setPixelRatio(this.qs); this.r.setSize(w, h, false); this.post.size(max(2, floor(w * this.qs)), max(2, floor(h * this.qs))); }
  nextRound() { this.round++; this.count = 0; this.chestT = []; this.song = []; this.bin.b.length = 0; G.uTau.value = -1; G.uLit.value = 0; this.world.theme(this.round, this.round, 0); this.save(); this.play.begin(); }
  startClimax() { this.play.quiet(); this.climax.start(); }
  update(dt) {
    const w = this.world, t = this.time += dt; G.uTime.value = t; this.cam.tick(dt, t, this.w / this.h);
    this.play.update(dt); this.crab.update(dt); this.climax.update(dt); this.wave.update(dt);
    if (!this.climax.on && !this.wave.on) { const L = this.count / CAP * .24; G.uLit.value += (L - G.uLit.value) * (1 - exp(-dt * 1.5)); SKY.uDay.value = G.uLit.value * .55; SKY.uRain.value = 0; }
    // breathing shoreline
    const s = .5 + .5 * sin(t * .62), sw = -.035 + .085 * s * s; this.swash = s; w.sea.material.uniforms.uSwash.value = sw; this.sf = (this.sf || 0) + 1; if (this.sf % 3 === 0 && !this.wave.on) w.sand.swash(SEA + sw, dt * 3, t); if (this.sf % 20 === 7 && this.dryT > 0) { w.sand.dry(dt * 20); this.dryT -= dt * 20; } if (this.wave.on) this.dryT = 26;
    // clam light leaks through the crack
    w.clamGlow += ((this.climax.on ? w.clamGlow : .10 + .55 * this.count / CAP + .10 * sin(t * 1.6)) - w.clamGlow) * (1 - exp(-dt * 3)); const cg = w.clamGlow; w.cBot.emis(CG, cg * .16); w.cTop.emis(CG, cg * .10); if (!this.climax.on) { w.pl.position.set(CLAM.x, .35, CLAM.mz + .35); w.pl.intensity = cg * 5.5 * (1 - clamp(this.wave.on ? 1 : 0)); w.pearl.material.uniforms.uP.value = .3 + cg * .4; w.pearl.scale.setScalar(this.wave.on ? .001 : damp1(w.pearl.scale.x, 1, dt)); w.pearl.position.copy(w.pearlHome()); }
    this.bin.step(dt); for (const c of this.chestT) if (c.body && !this.climax.on) this.bin.xform(c.body, c.o.position, c.o.quaternion);
    w.chest.lid.rotation.x = -w.chest.open * 1.92; w.tick(dt, t); w.updFlowers(dt, t); for (let i = 0; i < 2; i++) w.sand.relax(); w.sand.upload(); this.fx.tick(dt);
    this.fl *= exp(-dt * 3.2); this.audio.tick(dt, { swash: s, dig: this.play.digV, depth: this.play.digD, count: this.count });
  }
  render() { const p = this.post.fin.uniforms; p.flash.value = this.fl; p.time.value = this.time % 10; this.fx.px(this.h * this.qs / Math.tan(this.world.cam.fov * PI / 360) * .5); this.r.info.reset(); this.post.render(this.world.scene, this.world.cam); }
  frame(now) {
    if (!this.last) this.last = now; const raw = now - this.last; this.last = now; const dt = min(raw / 1000, .05); if (dt > 0) { this.update(dt); this.render(); }
    // adaptive resolution: hold 60fps by trading pixels
    if (raw > 0 && raw < 250) { this.ft += (raw - this.ft) * .05; if (++this.fn > 90) { const want = this.ft > 21 ? this.qs * .86 : this.ft < 17.4 && this.fn > 420 ? this.qs * 1.08 : this.qs, q = clamp(want, .7, min(this.q, 1.75)); if (abs(q - this.qs) > .03) { this.qs = q; this.resize(); } if (this.ft > 21 || this.fn > 420) this.fn = 0; } }
  }
}
const CG = new THREE.Color(1, .72, .62), damp1 = (a, b, dt) => a + (b - a) * (1 - exp(-dt * 4));
let g; const boot = () => {
  g = new Game; const pl = document.getElementById('p'); if (pl) { pl.className = 'o'; setTimeout(() => pl.remove(), 1200); } window.__game = { state: () => ({ t: +g.time.toFixed(2), phase: g.climax.on ? 'climax' : g.wave.on ? 'wave' : 'play', round: g.round, chest: g.count, kinds: g.found.size, glows: g.buried.length, kept: g.world.kept.length, song: g.song.map(k => HUES[k].n), cam: g.cam.name, q: +g.qs.toFixed(2), draws: g.r.info.render.calls, tris: g.r.info.render.triangles }) };
  if (DBG) { window.__g = g; window.__THREE = THREE; window.__H = { HUES, TYPES, G, SKY, SU, POSE, GEO, toy, V3 }; window.__step = (s, d = 1 / 30) => { for (let i = 0; i < Math.round(s / d); i++) g.update(d); g.render(); return window.__game.state(); }; g.render(); return; }
  const loop = n => { requestAnimationFrame(loop); g.frame(n); }; requestAnimationFrame(loop);
}; requestAnimationFrame(() => setTimeout(boot, 30)); // let the waiting pearl paint first
