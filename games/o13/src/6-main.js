/* ============================================================
   6. ひかり・あそび・じかん
   ============================================================ */
const sun = new T.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 13, bottom: -13, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.radius = 2.5; scene.add(sun, sun.target); sun.target.position.set(0, 1, -1.5);
const hemi = new T.HemisphereLight('#cfe6ff', '#8a9a5a', 1.2); scene.add(hemi);
const LIGHT = [
  { sun: '#fff0dc', i: 3.0, sky: '#d3e4ff', gr: '#c9a59a', h: 1.75, fog: '#f3d6df', top: '#6da9ea', dir: [-.50, .78, .52] },
  { sun: '#fff6df', i: 3.7, sky: '#bcdcff', gr: '#8fae52', h: 1.55, fog: '#b9e2f5', top: '#2f86e6', dir: [-.28, .95, .42] },
  { sun: '#ffd09a', i: 3.3, sky: '#e6d2dc', gr: '#c08a52', h: 1.5, fog: '#f7d0a2', top: '#7c93c8', dir: [-.74, .52, .46] },
  { sun: '#ffeadb', i: 2.75, sky: '#c6d6fb', gr: '#b7c0e2', h: 1.55, fog: '#d9e2f4', top: '#7f98cf', dir: [-.60, .58, .52] }
].map(l => ({ ...l, sun: lin(l.sun), sky: lin(l.sky), gr: lin(l.gr), fog: lin(l.fog), top: lin(l.top), dir: V3(...l.dir).normalize() }));
const L0 = { a: new T.Color(), v: V3() };
function lightUpdate(t) {
  const S = season.Sd(.36); U.uGS.value = S; const f = S - Math.floor(S), a = LIGHT[((Math.floor(S) % 4) + 4) % 4], b = LIGHT[(((Math.floor(S) + 1) % 4) + 4) % 4], cl = .93 + .07 * Math.sin(t * .13) + .04 * Math.sin(t * .31);
  sun.color.lerpColors(a.sun, b.sun, f); sun.intensity = mix(a.i, b.i, f) * cl; hemi.color.lerpColors(a.sky, b.sky, f); hemi.groundColor.lerpColors(a.gr, b.gr, f); hemi.intensity = mix(a.h, b.h, f); U.uFog.value.lerpColors(a.fog, b.fog, f); U.uTop.value.lerpColors(a.top, b.top, f); U.uSunCol.value.copy(sun.color);
  U.uSun.value.lerpVectors(a.dir, b.dir, f).add(L0.v.set(Math.sin(t * .045) * .22, Math.sin(t * .03) * .05, 0)).normalize(); sun.position.copy(sun.target.position).addScaledVector(U.uSun.value, 30);
}

