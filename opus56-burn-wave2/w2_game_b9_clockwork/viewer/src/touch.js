// touch.js — 触れた物の反応と連鎖。semantics.json（全構造物の一覧）がそのまま動く台本になる
import * as THREE from 'three';
import { U } from './shade.js'; import { NR, NB } from './world.js'; import { lch } from './kit.js';
const R = Math.random, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const PETAL = [lch(.80, .11, 5), lch(.84, .09, 60), lch(.78, .10, 330), lch(.88, .07, 95), lch(.76, .10, 300), lch(.86, .05, 20)], WING = [lch(.80, .13, 85), lch(.74, .12, 250), lch(.78, .12, 340), lch(.82, .10, 160)], GOLD = [1.0, .68, .24];
const TONE = { spin: [1.0, .66, .24], glint: [.55, .72, 1.0], bloom: [1.0, .60, .66], rustle: [.66, .92, .40], splash: [.45, .80, .95], bell: [1.0, .78, .40], open: [1.0, .72, .45], chime: [1.0, .82, .50], lamp: [1.0, .74, .34], hop: [.95, .74, .62], ring: [1.0, .80, .52], wave: [.74, .95, .46], bob: [.5, .82, .95], coil: [.62, .55, 1.0], engine: [1.0, .70, .30], cam: [1.0, .62, .78] };
export class Touch {
  constructor({ world, sem, power, sound, fx, mech, wsem }) {
    this.w = world; this.L = sem.structures; this.E = sem.effects; this.power = power; this.sound = sound; this.fx = fx; this.idx = new Map(this.L.map((s, i) => [s.id, i])); this.chain = this.L.map(s => s.chain.map(c => this.idx.get(c))); this.base = wsem.length; this.box = wsem.map(s => s[4]); this.act = new Map(); this.q = []; this.t = 0; this.aux = new Float32Array(this.base); this.auxT = new Float32Array(this.base); this.auxD = new Float32Array(this.base); this.rip = 0; this.blo = 3; this.bl = Array.from({ length: NB }, () => ({ r: 0, to: 0, v: 3, hold: 0 })); this.special = null; this.count = 0;
    this.sh = Array.from({ length: this.base }, () => []); const ov = new Map(mech.over.map(o => [o[0] + '_' + o[1], o[2]])); for (const [s, h] of world.W.parts) if (s >= 0 && h >= 0) this.sh[s].push(ov.get(s + '_' + h) ?? h);
    const dr = new Map((mech.links?.s || []).map((s, i) => [s, mech.links.d[i]])); for (const c of mech.chain || []) for (const [s] of c.b) dr.set(s, s); this.lg = this.sh.map(L => { const q = L.find(h => dr.has(h)); return q == null ? -1 : mech.shafts[q][7]; }); // リンク仕掛けの受け持ち
    this.water = []; for (let i = 0; i < this.base; i++) if (this.L[i].effect === 'splash') this.water.push(i); this.mid = this.box.map(b => V((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2)); this.size = this.box.map(b => Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]));
  }
  ripple(p, c, k = 1) { const i = this.rip; this.rip = (i + 1) % NR; U.uRip.value[i].set(p.x, p.y, p.z, 0); U.uRipC.value[i].set(c[0], c[1], c[2], k); }
  bloom(p, r, hold = 14, w = .8, v = 2.4) { const i = this.blo; this.blo = 3 + (this.blo - 2) % (NB - 3); const b = this.bl[i]; U.uBloom.value[i].set(p.x, p.z, .01, w); Object.assign(b, { r: .01, to: r, v, hold }); }
  setBloom(i, x, z, r, w, v) { const b = this.bl[i], u = U.uBloom.value[i]; u.x = x; u.y = z; u.w = w; Object.assign(b, { to: r, v, hold: 1e9 }); if (b.r <= 0) b.r = .01; }
  flow(on, from, speed = 16) { for (const i of this.water) { this.auxT[i] = on; this.auxD[i] = from ? Math.max(0, this.mid[i].distanceTo(from) - this.size[i] * .4) / speed : R() * 2; } }
  // 触れる：p は触れた点、dir は目からの向き。連鎖は少しずつ遅れて、だんだん小さく
  touch(i, p, k = 1) { this.count++; const seen = new Set([i]); this.fire(i, p, k, 0); let ring = [i], d = .13, n = 0; for (let g = 0; g < 3 && n < 9; g++) { const nx = []; for (const a of ring) for (const b of this.chain[a]) { if (seen.has(b) || n >= 9) continue; seen.add(b); n++; nx.push(b); this.q.push({ i: b, from: a, t: this.t + d, k: k * .72 ** (g + 1) }); d += .10; } ring = nx; } }
  at(i) { if (i < this.base) return this.mid[i]; return this.special?.pos(i) || V(0, 1, 0); }
  fire(i, p, k, gen, from) {
    const s = this.L[i]; if (!s) return; if (i >= this.base) { this.special?.fire(i, p, k, gen); return; } const e = s.effect, c = TONE[e] || GOLD, m = p || this.mid[i], cam = U.uCam.value, D = Math.max(1, m.distanceTo(cam)), big = Math.max(1, D / 16), snd = Math.max(.22, 1 / (1 + D * .018)) * k, late = Math.min(.5, D / 340), fl = (n) => Math.max(1, Math.round(n * k));
    const pr = this.act.get(i); this.act.set(i, { t: 0, k: Math.min(1.3, k + (pr ? .2 : 0)), e, d: R() * 6.28, z: Math.min(1, 1.2 / Math.sqrt(Math.max(.25, this.size[i]))) });
    if (from != null) { const a = this.at(from), n = 5; for (let q = 0; q < n; q++) this.fx.glow(a, { x: (R() - .5) * .8, y: .8 + R(), z: (R() - .5) * .8 }, { to: m, L: .45, s: .05 * big, c, k: q & 1, d: 0, dr: .4 }); }
    const S = this.sound, N = s.note; S.play(s.sound, N, snd * (e === 'bell' ? .8 : 1), late);
    if (this.lg[i] >= 0) this.power.kick(this.lg[i], (gen ? 3 : 11) * k);
    switch (e) {
      case 'spin': case 'glint': { const h = this.sh[i]; let done = false; for (const q of h) { const g = this.w.shafts[q][7]; if (g < 6) { const w = Math.max(.012, Math.abs(this.w.shafts[q][6])); this.power.kick(g, Math.min(13, .62 / w * 2.6) * k * (gen ? .35 : 1)); done = true; break; } } if (!done) this.act.get(i).pop = 1; this.fx.burst(m, fl(12), { c, s: .035 * big, v: 1.6 * big ** .6, k: 1, gr: 2 }); this.fx.burst(m, fl(8), { c, s: .05 * big, v: .9 * big ** .6 }); this.ripple(m, c, .55 * k); break; }
      case 'engine': this.ripple(m, c, .7 * k); this.fx.burst(m, fl(16), { c, s: .045 * big, v: 1.7 * big ** .6, k: 1, gr: 2 }); break;
      case 'cam': case 'bloom': this.bloom(m, Math.min(4.2, 1.6 + this.size[i] * .35) * (.7 + .3 * k), 14); this.ripple(m, c, .8 * k); this.fx.petals(V(m.x, m.y + .2, m.z), fl(26), PETAL, { w: 1.4, up: 2.0, s: .032 * Math.min(4, big ** .7) }); if (!gen || R() < .4) this.fx.butterflies(m, gen ? 1 : 4, WING); break;
      case 'rustle': this.ripple(m, c, .5 * k); this.fx.petals(m, fl(16), [lch(.62, .12, 130), lch(.70, .12, 118), PETAL[0], PETAL[3]], { w: .8, up: 1.4, s: .034 * Math.min(5, big ** .8) }); if (!gen) this.fx.birds(V(m.x, m.y + .5, m.z), 3); break;
      case 'wave': this.ripple(m, c, .8 * k); this.fx.petals(m, fl(14), [lch(.72, .12, 118), PETAL[3], PETAL[1]], { w: 2, up: 1.2, s: .03 * Math.min(5, big ** .8) }); if (!gen) this.fx.birds(V(m.x, m.y + .4, m.z), 4); break;
      case 'splash': case 'bob': this.ripple(m, c, 1.0 * k); this.fx.splash(m, fl(20), 1.9 * Math.min(4, big ** .7)); this.auxB = this.auxB || new Map(); this.auxB.set(i, 1); break;
      case 'bell': case 'open': case 'chime': this.ripple(m, c, .8 * k); this.fx.burst(m, fl(14), { c, s: .05 * big, v: 1.5 * big ** .7, k: 1, gr: .5, L: 1.3 }); if (e === 'open') this.fx.butterflies(m, 2, WING); if (e === 'bell' && !gen && D > 30) this.fx.birds(V(m.x, m.y + this.size[i] * .4, m.z), 3); break;
      case 'lamp': this.ripple(m, c, 1.1 * k); for (let q = 0; q < 10; q++) this.fx.glow(V(m.x + (R() - .5) * .3, m.y + (R() - .2) * .6, m.z + (R() - .5) * .3), { x: 0, y: .4 + R() * .5, z: 0 }, { c, s: .07 * big, L: 1.6, gr: -.2, d: R() * .5 }); break;
      case 'ring': this.ripple(m, c, 1.0 * k); if (!gen) this.fx.burst(m, 10, { c, s: .035, v: 1.1, up: .9, floor: m.y + .02 }); break;
      case 'coil': this.power.kick(0, 9 * k); this.jig = 1; this.fx.burst(m, 18, { c, s: .06 * big, v: 2.2, k: 1 }); this.ripple(m, c, 1); break;
      default: this.ripple(m, c, .7 * k); this.fx.burst(m, fl(12), { c, s: .04 * big, v: 1.3 * big ** .6, k: 1 });
    }
  }
  update(dt) {
    this.t += dt; for (let a = this.q.length - 1; a >= 0; a--) if (this.q[a].t <= this.t) { const q = this.q.splice(a, 1)[0]; this.fire(q.i, null, q.k, 1, q.from); }
    for (const v of U.uRip.value) if (v.w < 90) v.w += dt; for (let i = 0; i < NB; i++) { const b = this.bl[i], u = U.uBloom.value[i]; if (b.hold < 1e8 && b.r >= b.to * .98) { b.hold -= dt; if (b.hold < 0) { b.to = 0; b.v = 1.1; } } if (b.r < b.to) b.r = Math.min(b.to, b.r + b.v * dt); else if (b.r > b.to) b.r = Math.max(b.to, b.r - b.v * dt); u.z = b.r > .02 ? b.r : 0; }
    // 水が動きだすと舟が、風が出ると凧が、ゆらゆら揺れる
    if (!this.sway) this.sway = this.L.map((q, i) => [i, q]).filter(([i, q]) => i < this.base && /(^canal\.boat|toy-boat$|lily-pond\.boat$|paddle-steamer$|kite(\.\d)?$)/.test(q.id)).map(([i, q], n) => ({ i, k: /kite/.test(q.id) ? .10 : /toy/.test(q.id) ? .09 : /steamer/.test(q.id) ? .014 : .035, w: /kite/.test(q.id) ? .9 : /toy/.test(q.id) ? 2.2 : 1.15, p: n * 1.7 })); const fl0 = Math.min(1, Math.abs(this.power.rate?.(2) ?? 0)); this.swayK = (this.swayK || 0) + (fl0 - (this.swayK || 0)) * Math.min(1, dt * .6); if (this.swayK > .01 || this.swayOn) { this.swayOn = this.swayK > .01; for (const q of this.sway) if (!this.act.has(q.i)) this.w.setSem(q.i, 0, 0, this.swayOn ? q.k * this.swayK * Math.sin(this.t * q.w + q.p) : 0, q.p + this.t * .05, this.aux[q.i]); }
    for (const i of this.water) { if (this.auxD[i] > 0) { this.auxD[i] -= dt; continue; } const e = this.auxT[i] - this.aux[i]; if (Math.abs(e) > .003) { this.aux[i] += Math.sign(e) * Math.min(Math.abs(e), dt * (e > 0 ? .55 : .22)); if (!this.act.has(i)) this.w.setSem(i, 0, 0, 0, 0, this.aux[i]); } }
    for (const [i, a] of this.act) { a.t += dt; const t = a.t; if (t > 2.4) { this.act.delete(i); this.w.setSem(i, 0, 0, 0, 0, this.aux[i]); continue; } const f = Math.exp(-t * 3.4), g = a.k * Math.min(1, t * 14) * Math.exp(-t * 2.1); let st = 0, ti = 0; const stiff = a.e === 'spin' && !a.pop || a.e === 'glint' && !a.pop || a.e === 'ring' || a.e === 'wave' || a.e === 'coil' || a.e === 'splash' || a.e === 'engine' || a.e === 'cam'; if (!stiff) { st = Math.sin(t * 15) * f * .20 * a.k * a.z; ti = a.e === 'rustle' ? Math.sin(t * 11) * f * .16 * a.k * a.z : Math.sin(t * 12 + 1) * f * .045 * a.k * a.z; } this.w.setSem(i, g * (a.e === 'ring' || a.e === 'wave' ? .22 : a.e === 'splash' ? .5 : .85), st, ti, a.d, Math.max(this.aux[i], a.e === 'splash' ? Math.min(1, t * 6) * Math.max(0, 1 - t / 2.2) : 0)); }
    this.jig = Math.max(0, (this.jig || 0) - dt * .8);
  }
}
