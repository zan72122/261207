"use strict";
/* ============================================================ おやすみ三日月：山場のあとに天井から下りてくる。引っぱると、水族館がまた夜になる */
const MOON = { x: 3.05, y: 6.02, z: 3.0, off: 5, v: 0, ang: 0, av: 0, pull: 0, pv: 0, grab: 0, glow: .5, last: -9, nod: 0, tik: 0, on: 0 };
function buildMoon() {
  const g = MOON.root = new THREE.Group(), st = PG.std, o = new THREE.Color(), cream = col('#ffe7a6'), gold = col('#ffcf6e'), pink = col('#ff9d9d'); scene.add(g); const m = MOON.body = new THREE.Group(); g.add(m);
  /* 月：丸をひと口かじった形。顔は厚いほうに */
  const FX0 = .165, FY0 = -.075, geo = surfaceNets((x, y, z) => { const a = ell(x, y, z, 0, 0, 0, .43, .43, .23), b = Math.hypot(x + .235, y - .150, z * .55) - .335, k = .05, h = Math.max(k - Math.abs(a + b), 0) / k; return Math.max(a, -b) + h * h * k * .25; }, (x, y, z) => { o.copy(cream).lerp(gold, smooth(.1, -.42, y) * .7); for (const s of [-1, 1]) o.lerp(pink, .62 * smooth(.062, .012, Math.hypot(x - FX0 - s * .128 + .004, y - FY0 + .040)) * smooth(.02, .1, z)); o.fur = 0; return o; }, [-.5, -.5, -.3], [.5, .5, .3], .026);
  m.add(MOON.mesh = st(geo, '#ffffff', .25, .42));
  const on = (q, dx, dy, lift) => { const x = FX0 + dx, y = FY0 + dy, z = .23 * Math.sqrt(1 - (x * x + y * y) / (.43 * .43)), n = V3(x / (.43 * .43), y / (.43 * .43), z / (.23 * .23)).normalize(), g = new THREE.Group(); g.position.set(x, y, z).addScaledVector(n, lift); g.quaternion.setFromUnitVectors(V3(0, 0, 1), n); g.add(q); m.add(g); return q; };
  for (const s of [-1, 1]) { const e = st(new THREE.TorusGeometry(.040, .0100, 8, 18, PI * .92), '#5a3a3a', .1); e.rotation.z = PI * 1.04; on(e, s * .074 - .006, .034, .004); }
  const mo = MOON.mouth = on(st(new THREE.SphereGeometry(.024, 16, 12), '#a8524f', .1), -.004, -.044, .004);
  /* ナイトキャップ：上のとがった先に。先っぽは後ろへ折れて、ぼんぼんがつく */
  { const cap = new GeoB(), a = col('#7f8cf0'), b = col('#f4f2ff'), pts = [V3(.045, .335, 0), V3(.03, .47, 0), V3(.10, .60, 0), V3(.24, .635, 0), V3(.345, .545, 0)]; tubeTo(cap, pts, t => lerp(.185, .030, Math.pow(t, .72)), t => (Math.floor(t * 9) % 2 ? b : a), { n: 36, q: 20, cap: true }); const c = st(cap.build(), '#ffffff', .1, .06); m.add(c); const brim = st(new THREE.TorusGeometry(.176, .040, 12, 32), '#f8f6ff', .1, .10); brim.rotation.x = PI / 2; brim.position.set(.045, .335, 0); m.add(brim); const pom = st(new THREE.SphereGeometry(.066, 18, 14), '#fffdf6', .1, .16); pom.position.copy(pts[4]); m.add(pom); }
  /* つりひもと、引っぱるための星 */
  const cord = st(new THREE.CylinderGeometry(.011, .011, 9, 6), '#e8c37a', .6, .10); cord.position.set(.04, 4.72, -.03); g.add(cord);
  const pl = MOON.star = new THREE.Group(); pl.position.set(.10, -.36, .02); m.add(pl); const c2 = MOON.cord2 = st(new THREE.CylinderGeometry(.009, .009, 1, 6), '#e8c37a', .6, .15); pl.add(c2);
  { const B = new GeoB(), R = [], n = 60; for (const s of [1, -1]) { const c = B.v(0, 0, s * .055, 0, 0, WHITE), r1 = [], r2 = []; for (let i = 0; i < n; i++) { const a = PI / 2 + i / n * TAU, k = .108 + .040 * Math.cos(5 * (a - PI / 2)) + .010 * Math.cos(10 * (a - PI / 2)); r1.push(B.v(Math.cos(a) * k * .62, Math.sin(a) * k * .62, s * .046, 0, 0, WHITE)); r2.push(B.v(Math.cos(a) * k, Math.sin(a) * k, 0, 0, 0, WHITE)); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (s > 0) { B.i.push(c, r1[i], r1[j]); B.q(r1[i], r2[i], r2[j], r1[j]); } else { B.i.push(c, r1[j], r1[i]); B.q(r1[j], r2[j], r2[i], r1[i]); } } } const s = MOON.knob = st(B.build(), '#ffd25e', .5, .55); pl.add(s); }
  g.visible = false;
}
const _mw = V3();
const moonPos = (o, dx = .1, dy = 0) => { MOON.root.updateMatrixWorld(true); return MOON.body.localToWorld(o.set(dx, dy, .1)); };
function moonHit(cx, cy, r) { if (!MOON.on || MOON.off > .8) return false; moonPos(_mw, .06, -.12).project(camera); const x = (_mw.x * .5 + .5) * r.width, y = (.5 - _mw.y * .5) * r.height; return Math.abs(cx - x) < r.height * .072 && Math.abs(cy - y) < r.height * .115; }
/* さわると、ゆれて鈴の音。つづけて2回さわるか、下へ引くと、おやすみ */
function moonTap() { MOON.av += 2.6 * (Math.random() < .5 ? -1 : 1); MOON.glow = 1.5; sfx('moon'); const p = moonPos(V3()); sparkle(p, 8, C_WARM, .9, .16); if (G.t - MOON.last < 3) { goodNight(); return; } MOON.last = G.t; MOON.nod = .9; }
function moonPull(d) { if (!MOON.grab) return; MOON.want = clamp(d, 0, .62); if (d > .36 && G.phase === 'after') { MOON.grab = 0; goodNight(); } }
function moonTick(dt) {
  const M = MOON, ph = G.phase; M.on = ph === 'after' && G.pt > 5.5 && !(G.show2 > 0) || ph === 'sleep' ? 1 : 0; const rest = ph === 'sleep' && G.pt > SLEEP_T - 1.2 ? 5 : M.on ? 0 : 5;
  M.v += ((rest - M.off) * (rest ? 3 : 7) - M.v * (rest ? 3.4 : 3.0)) * dt; M.off += M.v * dt; const vis = M.off < 3.4; M.root.visible = vis; if (!vis) { M.pull = M.pv = M.ang = M.av = 0; return; }
  M.nod = Math.max(0, M.nod - dt); const want = M.grab ? M.want : M.nod > 0 ? Math.max(0, Math.sin(M.nod / .9 * TAU * 1.5)) * .12 : 0; M.pv += ((want - M.pull) * (M.grab ? 260 : 90) - M.pv * (M.grab ? 26 : 7)) * dt; M.pull += M.pv * dt;
  M.av += (-M.ang * 9 - M.av * .9) * dt; M.ang += M.av * dt; if (ph === 'after' && G.idle > 9) { M.tik -= dt; if (M.tik < 0) { M.tik = 6.5; M.av += .9; M.nod = .9; M.glow = 1.3; } }
  const br = Math.sin(G.t * 1.5), sl = ph === 'sleep' ? 1 : 0; M.root.position.set(M.x, M.y + M.off, M.z); M.root.rotation.z = M.ang * .22; M.body.position.y = -M.pull * .55; M.body.scale.set(1 - br * .012, 1 + br * .016 + M.pull * .06, 1); M.body.rotation.z = -.05 + Math.sin(G.t * .8) * .03; M.mouth.scale.set(1 + sl * .5, .55 + .20 * br + sl * .8, .5);
  const L = .20 + M.pull * .55; M.cord2.scale.y = L; M.cord2.position.y = -L / 2; M.knob.position.y = -L - .10; M.knob.rotation.z = Math.sin(G.t * 1.3) * .12 + M.ang * .5; M.glow = damp(M.glow, sl ? 1.7 : .75, 2.2, dt); M.mesh.material.uniforms.uEm.value = .30 + .22 * M.glow; M.knob.material.uniforms.uEm.value = .45 + .25 * M.glow + .12 * Math.sin(G.t * 2.4);
}
/* ---- おやすみ：右の水槽から順に光が月へ帰り、魚たちは目をとじる ---- */
const SLEEP_T = 7.4;
function goodNight() {
  if (G.phase !== 'after') return; setPhase('sleep'); G.slept = 0; G.show2 = 0; G.sky = 0; G.fing = null; SND.mood = 'sleep'; sfx('lullaby'); PG.joy = 0; moonPos(PG.look); PG.lookT = SLEEP_T; PG.tx = 1.3; PG.tz = 1.6; MOON.pull = Math.max(MOON.pull, .3);
  const p = moonPos(V3()); ringFx(p, 1.0, C_WARM, 1.2, .8); ringFx(p, 1.8, [1.1, .9, .7], 1.6, .6);
}
function sleepTank(i) {
  const t = TANKS[i], own = fish.filter(f => f.t === i), to = moonPos(V3()), c = rgb(HUES[G.hue[i]].em, 1.2); own.forEach((f, k) => { const p = fishW(f, V3()), m = p.clone().lerp(to, .5); m.y += .8; m.z += .7; fx({ kind: K_GLOW, path: bez(p, m, to), life: 1.5 + k * .05, size: .26, col: c, trail: 9, fo: .93, delay: k * .05, end: k % 3 ? null : () => { MOON.glow = 1.9; } });
    Object.assign(f, { lit: 0, wk: 0, ch: 0, prime: 0, pr: 0, cheer: 0, dyeT: 0, wig: 0, spin: 0, puffT: 0, hue: i }); const s = stones[f.stone]; s.T = 0; s.want = null; });
  G.cnt[i] = 0; G.full[i] = 0; G.hue[i] = i; G.recol[i] = 0; SND.layers = G.full.reduce((a, b) => a + b, 0); sfx('sleepy', 6 - i); bubbles(toWorld(t, 0, lerp(t.y0, t.y1, .6), -.2, V3()), 5);
}
function sleepTick() {
  while (G.slept < NT && G.pt > .7 + G.slept * .68) sleepTank(NT - 1 - G.slept++);
  if (G.pt > SLEEP_T) { setPhase('play'); Object.assign(G, { done: 0, passT: 9, pass: 0, song2: 0, act: null, vf: null, idle: 0, hint: 0, nights: (G.nights || 0) + 1 }); G.demo = Math.max(1, G.demo); MP.on = 0; MANTA.mesh.visible = false; SND.mood = 'calm'; PG.look.set(0, 2.4, 12); PG.hop = .5; sfx('penguin'); }
}