/* ---------- 季節がすすむ ---------- */
let doneT = 0, idleT = 0, total = 0;
function onFlip() {
  season.push(); sand.flip(Math.abs(flip.idx) % 2 ? 1 : -1); pushRing(season.n & 3); doneT = 0; U.uYear.value = Math.floor(season.n / 4);
  sfx.chime(season.n & 3); total++; ripple(POND.x - 1, POND.z, .5);
  for (let i = 0; i < 26; i++) { const a = Math.random() * TAU; air.emit('sand', Math.cos(a) * 1.4, .7, Math.sin(a) * 1.4, Math.cos(a) * 3, 1.6 + Math.random() * 1.5, Math.sin(a) * 3, { q: season.n & 3, life: 1.2 + Math.random() }); }
}
season.push(); season.fronts[0].p = .20; U.uYear.value = 1; pushRing(0);
function frontsUpdate(dt) {
  const F = season.fronts, up = Math.abs(Math.cos(flip.th)) > .5; const done = sand.passed >= sand.topAtFlip * .965; if (done) doneT += dt; else if (up && sand.flow < .05) { sand.idle = (sand.idle || 0) + dt; if (sand.idle > 2.5) { sand.passed = sand.topAtFlip; } } else sand.idle = 0;
  F.forEach((f, i) => { if (i === F.length - 1) { const tg = done ? 9 : 1.0 * sand.passed / sand.topAtFlip; f.p += clamp(tg - f.p, 0, dt * (done ? .30 : .5)); } else f.p = Math.max(f.p + dt / 7, F[i + 1].p + .13); });
  while (F.length && F[0].p >= 1.12) { F.shift(); season.base++; }
  for (let i = 0; i < NF; i++) U.uP.value[i] = F[i] ? F[i].p : -1; U.uBase.value = season.base;
  if (season.base >= 400) { season.base -= 400; season.n -= 400; men.forEach(m => m.S0 -= 400); }
  for (let q = 0; q < 4; q++) season.ages[q] = Math.min(1.5, season.ages[q] + dt / 55); U.uAge.value.set(...season.ages); U.uFlow.value = Math.min(1, U.uFlow.value + dt / 5);
  for (const p of Plants.all) { let v = false; for (let s = season.base; s <= season.n; s++) { const k = (s - p.q + 4000) % 4; if (k < 2) v = true; } p.mesh.visible = v; }
  // 波のふちで砂がきらきら跳ねる
  for (const f of F) if (f.p > .05 && f.p < .95) for (let k = 0; k < 14; k++) { if (Math.random() > dt * 60 * .5) continue; const a = Math.random() * TAU, r = Math.pow(f.p, 1.25) * 27 * rr(.8, 1.2), x = Math.cos(a) * r, z = Math.sin(a) * r / 1.12; if (z > 10 || Math.abs(x) > 15 || z < -9) continue; if (Math.abs(delayAt(x, z) - f.p + .03) < .02) { const c = Math.cos(a), s = Math.sin(a); air.emit('sand', x, groundH(x, z) + .1, z, c * 1.2, 1 + Math.random() * 1.6, s * 1.2, { q: (season.base + F.indexOf(f) + 1) & 3, life: .9 + Math.random() * .7 }); } }
}

/* ---------- 積もる・とける・しみる・かわく（地面を8回に分けて計算） ---------- */
let slice = 0;
function depUpdate(dt) {
  const K = 8, n = GN * GN, a = slice * n / K, b = a + n / K; slice = (slice + 1) % K; const D = dt * K; const base = season.base, F = season.fronts;
  const E = q => Math.exp(-D / q), e20 = E(20), e30 = E(30), e35 = E(35), e45 = E(45), e90 = E(90), e8 = E(8);
  for (let i = a; i < b; i++) {
    const k = i * 4, d = cellD[i]; let S = base; for (let j = 0; j < F.length; j++) S += sstep(0, .1, F[j].p - d); const q = ((S + .5) | 0) & 3, tr = cellTree[i], nz = cellN[i]; let P = depA[k], W = depA[k + 1], L = depA[k + 2], H = depA[k + 3], sp = depB[k], tm = depB[k + 1], st = depB[k + 2];
    if (q === 3) { const lay = .10 + .14 * nz; if (W < lay) W += D * .12; W += (1 - W) * D * .011 * (1 - tr * .35); H *= e20; sp *= e35; P *= e35; L *= E(140); }
    else {
      if (W > 0) { const m = Math.min(W, D * (q === 0 ? (W > .55 ? .2 : .012 + .075 * (1 - nz) * (1 - tr * .45) + .02 * season.ages[0]) : .09)); W -= m; H = Math.min(1, H + m * 1.05); }
      if (q === 0) { const g = .06 + .66 * tr; if (P < g) P += D * .022 * (.3 + tr); L *= e30; sp *= e35; H *= E(17); }
      else if (q === 1) { P *= e35; L *= e20; H *= e8; if (sp < .10) sp += D * .001; }
      else { const g = .16 + .70 * tr; if (L < g) L += D * .030 * (.35 + tr); P *= e20; sp *= e90; H *= e8; }
    }
    st = Math.max(st * e90, H * .65); tm *= e30;
    depA[k] = P; depA[k + 1] = W; depA[k + 2] = L; depA[k + 3] = H; depB[k] = sp; depB[k + 1] = tm; depB[k + 2] = st;
    bytA[k] = P * 255; bytA[k + 1] = W * 255; bytA[k + 2] = L * 255; bytA[k + 3] = H * 255; bytB[k] = sp * 255; bytB[k + 1] = tm * 255; bytB[k + 2] = st * 255; bytB[k + 3] = depB[k + 3] * 255;
  }
  tDepA.needsUpdate = true; tDepB.needsUpdate = true;
}

