"use strict";
/* ============================================================ あそびの進行
   play   : 水槽にさわると、ねむっている魚が1匹ずつ光る。光は床と壁へひろがる
   gather : 7つの水槽が全部光ると、床のモザイクの光が天井へのぼる
   manta  : その光をまとったマンタが天井を泳ぎ、光の粒が降る
   after  : 魚は光ったまま。さわった水槽の色が変わる。全部の色を変えると、またマンタが来る
   sleep  : 三日月を引くと、光が月へ帰って魚がねむる → play へ（赤ちゃんマンタはそのまま残る） */
const G = { phase: 'play', pt: 0, t: 0, idle: 0, touched: false, tilt: 0, tiltT: 0, demo: 0, hint: 0, shows: 0, full: new Array(NT).fill(0), lev: new Float32Array(NT), rad: new Float32Array(NT), cnt: new Array(NT).fill(0), hue: TANKS.map((_, i) => i), recol: new Array(NT).fill(0), flow: new Float32Array(12), camx: 0, sky: 0, taps: 0, burst: new Float32Array(NT) };
const TC = HUES.map(h => ({ hi: h.hi.clone(), mid: h.mid.clone(), lo: h.lo.clone(), em: h.em.clone() }));   // いま見えている水槽の色（目標の色へなめらかに寄る）
const fish = [], stones = [], tq = TANKS.map(t => new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.atan2(t.nx, t.nz)));
const COUNTS = [8, 7, 12, 10, 5, 6, 8];
const ROSTER = [[['clown', 8]], [['fugu', 7]], [['chromis', 12]], [['mola', 2], ['tang', 4], ['butter', 4]], [['jelly', 5]], [['horse', 6]], [['eel0', 5], ['eel1', 3]]];
const SIZE = { jelly: .74, horse: 1.22, eel0: 1.36, eel1: 1.36 }, MOVE = { chromis: 'helix', jelly: 'jelly', horse: 'horse', eel0: 'eel', eel1: 'eel' };
function initFish() {
  const r = mulberry(77); let si = 0;
  TANKS.forEach((t, i) => { const put = [];
    ROSTER[i].forEach(([kind, n], ki) => { const sp = SP[kind], size = SIZE[kind] || sp.size, mv = MOVE[kind] || 'swim';
      for (let k = 0; k < n; k++) { const f = { t: i, kind, sp, mv, size: size * lerp(.88, 1.12, r()), seed: r() * 100, lit: 0, g: 0, dye: 0, dyeT: 0, prime: 0, open: 0, ph: r() * 9, amp: .03, bend: 0, vx: 0, vy: 0, vd: 0, yaw: r() < .5 ? 0 : -PI, pitch: -.12, roll: 0, puff: 0, puffT: 0, wig: 0, spin: 0, wk: 0, w: lerp(.8, 1.2, r()), hue: i, k, stone: 0 };
        if (mv === 'helix') { f.a = k / n * TAU * 2.0; f.hy = lerp(t.y0 + .75, t.y1 - .55, (k + .5) / n); f.x = Math.cos(f.a) * .28; f.y = f.hy; f.d = Math.sin(f.a) * .28; }
        else if (mv === 'jelly') { f.hy = lerp(t.y0 + .95, t.y1 - .40, (k + .5) / n); f.hx = (k % 2 ? 1 : -1) * .12; f.x = f.hx; f.y = f.hy; f.d = (k % 2 ? .06 : -.10); f.size *= .92; }
        else if (mv === 'eel') { const row = (k + ki) % 2; f.x = lerp(-t.hw + .22, t.hw - .22, ki ? [.10, .47, .86][k] : [.0, .25, .60, .74, 1][k]); f.d = ki ? -.95 : -.55 - (k % 2) * .8; f.y = sandY(t, f.x, f.d) - .05; f.E = .26; f.ET = lerp(1.15, 1.75, r()) + (f.d < -.8 ? .45 : 0); f.yaw = r() < .75 ? 0 : -PI; f.yaw += rnd(-.5, .1); }
        else { let best = null; const m = f.size * (mv === 'horse' ? .22 : .46) + .04, my = f.size * (kind === 'mola' ? .62 : mv === 'horse' ? .50 : .34); for (let q = 0; q < 60; q++) { const x = lerp(-t.hw + m, t.hw - m, r()), y = lerp(t.y0 + .30 + my, t.y1 - .35 - my, r()); if (!inArch(t, x, y + my * .8, .12) || !inArch(t, x - m * .8, y, 0) || !inArch(t, x + m * .8, y, 0)) continue; let d = 9; for (const o of put) d = Math.min(d, Math.hypot(x - o.x, (y - o.y) * 1.25) / (.5 * (f.size + o.s))); if (kind === 'mola') d = -Math.abs(y - (k ? 4.35 : 2.45)) - Math.abs(x - (k ? .45 : -.4)); if (!best || d > best.d) best = { x, y, d }; } f.x = f.hx = best.x; f.y = f.hy = best.y; f.d = f.hd = -lerp(.45, 1.35, r()); if (mv === 'horse') { const a = k / n * TAU + .35; f.x = f.hx = Math.cos(a) * t.hw * .58; f.y = f.hy = lerp(t.y0 + .85, t.ys + .15, .5 + .5 * Math.sin(a)); f.d = f.hd = -.7 - .3 * Math.cos(a); } if (kind === 'mola') f.d = f.hd = -1.5; put.push({ x: f.x, y: f.y, s: f.size }); }
        f.col = HUES[i].em.clone(); f.ix = fish.filter(q => q.t === i).length; fish.push(f); } }); });
  /* 石は左から右へ、水槽の順。中では魚の並びをまぜて割り当てる */
  TANKS.forEach((_, i) => { const own = fish.filter(f => f.t === i); own.forEach((f, k) => { f.stone = si + (k * 5) % own.length; if (own.length % 5 === 0) f.stone = si + (k * 3) % own.length; }); si += own.length; });
  for (let k = 0; k < si; k++) stones.push({ g: 0, T: 0, col: new THREE.Color(), f: fish.find(f => f.stone === k), up: 0 });
}
const fishW = (f, o) => { const t = TANKS[f.t]; if (f.mv === 'eel') return toWorld(t, f.x + (Math.cos(f.yaw) > 0 ? .14 : -.14), f.y + Math.max(.1, f.E * f.size - .05), f.d, o); return toWorld(t, f.x, f.y, f.d, o); };
const setPhase = p => { G.phase = p; G.pt = 0; };
/* ---- 1匹が光る ---- */
function wake(f, delay = 0) { if (f.lit || f.wk > 0) return; f.wk = Math.max(.001, delay); }
function lightUp(f) {
  f.lit = 1; f.wk = 0; f.g = 2.3; f.wig = 1; f.spin = 1; f.puffT = 1.4; f.prime = 0; const i = f.t, n = ++G.cnt[i], c = rgb(HUES[f.hue].em, 1.2), p = fishW(f, _pv).clone(); f.hue = G.hue[i]; f.col.copy(HUES[f.hue].em); if (f.hue !== i) { f.dyeT = 1; f.dye = 1; }
  sfx('wake', i, n); sparkle(p, 9, c, .8, .15); ringFx(p, .55, c, .7, .7); bubbles(p, 4);
  /* 光のしずくが、床のモザイクの石へ */
  const s = stonePos(f.stone, V3()), mid = p.clone().lerp(s, .5); mid.y += .7; mid.z += 1.1; const k = f.stone; fx({ kind: K_GLOW, path: bez(p, mid, s), life: 1.05, size: .34, col: c, trail: 26, fo: .97, delay: .12, end: () => { const q = stones[k]; q.T = 1; q.g = 2.6; q.want = null; q.col.copy(f.col); sfx('stone', n); sparkle(s, 4, c, .5, .10); ringFx(s, .30, c, .6, .6); } });
  /* 光った魚が多い水槽ほど、管をとおってとなりの魚を起こしかける */
  const ns = [i - 1, i + 1].filter(j => j >= 0 && j < NT && !G.full[j]); if (ns.length && n > 1) { sendPrime(i, ns[n % ns.length], .5); if (n > 5 && ns.length > 1) sendPrime(i, ns[(n + 1) % ns.length], 1.1); }
  if (n >= COUNTS[i]) completeTank(i);
}
function sendPrime(i, j, delay = 0) {
  const c = fish.filter(f => f.t === j && !f.lit && !f.wk && !f.prime && !f.pr); if (!c.length) return; const f = pick(c); f.pr = 1; const pi = Math.min(i, j), cv = W.pipes[pi], dir = j > i ? 1 : -1, co = rgb(HUES[G.hue[i]].em, 1.1), n = j > i ? pi : 6 + pi; G.flow[n] = Math.min(1.4, G.flow[n] + .7);
  fx({ kind: K_GLOW, path: (u, o) => cv.getPoint(dir > 0 ? u : 1 - u, o), life: .95, size: .26, col: co, trail: 10, fo: .98, delay, end: () => { const a = cv.getPoint(dir > 0 ? 1 : 0), b = fishW(f, V3()), m = a.clone().lerp(b, .4); m.y += .15; fx({ kind: K_GLOW, path: bez(a, m, b), life: .8, size: .22, col: co, trail: 14, fo: .97, end: () => { f.pr = 0; if (!f.lit) { f.prime = 1; f.wig = .35; sfx('prime'); ringFx(fishW(f, V3()), .34, co, .6, .5); } } }); } });
  if (!delay) sfx('flow');
}
function completeTank(i) {
  if (G.full[i]) return; G.full[i] = 1; G.burst[i] = 1; SND.layers = G.full.reduce((a, b) => a + b, 0); G.done = 0; PG.joy = 2.2; PG.look.copy(W.lampP[i]); PG.lookT = 2; sfx('full', i); sfx('penguin'); const c = rgb(HUES[G.hue[i]].em, 1.4); sparkle(W.lampP[i], 22, C_WARM, 1.5, .24); ringFx(W.lampP[i], .9, C_WARM, 1, .9);
  for (const f of fish) if (f.t === i) { f.g = Math.max(f.g, 1.45); f.wig = 1; f.cheer = 3.4; f.puffT = 2.4; } const t = TANKS[i]; for (let k = 0; k < 64; k++) { const p = toWorld(t, rnd(-t.hw, t.hw), rnd(t.y0, t.y1), .2, _pv); fx({ kind: Math.random() < .5 ? K_STAR : K_DOT, x: p.x, y: p.y, z: p.z, vx: t.nx * rnd(.3, 2.6) + rnd(-.4, .4), vz: t.nz * rnd(.3, 2.6), vy: rnd(-.1, 1.1), g: .55, drag: .5, life: rnd(1.8, 4.2), size: rnd(.07, .24), floor: 1, tw: 3, col: Math.random() < .6 ? c : C_WARM, spin: rnd(-2, 2), wob: .2 }); }
  for (const j of [i - 1, i + 1]) if (j >= 0 && j < NT && !G.full[j]) { sendPrime(i, j, .9); sendPrime(i, j, 1.5); }
}
/* ---- さわる ---- */
function tapTank(i, x, y, drag) {
  const t = TANKS[i], after = G.phase === 'after', p = toWorld(t, x, y, t.kind ? t.r : .06, V3()); G.last = i; PG.look.copy(p); PG.lookT = 2.2; penguinGo(i);
  if (!drag) { W.uRip.value[i].set(t.kind ? x : x, y, 0, 1); ripple(p, 1); sfx('glass'); ringFx(p, .34, [.7, .95, 1.3], .6, .7); }
  if (G.phase === 'sleep') return;
  const own = fish.filter(f => f.t === i), dist = f => { const w = fishW(f, V3()); return Math.hypot(w.x - p.x, w.y - p.y, (w.z - p.z) * .15); }, sl = own.filter(f => !f.lit && !f.wk).sort((a, b) => dist(a) - dist(b));
  if (after) { if (!drag || G.dragHue !== i) recolor(i, p); G.dragHue = i; return; }
  if (sl.length) { if (drag && dist(sl[0]) > .75) return; wake(sl[0], .05); fx({ kind: K_GLOW, path: bez(p.clone(), p.clone().lerp(fishW(sl[0], V3()), .5), fishW(sl[0], V3())), life: .22, size: .26, col: [.8, 1, 1.2], trail: 20 });
    /* 目ざめかけの魚は、いっしょに光る */
    const nb = [i - 1, i + 1].reduce((a, j) => a + (j >= 0 && j < NT ? G.cnt[j] / COUNTS[j] : 0), 0), max = 1 + Math.round(nb * 1.2); sl.slice(1).filter(f => f.prime).slice(0, max).forEach((f, k) => wake(f, .32 + k * .24)); }
  else { const f = own.sort((a, b) => dist(a) - dist(b))[0]; if (f) react(f); if (!drag && (G.full[i])) { const ns = [i - 1, i + 1].filter(j => j >= 0 && j < NT && !G.full[j]); if (ns.length) sendPrime(i, pick(ns)); } }
}
function react(f) { f.g = Math.max(f.g, 1.9); f.wig = 1; f.spin = 1; f.puffT = 1.6; f.hide = f.mv === 'eel' ? .7 : 0; const p = fishW(f, V3()); sparkle(p, 6, rgb(f.col, 1.2), .7, .13); bubbles(p, 4); sfx('boing', f.k); }
/* 山場のあと：さわった所から、色が1匹ずつうつっていく */
function recolor(i, p) {
  G.hue[i] = (G.hue[i] + 1) % NT; G.recol[i] = 1; const h = G.hue[i]; sfx('color', h); const own = fish.filter(f => f.t === i).map(f => ({ f, d: fishW(f, V3()).distanceTo(p) })).sort((a, b) => a.d - b.d); own.forEach(({ f }, k) => { f.ch = .06 + k * .11; f.chTo = h; });
  if (!G.show2 && G.recol.every(x => x)) G.show2 = 2.6;
}
function changeHue(f) { f.hue = f.chTo; f.g = 1.9; f.wig = .9; f.spin = Math.random() < .4 ? 1 : 0; f.puffT = 1; f.dyeT = f.hue === f.t ? 0 : 1; const p = fishW(f, V3()), c = rgb(HUES[f.hue].em, 1.2); sparkle(p, 5, c, .7, .13); const q = stones[f.stone]; q.g = 2.0; q.want = HUES[f.hue].em; if (f.k % 3 === 0) sfx('stone', f.k); }
function penguinGo(i) { const s = [-4.1, -3.7, -2.9, 1.6, 2.9, 3.7, 4.1][i], o = i === 3 ? (PG.x < 0 ? -1.75 : 1.75) : s; PG.tx = clamp(o + rnd(-.15, .15), -4.3, 4.3); PG.tz = i === 3 ? .1 : lerp(1.0, 2.0, Math.random()); }
/* ---- 魚のうごき ---- */
function moveFish(f, dt) {
  const t = TANKS[f.t], T = G.t; if (f.wk > 0) { f.wk -= dt; if (f.wk <= 0) lightUp(f); } if (f.ch > 0) { f.ch -= dt; if (f.ch <= 0) changeHue(f); }
  f.g = f.lit ? damp(f.g, 1 + .07 * Math.sin(T * 1.9 + f.seed) + (G.phase === 'manta' ? .25 : 0), 1.9, dt) : damp(f.g, 0, 2.6, dt); f.open = damp(f.open, f.lit ? 1 : f.prime ? .42 : 0, 6, dt); f.wig = Math.max(0, f.wig - dt * .8); f.spin = Math.max(0, f.spin - dt * 1.15); f.cheer = Math.max(0, (f.cheer || 0) - dt); f.puffT = Math.max(0, f.puffT - dt); f.puff = damp(f.puff, f.puffT > 0 ? (f.sp && f.sp.puff || 0) : 0, 7, dt); f.dye = damp(f.dye, f.dyeT, 3, dt); if (f.lit) f.col.lerp(HUES[f.hue].em, 1 - Math.exp(-5 * dt));
  const fg = G.fing && G.fing.i === f.t && f.lit ? G.fing : null, sp0 = Math.hypot(f.vx, f.vy); let tx, ty, td, k = 2.2, c = 2.4, mx = .9;
  if (f.mv === 'swim') {
    const s = f.seed, w = f.w * (f.sp.slow ? .30 : .52), my = f.size * (f.kind === 'mola' ? .6 : .35) + .16, cy = lerp(t.y0 + .35 + my, t.ys + t.rise * .55 - my * .4, .5), ay = (t.ys + t.rise * .55 - my * .4 - t.y0 - .35 - my) / 2, ax = t.hw - f.size * (f.kind === 'mola' ? .40 : .46) + .04;
    if (f.lit) { tx = Math.sin(T * w + s) * ax * .98 + Math.sin(T * w * 2.3 + s * 1.7) * .14; const hy = clamp((f.hy - cy) / ay, -.9, .9); ty = cy + ay * clamp(hy * .72 + .38 * Math.sin(T * w * .61 + s * 2.1), -1, 1); td = -.85 + .55 * Math.sin(T * w * .47 + s * 3.1) - (f.kind === 'mola' ? .55 : 0); if (fg && f.kind !== 'mola') { const a = s * 7; tx = lerp(tx, fg.x + Math.cos(a) * .38, .85); ty = lerp(ty, fg.y + Math.sin(a) * .34, .85); td = lerp(td, -.4, .7); k = 4; mx = 1.7; } if (f.cheer > 0) { const a = T * 2.3 + f.ix / COUNTS[f.t] * TAU; tx = Math.cos(a) * t.hw * .74; ty = cy + Math.sin(a) * ay * .82; td = -.6; k = 14; c = 5.2; mx = 3.4; } }
    else { tx = f.hx + Math.sin(T * .5 + s) * .035; ty = f.hy + Math.sin(T * .8 + s * 2) * .045; td = f.hd; }
    move(f, tx, ty, td, k, c, mx, dt); const sp = Math.hypot(f.vx, f.vy); if (f.lit && Math.abs(f.vx) > .10) f.face = f.vx > 0 ? 0 : -PI; f.face ??= f.yaw; const y0 = f.yaw; f.yaw = damp(f.yaw, f.face + (f.lit ? clamp(-f.vd * .9, -.4, .4) * (f.face ? -1 : 1) : 0), f.lit ? 4.4 : 2, dt); f.bend = damp(f.bend, clamp((f.yaw - y0) / Math.max(dt, .001) * .07, -.45, .45), 8, dt); f.pitch = damp(f.pitch, f.lit ? clamp(Math.atan2(f.vy, Math.abs(f.vx) + .28), -.6, .6) : -.16 + Math.sin(T * .8 + s) * .04, 4, dt); beat(f, sp, dt);
  } else if (f.mv === 'helix') {
    const run = damp(f.run || 0, f.lit ? 1 : 0, 1.2, dt); f.run = run; f.a += dt * (.05 + run * (1.05 + f.cheer * 2.2)); const n = G.cnt[f.t] / COUNTS[f.t]; const h0 = t.y0 + .55, h1 = t.y1 - .35, hh = h1 - h0; if (f.lit) { let q = (f.hy - h0) / hh + T * .030; q = 1 - Math.abs((q % 2 + 2) % 2 - 1); ty = h0 + hh * q; } else ty = f.hy + Math.sin(T * .7 + f.seed) * .04; const R = .30 + .04 * Math.sin(T * .6 + f.seed); tx = Math.cos(f.a) * R; td = Math.sin(f.a) * R; if (fg) ty = lerp(ty, fg.y + Math.sin(f.seed) * .5, .7); f.y = damp(f.y, ty, 2.2, dt); f.x = damp(f.x, tx, 8, dt); f.d = damp(f.d, td, 8, dt); f.yaw = -f.a - PI / 2 - PI; f.pitch = damp(f.pitch, f.lit ? .10 : -.12, 3, dt); f.bend = damp(f.bend, .22 * run, 3, dt); beat(f, .25 + run * 1.0, dt);
  } else if (f.mv === 'jelly') {
    f.ph += dt * (f.lit ? 2.1 + f.wig * 3.5 + f.cheer * 1.5 : 1.0); f.amp = damp(f.amp, f.lit ? .95 : .45, 2, dt); const up = Math.max(0, Math.sin(f.ph + .6)); ty = f.hy + Math.sin(T * .22 + f.seed) * (f.lit ? .15 : .05) + (f.lit ? up * .10 : 0); tx = f.hx * (f.lit ? .8 : 1) + Math.sin(T * .31 + f.seed * 3) * .10; if (fg) ty = lerp(ty, fg.y + (f.k - 2) * .30, .6); f.y = damp(f.y, ty, 1.7, dt); f.x = damp(f.x, tx, 1.4, dt); f.yaw = Math.sin(T * .3 + f.seed) * .28; f.pitch = Math.sin(T * .41 + f.seed) * .13; f.bend = Math.sin(T * .5 + f.seed) * .5;
  } else if (f.mv === 'horse') {
    const s = f.seed; if (f.lit) { const a = T * .17 + f.ix / 6 * TAU, y0 = t.y0 + .85, y1 = t.ys + .20; tx = Math.cos(a) * t.hw * .60 + Math.sin(T * .5 + s) * .06; ty = lerp(y0, y1, .5 + .5 * Math.sin(a)) + Math.sin(T * 1.1 + s * 2) * .09; td = -.75 - .35 * Math.cos(a); if (fg) { tx = lerp(tx, fg.x + Math.cos(s * 7) * .42, .8); ty = lerp(ty, fg.y + Math.sin(s * 7) * .42, .8); k = 3; } if (f.cheer > 0) { ty += Math.sin(T * 7 + s) * .35; k = 6; mx = 2; } } else { tx = f.hx + Math.sin(T * .9 + f.hx) * .06; ty = f.hy + Math.sin(T * .7 + s) * .04; td = f.hd; } move(f, tx, ty, td, k * .8, 2.4, .7 + f.cheer, dt); if (f.lit && Math.abs(f.vx) > .05) f.face = f.vx > 0 ? 0 : -PI; f.face ??= f.yaw; f.yaw = damp(f.yaw, f.face, 3, dt); f.pitch = damp(f.pitch, f.lit ? clamp(-Math.abs(f.vx) * .35, -.3, 0) + Math.sin(T * 1.2 + s) * .05 : -.10 + Math.sin(T * .9 + f.hx) * .07, 3, dt); f.ph += dt * (f.lit ? 5.5 + f.wig * 8 : 1.5);
  } else if (f.mv === 'eel') {
    f.hide = Math.max(0, (f.hide || 0) - dt); const rch = fg ? clamp((fg.y - f.y + ((f.ix * 2) % 5 - 2) * .13) / f.size, .55, EEL_L * .97) : 0, want = f.hide > .35 ? .14 : fg ? rch * f.size : f.lit ? f.ET + .16 * Math.sin(T * .6 + f.seed) + f.cheer * .25 : f.prime ? .40 : .25 + .02 * Math.sin(T + f.seed); const vv = (want / f.size * 1.0 - f.E) * (f.lit ? 26 : 14) - (f.ev || 0) * (f.lit ? 6.2 : 8); f.ev = (f.ev || 0) + vv * dt; f.E = Math.max(.1, f.E + f.ev * dt); f.ph += dt * (1.1 + f.wig * 5 + f.cheer * 4); f.amp = damp(f.amp, f.lit ? .30 + f.wig * .15 : .05, 3, dt); f.bend = damp(f.bend, f.lit ? .1 + .3 * Math.sin(T * .8 + f.seed) : .5, 3, dt); f.yaw0 ??= f.yaw; const fx0 = fg ? (fg.x - f.x) * .58 : 0; f.pitch = damp(f.pitch, fg ? -clamp(Math.atan2(Math.abs(fx0) * .9, f.E * f.size), 0, .52) : 0, 3.2, dt); if (fg && Math.abs(fx0) > .08) f.yaw = damp(f.yaw, fx0 > 0 ? 0 : -PI, 4, dt); else if (!fg) f.yaw = damp(f.yaw, f.yaw0, 1.2, dt);
  }
}
/* 魚どうしは、重なりすぎないようにゆずり合う（体の大きさの楕円で考える。ねむっている魚は動かず、光った魚がよける） */
const BODY = f => f.mv === 'horse' ? [.25, .47] : f.kind === 'mola' ? [.44, .56] : [.47, .27];
function separate(dt) {
  for (let a = 0; a < fish.length; a++) { const p = fish[a]; if (p.mv !== 'swim' && p.mv !== 'horse') continue; const A = p.ext ||= BODY(p);
    for (let b = a + 1; b < fish.length && fish[b].t === p.t; b++) { const q = fish[b]; if (!p.lit && !q.lit) continue; const B = q.ext ||= BODY(q), ex = A[0] * p.size + B[0] * q.size, ey = A[1] * p.size + B[1] * q.size; let dx = (q.x - p.x) / ex, dy = (q.y - p.y) / ey, d = Math.hypot(dx, dy); if (d > .95) continue; if (d < .02) { dx = Math.cos(a); dy = Math.sin(a); d = 1; } const mola = p.kind === 'mola' || q.kind === 'mola', k = (.95 - d) * (mola ? 6 : 8.5) * dt, l = Math.hypot(dx * ex, dy * ey), nx = dx * ex / l, ny = dy * ey / l, wp = !p.lit ? 0 : !q.lit ? 1 : q.size * q.size / (p.size * p.size + q.size * q.size), wq = p.lit && q.lit ? 1 - wp : q.lit ? 1 : 0, r = p.cheer > 0 ? .35 : 1;
      p.vx -= nx * k * wp * r; p.vy -= ny * k * wp * r; q.vx += nx * k * wq * r; q.vy += ny * k * wq * r; const s = Math.sign(q.d - p.d || .1) * k * .5; p.vd -= s * wp; q.vd += s * wq; } }
}
/* ゆずり合っても、枠の外へは出ない */
function inside(f) { const t = TANKS[f.t], lx = t.hw - f.size * f.ext[0] * .86, y0 = t.y0 + .22 + f.size * f.ext[1] * .7, y1 = t.y1 - .30 - f.size * f.ext[1] * .8; if (Math.abs(f.x) > lx) { f.x = Math.sign(f.x) * lx; if (f.vx * f.x > 0) f.vx *= -.2; } if (f.y < y0) { f.y = y0; f.vy = Math.abs(f.vy) * .2; } if (f.y > y1) { f.y = y1; f.vy = -Math.abs(f.vy) * .2; } if (f.d > -.34) { f.d = -.34; f.vd = Math.min(0, f.vd); } if (f.d < -1.75) { f.d = -1.75; f.vd = Math.max(0, f.vd); } }
function move(f, tx, ty, td, k, c, mx, dt) { let ax = (tx - f.x) * k - f.vx * c, ay = (ty - f.y) * k - f.vy * c, ad = (td - f.d) * k - f.vd * c; f.vx += ax * dt; f.vy += ay * dt; f.vd += ad * dt; const s = Math.hypot(f.vx, f.vy, f.vd); if (s > mx) { const q = lerp(1, mx / s, 1 - Math.exp(-6 * dt)); f.vx *= q; f.vy *= q; f.vd *= q; } f.x += f.vx * dt; f.y += f.vy * dt; f.d += f.vd * dt; }
const beat = (f, sp, dt) => { f.ph += dt * (1.6 + sp * 7 + f.wig * 13) / Math.pow(f.size, .4); f.amp = damp(f.amp, (f.lit ? .034 : .014) + Math.min(.05, sp * .045) + f.wig * .04, 5, dt); };
/* ---- 手本と、ひとりのときの動き ---- */
function idleTick(dt) {
  G.idle += dt; if (G.phase !== 'play') return; const sl = fish.filter(f => !f.lit && !f.wk); if (!sl.length) return;
  /* だれもさわらないと、ペンギンが歩いていってガラスをこつん。1匹光って見せる（2回まで） */
  if (!G.act && G.idle > (G.touched ? 9 : 3.2) && G.demo < 2) { const i = G.touched && G.last !== undefined && !G.full[G.last] ? G.last : G.demo ? 1 : 5; if (!G.full[i] && fish.some(f => f.t === i && !f.lit)) { G.act = { i, t: 0, s: 0 }; const t = TANKS[i]; const p = toWorld(t, 0, 0, .95, V3()); PG.tx = p.x; PG.tz = p.z; PG.look.set(t.x, 2.2, t.z); } G.demo++; }
  if (G.act) { const a = G.act, t = TANKS[a.i]; a.t += dt; PG.look.set(t.x, 1.6, t.z); if (G.idle < .2) { G.act = null; return; } if (a.s === 0 && (Math.hypot(PG.tx - PG.x, PG.tz - PG.z) < .12 || a.t > 5)) { a.s = 1; a.t = 0; PG.tap = .5; } if (a.s === 1 && a.t > .28) { a.s = 2; const low = fish.filter(f => f.t === a.i && !f.lit).sort((p, q) => p.y - q.y)[0]; const p = toWorld(t, clamp((low ? low.x : 0) * .4, -.4, .4), 1.55, .06, V3()); W.uRip.value[a.i].set(clamp((low ? low.x : 0) * .4, -.4, .4), 1.55, 0, 1); ripple(p, 1); sfx('glass'); ringFx(p, .4, [.7, .95, 1.3], .7, .8); if (low) wake(low, .25); } if (a.s === 2 && a.t > 1.1) { PG.joy = 1.2; sfx('penguin'); a.s = 3; } if (a.s === 3 && a.t > 2.6) { G.act = null; G.idle = G.touched ? 0 : 1.2; } }
  /* お手本のあとも、ペンギンはときどき水槽を見に行って、ねむっている魚を起こしかける */
  if (!G.act && G.demo >= 2 && G.idle > 6) { G.visit = (G.visit ?? 5) - dt; if (G.visit < 0) { G.visit = rnd(8, 12); const f = pick(sl); penguinGo(f.t); const t = TANKS[f.t]; PG.look.set(t.x, 2, t.z); PG.lookT = 5; if (sl.filter(q => q.prime).length < 6) G.vf = { f, t: 3.2 }; } }
  if (G.vf && (G.vf.t -= dt) < 0) { const f = G.vf.f; G.vf = null; if (!f.lit && !f.wk) { f.prime = 1; f.wig = .5; sfx('prime'); ringFx(fishW(f, V3()), .4, [.5, .8, 1.2], .9, .6); PG.hop = .4; } }
  /* ねむっている魚のところで、ガラスがぽわんと光ってさそう */
  G.hint += dt; if (G.idle > 5 && G.hint > 2.6 && !G.act) { G.hint = 0; const near = sl.filter(f => f.prime), f = pick(near.length ? near : sl), p = fishW(f, V3()), t = TANKS[f.t]; p.x += t.nx * .4; p.z += t.nz * .4; ringFx(p, .42, [.5, .8, 1.2], 1.1, .55); f.wig = .4; }
}
/* ---- 山場 ---- */
const MP = { t: 0, D: 17, on: 0 };
function mantaPath(t, p) {                              // 天井の海を、奥から頭の上へ → 宙返り → 横切って奥へ
  const P = MP.pts ||= new THREE.CatmullRomCurve3([[-17, 20, -27], [-9, 17.4, -21], [.6, 15.2, -15.5], [4.6, 13.2, -10.5], [1.2, 12.6, -5.5], [-1.2, 15.4, -4.2], [-1.6, 18.4, -8.0], [-.6, 17.2, -12.2], [1.6, 13.0, -12.4], [4.6, 11.6, -8.0], [3.6, 12.2, -3.2], [-3.4, 12.4, -2.6], [-9, 13.0, -8], [-12, 15, -17], [-8, 18.5, -26], [2, 21, -31], [14, 22, -32]].map(a => V3(...a)), false, 'centripetal'); return P.getPointAt(sat(t), p);
}
const MQ = { q: new THREE.Quaternion(), p: V3(0, 13, -40), f: V3(0, 0, 1), up: V3(0, 1, 0), flap: 0, s: 6.9, glow: 0, amp: .8 }, _f1 = V3(), _u1 = V3(), _x1 = V3(), _m1 = new THREE.Matrix4(), _q1 = new THREE.Quaternion();
function mantaTick(dt) {
  const ph = G.phase, M = MANTA; if (ph === 'manta') { MP.t += dt; const u = MP.t / MP.D; mantaPath(u, MQ.p); mantaPath(Math.min(1, u + .006), _f1); _f1.sub(MQ.p).normalize(); if (_f1.lengthSq() < .5) _f1.copy(MQ.f); mantaPath(Math.min(1, u + .035), _x1); mantaPath(Math.max(0, u - .02), _u1); const ac = _x1.add(_u1).addScaledVector(MQ.p, -2); const loop = smooth(.27, .33, u) * smooth(.60, .53, u); _u1.set(0, 1, 0).addScaledVector(ac, .10).addScaledVector(ac.clone().normalize(), loop * 2.6); if (loop < .02) _u1.y = Math.max(.35, _u1.y); MQ.up.lerp(_u1.normalize(), 1 - Math.exp(-3.4 * dt)).normalize(); MQ.f.lerp(_f1, 1 - Math.exp(-6 * dt)).normalize(); MQ.amp = damp(MQ.amp, .82, 1, dt); MQ.glow = damp(MQ.glow, 1, 1.4, dt); grains(dt, 46, MQ.p, 3.6); if (u >= 1) endShow(); }
  else if (ph === 'after' || ph === 'sleep' || (ph === 'play' && G.pass > 0) || MP.on) { const A = MP.orb = (MP.orb ?? 0) + dt * (.105 + (G.sky > 0 ? .16 : 0)); const pass = ph === 'play'; if (pass) { G.pass -= dt; const u = 1 - G.pass / 13; MQ.p.set(lerp(-23, 23, u), 12.4 + Math.sin(u * PI) * 1.0, -20); _f1.set(1, Math.cos(u * PI) * .05, .05).normalize(); _u1.set(0, 1, .95).normalize(); MQ.glow = damp(MQ.glow, .0, 2, dt); if (G.pass <= 0) M.mesh.visible = false; } else { const r = 11.5; _x1.set(Math.sin(A) * r, 3.3 + (30 - Math.cos(A) * 4.2) * .292 + Math.sin(A * 1.7) * .4, -17 + Math.cos(A) * 4.2); _f1.set(Math.cos(A) * r, 0, -Math.sin(A) * 4.2).normalize(); if (ph === 'sleep') { _x1.y += G.pt * 1.2; _x1.z -= G.pt * 4.6; } MQ.p.lerp(_x1, 1 - Math.exp(-1.5 * dt)); _u1.set(0, 1, .75).normalize(); MQ.glow = damp(MQ.glow, ph === 'sleep' ? 0 : .85 + (G.sky > 0 ? .5 : 0), ph === 'sleep' ? .7 : 1.5, dt); } MQ.f.lerp(_f1, 1 - Math.exp(-3 * dt)).normalize(); MQ.up.lerp(_u1, 1 - Math.exp(-2 * dt)).normalize(); MQ.amp = damp(MQ.amp, .75, 1, dt); }
  if (!M.mesh.visible) return; MQ.flap += dt * (1.75 + (G.sky > 0 ? .9 : 0)); M.u.uFlap.value.set(MQ.flap, MQ.amp, 0, 0); _x1.crossVectors(MQ.up, MQ.f).normalize(); _u1.crossVectors(MQ.f, _x1).normalize(); _m1.makeBasis(_x1, _u1, MQ.f); _q1.setFromRotationMatrix(_m1); MQ.q.slerp(_q1, 1 - Math.exp(-9 * dt)); M.mesh.position.copy(MQ.p); M.mesh.quaternion.copy(MQ.q); M.mesh.scale.setScalar(MQ.s); M.u.uGlowM.value = MQ.glow; U.uMant.value.set(MQ.p.x * .55, MQ.p.y, MQ.p.z * .35 + 3.5, ph === 'manta' ? MQ.s : 0);
}
const GR = [[1.3, 1.0, .55], [.7, 1.1, 1.4], [1.3, .75, 1.1], [.75, 1.3, .95], [1.0, .85, 1.4]];
function grains(dt, rate, p, sp) { let n = rate * dt; n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); for (let i = 0; i < n; i++) { const near = Math.random() < .45, c = Math.random() < .55 ? rgb(HUES[Math.floor(rnd(NT))].em, 1.3) : pick(GR), z = near ? p.z + rnd(-sp, sp) : rnd(-3, 7); fx({ kind: Math.random() < .55 ? K_GLOW : Math.random() < .6 ? K_STAR : K_DOT, x: near ? p.x + rnd(-sp, sp) : rnd(-7, 7), y: near ? p.y - rnd(0, .6) : rnd(8.5, 11), z, vy: rnd(-.9, -.4), g: .20, drag: .16, wob: .35, life: rnd(8, 12), size: rnd(.10, .30), col: c, tw: rnd(2, 5), spin: rnd(-1.4, 1.4), floor: 1, fo: .93, in: 14, a: .9 }); } }
function startGather() { setPhase('gather'); G.act = null; SND.mood = 'manta'; sfx('gather'); PG.tx = 1.9 * Math.sign(PG.x || 1); PG.tz = 1.2; MP.t = 0; MP.on = 0; G.recol.fill(0); G.sent = 0; const M = MANTA.mesh; M.visible = false; }
function gatherTick(dt) {
  const n = stones.length, q = Math.min(n, Math.floor(G.pt / 2.5 * n)); while (G.sent < q) { const k = G.sent++, s = stones[k], a = stonePos(k, V3()), e = mantaPath(0, V3()).lerp(V3(0, 13, -14), .55).add(V3(MOS.seeds[k][0] * 5, 0, MOS.seeds[k][1] * -5)); const m = V3(a.x * 1.3, 5.5, 1.2); s.g = 2.2; fx({ kind: K_GLOW, path: bez(a, m, e), life: 2.1, size: .42, col: rgb(s.col, 1.5), trail: 16, fo: .9 }); }
  if (G.pt > .9) G.tiltT = 1; PG.awe = smooth(.8, 2, G.pt); PG.look.set(0, 9, -6); if (G.pt > 3.5) { setPhase('manta'); MANTA.mesh.visible = true; MP.t = 0; mantaPath(0, MQ.p); mantaPath(.01, MQ.f); MQ.f.sub(MQ.p).normalize(); MQ.up.set(0, 1, 0); MQ.glow = .2; _x1.crossVectors(MQ.up, MQ.f).normalize(); _m1.makeBasis(_x1, _u1.crossVectors(MQ.f, _x1), MQ.f); MQ.q.setFromRotationMatrix(_m1); trailReset(); sfx('manta'); G.shows++; }
}
function endShow() { setPhase('settle'); MP.on = 1; MP.orb = 1.1; G.tiltT = 0; }
/* ---- 毎フレーム ---- */
function update(dt) {
  G.t += dt; G.pt += dt; U.uTime.value += dt; const ph = G.phase; idleTick(dt);
  if (ph === 'play') { if (G.full.every(x => x) && !fish.some(f => f.wk > 0)) { G.done = (G.done || 0) + dt; if (G.done > 2.6) startGather(); } G.passT = (G.passT ?? 14) - dt; if (G.passT < 0 && !(G.pass > 0)) { G.passT = 30; G.pass = 13; MANTA.mesh.visible = true; MQ.glow = 0; MQ.p.set(-23, 12.4, -20); MQ.f.set(1, 0, 0); trailReset(); } }
  else if (ph === 'gather') gatherTick(dt);
  else if (ph === 'manta') { PG.look.copy(MQ.p); PG.awe = damp(PG.awe, .9, 2, dt); if (MP.t > 9.2 && !G.song2) { G.song2 = 1; babyBorn(); } }
  else if (ph === 'settle') { grains(dt, 62, V3(0, 11, 1), 5); PG.awe = damp(PG.awe, 0, 1.4, dt); if (G.pt > 3.2) { setPhase('after'); G.song2 = 0; SND.mood = 'calm'; PG.joy = 2.6; sfx('shine'); sfx('penguin'); G.idle = 0; } }
  else if (ph === 'sleep') sleepTick();
  else if (ph === 'after') { PG.awe = damp(PG.awe, 0, 1.4, dt); if (G.pt < 7) grains(dt, 20 * (1 - G.pt / 7), V3(0, 11, 1), 5); else if (Math.random() < dt * 1.4) grains(1 / 60, 60, V3(MQ.p.x * .4, 10, 0), 3); if (G.sky > 0) { G.sky -= dt; grains(dt, 26, V3(clamp(MQ.p.x, -4, 4), 10, -1), 3); } if (G.show2 > 0) { G.show2 -= dt; if (G.show2 <= 0) { G.show2 = 0; startGather(); } } if (G.idle > 7) { PG.wt = (PG.wt || 0) - dt; if (PG.wt < 0) { PG.wt = rnd(4, 7); PG.tx = rnd(1.4, 4.2) * (Math.random() < .5 ? -1 : 1); PG.tz = rnd(.6, 2.2); const t = pick(TANKS); PG.look.set(t.x, 3, t.z); if (Math.random() < .4) PG.joy = 1; } } }
  separate(dt); for (const f of fish) { moveFish(f, dt); if (f.ext) inside(f); } mantaTick(dt); familyTick(dt); moonTick(dt); PG.press = !!(G.act && G.act.s < 3 && Math.hypot(PG.tx - PG.x, PG.tz - PG.z) < .3); PG.lookT -= dt; if (PG.lookT < 0 && !G.act && PG.awe < .1) PG.look.lerp(_f1.set(PG.x * .5, 2.4, 12), 1 - Math.exp(-2 * dt)); updatePenguin(dt); stepFx(dt);
  for (const s of stones) { s.g = damp(s.g, s.T ? ph === 'gather' && G.sent ? .75 : 1 : 0, 2.4, dt); if (s.want) s.col.lerp(s.want, 1 - Math.exp(-5 * dt)); }
  for (let i = 0; i < 12; i++) G.flow[i] = damp(G.flow[i], 0, .45, dt);
  for (const r of W.uRip.value) r.z += dt; for (const r of RIP) r.z += dt;
  const show = ph === 'gather' || ph === 'manta'; G.tilt = damp(G.tilt, G.tiltT, G.tiltT ? 1.15 : .95, dt); U.uSea.value = damp(U.uSea.value, ph === 'manta' || ph === 'settle' ? 1 : ph === 'after' ? .42 + (G.sky > 0 ? .3 : 0) : ph === 'gather' ? .35 : 0, .9, dt); U.uDim.value = damp(U.uDim.value, ph === 'gather' ? .55 : ph === 'manta' ? .72 : 0, 1.4, dt); U.uStars.value = damp(U.uStars.value, ph === 'settle' || ph === 'after' ? 1 : show && G.shows > 1 ? 1 : 0, .5, dt);
  /* 水槽の明るさと、光が床をはう半径 */
  for (let i = 0; i < NT; i++) { const r = G.cnt[i] / COUNTS[i], lt = r > 0 ? .20 + .55 * r + (G.full[i] ? .25 : 0) : 0, rt = r > 0 ? (G.full[i] ? 24 : 2.4 + 7.5 * r) : 0; G.lev[i] = damp(G.lev[i], lt, 1.7, dt); G.rad[i] = damp(G.rad[i], rt, G.full[i] ? .55 : 1.1, dt); G.burst[i] = damp(G.burst[i], 0, 1.3, dt); for (const k in TC[i]) TC[i][k].lerp(HUES[G.hue[i]][k], 1 - Math.exp(-2.4 * dt)); W.uLamp.value[i] = damp(W.uLamp.value[i], G.full[i] ? 1 + .07 * Math.sin(G.t * 1.5 + i) : 0, 2.2, dt); }
}
