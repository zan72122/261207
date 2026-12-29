// THE scene this game is built backwards from. Everything that shines here was made by the child:
// the treasures send out their own colours in the order they were found, each with its own note,
// and the light runs along the grooves the child dug.
import * as THREE from 'three';
import { G, baseY, SKY, SEA } from './mats.js';
import { V3, CLAM, CHEST, DECK, toy } from './world.js';
import { HUES, CAP } from './data.js';
import { clamp, lerp, ss, sin, cos, exp, PI, TAU, max, min, hypot, easeIO, easeOut, easeOutBack, rnd, abs, pow, floor } from './util.js';
export const POSE = { // camera poses [pos, look, fov]
  play: [new V3(0, 8.3, 8.3), new V3(0, -.25, .42), 40], clam: [new V3(1.15, 1.35, 3.9), new V3(.05, 1.15, -2.6), 44], top: [new V3(0, 12.6, 4.6), new V3(0, 0, .15), 40], sky: [new V3(-.6, 2.4, 7.4), new V3(.3, 1.9, -4), 48], wide: [new V3(.2, 4.5, 9.4), new V3(0, 2.3, -3.2), 47] };
const T = { swirl: .15, open: 2.1, rise: 3.3, song: 5.5, gap: .62 }; T.chord = T.song + CAP * T.gap; T.back = T.chord + 11;
const PEAK = new V3(CLAM.x, 2.05, CLAM.z + .75);
export const KEPT = .40, deckSpot = i => { const col = i % 4, row = floor(i / 4) % 2, lx = (col - 1.5) * .80, lz = .30 - row * .74; return new V3(DECK.x + cos(DECK.ry) * lx + sin(DECK.ry) * lz, baseY(DECK.x, DECK.z) + .275, DECK.z - sin(DECK.ry) * lx + cos(DECK.ry) * lz); };
export class Climax {
  constructor(g) { this.g = g; this.t = -1; this.ringT = 0; }
  get on() { return this.t >= 0; }
  start() {
    const { g } = this, w = g.world; this.t = 0; this.ev = new Set; this.hold = 0; this.stage = 'song'; this.lastTouch = -9; this.roads = g.play.roads.filter(([x, z]) => !g.buried.some(b => hypot(b.x - x, b.z - z) < .34)); this.rk = 0; G.uTau.value = -1; G.uGroove.value = 1; G.uChord.value = T.chord - T.song;
    g.chestT.forEach((t, i) => { const p = new V3, q = new THREE.Quaternion; t.o.updateWorldMatrix(true, false); t.o.getWorldPosition(p); t.o.getWorldQuaternion(q); t.home = { p: t.o.position.clone(), q: t.o.quaternion.clone(), s: t.o.scale.x }; w.scene.attach(t.o); t.from = p; t.fq = q; t.fs = t.o.scale.x; t.flash = 0; const h = HUES[t.type.h]; G.uPulse.value[i].set(h.v.x * 1.15 + .05, h.v.y * 1.15 + .05, h.v.z * 1.15 + .05, 1e3); });
    g.audio.climaxStart(); g.cam.to('clam', 2.9, .25);
  }
  once(k, t, f) { if (this.t >= t && !this.ev.has(k)) { this.ev.add(k); f(); } }
  update(dt) {
    if (this.t < 0) return; const { g } = this, w = g.world, fx = g.fx, t = this.t += dt, A = g.audio;
    // 1. treasures lift out of the chest and stream to the clam
    if (t < T.back + 1.6 || this.stage === 'song') g.chestT.forEach((tr, i) => {
      const a0 = t - T.swirl - i * .13, k = clamp(a0 / 2.6), an = i / CAP * TAU + t * .55, R = 1.45 + .12 * sin(t * 1.3 + i), tgt = new V3(PEAK.x + cos(an) * R, PEAK.y + .12 + sin(an) * R * .55, PEAK.z + sin(an) * .75 + .15), e = easeIO(k), p = tr.from.clone().lerp(tgt, e); p.y += sin(e * PI) * 1.7 + ss(0, .25, k) * (1 - e) * .5; p.x += sin(e * PI) * sin(i * 2.1) * .5; tr.o.position.copy(p); tr.flash = max(0, tr.flash - dt * 1.3);
      const dn = t > T.song + i * T.gap ? 1 : 0; tr.o.scale.setScalar(lerp(tr.fs, .62, e) * (1 + tr.flash * .55)); tr.o.rotation.set(.15 * sin(t + i), t * 1.4 + i, .1 * cos(t * 1.2 + i)); if (k <= 0) { tr.o.position.copy(tr.from); tr.o.quaternion.copy(tr.fq); }
      const c = HUES[tr.type.h].col; tr.o.emis(c, .10 + tr.flash * 1.5 + dn * .16 * (.6 + .4 * sin(t * 3 + i))); tr.o.self(max(e * .6, tr.flash)); if (k > .03 && k < 1 && Math.random() < dt * 34) fx.spark(p.x, p.y, p.z, c, 1, .25, .15, .9, 0, .1); if (dn && Math.random() < dt * 5) fx.spark(p.x, p.y, p.z, c, 1, .3, .12, .9, 0, .15);
    });
    // in the hush, the roads of light the finds left behind sink open again, so every hole is joined up
    if (t < T.open + 1.2) { this.rk += dt; if (this.rk > .05) { const k = 1 - exp(-this.rk * 2.6); this.rk = 0; for (const [x, z] of this.roads) w.sand.open(x, z, .17, .085, k); } } this.once('map', T.open + 1.3, () => w.sand.arrival(CLAM.x, CLAM.mz + .1));
    // 2. the clam wakes and opens
    if (t < T.open) { w.openT = .05 + .035 * abs(sin(t * 9)) * ss(.6, 1.8, t); w.clamGlow = .35 + .5 * ss(.3, 2, t); } this.once('open', T.open, () => { w.openT = 1; A.open(); }); if (t > T.open && this.stage === 'song') w.clamGlow = 1.0 + .25 * sin(t * 2.2);
    if (t > T.open && t < T.open + 2.2 && Math.random() < dt * 60) { const h = HUES[floor(rnd(8))].col; fx.spark(rnd(-1, 1), .5, CLAM.mz - .2, h, 1, 1.3, .17, 1.4, 1, -.1); }
    // 3. the pearl rises
    const r = easeIO(clamp((t - T.rise) / 2.0)), home = w.pearlHome(); if (this.stage === 'song') { w.pearl.position.lerpVectors(home, PEAK, r); w.pearl.position.y += .06 * sin(t * 1.7) * r; this.pk = max(0, (this.pk || 0) - dt * 2.2); w.pearl.scale.setScalar(1 + r * .28 + this.pk * .16); w.pearl.material.uniforms.uP.value = r * (.72 + this.pk * .5); w.rays.visible = true; w.rays.position.copy(w.pearl.position); w.rays.position.z -= .6; w.rays.material.uniforms.uK.value = ss(T.open + .3, T.song, t) * (.42 + this.pk * .32) * (1 - .55 * ss(T.chord, T.chord + 3, t)); }
    w.pl.position.copy(w.pearl.position); w.pl.position.z += .5; w.pl.intensity = this.stage === 'song' ? 9 * ss(T.open, T.song, t) * (1 + this.pk * .8) * (1 - .6 * ss(T.chord, T.back, t)) : w.pl.intensity;
    // 4. the song: one colour + one note per treasure, in the order they were found
    if (t >= T.song && this.stage === 'song') G.uTau.value = t - T.song;
    g.chestT.forEach((tr, i) => this.once('n' + i, T.song + i * T.gap, () => { const h = HUES[tr.type.h]; G.uPulse.value[i].w = i * T.gap; tr.flash = 1; this.pk = 1; A.songNote(h.k, i); fx.spark(tr.o.position.x, tr.o.position.y, tr.o.position.z, h.col, 16, 2.2, .2, 1.1); w.pearl.material.uniforms.uC.value.setRGB(h.v.x, h.v.y, h.v.z).lerp(new THREE.Color().setRGB(1, .85, .75), .45); w.chest.lamps[i].k = 1.8; }));
    this.once('cam2', T.song + 1.5, () => g.cam.to('top', 3.0)); G.uTau.value > 0 && w.flPos.forEach(([x, z], i) => { w.bloomT[i] = G.uTau.value > w.sand.arrAt(x, z) * .55 + G.uChord.value + .2 + (i % 5) * .12 ? 1 : 0; });
    if (t < T.song) { G.uLit.value *= exp(-dt * .9); SKY.uDay.value *= exp(-dt * .9); } else if (this.stage === 'song') { SKY.uDay.value = .30 * ss(T.song, T.chord, t) + .70 * ss(T.chord, T.chord + 2.2, t); SKY.uRain.value = ss(T.chord + 1.6, T.chord + 4.2, t); }
    this.once('chord', T.chord, () => { A.chord(g.chestT.map(q => HUES[q.type.h].k)); g.flash(.35); this.pk = 1.5; g.buried.forEach((b, i) => { b.fount = .2 + i * .22; }); g.crab && (g.crab.party = 9); for (let i = 0; i < 60; i++) fx.spark(PEAK.x, PEAK.y, PEAK.z, HUES[i % 8].col, 1, 4.6, .24, 1.9, .5, .7); });
    if (t > T.chord && this.stage === 'song' && Math.random() < dt * 26) { const x = rnd(-6, 6), z = rnd(-2.4, 4); fx.spark(x, w.sand.y(x, z) + .05, z, HUES[floor(rnd(8))].col, 1, .5, .17, 1.8, 1.2, -.25); }
    w.dolph.forEach((d, i) => { const q = (t - T.chord - 2.9 - i * .5) / 1.7, on = q > 0 && this.stage === 'song', u = (q % 2.4); d.visible = on && u < 1; if (d.visible) { const dir = i & 1 ? -1 : 1; d.position.set((lerp(-1.7, 1.7, u) + [-3.2, 3.4, .6][i]) * 1 * dir * (i & 1 ? -1 : 1), SEA - .55 + sin(u * PI) * 1.75, -5.4 - i * .9); d.rotation.set(0, 0, lerp(.95, -.95, u)); if ((u < .1 || u > .88) && Math.random() < dt * 90) for (let k = 0; k < 3; k++) fx.sp.add(d.position.x + rnd(-.3, .3), SEA + .1, d.position.z, rnd(-1, 1), rnd(1, 3), rnd(-.6, .6), .8, .95, 1, .15, .8, 5, .5); } });
    // 5. free time in the light; stays while the child keeps drawing (up to a limit)
    this.once('cam3', T.chord + 1.5, () => g.cam.to('wide', 2.6)); this.once('cam4', T.chord + 7.4, () => g.cam.to('play', 2.6)); if (t > T.back - 1 && this.hold < 9 && g.time - this.lastTouch < 1.6 && this.stage === 'song') { this.hold += dt; this.t = T.back - 1; }
    // 6. everything goes home: treasures into the chest, pearl onto its lid
    if (t >= T.back && this.stage === 'song') { this.stage = 'home'; this.h = 0; g.chestT.forEach(tr => { tr.hp = tr.o.position.clone(); tr.hs = tr.o.scale.x; tr.hq = tr.o.quaternion.clone(); }); this.pp = w.pearl.position.clone(); A.home(); }
    if (this.stage === 'home') { const h = this.h += dt; w.chest.updateWorldMatrix(true, false); g.chestT.forEach((tr, i) => { const k = easeIO(clamp((h - i * .07) / 1.15)), tp = tr.home.p.clone().applyMatrix4(w.chest.matrixWorld), wq = w.chest.getWorldQuaternion(new THREE.Quaternion).multiply(tr.home.q); tr.o.position.lerpVectors(tr.hp, tp, k); tr.o.position.y += sin(k * PI) * 1.5; tr.o.scale.setScalar(lerp(tr.hs, tr.home.s * w.chest.scale.x, k)); tr.o.quaternion.slerpQuaternions(tr.hq, wq, k); tr.o.emis(HUES[tr.type.h].col, .16 * (1 - k)); tr.o.self(1 - k); if (k > 0 && k < 1 && Math.random() < dt * 25) fx.spark(tr.o.position.x, tr.o.position.y, tr.o.position.z, HUES[tr.type.h].col, 1, .2, .13, .8, 0, .1); });
      const lt = new V3(0, 1.62, 0).applyMatrix4(w.chest.matrixWorld), k = easeIO(clamp((h - 1.2) / 1.2)); w.pearl.position.lerpVectors(this.pp, lt, k); w.pearl.position.y += sin(k * PI) * .9; w.pearl.scale.setScalar(lerp(1.28, .62, k)); w.pearl.material.uniforms.uP.value = lerp(.72, .5, k); w.rays.material.uniforms.uK.value *= exp(-dt * 2.5); w.rays.position.copy(w.pearl.position); w.pl.intensity *= exp(-dt * 1.2); w.openT = lerp(1, .0, ss(1.2, 2.2, h)); w.clamGlow = max(0, 1 - h * .6);
      w.chest.open = 1 - easeIO(clamp((h - 1.35) / .7)); if (h > 1.4) { this.t += 0; } if (h > 1.95 && !this.ev.has('shut')) { this.ev.add('shut'); A.lid(); const l = w.chest.position; fx.spark(l.x, l.y + 1.3, l.z, new THREE.Color(1, .8, .4), 24, 2, .18, 1.1); g.chestT.forEach(tr => { w.scene.remove(tr.o); }); } if (h > 2.7) { this.stage = 'wave'; w.rays.visible = false; w.chest.pearl = w.pearl.clone(); w.chest.pearl.material = w.pearl.material.clone(); w.chest.pearl.material.uniforms = { ...w.pearl.material.uniforms, uC: { value: w.pearl.material.uniforms.uC.value.clone() }, uP: { value: .5 } }; w.chest.pearl.position.set(0, 1.62, 0); w.chest.pearl.scale.setScalar(.62 / w.chest.scale.x); w.chest.add(w.chest.pearl); w.pearl.scale.setScalar(.001); g.wave.start(true); this.t = -1;  } }
  }
}
// 7. the sea takes the light back, levels the sand, carries the full chest to the deck and brings an empty one
export class Wave {
  constructor(g) { this.g = g; this.t = -1; }
  get on() { return this.t >= 0; }
  start(swap) { const { g } = this, w = g.world; this.t = 0; this.swap = swap; this.ev = new Set; g.audio.wave(); if (swap && w.kept.length >= 8) { this.gone = w.kept.shift(); this.gone.p1 = this.gone.position.clone(); w.kept.forEach(c => { c.p1 = c.position.clone(); }); } }
  front(x) { const t = G.uTime.value; return G.uWave.value.x + .28 * sin(x * .9 + t * .7) + .16 * sin(x * 2.3 - t * 1.1) + .07 * sin(x * 5.1 + t * 1.9); }
  update(dt) {
    if (this.t < 0) return; const { g } = this, w = g.world, t = this.t += dt, W = G.uWave.value, UP = 2.9, HOLD = .7, DN = 3.3; let z, h; if (t < UP) { const k = 1 - pow(1 - t / UP, 1.7); z = lerp(-4.2, 5.3, k); h = .20 * ss(0, .5, t); } else if (t < UP + HOLD) { z = 5.3 + .1 * sin(t); h = .20; } else { const k = clamp((t - UP - HOLD) / DN); z = lerp(5.3, -4.4, k * k * (3 - 2 * k)); h = .20 * (1 - .55 * k); } W.x = z; W.y = h;
    w.sand.wash(x => this.front(x), dt); G.uGroove.value = 1 - ss(.3, UP + .2, t); G.uLit.value = G.uTau.value >= 0 ? G.uLit.value : G.uLit.value; const dn = ss(1.2, UP + HOLD + DN * .85, t);
    if (G.uTau.value >= 0) { G.uTau.value += dt; G.uPulse.value.forEach(p => p.w = min(p.w, 0)); if (t > UP) { G.uTau.value = -1; } } if (G.uTau.value < 0) G.uLit.value = 1 - dn; SKY.uDay.value = 1 - dn; SKY.uRain.value = 1 - ss(0, 2.5, t); w.theme(g.round, g.round + 1, ss(1, UP, t)); w.bloomT.fill(dn > .55 ? 0 : 1);
    // foam spray at the lip
    if (t < UP && Math.random() < dt * 120) { const x = rnd(-6, 6), f = this.front(x); if (f > -3.2) g.fx.sp.add(x, baseY(x, f) + .16, f, rnd(-.3, .3), rnd(.5, 1.4), rnd(.4, 1.5), .75, .9, 1, .11, .6, 4, .5); }
    if (this.gone) { const o = this.gone, q = easeIO(clamp((t - .8) / 1.8)); o.position.set(o.p1.x + q * 2.2, o.p1.y - .1 * q, o.p1.z - q * 3.4); o.rotation.z = .12 * sin(t * 3) * q; o.scale.setScalar(KEPT * (1 - ss(.75, 1, q))); w.kept.forEach((c, i) => { c.position.lerpVectors(c.p1, deckSpot(i), easeIO(clamp((t - 1 - i * .06) / 1.1))); }); if (q >= 1) { w.scene.remove(o); this.gone = null; } } // full deck: the oldest one sails off, the others shuffle along
    if (this.swap) { // old chest rides to the deck
      const c = this.old || (this.old = w.chest); if (!c.p0) { c.p0 = c.position.clone(); c.r0 = c.rotation.y; c.s0 = c.scale.x; } const k = easeIO(clamp((t - 1.5) / 2.3)), i = w.kept.length % 8, d = deckSpot(i); c.position.lerpVectors(c.p0, d, k); c.position.y += sin(k * PI) * .55 + .05 * sin(t * 4) * (k < 1 ? 1 : 0); c.rotation.set(.07 * sin(t * 3) * sin(k * PI), lerp(c.r0, DECK.ry, k), .10 * sin(t * 2.6) * sin(k * PI)); c.scale.setScalar(lerp(c.s0, KEPT, k));
      if (t > 2.4 && !this.nw) { this.nw = w.mkChest(); this.nw.open = 0; w.scene.add(this.nw); } if (this.nw) { const n = this.nw, q = easeOut(clamp((t - 2.4) / 2.6)), x = lerp(2.4, CHEST.x, q), zz = lerp(-4.6, CHEST.z, q); n.position.set(x, baseY(x, zz) + lerp(.05, -.03, ss(.75, 1, q)) + .05 * sin(t * 4) * (1 - q), zz); n.rotation.set(.06 + .10 * sin(t * 3.1) * (1 - q), lerp(1.2, CHEST.ry, q), .12 * sin(t * 2.5) * (1 - q)); w.chest = n; n.open = easeOutBack(clamp((t - 5.0) / .9)); if (t > 5.05 && !this.ev.has('o')) { this.ev.add('o'); g.audio.lidOpen(); g.fx.spark(n.position.x, 1, n.position.z, new THREE.Color(1, .8, .4), 14, 1.6, .16, 1); } }
    }
    if (t > UP + HOLD + DN) { this.t = -1; W.set(-20, 0, 0, 0); if (this.swap) { w.kept.push(this.old); this.old.song = g.song.slice(); this.old = this.nw = null; w.placeChest(); w.chest.open = 1; g.nextRound(); } }
  }
}