/* ---------- 木から舞いおちる ---------- */
function treesUpdate(dt) {
  trees.forEach((t, i) => {
    if (i > 5) return; const q = qAt(t.x, t.z), big = i < 2 ? 1 : .3; let rate = [1.2 + 2.2 * season.ages[0], .15, 1.8 + 1.6 * season.ages[2], .5][q] * big; const sh = t.shake; if (sh > 0) { rate += [22, 16, 24, 26][q] * sh; t.shake = Math.max(0, sh - dt * .8); }
    if (air.free() < 60) return; let n = rate * dt; while (n > 0) { if (Math.random() < n) { const p = t.tips[Math.random() * t.tips.length | 0]; if (q === 1 && Math.random() < .8) air.emit('leaf', p.x, p.y, p.z, 0, 0, 0, { s: .6 }); else air.emit(q === 1 ? 'petal' : KIND[q], p.x + rr(-.4, .4), p.y, p.z + rr(-.4, .4), 0, 0, 0); } n--; }
  });
  if (qAt(-7, 1) === 1 && season.ages[1] > .45 && Math.random() < dt * 1.6) { const i = Math.random() * sunflowers.n | 0, p = sunflowers.pos; air.emit('sun', p[i * 3], p[i * 3 + 1] + 2.2, p[i * 3 + 2]); }
}

/* ---------- さわる ---------- */
const spotFree = (x, z) => clear(x, z, 0);
let combo = 0;
function touchGround(x, z, auto = false) {
  const q = qAt(x, z), now = U.uTime.value, pan = x / 12; if (!auto) { sfx.tap(q, pan); bunnyCurious(x, z); }
  if (pondE(x, z) < 1) {
    if (q === 3 && season.ages[3] > .12) { cracks[crI = (crI + 1) % 5].set(x, z, .7 + Math.random() * .5, Math.random()); if (!auto) sfx.note(1320, .05, .7, 'sine', 0, .1, pan); sparkle(x, .05, z, 6, 3); }
    else { ripple(x, z, 1); if (!auto) sfx.drop(pan); for (let i = 0; i < 9; i++) { const a = Math.random() * TAU; air.emit('drop', x, 0, z, Math.cos(a) * 1.1, 2 + Math.random() * 1.6, Math.sin(a) * .9, { s: .7 }); } } return;
  }
  const y = groundH(x, z);
  if (!auto) sparkle(x, y + .1, z, 7, q);
  if (!spotFree(x, z)) { puff(x, y, z, 8, .9); return; }
  if (q === 0) { const c = ['#ff4f6d', '#ff7bb0', '#ffc93c', '#fff4f0', '#b26bff', '#ff8a4c'][combo++ % 6]; for (let i = 0; i < 4; i++) { const a = i * 2.1 + rnd() * 2, r = i ? .42 : 0, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r * .8; if (!spotFree(X, Z)) continue; i % 2 ? daisies.put(X, Z, rr(1.1, 1.6), i === 1 ? '#fff' : '#ffc6dc', now + i * .12) : tulips.put(X, Z, rr(1.1, 1.5), c, now + i * .12); } puff(x, y, z, 4, .7); butterflies.call(x, y + .6, z); }
  else if (q === 1) { let near = false; for (let i = 0; i < sunflowers.n; i++) if (Math.hypot(sunflowers.pos[i * 3] - x, sunflowers.pos[i * 3 + 2] - z) < .62) near = true; if (!near) sunflowers.put(x, z, z > 3 ? rr(.5, .7) : rr(.85, 1.35), null, now); else for (let i = 0; i < 9; i++) air.emit('sun', x + rr(-.3, .3), y + 2.2, z, rr(-1, 1), rr(1, 2), rr(-.5, .5)); butterflies.call(x, y + 1.6, z); }
  else if (q === 2) { puff(x, y, z, 11, 1.15); for (let i = 0; i < 2; i++) { const X = x + (i ? .38 : 0), Z = z + (i ? .2 : 0); if (spotFree(X, Z)) mushrooms.put(X, Z, rr(1, 1.9), ['#e8402c', '#d98324', '#c77bd0', '#f0b030'][combo++ % 4], now + i * .15); } dragonflies.call(x, y + 1, z); }
  else { const m = men.find(m => m.on && m.melt === 0 && Math.hypot(m.x - x, m.z - z) < 1.05); puff(x, y, z, 7, .8); if (m) { m.st = Math.min(3, m.st + 1); m.wob = 1; if (m.st === 3 && !auto && !m.done) { m.done = true; sfx.chime(3); bunny.joy(); } } else { const n = makeMan(x, z); n.done = false; } if (!auto) sfx.soft(); }
}
let curT = 0; function bunnyCurious(x, z) { if (U.uTime.value < curT || bunny.busy) return; curT = U.uTime.value + 2.5; const s = x > bunny.x ? -1 : 1; bunny.go(x + s * 1.1, z + .5, () => { bunny.look = { x, z }; bunny.wigg = 1; }); }
function stroke(x, z, dx, dz, len) { // なでる：雪にみぞ、落ち葉はくるり、草はたおれる
  const q = qAt(x, z); if (pondE(x, z) < .98) { if (Math.random() < .3) { if (q === 3 && season.ages[3] > .12) { sparkle(x, 0, z, 1, 3); } else ripple(x, z, .45); } return; }
  let lift = 0; dab(x, z, .72, (f, k) => { const g = Math.min(1, f * 1.4); const L = depA[k + 2], P = depA[k]; lift += (L + P) * g * .05; depA[k + 1] *= 1 - .55 * g; depA[k + 2] *= 1 - .30 * g; depA[k] *= 1 - .30 * g; depB[k] *= 1 - .3 * g; depA[k + 3] *= 1 - .1 * g; depB[k + 1] = Math.min(.8, depB[k + 1] + .10 * g); });
  // 押しのけた雪は両わきに盛り上がる
  if (q === 3) for (const s of [-1, 1]) dab(x - dz * s * .85, z + dx * s * .85, .4, (f, k) => { depA[k + 1] = Math.min(1, depA[k + 1] + .07 * f); });
  const n = q === 3 ? 1 : Math.min(3, lift * 6 + (Math.random() < .35 ? 1 : 0)); for (let i = 0; i < n; i++) air.emit(q === 3 ? 'snow' : q === 1 ? (Math.random() < .5 ? 'sun' : 'petal') : KIND[q], x + rr(-.3, .3), groundH(x, z) + .1, z + rr(-.2, .2), dx * 2.5 + rr(-.6, .6), 1.4 + Math.random() * 1.5, dz * 2 + rr(-.4, .4), { s: .9 });
}

