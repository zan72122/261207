/* 光の粒・はねるビーズ・花火。位置は「生まれてからの秒数」の式で出すので、コマが飛んでも形が崩れない。 */
var Fx = (() => {
  'use strict';
  const MAXS = 400, MAXB = 200, MAXP = 60, TAU = Math.PI * 2, GOLD = [1, .72, .22], WHITE = [1, .95, .85];
  let thin = 0, Z = 1, S = [], B = [], P = [], hops = [], rockets = [], rings = [], up = null, seed = 7, used = { spark: 0, ball: 0 };
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, sr = () => rnd() * 2 - 1, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), at = p => typeof p === 'function' ? p() : p;
  const push = (A, o, max) => { A.push(o); if (A.length > max) A.shift(); };
  /** 光の粒。v=速さ k=空気の重さ g=落ちる強さ d=遅れ tail=尾の数 tw=またたき */
  const spark = (p, v, c, o) => {
    if (thin && !o.keep && thin++ % 2) return;
    const s = { p, v, c, k: 2, g: 0, life: 1, size: .15, kind: 0, a: 1, tail: 0, tau: .05, tw: 0, ph: rnd() * TAU, ...o, age: -(o.d || 0) };
    if (Z !== 1) { s.v = v.map(q => q * Z); s.g *= Z; s.size *= Z; if (s.grow) s.grow *= Z; } push(S, s, MAXS);
  };
  const ball = (p, v, c, o) => push(B, { x: p[0], y: p[1], z: p[2], vx: v[0], vy: v[1], vz: v[2], c, r: .05, life: .7, g: 9, age: 0, glow: .25, ...o }, MAXB);
  const where = (s, t) => { const e = (1 - Math.exp(-s.k * t)) / s.k; return [s.p[0] + s.v[0] * e, s.p[1] + s.v[1] * e - s.g * (t - e) / s.k, s.p[2] + s.v[2] * e]; };
  const flash = (p, c, size, d = 0) => { spark(p, [0, 0, 0], mix(c, WHITE, .6), { life: .4, size: size * 1.15, d, a: .8 }); spark(p, [0, 0, 0], WHITE, { life: .45, size: size * .5, kind: 1, d }); };
  /** 平らな図形を開く。pts=[[x,y]…] は開ききった時の場所 */
  const open = (p, pts, c, o) => pts.forEach(([x, y], i) => { const k = o.k || 3.4; spark(p, [x * k, y * k, sr() * .25 * k], typeof c === 'function' ? c(i) : c, { ...o, k }); });
  const ringPts = (n, r) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r]);
  const edge = (V, m) => V.flatMap((a, i) => { const b = V[(i + 1) % V.length]; return Array.from({ length: m }, (_, k) => [a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]); });
  const spin = (V, a) => V.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
  const SHAPE = {
    // 四角い輪が二重に開く。角には大きな星
    wood(p, c) {
      const sq = r => spin([[r, r], [-r, r], [-r, -r], [r, -r]], .1), o = { life: 1.7, g: .5, size: .17, tail: 2, tau: .035 };
      open(p, edge(sq(1.15), 9), c, o); open(p, edge(sq(.58), 5), mix(c, GOLD, .6), { ...o, d: .1, size: .13, tail: 1 }); open(p, sq(1.24), WHITE, { ...o, kind: 1, size: .42, tail: 0, tw: 9, keep: 1 });
    },
    // 長く垂れる金の尾（しだれ柳）
    metal(p, c) { for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, r = i % 2 ? 1 : .62; spark(p, [Math.cos(a) * 3.1 * r, (Math.sin(a) * .8 + .75) * 2.7 * r, sr() * 1.2], i % 3 ? GOLD : mix(c, WHITE, .3), { k: 1.7, g: 2.9, life: 2.6, size: .15, tail: 15, tau: .055, keep: 1 }); } },
    // しずくの噴水。同じ道を少しずつ遅れて通り、左右へ落ちる
    water(p, c) {
      for (let i = 0; i < 7; i++) { const a = (i - 3) / 3 * .62; for (let k = 0; k < 7; k++) spark(p, [Math.sin(a) * 3.1 + sr() * .1, Math.cos(a) * (4.5 - Math.abs(i - 3) * .22), sr() * .15], mix(c, WHITE, k % 3 ? .1 : .6), { k: .35, g: 5.4, life: 1.6, d: k * .09, size: .15, tail: 3, tau: .025 }); }
      for (let i = 0; i < 12; i++) spark([p[0] + (i - 5.5) * .36, p[1] - 1.1 - rnd() * .5, p[2]], [sr() * .4, .9, 0], WHITE, { g: 2, d: .95 + rnd() * .5, life: .5, size: .2, kind: 1 }); // 落ちた所で小さくはねる
    },
    // 紙ふぶき。ゆれながら、ゆっくり舞いおりる
    paper(p, c) {
      const C = [WHITE, [.86, .16, .12], WHITE, [.95, .5, .25], [.3, .55, .9]];
      for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = .35 + rnd() * 1.1; push(P, { p, v: [Math.cos(a) * r * 5, (Math.sin(a) * r * .8 + .4) * 5, sr() * 2], k: 3.4, g: 2, c: C[i % 5], life: 2.6 + rnd() * .7, age: 0, s: 1.5 + rnd() * 1.1, w: 2.5 + rnd() * 3, ph: rnd() * TAU }, MAXP); }
      for (let i = 0; i < 12; i++) spark(p, [sr() * 4, sr() * 3 + 1, sr()], WHITE, { k: 3, g: 1, life: 1.4, size: .12, kind: 1, tw: 14 });
    },
    // 六つの尖った星。ぱっと開いて、止まったまま鋭くまたたく
    glass(p, c) {
      const V = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU + Math.PI / 2, r = i % 2 ? .72 : 1.55; return [Math.cos(a) * r, Math.sin(a) * r]; }), o = { k: 5, life: 1.7, g: .15 };
      open(p, edge(V, 4), i => mix(c, WHITE, i % 4 ? .1 : .6), { ...o, size: .13, tail: 1, tau: .03 }); open(p, V.filter((_, i) => !(i % 2)), WHITE, { ...o, size: .62, kind: 1, tw: 7, keep: 1 });
      for (let k = 1; k < 4; k++) open(p, V.filter((_, i) => !(i % 2)).map(q => q.map(v => v * k * .22)), mix(c, WHITE, .5), { ...o, size: .1, a: .8 });
    },
    // ドドン。二重の輪が、時間をずらして広がる
    drum(p, c) {
      open(p, ringPts(22, .72), GOLD, { life: 1.5, size: .16, g: .3, k: 4 }); open(p, ringPts(36, 1.45), mix(c, [1, .3, .15], .4), { life: 1.7, size: .2, g: .3, k: 4, d: .2, tail: 2, tau: .035 });
      for (const [d, s] of [[0, 1], [.2, 1.9]]) spark(p, [0, 0, 0], mix(c, GOLD, d ? .2 : .8), { life: .7, d, size: .2, grow: s, kind: 2, a: .38 }); flash(p, GOLD, 1.1, .2);
    },
    // ぽん、ぽん、ぽん。左右にはずみながら、だんだん大きく3段
    rubber(p, c) {
      [[-.72, -.62, .5], [.7, -.05, .66], [-.12, .85, .88]].forEach(([x, y, r], n) => {
        const q = [p[0] + x * Z, p[1] + y * Z, p[2]], d = n * .24, col = n === 1 ? [1, .85, .15] : c; flash(q, col, .5 + r * .5, d);
        open(q, ringPts(14 + n * 2, r), col, { life: 1.6 - d * .5, size: .22, g: .5, k: 5, d }); open(q, ringPts(7, r * .5), mix(col, WHITE, .5), { life: 1.4 - d * .5, size: .16, g: .5, k: 5, d, kind: 1 });
      });
    },
    // 細かい粒が、あちこちで少しずつ遅れて、ぱちぱち
    beans(p, c) {
      for (let i = 0; i < 100; i++) { const a = i * 2.39996, r = Math.sqrt(i / 100) * 1.45; spark([p[0] + Math.cos(a) * r * Z, p[1] + Math.sin(a) * r * Z, p[2] + sr() * .5], [0, 0, 0], i % 3 ? mix(c, GOLD, rnd() * .5) : [1, .85, .3], { g: .5, d: .05 + r * .14 + rnd() * .75, life: .35 + rnd() * .35, size: .16 + rnd() * .16, kind: 1, tw: 30 }); }
      open(p, ringPts(18, 1.2).map(q => q.map(v => v * (.4 + rnd() * .8))), c, { life: 1.1, g: 1.6, size: .1, tail: 2 });
    },
  };
  const boom = r => { const p = at(r.to), m = Math.min(...r.c), c = r.c.map(v => Math.min(1, Math.max(.03, v - m * .55) * 1.1)); thin = S.length > 230 ? 1 : 0; Z = 1.6; flash(p, c, 1.5); (SHAPE[r.mat] || SHAPE.drum)(p, c); thin = 0; Z = 1; }; // 色は少し濃くする（足し算の光は白っぽく見える）。混んでいる時は粒を半分にして開く。前の花火を途中で消さないため
  const run = (A, dt, end) => { let k = 0; const done = []; for (const o of A) { o.age += dt; if (o.age < o.life) A[k++] = o; else if (end) done.push(o); } A.length = k; for (const o of done) end(o); }; // 終わりの合図は並べ直した後に呼ぶ。合図の中で新しい粒が生まれるため
  const hopAt = (h, u) => { const a = h.from, b = h.end; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * h.h * u * (1 - u), a[2] + (b[2] - a[2]) * u]; };
  const riseAt = (r, u) => { const e = 1 - (1 - u) ** 1.8, a = r.from, b = r.end, w = Math.sin(u * 9 + r.ph) * .09 * (1 - u); return [a[0] + (b[0] - a[0]) * e + w, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; };
  const F = {
    build() {
      const sheet = Mesh().mat({ color: '#ffffff', rough: .8, emit: .25 }), q = [[-.09, -.06, 0], [0, -.065, .02], [0, .055, .02], [-.09, .06, 0], [.09, -.06, 0], [.09, .06, 0]];
      for (const [a, b, c] of [[0, 1, 2], [0, 2, 3], [1, 4, 5], [1, 5, 2]]) { sheet.tri(q[a], q[b], q[c]); sheet.tri(q[a], q[c], q[b]); }
      up = { sheet: GL.mesh(sheet.build()), rings: [.075, .052, .034, .016].map(r => GL.mesh(Mesh().mat({ color: '#ffffff', rough: .5, emit: .3 }).turn('x', Math.PI / 2).torus(1, r, TAU, 48, 6).build())) };
    },
    /** 素材の色の小さな粒が散る。昼は光が見えにくいので、半分は本物の玉にする */
    puff(p, c, n = 10) {
      p = at(p); for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + rnd(), v = 1.3 + rnd() * 1.7, q = [Math.cos(a) * v, 1.4 + rnd() * 2.4, Math.sin(a) * v];
        if (i % 5 < 3) ball(p, q, mix(c, WHITE, rnd() * .25), { r: .035 + rnd() * .04, life: .5 + rnd() * .35 }); else spark(p, q, mix(c, WHITE, .35), { k: 2.2, g: 3, life: .6 + rnd() * .3, size: .13 + rnd() * .1, kind: 1, tw: 12 });
      }
      spark(p, [0, 0, 0], c, { life: .28, size: .35 + Math.min(.5, n * .02), a: .6 });
    },
    /** 広がる輪。床の近くでは床にねかせ、空では正面を向く */
    ring(p, c, size = 1) { p = at(p); if (p[1] < 1) push(rings, { p, c, size, age: 0, life: .55 }, 12); else spark(p, [0, 0, 0], c, { life: .6, size: .12, grow: size, kind: 2, a: .9 }); },
    /** ビーズが弧を描いて飛ぶ。from と to は場所、または場所を返す関数 */
    hop(from, to, c, dur = .5, cb) { from = [...at(from)]; const end = [...at(to)], d = Math.hypot(end[0] - from[0], end[1] - from[1], end[2] - from[2]); hops.push({ from, to, end, c, h: .45 + d * .2, age: 0, life: Math.max(.05, dur), cb }); },
    rocket(from, to, c, mat, cb) { from = [...at(from)]; const end = [...at(to)], d = Math.hypot(end[0] - from[0], end[1] - from[1], end[2] - from[2]); rockets.push({ from, to, end, c, mat, ph: rnd() * TAU, age: 0, life: Math.min(1.15, .55 + d * .045), cb }); },
    /** なぞった跡のきらきら */
    trail(p, c) { p = at(p); for (let i = 0; i < 3; i++) spark([p[0] + sr() * .22, p[1] + sr() * .22, p[2] + .1], [sr() * .35, sr() * .3, 0], i ? c : WHITE, { k: 1.5, g: .7, life: .6 + rnd() * .6, size: i ? .16 : .34, kind: 1, tw: 10, d: i * .04 }); },
    /** びんから飛び出した粒の一覧を飛ばす。消える時は小さな星になる */
    beads(list) { list.forEach((b, i) => ball([b.x, b.y, b.z], [b.vx, b.vy, b.vz], b.c, { r: .15, g: 6.5, life: 2.4 + (i * 31 % 17) * .07, glow: .7, big: true })); },
    step(dt) {
      dt = Math.max(0, dt || 0);
      run(S, dt); run(P, dt); run(rings, dt);
      for (const h of hops) h.end = typeof h.to === 'function' ? [...h.to()] : h.end;
      run(hops, dt, h => { spark(h.end, [0, 0, 0], mix(h.c, WHITE, .5), { life: .3, size: .5, kind: 1 }); h.cb && h.cb(); });
      run(rockets, dt, r => { boom(r); r.cb && r.cb(); });
      for (let k = dt; k > 1e-6; k -= 1 / 60) { const h = Math.min(k, 1 / 60); for (const b of B) { b.vy -= b.g * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; if (b.y < b.r && b.vy < 0) { b.y = b.r; b.vy *= -.55; b.vx *= .8; b.vz *= .8; } } }
      run(B, dt, b => { if (b.big) for (let i = 0; i < 2; i++) spark([b.x, b.y, b.z], [sr(), sr() + .5, sr()], mix(b.c, WHITE, .4), { life: .6, size: .3 - i * .12, kind: 1, tw: 10 }); });
    },
    draw() {
      if (!up) F.build(); let ns = 0, nb = 0;
      const sp = (p, size, c, a, kind) => { if (ns < MAXS && a > .01) { ns++; GL.spark({ x: p[0], y: p[1], z: p[2], size, c, a, kind }); } }, bl = (p, r, c, glow) => { if (nb < MAXB) { nb++; GL.ball({ x: p[0], y: p[1], z: p[2], r, c, glow }); } };
      // 遊びに要るもの（飛んでいる粒）を先に描く。上限に当たっても、これだけは消えない
      for (const h of hops) { const u = h.age / h.life; bl(hopAt(h, u), .15, h.c, .5); for (let i = 1; i < 8; i++) { const v = u - i * .035; if (v < 0) break; const p = hopAt(h, v), k = 1 - i / 8; if (i < 6) bl(p, .1 * k, mix(h.c, WHITE, .2), .8); sp(p, .3 * k, h.c, .55 * k, 0); } sp(hopAt(h, u), .42, h.c, .5, 0); }
      for (const r of rockets) { const u = r.age / r.life; sp(riseAt(r, u), .34, mix(r.c, WHITE, .6), 1, 0); sp(riseAt(r, u), .4, WHITE, .9, 1); for (let i = 1; i < 15; i++) { const v = u - i * .028; if (v < 0) break; const p = riseAt(r, v), k = 1 - i / 15; p[1] -= i * .012; sp(p, .17 * k + .04, mix(GOLD, r.c, i / 15), .85 * k, 0); } }
      const want = [0, 0]; for (const s of S) if (s.age >= 0) want[s.tail > 5 ? 1 : 0] += s.tail; const room = Math.max(0, MAXS - ns - S.length), long = Math.min(1, room / (want[1] || 1)), short = Math.min(1, Math.max(0, room - want[1]) / (want[0] || 1)); // 混み合ったら、粒を消す前に尾を短くする。長い尾は形そのものなので後まで残す
      for (const s of S) {
        if (s.age < 0) continue; const u = s.age / s.life, a = s.a * Math.min(1, (1 - u) * 1.8) * (s.tw ? .6 + .4 * Math.sin(s.age * s.tw + s.ph) : 1), size = s.grow ? s.size + (s.grow - s.size) * (1 - (1 - u) ** 3) : s.size * (.55 + .45 * (1 - u));
        sp(where(s, s.age), size, s.c, a, s.kind); const n = Math.floor(s.tail * (s.tail > 5 ? long : short) + 1e-6); for (let i = 1; i <= n; i++) { const t = s.age - i * s.tau * (s.tail / n); if (t < 0) break; const k = 1 - i / (n + 1); sp(where(s, t), size * (.4 + .6 * k), s.c, a * k * .8, 0); }
      }
      for (const b of B) { const u = b.age / b.life, k = u > .7 ? (1 - u) / .3 : 1; bl([b.x, b.y, b.z], b.r * k, b.c, b.glow); }
      for (const q of P) { const t = q.age, w = where(q, t), k = Math.min(1, t * 1.6), s = q.s * Math.min(1, (q.life - t) * 2.2); GL.draw(up.sheet, M4.trs(w[0] + Math.sin(t * q.w + q.ph) * .34 * k, w[1] + Math.cos(t * q.w * 2 + q.ph) * .05, w[2], t * q.w * 1.3 + q.ph, t * q.w * .7, Math.sin(t * q.w + q.ph) * .9, s), { tint: q.c, glow: .35, noShadow: true }); }
      for (const r of rings) { const u = r.age / r.life, s = .15 + (r.size - .15) * (1 - (1 - u) ** 3); GL.draw(up.rings[Math.min(3, u * 4 | 0)], M4.trs(r.p[0], r.p[1], r.p[2], 0, 0, 0, s, s * .6, s), { tint: mix(r.c, WHITE, .15), glow: .5, noShadow: true }); }
      used = { spark: ns, ball: nb, sheet: P.length };
    },
    /** 飛んでいるビーズ・花火の数（0なら静か） */
    get busy() { return hops.length + rockets.length + B.filter(b => b.big).length; },
    get used() { return used; },
    clear() { S = []; B = []; P = []; hops = []; rockets = []; rings = []; },
  };
  return F;
})();
