/* 浜：砂のくぼみ・波・にわか雨・風・種の花。ふしぎなのは実だけで、ここにある物は全部ほんとうの理屈で動く。
   実の重さ W（0軽い〜1重い）を、砂の深さ・波での浮き方・風でのゆれ方として見せる役。 */
(function (root) {
'use strict';
const { clamp, smooth } = SOFT, { v3 } = GFX, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
const crest = x => -6.1 + .55*Math.sin(x*.33 + .7) + .22*Math.sin(x*.9);   // 海と砂のさかい（シェーダーと同じ式）
root.BEACH = function (C) {
  const { g, S, A, fruits, gums, part, puffs, disp, later, SLOT } = C, dents = [], flora = [];
  const B = { dents, flora, crest, front: .3, vz: 0, wet: 0, wetZ: 0, rain: 0, cl: 0, wave: null, wind: 0, dir: 1 };
  /* ---- 砂 ---- */
  B.dent = (x, z, r, d) => { g.stamp(x, z, r, d); if (d > .12 && r > .5) { dents.push({ x, z, r, d }); if (dents.length > 14) dents.shift(); } };
  B.finger = (p, q) => { const l = p.sandAt; if (l) { const d = Math.hypot(q[0]-l[0], q[2]-l[2]); if (d < .05) return; const n = Math.min(24, Math.ceil(d/.06)); for (let i = 1; i <= n; i++) g.groove(l[0] + (q[0]-l[0])*i/n, l[2] + (q[2]-l[2])*i/n, .21, .62); A.sand(d); } else g.groove(q[0], q[2], .25, .70); p.sandAt = q; };
  /* くぼみは、まわりのグミを集める */
  B.roll = (b, dt) => { for (const h of dents) { const dx = h.x - b.p[0], dz = h.z - b.p[2], d = Math.hypot(dx, dz); if (d < h.r*1.15 && d > .12) { const a = 9 * h.d * dt / d; b.v[0] += dx*a; b.v[2] += dz*a; } } };
  /* ---- 波：続けて触ると、奥の列、手前の列まで来る ---- */
  B.sea = (x, soft) => { const w = B.wave, k = soft ? 2.2 : 3.1; if (w && w.t < 1.1) w.A = Math.min(9.2, w.A + 2.2); else B.wave = { A: w ? Math.max(k, w.A * (1 - w.t/4)) : k, t: 0, x }; A.wave(B.wave.A / 9.2); };
  const run = w => { const u = w.t / 4.2; return u < .36 ? Math.sin(u/.36 * 1.5708) : u < .46 ? 1 : 1 - smooth(.46, 1, u); };
  function wave(dt) {
    const w = B.wave, f0 = B.front; let f = .30 + .16*Math.sin(S.t*.8); if (w) { w.t += dt; w.f = (w.f || 0) + (run(w)*w.A - (w.f || 0)) * Math.min(1, dt*7); f += w.f; if (w.t > 4.4) B.wave = null; }
    B.front = f; B.vz = dt > 0 ? (f - f0)/dt : 0; B.wetZ = Math.max(f, B.wetZ - dt*(B.wetZ > 1 ? .42 : .2));
    for (const o of fruits) { if (!o.on) continue; const s = o.s, deep = f + crest(s.hx) - s.hz + s.S*.35; s.buoy = 0; if (w && deep > 0 && o.i < 7) { s.awake = 1; s.buoy = Math.max(.01, s.S * (.62 - .52*s.W) * Math.min(1, deep/1.3) * (1 + .22*Math.sin(S.t*5 + o.i))); s.fv[2] += (B.vz*(.62 - .5*s.W) - s.fv[2]) * Math.min(1, dt*2.2); o.sx = s.hx; o.sz = s.hz; if (!o.wetted) { o.wetted = true; A.pu(s.S*1.5, 0); puffs([s.hx, .2, s.hz + s.S*.7], [.62,.86,.95], 5, .9); } } else if (!w) o.wetted = false; if (s.buoy > 0) o.hop = true; } // 波で浮いた実は、そっと下りる（育ちもひびも入らない）
    if (!w || f < .9) return;
    for (const b of gums) if (!b.home && b.p[2] < f + crest(b.p[0])) { b.v[2] += (B.vz*(b.ty === 2 ? .5 : .9) - b.v[2]) * Math.min(1, dt*3); b.v[1] += Math.max(0, .34 - b.p[1])*44*dt; b.rest = 0; b.life = Math.max(b.life, b.t + 1); }
    B.wash = (B.wash || 0) - dt; if (B.wash < 0) { B.wash = .10; g.smoothSand(-9, f - 6.1, .30); for (let i = dents.length - 1; i >= 0; i--) if (dents[i].z < f + crest(dents[i].x)) { dents[i].d *= .72; if (dents[i].d < .1) dents.splice(i, 1); } }
    if (Math.random() < dt*26) { const x = rnd(-7, 7); part(1, [x, .05, f + crest(x) - .1], [rnd(-.3,.3), rnd(.6,1.5), B.vz*.35], { l:.45, s:rnd(.04,.08), s1:.01, a:.8, g:6, c:[.92,.98,1] }); }
  }
  /* ---- にわか雨：実が水をのんで重くなる ---- */
  B.cloud = () => { if (B.rain > 0) return false; B.rain = 4.6; A.rain(4.6); return true; };
  function rain(dt) {
    const on = B.rain > 0; B.rain = Math.max(0, B.rain - dt); B.wet = clamp(B.wet + (on ? dt*.45 : -dt*.055), 0, 1); B.shade = (B.shade || 0) + ((on ? 1 : 0) - (B.shade || 0)) * Math.min(1, dt*2.2);
    if (on) B.bowT = 1; else B.bowT = Math.max(0, (B.bowT || 0) - dt*.085); B.bow = (B.bow || 0) + ((on ? 0 : Math.min(1, B.bowT*3)) - (B.bow || 0)) * Math.min(1, dt*1.1);
    if (!on) return; const k = Math.min(1, B.rain/.8);
    for (let n = (B.drop = (B.drop || 0) + dt*300*k); n >= 1; n--, B.drop--) { const x = rnd(-8, 8), z = rnd(-5.5, 5); part(5, [x, 7.5, z], [-.5, -15, 0], { l:.5, s:.042, a:.80, y:11, c:[.80,.92,1] }); if (Math.random() < .34) later(.49, () => part(3, [x, .06, z], 0, { l:.28, s:.06, s1:.30, a:.85, y:.42, c:[.9,.97,1] })); }
    if (Math.random() < dt*26) { const o = fruits[Math.random()*7|0], s = o.s; if (o.on && !S.chain) { const a = rnd(0, TAU), r = rnd(0,.55)*s.S; s.impulse(s.m[0] + Math.cos(a)*r, s.m[1] + s.S*1.12, s.m[2] + Math.sin(a)*r, -.9, .22); C.drink(o, .055); A.drip(Math.random()*5|0); } }
    B.wash = (B.wash || 0) - dt; if (B.wash < 0) { B.wash = .45; g.smoothSand(-9, 9, .10); for (const d of dents) d.d *= .93; }
    for (const f of flora) if (Math.random() < dt*2) f.v += 1.6;
  }
  /* ---- 風：軽い実だけが、大きくゆれる ---- */
  B.blow = x => { B.dir = x < 0 ? 1 : -1; B.wind = 1; A.wind(); g.gust = [-B.dir*9, -1, 1.1, 0]; for (const o of fruits) if (o.on && o.i < 7) { const s = o.s, k = Math.pow(1 - s.W, 1.6); later(.12 + (s.hx*B.dir + 6)*.05, () => { if (!o.on || S.chain) return; s.awake = 1; for (let i = 0; i < SOFT.N*3; i += 3) s.v[i] += B.dir*3.2*k*Math.min(1.4, s.x[i+1]/s.S); if (k > .6) { s.fv[0] += B.dir*1.5*k; const w = s.wide(s.hz); o.sx = clamp(s.hx + B.dir*.35*k, -w, w); } }); } for (const b of gums) if (!b.home) { b.v[0] += B.dir*[2.2,4.2,.9][b.ty]; b.v[1] += [.8,2.4,0][b.ty]; } };
  /* ---- 種の花：実が割れた所のそばに、その実の色で咲く。周をまたいで残る ---- */
  const spots = []; { let s = 4711; const R = () => (s = (s*16807) % 2147483647) / 2147483647; for (let k = 0; k < 4000 && spots.length < 42; k++) { const x = R()*12 - 6, z = R()*8.0 - 4.5; if (SLOT.some(q => Math.hypot(q[0]-x, q[1]-z) < 1.12) || spots.some(q => Math.hypot(q[0]-x, q[1]-z) < .82)) continue; spots.push([x, z]); } }
  B.seed = (x, z, c) => { let best = null, bd = 9; for (const q of spots) if (!q[2]) { const d = Math.hypot(q[0]-x, q[1]-z); if (d < bd) { bd = d; best = q; } }
    if (!best || bd > 3.2) { let o = null; bd = 9; for (const f of flora) { const d = Math.hypot(f.x-x, f.z-z); if (d < bd) { bd = d; o = f; } } if (o) { o.c = c; o.v += 5; } return; } // いっぱいの所では、いちばん近い花が新しい色に咲きなおす
    best[2] = 1; const p = [x, .6, z], t = .7; part(4, p, [(best[0]-x)/t, 3.4, (best[1]-z)/t], { l:t+.1, s:.11, c:disp([.12,.06,.03]), g:9.8, w:9, y:.6 });
    later(t + .5, () => { flora.push({ x: best[0], z: best[1], b: 0, v: 0, T: 1, c, r: rnd(-.5,.5), h: rnd(.85, 1.2), sw: rnd(0, 6), spin: 0, w: 0, n: flora.length }); puffs([best[0], .06, best[1]], [.95,.85,.6], 3, .4); A.bud(flora.length); }); };
  B.color = f => { const m = Math.max(...f.c), lo = Math.min(...f.c); return f.c.map(x => (x - lo*.2)*.60/m*.95 + .34); };
  B.step = dt => { wave(dt); rain(dt); B.wind *= Math.exp(-dt*1.1); B.cl += dt*(.0012 + .022*B.wind*B.dir); for (const f of flora) { f.v += ((f.T - f.b)*110 - f.v*7)*dt; f.b += f.v*dt; f.spin += f.w*dt; f.w *= Math.exp(-dt*1.6); } };
  return B;
};
})(window);