/* ---------- ゆび ---------- */
const ray = new T.Raycaster(), ptr = new Map(), v2 = new T.Vector2(), tmpV = V3();
const toRay = (x, y) => { const r = canvas.getBoundingClientRect(); v2.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, camera); return ray.ray; };
function hitGround(R) { let t = 0; const p = V3(); for (let i = 0; i < 160; i++) { p.copy(R.origin).addScaledVector(R.direction, t); const h = p.y - groundH(p.x, p.z); if (h < .02) return p; t += Math.max(.05, h * .6); if (t > 60) return null; } return null; }
function hitGlass(R) { const t = (HC.z + .6 - R.origin.z) / R.direction.z; const p = R.at(t, V3()).sub(HC); const c = Math.cos(-flip.th), s = Math.sin(-flip.th), x = p.x * c - p.y * s, y = p.x * s + p.y * c; return Math.abs(x) < 2.15 && Math.abs(y) < 3.3 ? p : null; }
function hitTree(R) { let best = null, bd = 99; trees.forEach((t, i) => { if (i > 5) return; for (const [c, r] of [[t.c, t.R * .85], [V3(t.x, t.y + t.H * .25, t.z), .7]]) { tmpV.copy(c).sub(R.origin); const d = tmpV.dot(R.direction), q = Math.sqrt(Math.max(0, tmpV.lengthSq() - d * d)); if (q < r && d < bd) { bd = d; best = t; } } }); return best && { t: best, d: bd }; }
function hitBunny(R) { tmpV.set(bunny.x, .65, bunny.z).sub(R.origin); const d = tmpV.dot(R.direction); return tmpV.lengthSq() - d * d < .62; }
function down(id, x, y) {
  idleT = 0; const R = toRay(x, y), p = { x, y, x0: x, y0: y, t: performance.now(), mode: 'none', moved: 0 }; ptr.set(id, p);
  const gl = hitGlass(R); if (hitBunny(R)) { bunny.joy(); bunny.busy = false; sfx.note(sfx.hz(season.n & 3, 5), .1, .5); sfx.note(sfx.hz(season.n & 3, 7), .1, .8, 'sine', .1); p.mode = 'bunny'; return; }
  if (gl && !flip.grab) { p.mode = 'glass'; p.lx = gl.x; p.ly = gl.y; p.side = gl.x; flip.grab = true; p.th0 = flip.th; flip.i0 = flip.idx; flip.v = 0; sfx.note(196, .05, .4); return; }
  p.mode = 'ground'; const g = hitGround(R), t = hitTree(R);
  if (t && (!g || t.d < g.distanceTo(R.origin) - 1)) { p.mode = 'air'; shake(t.t); }
  else if (g) { p.g = g; p.tap = g.clone(); setTouch(g, 1); }
  else { p.mode = 'air'; gust(R); }
}
function shake(t) { t.shake = Math.min(1.4, t.shake + 1); const q = qAt(t.x, t.z); sfx.tap(q, t.x / 12); sfx.puff(1200, 500, .03, .6); if (q === 3) for (let i = 0; i < 5; i++) { const p = t.tips[Math.random() * t.tips.length | 0]; air.emit('snow', p.x, p.y, p.z, 0, 0, 0, { s: 1.6 }); } }
function gust(R) { const p = R.at(17, V3()); windBoost = 1.6; sfx.tap(U.uGS.value & 3, p.x / 12); const q = Math.round(U.uGS.value) & 3; for (let i = 0; i < 10; i++) air.emit(KIND[q], p.x + rr(-1, 1), p.y + rr(-.6, .6), p.z + rr(-1, 1), rr(-1, 2), rr(-.2, 1), rr(-1, 1)); }
function setTouch(g, s) { const u = U.uTouch.value; u.x = g.x; u.y = g.z; u.z = s; look.set(g.x, g.y + 1.2, g.z + 2.5); lookT = 5; }
function move(id, x, y) {
  const p = ptr.get(id); if (!p) return; idleT = 0; p.moved = Math.max(p.moved, Math.hypot(x - p.x0, y - p.y0)); const R = toRay(x, y); p.x = x; p.y = y;
  if (p.mode === 'glass') { const t = (HC.z + .6 - R.origin.z) / R.direction.z, q = R.at(t, V3()).sub(HC), dx = q.x - p.lx, dy = q.y - p.ly, r2 = Math.max(1.6, p.lx * p.lx + p.ly * p.ly); const d = clamp((p.lx * dy - p.ly * dx) / r2, -.5, .5); flip.th += d; const now = performance.now(), dt = Math.max(.004, (now - (p.lt || now - 16)) / 1000); p.lt = now; flip.v = mix(flip.v, clamp(d / dt, -7, 7), .4); p.lx = q.x; p.ly = q.y; }
  else if (p.mode === 'ground') { const g = hitGround(R); if (!g || !p.g) return; const d = Math.hypot(g.x - p.g.x, g.z - p.g.z); if (d > .16) { const n = Math.min(8, Math.ceil(d / .35)), dx = (g.x - p.g.x) / d, dz = (g.z - p.g.z) / d; for (let i = 1; i <= n; i++) stroke(mix(p.g.x, g.x, i / n), mix(p.g.z, g.z, i / n), dx, dz, d); p.g = g; rubV = 1; if (p.moved > 14) { p.drag = true; p.acc = (p.acc || 0) + d; if (p.acc > 1.6) { p.acc = 0; sfx.note(sfx.hz(qAt(g.x, g.z), (p.nn = ((p.nn || 0) + 1)) % 8), .055, 1, 'sine', 0, .12, g.x / 12); if (qAt(g.x, g.z) < 2) butterflies.call(g.x, 1, g.z); } } } setTouch(g, 1); }
  else if (p.mode === 'air' && p.moved > 30 && Math.random() < .25) { gustAt(R); }
}
function gustAt(R) { windBoost = Math.min(2, windBoost + .3); const p = R.at(16, V3()), q = Math.round(U.uGS.value) & 3; if (p.y > .3) air.emit(KIND[q], p.x, p.y, p.z, rr(-1, 1), rr(0, 1), 0); }
function up(id) {
  const p = ptr.get(id); if (!p) return; ptr.delete(id); idleT = 0;
  if (p.mode === 'glass') { const tap = p.moved < 16 && performance.now() - p.t < 700; if (tap) { flip.grab = false; flip.th = p.th0; flip.rest = Math.round(flip.th / Math.PI); if (!flip.tap(p.side > 0 ? -1 : 1)) flip.release(); } else { flip.release(); if (flip.rest !== flip.idx) sfx.whoosh(); } }
  if (p.mode === 'ground' && !p.drag && p.tap) touchGround(p.tap.x, p.tap.z);
}
canvas.addEventListener('pointerdown', e => { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (_) { } down(e.pointerId, e.clientX, e.clientY); });
canvas.addEventListener('pointermove', e => { e.preventDefault(); move(e.pointerId, e.clientX, e.clientY); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, e => up(e.pointerId));
for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dblclick', 'wheel']) document.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });

/* ---------- だれもさわらない時も、庭は生きている ---------- */
const look = V3(0, 6, 20); let lookT = 0, windBoost = 0, rubV = 0, natT = 3, natN = 0;
function nature(dt) {
  idleT += dt; natT -= dt;
  if (natT < 0) { natT = rr(2.2, 4.5); natN++; const wide = () => { const z = rr(-2, 5.6); return [rr(-1, 1) * viewX(z) * .92, z]; }; let [x, z] = wide(); const q = qAt(x, z); if (q === 3) { const m = men.find(m => m.on && m.melt === 0 && m.st < 3); if (m && natN % 2) touchGround(m.x, m.z, true); else if (men.filter(m => m.on).length < 2 && clear(x, z, .6)) touchGround(x, z, true); else if (Math.random() < .5) shakeSoft(); } else if (Math.random() < .55 && idleT > 4) touchGround(x, z, true); else if (Math.random() < .5) { ripple(POND.x + rr(-2, 2), POND.z + rr(-.8, .8), .5); } else shakeSoft(); }
  // 砂がおちきって しばらくすると、砂時計がゆらゆら さそう → うさぎが来て、ひっくり返す
  const wait = doneT > 4 && !flip.grab; flip.hint = wait && (doneT % 6) < 1.6 ? Math.sin(doneT * 9) * .11 * Math.sin((doneT % 6) / 1.6 * Math.PI) : 0; if (wait && Math.random() < dt * 5) { const a = Math.random() * TAU; air.emit('sand', Math.cos(a) * 3.1, HC.y + Math.sin(a) * 3.1, .8, -Math.sin(a) * 1.4, Math.cos(a) * 1.4 + .8, 0, { q: (season.n + 1) & 3, life: 1.1, tile: 9 }); }
  if (doneT > 9 && idleT > 11 && !bunny.busy) { bunny.busy = true; bunnyFlipT = 14; const s = bunny.x > 0 ? 1 : -1; bunny.go(s * 2.5, 1.15, () => { bunny.look = { x: 0, z: .4 }; bunny.st = 'wait'; bunny.t = 1; setT(.7, () => { if (idleT < 1 || !bunny.busy) { bunny.busy = false; bunny.st = 'idle'; return; } bunny.push = 1; setT(.28, () => { flip.tap(s); bunny.joy(); bunny.st = 'idle'; bunny.busy = false; idleT = 5; }); }); }); }
  if (bunny.busy && (bunnyFlipT -= dt) < 0) { bunny.busy = false; bunny.st = 'idle'; if (idleT > 5) flip.tap(1); idleT = 5; }
}
let bunnyFlipT = 0; const timers = []; const setT = (t, f) => timers.push({ t, f });
function shakeSoft() { const t = trees[Math.random() * 2 | 0]; t.shake = Math.max(t.shake, .35); windBoost = 1; }

/* ---------- まいフレーム ---------- */
let acc = 0;
function update(dt) {
  const t = U.uTime.value += dt; for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) < 0) { const f = timers[i].f; timers.splice(i, 1); f(); }
  windBoost = Math.max(0, windBoost - dt * .5); const w = .55 + .35 * Math.sin(t * .21) + .25 * Math.sin(t * .57 + 1) + windBoost; U.uWind.value.set(w, 0, .25 * Math.sin(t * .13));
  flip.update(dt); acc += dt; let n = 0; const rate = sand.total / (12.5 * 60); while (acc > 1 / 60 && n < 4) { acc -= 1 / 60; n++; sand.step(flip.th, season.n & 3, rate / 2); sand.step(flip.th, season.n & 3, rate / 2); } if (n === 4) acc = 0; if (sand.dirty) sand.paint();
  frontsUpdate(dt); depUpdate(dt); lightUpdate(t); treesUpdate(dt); nature(dt); air.update(dt); butterflies.update(dt); dragonflies.update(dt); bunny.update(dt); for (const m of men) manUpdate(m, dt); for (const c of cracks) if (c.z > 0 && qAt(POND.x, POND.z) !== 3) c.z = Math.max(0, c.z - dt * .05);
  const u = U.uTouch.value; if (![...ptr.values()].some(p => p.mode === 'ground')) u.z = Math.max(0, u.z - dt * 1.6); lookT -= dt; if (lookT < 0) look.copy(U.uSun.value).multiplyScalar(26).add(V3(0, -4, 22)); U.uLook.value.lerp(look, Math.min(1, dt * 1.8));
  rubV = Math.max(0, rubV - dt * 3); sfx.update(season.n & 3, sand.flow, w * .3, rubV);
  camera.position.set(CAM0.x + Math.sin(t * .07) * .55, CAM0.y + Math.sin(t * .11) * .12, CAM0.z); camera.lookAt(LOOK0); camera.updateMatrixWorld();
}
let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.7);
function resize() { W = window.innerWidth; H = window.innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.fov = FOV; if (camera.aspect < 1.25) camera.fov = 2 * Math.atan(Math.tan(FOV * Math.PI / 360) * 1.25 / camera.aspect) * 180 / Math.PI; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); resize();
let last = 0, frame = 0, slow = 0, manual = false;
function draw() { if (frame++ % 2 === 0) renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }
function loop(now) {
  requestAnimationFrame(loop); if (manual) return; const raw = (now - last) / 1000; last = now; if (raw > 1 || raw <= 0) return; const dt = Math.min(raw, .05);
  // 重い時は解像度をそっと下げる
  if (frame > 90) { slow = mix(slow, raw > .0205 ? 1 : 0, .03); if (slow > .6 && dpr > .95) { dpr = Math.max(.95, dpr - .2); slow = 0; frame = 1; resize(); } }
  update(dt); draw();
}
canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => location.reload());
window.__game = { 
  state: () => ({ season: season.n & 3, n: season.n, base: season.base, fronts: season.fronts.map(f => +f.p.toFixed(3)), theta: +flip.th.toFixed(3), passed: sand.passed, top: sand.topAtFlip, total: sand.total, grains: sand.g.reduce((a, v) => a + (v ? 1 : 0), 0), flow: +sand.flow.toFixed(2), doneT, idleT, ages: season.ages.map(a => +a.toFixed(2)), men: men.filter(m => m.on).map(m => [m.st, +m.melt.toFixed(2)]), bunny: [+bunny.x.toFixed(1), +bunny.z.toFixed(1), bunny.st], air: 560 - air.free(), sun: sunflowers.n, tulip: tulips.n, dpr, tri: renderer.info.render.triangles, calls: renderer.info.render.calls }),
  manual(v = true) { manual = v; }, advance(s, h = 1 / 60) { for (let i = 0, n = Math.round(s / h); i < n; i++) update(h); }, draw, flip: d => flip.tap(d || 1),
  at(x, z) { const p = V3(x, groundH(x, z), z).project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }, touch: (x, z) => touchGround(x, z), mean: (c) => { let s = 0; const a = c < 4 ? depA : depB; for (let i = c & 3; i < a.length; i += 4) s += a[i]; return s / (GN * GN); }
};
update(1 / 60); requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); });
