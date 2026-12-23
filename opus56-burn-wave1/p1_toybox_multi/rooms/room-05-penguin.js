// 部屋05「氷の上をすべるペンギンの配達」
// 地面は (X, Y) の平面で計算し、画面には (X, Y*KY - 高さ*KZ) で写す（ななめ上から見下ろす目）。
(() => {
  const PI = Math.PI, TAU = PI * 2, cos = Math.cos, sin = Math.sin, hyp = Math.hypot, abs = Math.abs, max = Math.max, min = Math.min, sqrt = Math.sqrt;
  const KY = .68, KZ = .733;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const wrap = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };
  const COL = ['#f0566f', '#ffb52b', '#3fb56c', '#3f86ea', '#a566de'];

  /* ================= 立体の道具 ================= */
  // だ円体の色つけ。単位円の中のグラデーションなので、色ごとに1つを使い回せる
  const grads = new Map();
  function shade(g, k, col) {
    let q = grads.get(col); if (q) return q; if (grads.size > 160) grads.clear();
    q = g.createRadialGradient(-.36, -.44, .04, 0, 0, 1.03);
    q.addColorStop(0, k.tone(col, .52)); q.addColorStop(.32, k.tone(col, .16)); q.addColorStop(.68, k.tone(col, -.08)); q.addColorStop(.9, k.tone(col, -.3)); q.addColorStop(1, k.tone(col, -.2));
    grads.set(col, q); return q;
  }
  // 3本の半径（地面座標の3次元）を写しただ円体を塗る
  function solid(g, k, C, A, B, D, col, m) {
    const ay = A[1] * KY - A[2] * KZ * m, by = B[1] * KY - B[2] * KZ * m, dy = D[1] * KY - D[2] * KZ * m;
    const xx = A[0] * A[0] + B[0] * B[0] + D[0] * D[0], xy = A[0] * ay + B[0] * by + D[0] * dy, yy = ay * ay + by * by + dy * dy;
    const l1 = sqrt(max(.01, xx)), l2 = xy / l1, l3 = sqrt(max(.01, yy - l2 * l2));
    g.save(); g.transform(l1, l2, 0, l3, C[0], C[1] * KY - C[2] * KZ * m); g.fillStyle = shade(g, k, col); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
  }

  /* ---- リボンのかかった小包（向き psi でくるりと回る箱）---- 原点は底の中心 */
  function parcel(g, k, x, y, s, psi, col, o = {}) {
    const c = cos(psi), n = sin(psi), m = o.mirror ? -.42 : 1, hx = 25, hy = 22, hz = o.h || 35, sx = o.tx || 0, sy = o.ty || 0;
    const P = (f, l, z) => { const u = z / hz; return [f * c - l * n + sx * u, (f * n + l * c) * KY - z * KZ * m + sy * u]; };
    const poly = (a, col) => { g.fillStyle = col; g.beginPath(); for (const q of a) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); };
    const paper = k.mix(col, '#fffaf2', .6), rib = k.tone(col, -.04);
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4;
    const side = (f0, l0, f1, l1, nx, ny) => {
      if (ny <= .02) return; const d = clamp(-nx * .24 - .06 + ny * .02, -.3, .2), a = [P(f0, l0, 0), P(f1, l1, 0), P(f1, l1, hz), P(f0, l0, hz)], cc = d < 0 ? k.mix(paper, k.tone(col, .06), -d * 1.5) : k.tone(paper, d);
      g.strokeStyle = cc; poly(a, cc); g.stroke(); const w = .15, i = .5 - w, j = .5 + w; poly([P(lerp(f0, f1, i), lerp(l0, l1, i), -1), P(lerp(f0, f1, j), lerp(l0, l1, j), -1), P(lerp(f0, f1, j), lerp(l0, l1, j), hz), P(lerp(f0, f1, i), lerp(l0, l1, i), hz)], k.tone(rib, d - .04));
    };
    side(hx, -hy, hx, hy, c, n); side(-hx, hy, -hx, -hy, -c, -n); side(hx, hy, -hx, hy, -n, c); side(-hx, -hy, hx, -hy, n, -c);
    const top = [P(hx, hy, hz), P(-hx, hy, hz), P(-hx, -hy, hz), P(hx, -hy, hz)], tc = k.tone(paper, .3); g.strokeStyle = tc; poly(top, tc); g.stroke();
    const w = 6.5; poly([P(hx + 2, w, hz), P(-hx - 2, w, hz), P(-hx - 2, -w, hz), P(hx + 2, -w, hz)], k.tone(rib, .12)); poly([P(w, hy + 2, hz), P(-w, hy + 2, hz), P(-w, -hy - 2, hz), P(w, -hy - 2, hz)], k.tone(rib, .18));
    if (!o.mirror) { // ちょう結び
      const b = P(0, 0, hz), wob = (o.wob || 0); g.translate(b[0], b[1] - 2);
      for (const d of [-1, 1]) { g.save(); g.rotate(d * (.42 + wob * .2)); g.scale(d, 1); g.fillStyle = k.tone(rib, -.18); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, 4, 20, 14); g.lineTo(13, 16); g.quadraticCurveTo(6, 8, 0, 3); g.fill(); g.fillStyle = k.tone(rib, d < 0 ? .22 : .02); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(8, -20, 27, -20, 25, -7); g.bezierCurveTo(24, 3, 10, 4, 0, 0); g.fill(); g.fillStyle = k.tone(rib, -.28); g.beginPath(); g.ellipse(16, -7.5, 5.4, 3.4, -.2, 0, TAU); g.fill(); g.restore(); }
      g.fillStyle = k.tone(rib, .3); g.beginPath(); g.ellipse(0, -1.5, 5.6, 4.8, 0, 0, TAU); g.fill();
    }
    g.restore();
  }

  /* ---- おなかですべるペンギン ----
     x,y 足もと(地面) / psi 体の向き / face 顔の向き / z 高さ / sq つぶれ / joy / flap 羽 / sweep 羽をたたむ / col マフラーとリボン / box 小包を背負う / snowy 雪まみれ / stand 0 腹ばい … 1 立つ / tilt かたむき */
  function slider(g, k, o) {
    const s = o.s || 1, c = cos(o.psi), n = sin(o.psi), m = o.mirror ? -.42 : 1, q = clamp(o.sq || 0, -.35, .4), joy = o.joy || 0, sn = Math.round((o.snowy || 0) * 8) / 8;
    const navy = sn ? k.mix('#4b659a', '#f2f7ff', sn) : '#4b659a', wing = sn ? k.mix('#3f5688', '#e2ebfb', sn) : '#3f5688';
    // 立つときは、体の軸を起こして少しちぢめ、足もとが地面につくように持ち上げる
    const up = o.stand || 0, cp0 = cos(up * 1.44), sp0 = sin(up * 1.44), fs = 1 - up * .4, li = up * 37, fw = up * 22;
    const V = (f, l, z) => { f *= fs; const a = f * cp0 - z * sp0; return [a * c - l * n, a * n + l * c, f * sp0 + z * cp0]; }, E = (C, A, B, D, col) => solid(g, k, up ? [C[0] + fw * c, C[1] + fw * n, C[2] + li] : C, A, B, D, col, m), S = (C, A, B, D, col) => solid(g, k, C, A, B, D, col, m), fast = o.sweep || 0;
    g.save(); g.translate(o.x, o.y - (o.z || 0) * KZ * m); if (o.tilt) g.rotate(o.tilt); g.scale(s, s);
    const feet = () => { for (const d of [-1, 1]) { const kk = (o.kick || 0) * d; E(V(-51 + up * (8 + max(0, kk) * 14), d * 14, 9 + max(0, kk) * 9 * (1 - up) - 17 * up), V(-17 * (1 - up), d * 5 * (1 - up * .4), 3 - 17 * up), V(-3 * d, -9.5, 0), V(8 * up, 0, 5 * (1 - up)), '#f39a4a'); } E(V(-49, 0, 24), V(-13, 0, 3), V(0, 10, 0), V(0, 0, 6), navy); };
    const wingAt = d => { const sw = .25 + fast * .75, pt = .16 + (o.flap || 0) * .62, hx = -sin(sw), hy = d * cos(sw), cp = cos(pt), sp = sin(pt); E(V(15 + up * 13 + hx * 21 * cp, d * 26 + hy * 21 * cp, 28 - up * 8 + sp * 21), V(hx * cp * 25, hy * cp * 25, sp * 25), V(hy * 10.5 * d, -hx * 10.5 * d, 0), V(-hx * sp * 5, -hy * sp * 5, cp * 5), wing); };
    const near = c >= 0 ? 1 : -1, H = V(50 + up * 2, 0, lerp(53 + joy * 4 + (o.nod || 0) * 5, 24, up)), r = 30; if (up) { H[0] += fw * c; H[1] += fw * n; H[2] += li; }
    const trunk = () => { E(V(2, 0, 20 * (1 - q)), V(51, 0, 0), V(0, 33 * (1 + q * .4), 0), V(0, 0, 20), '#ffffff'); E(V(-5, 0, 29 * (1 - q)), V(50 * (1 + q * .15), 0, 0), V(0, 34 * (1 + q * .45), 0), V(0, 0, 27 * (1 - q)), navy); const w = clamp((up - .2) / .5, 0, 1); if (w > 0 && n > 0) E(V(-6, 0, 12), V(41 * w, 0, 0), V(0, 24 * w, 0), V(0, 0, 18 * w), '#ffffff'); };
    const tie = () => { const col = o.col; if (col && o.tail && !o.mirror) { const T = o.tail, N = T.length / 2, W = o.tie ?? 1, wv = o.wave || 0; // 先へ行くほど広がって、ひらひらする布
      for (const [w, d, cc] of [[1, 0, k.tone(col, -.2)], [.62, -1.5, col]]) { g.fillStyle = cc; g.beginPath(); for (let q = 0; q < N * 2; q++) { const i = q < N ? q : N * 2 - 1 - q, e = q < N ? 1 : -1, j = min(N - 2, i), dx = T[j * 2 + 2] - T[j * 2], dy = T[j * 2 + 3] - T[j * 2 + 1], l = hyp(dx, dy) || 1, off = (5.5 + i * 1.3) * w * W * e + sin(wv - i * 1.25) * i * 1.5 * W; g.lineTo(lerp(T[0], T[i * 2], W) - dy / l * off, lerp(T[1], T[i * 2 + 1], W) + dx / l * off + d); } g.fill(); } } }, scarf = () => { if (o.col) E(V(33, 0, lerp(40, 25, up)), V(-17 * (1 - up), 0, 19), V(0, 26 * (.6 + .4 * (o.tie ?? 1)), 0), V(8, 0, 6), o.col); };
    const head = () => {
      const fy = o.face === undefined ? o.psi : o.face, fp = .3 + joy * .12 + (o.up || 0), cf = cos(fp), sf = sin(fp), F = [cf * cos(fy), cf * sin(fy), sf], R = [sin(fy), -cos(fy), 0], U = [-sf * cos(fy), -sf * sin(fy), cf];
      const see = F[1] * KZ + F[2] * KY, mul = (a, t) => [a[0] * t, a[1] * t, a[2] * t], add = (a, b, t) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
      const beak = () => { const B = add(add(H, F, r + 3), U, -5); if (joy > .5) S(add(B, U, -5), mul(F, 8), mul(R, 7), mul(U, 5), '#c9583f'); S(B, mul(F, 11.5), mul(R, 9), mul(U, 5.4), '#f59b42'); };
      if (see < -.05) beak();
      S(H, [r, 0, 0], [0, r, 0], [0, 0, r - 1], navy);
      if (!o.mirror && see > -.55) {
        const hx = H[0], hy = H[1] * KY - H[2] * KZ;
        const decal = (u, v, fn) => { const cu = cos(u), su = sin(u), cv = cos(v), sv = sin(v), d = [F[0] * cu * cv + R[0] * su * cv + U[0] * sv, F[1] * cu * cv + R[1] * su * cv + U[1] * sv, F[2] * cu * cv + U[2] * sv]; if (d[1] * KZ + d[2] * KY < .1) return;
          const a = [R[0] * cu - F[0] * su, R[1] * cu - F[1] * su, -F[2] * su], b = [U[0] * cv - F[0] * sv, U[1] * cv - F[1] * sv, U[2] * cv - F[2] * sv]; g.save(); g.transform(a[0], a[1] * KY - a[2] * KZ, -b[0], -(b[1] * KY - b[2] * KZ), hx + d[0] * r, hy + (d[1] * KY - d[2] * KZ) * r); fn(); g.restore(); };
        g.save(); g.beginPath(); g.arc(hx, hy, r - .3, 0, TAU); g.clip();
        decal(0, -.04, () => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(10, -27, 31, -15, 27, 6); g.bezierCurveTo(24, 24, 10, 28, 0, 28); g.bezierCurveTo(-10, 28, -24, 24, -27, 6); g.bezierCurveTo(-31, -15, -10, -27, 0, -12); g.fill(); });
        g.restore();
        for (const d of [-1, 1]) {
          decal(d * .78, -.24, () => { g.fillStyle = 'rgba(244,110,110,.42)'; g.beginPath(); g.ellipse(0, 0, 6.6, 4.6, 0, 0, TAU); g.fill(); });
          decal(d * .46, .07, () => { g.fillStyle = g.strokeStyle = '#3a2c3c'; g.lineCap = 'round'; g.lineWidth = 3.1;
            if (joy > .5) { g.beginPath(); g.arc(0, 3, 5.4, 1.12 * PI, 1.88 * PI); g.stroke(); } else if (o.blink) { g.beginPath(); g.moveTo(-4.6, 0); g.lineTo(4.6, 0); g.stroke(); }
            else { g.beginPath(); g.ellipse(0, 0, 4.7, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-1.4, -2.2, 1.9, 0, TAU); g.arc(1.6, 2, .9, 0, TAU); g.fill(); } });
        }
      }
      if (see >= -.05) beak();
      if (sn > .3 && !o.mirror) { const T = [H[0], H[1], H[2] + 25]; S(add(T, [0, 0, 1], 0), [21, 0, 0], [0, 21, 0], [0, 0, 5], '#e2475f'); S(add(T, [0, 0, 1], 12), [15, 0, 0], [0, 15, 0], [0, 0, 13], '#f0566f'); }
    };
    const box = () => { if (!o.box) return; const b = V(-13, 0, 51 * (1 - q * .6)); parcel(g, k, b[0], b[1] * KY - b[2] * KZ * m, .98, o.psi + .36, o.box, { tx: o.tx, ty: o.ty, wob: o.wob, mirror: o.mirror }); };
    if (n > -.1 && up > .5) { feet(); trunk(); wingAt(-1); wingAt(1); scarf(); head(); }
    else if (n > -.1) { tie(); feet(); wingAt(-near); trunk(); wingAt(near); box(); scarf(); head(); }
    else { head(); scarf(); wingAt(-near); trunk(); tie(); wingAt(near); feet(); box(); }
    g.restore();
  }

  /* ---- 雪の家（ドームと入り口のトンネル）---- 原点はドームの中心の地面 */
  const R0 = 95, LIT = [-.52, .22, .83];
  const P3 = (X, Y, Z) => [X, Y * KY - Z * KZ];
  function igloo(g, k, dl, seed) {
    const r = k.mulberry(seed), col = (nx, ny, nz, j) => { const d = max(0, nx * LIT[0] + ny * LIT[1] + nz * LIT[2]); return k.mix(k.mix('#8da2e6', '#d5e0fb', min(1, d * 1.7)), '#fffdfa', clamp((d - .42) * 1.75 + j, 0, 1)); };
    const poly = (a, c) => { g.fillStyle = c; g.beginPath(); for (const p of a) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };
    k.shadow(g, 14, 18, R0 * 1.5, R0 * .98, .42, '#5468c4');
    g.fillStyle = '#eff2ff'; g.beginPath(); g.ellipse(0, 7, R0 * 1.13, R0 * KY * 1.14, 0, 0, TAU); g.fill();
    const rows = [0, .31, .6, .87, 1.13, 1.571], cnt = [15, 13, 11, 8, 5];
    for (const pass of [0, 1]) for (let i = 0; i < 5; i++) for (let j = 0; j < cnt[i]; j++) {
      const w = TAU / cnt[i], e = pass ? .022 : -.004, a0 = (j + (i % 2) * .5) * w + e / max(.3, cos(rows[i])), a1 = a0 + w - 2 * e / max(.3, cos(rows[i])), f0 = rows[i] + e, f1 = rows[i + 1] - e, am = (a0 + a1) / 2, fm = (f0 + f1) / 2, jit = pass ? r() : 0;
      const nx = cos(fm) * cos(am), ny = cos(fm) * sin(am), nz = sin(fm); if (ny * KZ + nz * KY < -.12) continue;
      const A = [], q = (a, f) => P3(R0 * cos(f) * cos(a), R0 * cos(f) * sin(a), R0 * .94 * sin(f)); for (let u = 0; u <= 4; u++) A.push(q(lerp(a0, a1, u / 4), f1)); for (let u = 4; u >= 0; u--) A.push(q(lerp(a0, a1, u / 4), f0));
      if (!pass) { poly(A, '#8ea2e2'); continue; }
      poly(A, col(nx, ny, nz, (jit - .5) * .2)); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); for (let u = 0; u <= 4; u++) g.lineTo(A[u][0], A[u][1] + 1.6); g.stroke(); g.strokeStyle = 'rgba(110,135,215,.3)'; g.beginPath(); for (let u = 5; u <= 9; u++) g.lineTo(A[u][0], A[u][1] - 1.6); g.stroke();
    }
    { // 屋根につもった雪
      const cap = d => { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, f = .98 + .1 * sin(a * 3 + seed) + .07 * sin(a * 7 + 1) - d; const p = P3(R0 * 1.03 * cos(f) * cos(a), R0 * 1.03 * cos(f) * sin(a), R0 * .97 * sin(f)); g.lineTo(p[0], p[1] + (d ? 0 : 3)); } g.closePath(); };
      g.fillStyle = 'rgba(120,142,220,.55)'; cap(0); g.fill(); const q = g.createLinearGradient(-50, -90, 40, -20); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#fdfaff'); q.addColorStop(1, '#cdd8f8'); g.fillStyle = q; g.save(); g.translate(0, -2); cap(-.02); g.fill(); g.restore();
    }
    // トンネル
    const ax = cos(dl), ay = sin(dl), rt = R0 * .54, zs = 1.2, T = (s, b, rr) => P3(ax * s - ay * rr * cos(b), ay * s + ax * rr * cos(b), rr * zs * sin(b));
    for (const pass of [0, 1]) for (let i = 0; i < 2; i++) { const s0 = R0 * [.62, 1.02][i], s1 = R0 * [1.02, 1.4][i], N = 6, order = []; for (let j = 0; j < N; j++) order.push(j); for (const j of order) { const e = pass ? .035 : -.01, b0 = j / N * PI + e, b1 = (j + 1) / N * PI - e, bm = (b0 + b1) / 2, nx = -ay * cos(bm), ny = ax * cos(bm), nz = sin(bm); if (ny * KZ + nz * KY < -.15) continue; const es = pass ? 2 : -1, A = [T(s0 + es, b0, rt), T(s0 + es, bm, rt * 1.01), T(s0 + es, b1, rt), T(s1 - es, b1, rt), T(s1 - es, bm, rt * 1.01), T(s1 - es, b0, rt)]; poly(A, pass ? col(nx, ny, nz, (r() - .5) * .16) : '#8ea2e2'); } }
    { const s = R0 * 1.4, ri = R0 * .39, d = max(0, ax * LIT[0] + ay * LIT[1]); g.beginPath(); for (let i = 0; i <= 16; i++) { const p = T(s, i / 16 * PI, rt); g.lineTo(p[0], p[1]); } for (let i = 16; i >= 0; i--) { const p = T(s, i / 16 * PI, ri); g.lineTo(p[0], p[1]); } g.closePath(); g.fillStyle = k.mix('#b9c8f4', '#ffffff', .35 + d); g.fill();
      g.strokeStyle = 'rgba(125,146,220,.75)'; g.lineWidth = 2; for (let i = 1; i < 7; i++) { const a = T(s, i / 7 * PI, ri), b = T(s, i / 7 * PI, rt); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      g.beginPath(); for (let i = 0; i <= 16; i++) { const p = T(s, i / 16 * PI, ri); g.lineTo(p[0], p[1]); } g.closePath(); const q = g.createLinearGradient(0, T(s, PI / 2, ri)[1], 0, T(s, 0, ri)[1]); q.addColorStop(0, '#3c4390'); q.addColorStop(1, '#6b78c8'); g.fillStyle = q; g.fill(); }
    // すその雪だまり
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * .2; if (abs(wrap(a - dl)) < .62) continue; const p = P3(R0 * 1.03 * cos(a), R0 * 1.03 * sin(a), -4), z = 8 + r() * 8; if (sin(a) < .05) continue; const q = g.createRadialGradient(p[0] - z * .4, p[1] - z * .5, 1, p[0], p[1], z * 1.1); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#f1f3ff'); q.addColorStop(1, 'rgba(214,222,250,0)'); g.fillStyle = q; g.beginPath(); g.arc(p[0], p[1], z * 1.1, 0, TAU); g.fill(); }
  }
  // ドームの表面に貼る（窓）
  function onDome(g, th, f, fn) { const R = R0, p = P3(R * cos(f) * cos(th), R * cos(f) * sin(th), R * .94 * sin(f)), a = [sin(th), -cos(th), 0], b = [-sin(f) * cos(th), -sin(f) * sin(th), cos(f)]; g.save(); g.transform(a[0], a[1] * KY, -b[0], -(b[1] * KY - b[2] * KZ), p[0], p[1]); fn(); g.restore(); return p; }

  /* ---- 雪をかぶったもみの木 ---- */
  function fir(g, k, x, y, s, col = '#4f9a93', a = 1) {
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a; k.shadow(g, 16, 2, 62, 17, .3, '#5468c4'); g.fillStyle = '#a5714f'; k.rr(g, -7, -22, 14, 26, 5); g.fill();
    for (let i = 0; i < 4; i++) { const w = 56 - i * 11.5, yy = -14 - i * 29, h = 50 - i * 2; const q = g.createLinearGradient(-w, yy - h, w, yy); q.addColorStop(0, k.tone(col, .3)); q.addColorStop(.5, col); q.addColorStop(1, k.mix(col, '#3b4c97', .45)); g.fillStyle = q;
      g.beginPath(); g.moveTo(0, yy - h); g.quadraticCurveTo(-w * .35, yy - h * .35, -w, yy); for (let j = 0; j < 5; j++) { const x0 = -w + j * w * .4; g.quadraticCurveTo(x0 + w * .2, yy + 11, x0 + w * .4, yy); } g.quadraticCurveTo(w * .35, yy - h * .35, 0, yy - h); g.fill();
      const p = g.createLinearGradient(-w, yy - h, w * .7, yy); p.addColorStop(0, '#ffffff'); p.addColorStop(.6, '#fbf6ff'); p.addColorStop(1, '#bccaf4'); g.fillStyle = p;
      g.beginPath(); g.moveTo(0, yy - h - 2); g.quadraticCurveTo(-w * .35, yy - h * .38, -w * .94, yy - 5); for (let j = 0; j < 4; j++) { const x0 = -w * .94 + j * w * .42; g.quadraticCurveTo(x0 + w * .15, yy + 1 - (j % 2) * 10, x0 + w * .42, yy - 10 - j * 3); } g.quadraticCurveTo(w * .32, yy - h * .4, 0, yy - h - 2); g.fill(); }
    g.restore();
  }

  /* ================= 氷の国の絵 ================= */
  const CX = 683, CY = 588, RX = 480, RY = 262; // 池（画面での大きさ）
  const SKY = [
    { sky: ['#8c9fec', '#bfa6ec', '#f6b2d2', '#ffcfb4', '#ffeed2'], lit: '#fff3ee', dim: '#a3a4ea', haze: '#fad3df', far: '#cdb6ea', snow: ['#fff4f1', '#f1f0ff', '#e3e8ff'], ice: ['#dcecfb', '#a4e0f3', '#66c4ea', '#3f9cda'], sun: '#fff0bf' },
    { sky: ['#6ea6ea', '#97cdf0', '#cdeee2', '#fdf3bf', '#ffe3ad'], lit: '#fffcee', dim: '#8fb3e8', haze: '#eaf3dc', far: '#a9cdea', snow: ['#fffbee', '#eef7ff', '#dfebff'], ice: ['#e6faf4', '#a6ece6', '#5bcfdc', '#2fa3cf'], sun: '#fff6c0' },
    { sky: ['#7a83de', '#a78fe4', '#e29fd8', '#ffb3b6', '#ffdcb2'], lit: '#ffeef2', dim: '#8f8be0', haze: '#f7c3da', far: '#b59ce2', snow: ['#fff0f2', '#f0ecff', '#dfe2ff'], ice: ['#eae2fb', '#b1d9f7', '#78bcf0', '#4f90dd'], sun: '#ffe7b4' },
  ];
  const D = PI / 180;
  // 家: th 池のふちの角度 / dl 戸の向き / a,g 動物と贈り物の居場所（ふちに沿った距離）
  const LAYS = [
    { w: [[2, .012, .5], [3, .02, 1.1], [5, .008, 0]], ring: [683, 588, 262, 168],
      homes: [{ th: -90, dl: 90, a: 100, g: -100, s: .88 }, { th: -138, dl: 58, a: 104, g: -92, s: .93 }, { th: -42, dl: 122, a: -104, g: 92, s: .93 }, { th: 192, dl: 32, a: -104, g: -196, s: 1.02 }, { th: -12, dl: 148, a: 104, g: 196, s: 1.02 }],
      seal: [792, 536, -1], pillars: [[572, 512, 0], [992, 520, 1]], pile: [396, 652], hole: [928, 748] },
    { w: [[2, .035, 1.9], [3, .03, -.6], [4, .012, 0]], ring: [688, 588, 258, 166],
      homes: [{ th: -152, dl: 44, a: 100, g: -98, s: .96 }, { th: -109, dl: 78, a: 98, g: -98, s: .88 }, { th: -66, dl: 102, a: 98, g: -98, s: .88 }, { th: -22, dl: 146, a: 104, g: 194, s: .98 }, { th: 163, dl: 26, a: -106, g: -192, s: 1.04 }],
      seal: [566, 524, 1], pillars: [[700, 404, 2], [992, 482, 0]], pile: [416, 650], hole: [928, 744] },
    { w: [[2, -.02, 0], [3, .03, 2.4], [5, .012, 1]], ring: [683, 588, 280, 172], isle: [683, 446, 116],
      homes: [{ isle: 1, dl: 90, s: .84 }, { th: -141, dl: 56, a: 104, g: -96, s: .93 }, { th: -39, dl: 124, a: -104, g: 96, s: .93 }, { th: 187, dl: 30, a: -104, g: -196, s: 1.02 }, { th: -7, dl: 150, a: 104, g: 162, s: 1.02 }],
      seal: [452, 470, 1], pillars: [[904, 470, 1], [430, 640, 2]], pile: [964, 610], hole: [936, 742] },
  ];
  const CAST = [['bunny', 'fox', 'cat', 'pig', 'elephant'], ['panda', 'sheep', 'frog', 'mouse', 'duck'], ['elephant', 'cat', 'panda', 'bunny', 'fox'], ['mouse', 'pig', 'duck', 'sheep', 'frog']];
  const wob = (L, th) => { let m = 1; for (const [n, a, f] of L.w) m += a * cos(n * th + f); return m; };
  const rim = (L, th, off = 0) => { const m = wob(L, th); return [CX + (RX * m + off) * cos(th), CY + (RY * m + off * KY) * sin(th)]; };
  function rimPath(g, L, off = 0, dy = 0) { g.beginPath(); for (let i = 0; i < 160; i++) { const p = rim(L, i / 160 * TAU, off); g.lineTo(p[0], p[1] + dy); } g.closePath(); }

  function peak(g, k, r, x, y, w, h, lit, dim, haze) {
    const Lp = [], Rp = [], mid = [[x, y - h]]; for (let i = 0; i <= 7; i++) { const u = i / 7; Lp.push([x - w * .52 * u + (i && i < 7 ? (r() - .5) * w * .05 : 0), y - h * (1 - Math.pow(u, .86)) + (i && i < 7 ? (r() - .5) * h * .05 : 0)]); Rp.push([x + w * .52 * u + (i && i < 7 ? (r() - .5) * w * .05 : 0), y - h * (1 - Math.pow(u, .82)) + (i && i < 7 ? (r() - .5) * h * .05 : 0)]); if (i) mid.push([x + w * (.03 + .1 * u) + (i % 2 ? -1 : 1) * w * .045 * (.4 + u), y - h * (1 - u)]); }
    const fill = (pts, a, b) => { const q = g.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, a); q.addColorStop(.45, k.mix(a, b, .3)); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); for (const p of pts) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };
    fill([...Lp].reverse().concat(Rp.slice(1)), lit, haze); fill(mid.concat([...Rp].reverse()), dim, haze);
    for (let i = 1; i < 6; i++) { const a = mid[i], u = i / 7, s = w * .13 * (.6 + r() * .8); g.globalAlpha = .4 * (1 - u * .8); g.fillStyle = dim; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] - s * .9, a[1] + h * .17); g.lineTo(a[0] - s * .1, a[1] + h * .1); g.fill(); g.fillStyle = lit; g.beginPath(); g.moveTo(a[0] + s * .3, a[1] + h * .02); g.lineTo(a[0] + s * 1.25, a[1] + h * .2); g.lineTo(a[0] + s * .35, a[1] + h * .12); g.fill(); }
    g.globalAlpha = 1;
  }

  // 池と雪原を描く。何コマかに分けて塗れるよう工程の配列にする
  function landSteps(k, L, Z, seed, bl) {
    const r = k.mulberry(seed);
    return [
      g => { // 空と山
        const q = g.createLinearGradient(0, bl.y, 0, 262); Z.sky.forEach((c, i) => q.addColorStop([0, .28, .55, .78, 1][i], c)); g.fillStyle = q; g.fillRect(bl.x, bl.y, bl.w, 480);
        k.glow(g, 486, 168, 330, Z.sun, .75, false); k.glow(g, 486, 168, 150, '#fffdf0', .95, false); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(486, 168, 39, 0, TAU); g.fill();
        for (let i = 0; i < 17; i++) { const x = bl.x + r() * bl.w, y = -30 + r() * 150, w = 90 + r() * 190, h = 7 + r() * 13; const p = g.createLinearGradient(0, y - h, 0, y + h); p.addColorStop(0, k.alpha('#ffffff', .62)); p.addColorStop(1, k.alpha(Z.sky[2], .05)); g.fillStyle = p; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.ellipse(x + w * .35, y - h * .7, w * .5, h * .9, 0, 0, TAU); g.fill(); }
        for (const [x, w, h] of [[-120, 420, 130], [130, 380, 148], [330, 330, 96], [640, 420, 118], [880, 360, 150], [1130, 440, 126], [1400, 400, 158]]) peak(g, k, r, x, 246, w, h, k.mix(Z.lit, Z.haze, .3), k.mix(Z.dim, Z.haze, .42), Z.haze);
        for (const [x, w, h] of [[-60, 330, 104], [208, 300, 88], [560, 300, 66], [800, 330, 82], [1010, 290, 104], [1250, 360, 98], [1520, 300, 90]]) peak(g, k, r, x, 262, w, h, Z.lit, Z.dim, k.mix(Z.haze, '#ffffff', .4));
        const m = g.createLinearGradient(0, 170, 0, 266); m.addColorStop(0, k.alpha(Z.haze, 0)); m.addColorStop(1, k.alpha('#ffffff', .72)); g.fillStyle = m; g.fillRect(bl.x, 170, bl.w, 100);
      },
      g => { // 雪原
        const q = g.createLinearGradient(0, 226, 0, 1084); q.addColorStop(0, Z.snow[0]); q.addColorStop(.35, Z.snow[1]); q.addColorStop(1, Z.snow[2]);
        g.fillStyle = q; g.beginPath(); g.moveTo(bl.x, 1090); g.lineTo(bl.x, 246); for (let x = bl.x; x <= bl.x + bl.w; x += 40) g.lineTo(x, 243 + sin(x * .011) * 9 + sin(x * .027 + 2) * 5); g.lineTo(bl.x + bl.w, 243); g.lineTo(bl.x + bl.w, 1090); g.fill();
        const hill = (x, y, w, h, a) => { const p = g.createLinearGradient(x - w * .3, y - h, x + w * .25, y + h * .2); p.addColorStop(0, k.alpha('#ffffff', .95 * a)); p.addColorStop(.5, k.alpha(Z.snow[1], .8 * a)); p.addColorStop(1, k.alpha('#a9b7f0', .55 * a)); g.fillStyle = p; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * .6, y - h * .5, x - w * .35, y - h, x, y - h); g.bezierCurveTo(x + w * .4, y - h, x + w * .62, y - h * .4, x + w, y); g.quadraticCurveTo(x, y + h * .5, x - w, y); g.fill(); };
        for (const [x, y, w, h] of [[-90, 286, 250, 40], [170, 280, 210, 30], [470, 268, 200, 24], [900, 268, 210, 25], [1200, 280, 220, 34], [1450, 290, 260, 44], [-40, 400, 270, 60], [1400, 410, 260, 62]]) hill(x, y, w, h, .9);
        const T = []; for (let i = 0; i < 24; i++) T.push([bl.x + (i + r() * .8) * bl.w / 24, 250 + r() * 12, .3 + r() * .14]); T.push([60, 300, .62], [186, 262, .5], [440, 276, .52], [500, 268, .42], [842, 270, .5], [900, 280, .58], [1196, 300, .66], [1318, 330, .86], [1262, 290, .6], [1420, 400, 1.05], [-70, 420, 1.1], [30, 372, .7]);
        T.sort((a, b) => a[1] - b[1]); for (const [x, y, s] of T) fir(g, k, x, y, s, k.mix('#4f9a93', Z.far, clamp(.72 - s * .85, 0, .62)));
        for (const [x, y, w, h] of [[-60, 640, 240, 70], [1450, 650, 240, 74], [40, 860, 330, 90], [1350, 860, 330, 96], [683, 1010, 620, 70], [180, 1040, 460, 90], [1220, 1050, 460, 96]]) hill(x, y, w, h, .8);
        k.texture(g, 'snow', bl.x, 270, bl.w, 814, .5);
      },
      g => { // 氷
        g.save(); rimPath(g, L); g.clip();
        const q = g.createLinearGradient(0, CY - RY, 0, CY + RY); q.addColorStop(0, Z.ice[0]); q.addColorStop(.2, Z.ice[1]); q.addColorStop(.62, Z.ice[2]); q.addColorStop(1, Z.ice[3]); g.fillStyle = q; g.fillRect(100, 260, 1166, 660);
        const sq = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const p = g.createRadialGradient(0, 0, 0, 0, 0, rx); p.addColorStop(0, k.alpha(c, a)); p.addColorStop(.55, k.alpha(c, a * .5)); p.addColorStop(1, k.alpha(c, 0)); g.fillStyle = p; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
        sq(690, 640, 420, 190, '#1f6fc4', .34); sq(980, 690, 250, 110, '#2a62c0', .2); sq(300, 560, 220, 130, '#8af0f4', .3);
        for (const [x, w, h] of [[250, 190, 70], [470, 210, 92], [800, 230, 80], [1010, 210, 96], [1140, 150, 60]]) { const p = g.createLinearGradient(0, 320, 0, 320 + h * 1.7); p.addColorStop(0, k.alpha(Z.dim, .5)); p.addColorStop(1, k.alpha(Z.dim, 0)); g.fillStyle = p; g.beginPath(); g.moveTo(x - w / 2, 300); g.lineTo(x + w / 2, 300); g.lineTo(x + w * .06, 320 + h * 1.7); g.fill(); }
        for (let i = 0; i < 30; i++) sq(CX + (r() - .5) * 900, CY + (r() - .5) * 480, 50 + r() * 120, 18 + r() * 40, '#ffffff', .07 + r() * .17);
        for (let i = 0; i < 34; i++) { const u = i / 34, y = 352 + u * 380, w = (22 + sin(i * 2.1) * 11 + r() * 16) * (1.5 - u * .7); g.fillStyle = k.alpha(k.mix('#ffffff', Z.sky[3], .22), .66 * (1 - u) + .05); g.beginPath(); g.ellipse(492 + sin(i * 1.3) * 9 + u * 18, y, w, 2.2 + r() * 3.4, 0, 0, TAU); g.fill(); }
        const crack = (x, y, a, n, w) => { const P = [[x, y]]; for (let i = 0; i < n; i++) { a += (r() - .5) * .75; const d = 24 + r() * 50; x += cos(a) * d; y += sin(a) * d * KY; P.push([x, y]); if (r() < .32 && w > .8) crack(x, y, a + (r() < .5 ? -1 : 1) * (.5 + r() * .7), 1 + Math.floor(n * .5), w * .62); }
          const dx = 5 + r() * 8, dy = 12 + r() * 14; const p = g.createLinearGradient(0, P[0][1], 0, P[0][1] + 60); g.fillStyle = `rgba(255,255,255,${.06 + r() * .07})`; g.beginPath(); for (const c of P) g.lineTo(c[0], c[1]); for (let i = P.length - 1; i >= 0; i--) g.lineTo(P[i][0] + dx, P[i][1] + dy); g.fill();
          g.lineJoin = g.lineCap = 'round'; const line = (ox, oy, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (const c of P) g.lineTo(c[0] + ox, c[1] + oy); g.stroke(); }; line(1, 2.4, 'rgba(28,98,176,.2)', w * 1.6); line(0, 0, `rgba(255,255,255,${.45 + r() * .3})`, w); };
        for (let i = 0; i < 11; i++) crack(CX + (r() - .5) * 860, CY + (r() - .5) * 420, r() * TAU, 3 + Math.floor(r() * 5), 1 + r() * 1.3);
        for (let i = 0; i < 15; i++) { const x = CX + (r() - .5) * 840, y = CY + (r() - .4) * 400; for (let j = 0; j < 9; j++) { const z = 1.5 + r() * 5, bx = x + (r() - .5) * 74, by = y + (r() - .5) * 46; g.fillStyle = `rgba(255,255,255,${.12 + r() * .2})`; g.beginPath(); g.ellipse(bx, by, z, z * .75, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.stroke(); } }
        for (const [x, w, a] of [[330, 70, .2], [420, 26, .16], [850, 100, .16], [980, 34, .18], [1110, 60, .12]]) { const p = g.createLinearGradient(0, 320, 0, 860); p.addColorStop(0, `rgba(255,255,255,${a})`); p.addColorStop(.5, `rgba(255,255,255,${a * .8})`); p.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = p; g.beginPath(); g.moveTo(x, 300); g.lineTo(x + w, 300); g.lineTo(x + w - 230, 870); g.lineTo(x - 230, 870); g.fill(); }
        // 向こう岸の影と、ふちの霜
        g.fillStyle = 'rgba(52,86,186,.3)'; g.beginPath(); g.rect(60, 200, 1246, 800); for (let i = 0; i < 160; i++) { const p = rim(L, i / 160 * TAU, -8); i ? g.lineTo(p[0] + 5, p[1] + 19) : g.moveTo(p[0] + 5, p[1] + 19); } g.closePath(); g.fill('evenodd');
        g.lineJoin = 'round'; for (const [w, a] of [[92, .1], [62, .13], [36, .2], [16, .35]]) { rimPath(g, L, -20); g.strokeStyle = `rgba(240,252,255,${a})`; g.lineWidth = w; g.stroke(); }
        g.restore();
      },
      g => { // 丸い雪の土手
        g.lineJoin = 'round'; rimPath(g, L, 26, 12); g.strokeStyle = 'rgba(94,112,204,.16)'; g.lineWidth = 104; g.stroke();
        for (const [off, dx, dy, w, c] of [[20, 0, 0, 84, '#aebdf2'], [21, -1, -3, 78, '#c9d4f9'], [22, -2, -7, 68, '#e2e8fd'], [23, -3, -11, 54, '#f3f3ff'], [25, -5, -16, 34, '#fdfaff'], [26, -7, -20, 15, '#ffffff']]) { g.save(); g.translate(dx, dy); rimPath(g, L, off); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.restore(); }
        for (const [o, w, a] of [[82, 74, .3], [80, 52, .4], [76, 32, .5]]) { rimPath(g, L, o, 2); g.strokeStyle = k.alpha(k.mix(Z.snow[1], '#ffffff', .35), a); g.lineWidth = w; g.stroke(); }
        const lumps = []; for (let i = 0; i < 62; i++) { const a = (i + r() * .8) / 62 * TAU, p = rim(L, a, 20 + r() * 34); lumps.push([p[0], p[1] - 14, 13 + r() * 17]); } lumps.sort((a, b) => a[1] - b[1]);
        for (const [x, y, z] of lumps) { const q = g.createRadialGradient(x - z * .4, y - z * .5, 1, x, y, z * 1.15); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#f9f8ff'); q.addColorStop(.86, 'rgba(216,224,251,.6)'); q.addColorStop(1, 'rgba(200,211,248,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, z * 1.15, z * .92, 0, 0, TAU); g.fill(); }
        // 手前のすみ: 大きな木、赤い実、足あと
        for (let i = 0; i < 15; i++) { const x = 250 - i * 27 + r() * 5, y = 1012 + sin(i * .7) * 9 + (i % 2) * 11; g.fillStyle = 'rgba(120,138,214,.42)'; g.beginPath(); g.ellipse(x, y, 7, 4.4, -.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(x + 1.5, y + 3.4, 6, 1.8, -.2, 0, TAU); g.fill(); }
        const berry = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); k.shadow(g, 6, 2, 46, 13, .3, '#5468c4'); for (let i = 0; i < 9; i++) k.leaf(g, 0, 0, 40 + r() * 16, -PI + .25 + i * (PI - .5) / 8, i % 2 ? '#4f9f7c' : '#62b088', .3); for (let i = 0; i < 9; i++) k.ball(g, -30 + r() * 60, -12 - r() * 34, 6.4 + r() * 2, '#e9475c'); const q = g.createLinearGradient(-30, -60, 30, -20); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#d3dcfa'); g.fillStyle = q; g.beginPath(); g.ellipse(-9, -45, 23, 9, -.15, 0, TAU); g.ellipse(19, -32, 14, 6.5, .4, 0, TAU); g.fill(); g.restore(); };
        for (const [x, y, s] of [[40, 902, 1.2], [1334, 884, 1.2], [-74, 1000, 1.9], [1446, 1000, 1.9], [1262, 1034, .92]]) fir(g, k, x, y, s, '#4a9790'); berry(150, 962, 1.1); berry(1172, 1024, 1); berry(1300, 1004, .8);
        if (L.isle) { const [x, y, q] = L.isle; for (const [o, dy, c] of [[0, 9, 'rgba(40,84,176,.3)'], [0, 0, '#aebdf2'], [-5, -5, '#cdd8fa'], [-11, -11, '#e8edff'], [-20, -16, '#fbf9ff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, d = q + o + sin(a * 5) * 4 + sin(a * 3 + 1) * 4; g.lineTo(x + cos(a) * d, y + dy + sin(a) * d * KY); } g.fill(); } }
      },
    ];
  }

  /* ---- 小包の中身 ---- 足もと原点。t 秒、a 0..1 で飛び出す */
  const GIFTS = [
    { b: (g, k) => { // たこ
      const tri = (a, b, c, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.fill(); }; g.translate(0, -50); tri([0, -38], [-28, -4], [0, -4], '#ff7f93'); tri([0, -38], [28, -4], [0, -4], '#ffd357'); tri([0, 36], [-28, -4], [0, -4], '#6cc5ff'); tri([0, 36], [28, -4], [0, -4], '#7fd695'); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(0, -38); g.lineTo(-28, -4); g.lineTo(-18, -4); g.fill(); },
      l: (g, k, t, im) => { const x = 34 + sin(t * .9) * 16, y = -158 + sin(t * 1.3) * 12; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(4, -80, x, y); g.stroke(); g.fillStyle = '#a5714f'; g.fillRect(-9, -14, 18, 15);
        g.save(); g.translate(x, y); g.rotate(sin(t * 1.1) * .16 + .2); for (let i = 1; i < 5; i++) { const px = -i * 3 + sin(t * 4 - i) * 7, py = 30 + i * 13; g.fillStyle = ['#ffd357', '#7cc6ff', '#ff9db6', '#8bdc9a'][i - 1]; g.beginPath(); g.moveTo(px - 9, py - 5); g.lineTo(px - 9, py + 5); g.lineTo(px + 9, py - 5); g.lineTo(px + 9, py + 5); g.fill(); } g.drawImage(im, -80, -98, 160, 140); g.restore(); } },
    { b: (g, k) => { // たいこ
      k.shadow(g, 4, 0, 40, 12, .3, '#5468c4'); const q = g.createLinearGradient(-30, 0, 30, 0); q.addColorStop(0, '#ff9a8c'); q.addColorStop(.4, '#ea4f5c'); q.addColorStop(1, '#a93257'); g.fillStyle = q; g.beginPath(); g.moveTo(-29, -38); g.quadraticCurveTo(-34, -18, -28, -5); g.quadraticCurveTo(0, 9, 28, -5); g.quadraticCurveTo(34, -18, 29, -38); g.fill(); g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(-29 + i * 7.25, i % 2 ? -5 : -32); g.stroke();
      g.fillStyle = '#f0c46c'; g.beginPath(); g.ellipse(0, -38, 31, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#fff7e6'; g.beginPath(); g.ellipse(0, -39, 26, 9.2, 0, 0, TAU); g.fill(); },
      l: (g, k, t, im) => { g.drawImage(im, -80, -148, 160, 140); g.lineCap = 'round'; for (const d of [-1, 1]) { const u = d > 0 ? abs(sin(t * 5)) : abs(cos(t * 5)), a = d * (.95 - u * .5), x = d * 34, y = -58 - u * 12; g.strokeStyle = '#c98a55'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + sin(a) * 4, y - cos(a) * 4); g.lineTo(x - sin(a) * 26, y + cos(a) * 26); g.stroke(); g.fillStyle = '#ffe3b5'; g.beginPath(); g.arc(x - sin(a) * 27, y + cos(a) * 27, 6, 0, TAU); g.fill(); } } },
    { b: (g, k) => { // ちょうちんのひも
      g.strokeStyle = '#b07a55'; g.lineWidth = 6; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 50, 0); g.lineTo(d * 50, -96); g.stroke(); k.ball(g, d * 50, -98, 6, '#ffd357'); } g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-50, -92); g.quadraticCurveTo(0, -60, 50, -92); g.stroke();
      ['#ff7f93', '#ffc94d', '#79d8f0', '#b98cf0'].forEach((c, i) => { const u = (i + .5) / 4, x = -50 + u * 100, y = -92 + 4 * u * (1 - u) * 16; g.save(); g.translate(x, y); g.rotate((i - 1.5) * .06); const q = g.createRadialGradient(0, 15, 1, 0, 15, 14); q.addColorStop(0, '#fffbe0'); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.ellipse(0, 15, 11, 13, 0, 0, TAU); g.fill(); g.fillStyle = '#8b5a3c'; g.fillRect(-5, 1, 10, 3); g.fillRect(-5, 26, 10, 3); g.restore(); }); },
      l: (g, k, t, im) => { g.drawImage(im, -80, -148, 160, 140); ['#ff7f93', '#ffc94d', '#79d8f0', '#b98cf0'].forEach((c, i) => { const u = (i + .5) / 4; k.glow(g, -50 + u * 100, -77 + 64 * u * (1 - u), 34, c, .5 + .25 * sin(t * 3 + i * 2)); }); } },
    { b: (g, k) => { // 雪うさぎ
      k.shadow(g, 4, 0, 46, 12, .3, '#5468c4'); const q = g.createRadialGradient(-14, -30, 3, 0, -14, 46); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#f1f4ff'); q.addColorStop(1, '#b7c6f4'); g.fillStyle = q; g.beginPath(); g.moveTo(-42, 0); g.bezierCurveTo(-46, -40, -14, -52, 8, -46); g.bezierCurveTo(38, -38, 46, -14, 40, 0); g.quadraticCurveTo(0, 8, -42, 0); g.fill();
      k.leaf(g, -12, -40, 38, -1.95, '#6fc46a', .3); k.leaf(g, 2, -43, 38, -1.35, '#57b060', .3); g.fillStyle = '#e8465c'; for (const d of [-26, -2]) { g.beginPath(); g.arc(d, -22, 4.4, 0, TAU); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(-27.5, -23.5, 1.5, 0, TAU); g.arc(-3.5, -23.5, 1.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,130,150,.45)'; g.beginPath(); g.ellipse(-32, -13, 5, 3.4, 0, 0, TAU); g.ellipse(6, -13, 5, 3.4, 0, 0, TAU); g.fill(); },
      l: (g, k, t, im) => { const w = sin(t * 1.6) * .03; g.drawImage(im, -80 * (1 + w), -148 * (1 - w), 160 * (1 + w), 140 * (1 - w)); } },
    { b: (g, k) => { // そり
      k.shadow(g, 4, 0, 54, 12, .3, '#5468c4'); g.strokeStyle = '#d9a44e'; g.lineWidth = 5; g.lineCap = 'round'; for (const y of [-2, -12]) { g.beginPath(); g.moveTo(-44, y); g.lineTo(34, y); g.quadraticCurveTo(54, y, 48, y - 22); g.stroke(); } g.save(); g.translate(0, -14); k.block(g, -40, -14, 72, 13, 6, '#f0566f'); k.block(g, -36, -21, 62, 9, 4, '#ff9d6b'); g.restore(); k.ball(g, -16, -48, 15, '#ffd357'); k.ball(g, 10, -45, 12, '#7cc6ff'); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(-16, -48, 11, .5, 2.1); g.stroke(); },
      l: (g, k, t, im) => { const w = max(0, sin(t * .9)) * sin(t * 14) * 1.6; g.drawImage(im, -80 + w, -148, 160, 140); } },
    { b: (g, k) => { // はずむボール
      g.translate(0, -60); k.ball(g, 0, 0, 26, '#fff6ea'); g.save(); g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.clip(); for (let i = 0; i < 3; i++) { g.globalAlpha = .82; g.fillStyle = ['#ff7f93', '#4fb8f0', '#ffc53d'][i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 30, i * TAU / 3, i * TAU / 3 + TAU / 6); g.fill(); } g.restore(); },
      l: (g, k, t, im) => { const u = abs(sin(t * 2.6)), y = -26 - u * 44, q = (1 - u) * .12; k.shadow(g, 3, 0, 30 - u * 9, 9 - u * 3, .32 - u * .14, '#5468c4'); g.save(); g.translate(0, y); g.scale(1 + q, 1 - q); g.rotate(t * 1.6); g.drawImage(im, -80, -88, 160, 140); g.restore(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-9, y - 11, 7, 4.5, -.7, 0, TAU); g.fill(); } },
    { b: (g, k) => { g.translate(0, -20); bouquet(g, k); }, // 花の鉢（花たばをゆらす）
      l: (g, k, t, im) => { k.shadow(g, 4, 0, 34, 10, .3, '#5468c4'); g.save(); g.translate(0, -24); g.rotate(sin(t * 1.4) * .06); g.drawImage(im, -80, -128, 160, 140); g.restore(); g.fillStyle = '#d9764a'; g.fillRect(-22, -28, 44, 28); g.fillStyle = '#ee9a68'; g.fillRect(-22, -28, 15, 28); g.fillStyle = '#f4a272'; g.fillRect(-26, -34, 52, 12); } },
    { b: (g, k) => { // ろうそくのケーキ
      k.shadow(g, 4, 0, 44, 12, .3, '#5468c4'); g.fillStyle = '#e8eefc'; g.beginPath(); g.ellipse(0, -3, 42, 10, 0, 0, TAU); g.fill(); k.block(g, -33, -34, 66, 32, 9, '#ffd9a8'); g.fillStyle = '#ff9db6'; g.beginPath(); g.ellipse(0, -34, 33, 10, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-33, -34); for (let i = 0; i < 5; i++) g.quadraticCurveTo(-26.4 + i * 13.2, -14 - (i % 2) * 6, -19.8 + i * 13.2, -32); g.fill(); g.fillStyle = '#ffc4d3'; g.beginPath(); g.ellipse(-4, -36, 25, 6, 0, 0, TAU); g.fill();
      for (let i = 0; i < 3; i++) { g.fillStyle = ['#7cc6ff', '#ffd357', '#a9e08a'][i]; k.rr(g, -19 + i * 16, -58, 6, 20, 3); g.fill(); g.fillStyle = '#fff3b0'; g.beginPath(); g.ellipse(-16 + i * 16, -65, 3.4, 6.4, 0, 0, TAU); g.fill(); } },
      l: (g, k, t, im) => { g.drawImage(im, -80, -148, 160, 140); for (let i = 0; i < 3; i++) k.glow(g, -16 + i * 16, -66, 26 + sin(t * 9 + i * 2) * 5, '#ffc85a', .85); } },
  ];
  function bouquet(g, k) { // 花たば（根もとが原点）
    for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .42, x = cos(a) * (46 + (i % 2) * 10), y = -2 + sin(a) * (46 + (i % 2) * 10); g.strokeStyle = '#58a862'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * .3, y * .7, x, y); g.stroke(); k.flower(g, x, y, 17, ['#ff8fab', '#ffd357', '#ff7f6e', '#c79bff', '#ff9ed0'][i], { rot: i }); } k.leaf(g, 0, 0, 26, -.4, '#6fc46a'); k.leaf(g, 0, 0, 26, PI + .4, '#6fc46a');
  }

  /* ---- 朝になると増えている雪の仲間 ---- 足もと原点。8種類 */
  function keepsake(g, k, n, c) {
    const snow = (x, y, rx, ry = rx) => { const q = g.createRadialGradient(x - rx * .4, y - ry * .5, 2, x, y, rx * 1.1); q.addColorStop(0, '#ffffff'); q.addColorStop(.55, '#f2f4ff'); q.addColorStop(1, '#a9baf0'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
    const eyes = (y, d) => { for (const e of [-1, 1]) { g.fillStyle = '#3a2c3c'; g.beginPath(); g.ellipse(e * d, y, 4, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e * d - 1.3, y - 1.8, 1.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(244,110,110,.4)'; g.beginPath(); g.ellipse(e * (d + 8), y + 8, 5.5, 3.6, 0, 0, TAU); g.fill(); } };
    const muffler = (y, w) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, y, w, 8, 0, 0, TAU); g.fill(); g.fillStyle = k.tone(c, -.16); k.rr(g, w * .35, y, 13, 26, 5); g.fill(); g.fillStyle = k.tone(c, .35); g.beginPath(); g.ellipse(-w * .3, y - 2, w * .4, 2.6, 0, 0, TAU); g.fill(); };
    const smile = y => { g.strokeStyle = '#5a4456'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(0, y, 6, .15 * PI, .85 * PI); g.stroke(); };
    k.shadow(g, 7, 2, 50, 15, .34, '#5468c4');
    if (n === 0 || n === 5) { // 雪だるま（ぼうしは2種類）
      g.strokeStyle = '#a5714f'; g.lineWidth = 4.5; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 28, -40); g.lineTo(d * 52, -62); g.moveTo(d * 44, -55); g.lineTo(d * 46, -66); g.stroke(); } snow(0, -30, 37, 33); snow(0, -80, 28, 26); muffler(-59, 25); eyes(-84, 11); g.fillStyle = '#f08a3c'; g.beginPath(); g.moveTo(-2, -78); g.lineTo(19, -72); g.lineTo(-2, -70); g.fill(); g.fillStyle = k.tone(c, -.1); for (const y of [-38, -22]) { g.beginPath(); g.arc(0, y, 3.6, 0, TAU); g.fill(); }
      if (n) { k.ball(g, 0, -131, 9, '#ffffff'); g.fillStyle = c; g.beginPath(); g.moveTo(-26, -98); g.quadraticCurveTo(-14, -128, 0, -130); g.quadraticCurveTo(16, -126, 26, -98); g.fill(); g.fillStyle = '#ffffff'; k.rr(g, -29, -104, 58, 11, 5); g.fill(); } else { k.block(g, -19, -132, 38, 32, 5, '#5a6fae'); k.block(g, -29, -105, 58, 8, 4, '#4a5c98'); g.fillStyle = '#ffd357'; g.fillRect(-19, -113, 38, 7); }
    } else if (n === 1) { // 雪の灯ろう
      snow(0, -8, 40, 14); snow(0, -40, 31, 34); const q = g.createRadialGradient(0, -38, 1, 0, -38, 24); q.addColorStop(0, '#fffbe0'); q.addColorStop(.6, k.mix(c, '#ffe9a0', .45)); q.addColorStop(1, c); g.fillStyle = q; k.heartPath(g, 0, -40, 19); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.4; g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(-42, -70); g.quadraticCurveTo(0, -122, 42, -70); g.quadraticCurveTo(0, -56, -42, -70); g.fill(); snow(0, -84, 31, 14); k.ball(g, 0, -101, 8, '#ffd357');
    } else if (n === 2) { // 雪のペンギン
      snow(-31, -42, 9, 21); snow(31, -42, 9, 21); snow(0, -38, 33, 37); snow(0, -86, 30, 28); muffler(-62, 27); eyes(-88, 12); g.fillStyle = '#f39a4a'; g.beginPath(); g.moveTo(-9, -79); g.quadraticCurveTo(0, -87, 9, -79); g.quadraticCurveTo(0, -70, -9, -79); g.fill(); for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 14, -2, 13, 6, 0, 0, TAU); g.fill(); }
    } else if (n === 3) { // 飾ったもみの木
      fir(g, k, 0, 0, .8); for (let i = 0; i < 9; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, u = r === 0 ? (i - 1.5) / 1.5 : r === 1 ? i - 5 : (i - 7.5) * 1.4; k.ball(g, u * (31 - r * 9), -20 - r * 25 + abs(u) * 5, 6, ['#f0566f', '#ffb52b', '#3f86ea', '#a566de', c][i % 5]); } g.fillStyle = '#ffd357'; k.starPath(g, 0, -120, 17); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; k.starPath(g, -1, -122, 8); g.fill();
    } else if (n === 4) { // 雪のくま
      snow(-20, -108, 10); snow(20, -108, 10); snow(-32, -46, 11, 15); snow(32, -46, 11, 15); snow(-17, -8, 17, 12); snow(17, -8, 17, 12); snow(0, -36, 33, 32); snow(0, -86, 31, 27); muffler(-62, 26); snow(0, -76, 13, 10); eyes(-90, 14); g.fillStyle = '#5a4456'; g.beginPath(); g.ellipse(0, -80, 5, 3.8, 0, 0, TAU); g.fill(); smile(-77);
    } else if (n === 6) { // 氷の星
      snow(0, -8, 42, 16); snow(0, -22, 26, 14); g.save(); g.translate(0, -76); const q = g.createLinearGradient(-30, -44, 30, 44); q.addColorStop(0, '#ffffff'); q.addColorStop(.45, k.tone(c, .5)); q.addColorStop(1, c); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = q; g.lineWidth = 10; k.starPath(g, 0, 0, 44, 0, 5, .52); g.stroke(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, d = i % 2 ? 23 : 44; g.moveTo(0, 0); g.lineTo(cos(a) * d, sin(a) * d); } g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-12, -12, 9, 4, -.8, 0, TAU); g.fill(); g.restore();
    } else { // つみかさなった雪うさぎ
      for (const [x, y, z] of [[-3, 0, 1.05], [5, -44, .74], [0, -76, .5]]) { g.save(); g.translate(x, y); g.scale(z, z); GIFTS[3].b(g, k); g.restore(); }
    }
  }
  const KEEP = [[226, 898, .92], [1234, 912, .92], [668, 1010, .84], [126, 812, .84], [1244, 806, .84], [1068, 1008, .84], [1304, 706, .76], [60, 734, .76]], KGLOW = { 1: -42, 3: -70, 6: -76 };
  const TREES = [[1334, 712, 1], [40, 730, 1], [1262, 902, .8], [1318, 206, .62], [60, 212, .5], [1196, 206, .5]]; // 9回目からは木に星

  /* ---- 眠るアザラシ ---- 足もと原点、左向き。wake 0..1、roll 寝返り */
  function seal(g, k, o) {
    const w = o.wake || 0, t = o.t || 0, br = sin(t * 1.5) * (1 - w) * .02, ro = o.roll || 0;
    g.save(); g.translate(o.x, o.y); g.scale((o.dir || -1) > 0 ? -o.s : o.s, o.s); k.shadow(g, 12, -2, 104, 30, .34, '#2a4aa0');
    const body = g.createRadialGradient(-12, -62, 6, 8, -26, 104); body.addColorStop(0, '#ffffff'); body.addColorStop(.4, '#dbe4fb'); body.addColorStop(.8, '#a9b9e8'); body.addColorStop(1, '#8795d2');
    // 尾びれ
    g.save(); g.translate(82, -13); g.rotate(-.25 + sin(t * 2.2) * .08 * (1 + w * 2) + ro * .5); for (const d of [-1, 1]) { g.fillStyle = d < 0 ? '#c4cff3' : '#9fafe2'; g.beginPath(); g.ellipse(17, d * 8, 21, 9, d * .5, 0, TAU); g.fill(); } g.restore();
    g.save(); g.scale(1, 1 + br); g.fillStyle = body; g.beginPath(); g.moveTo(94, -14); g.bezierCurveTo(66, -36, 44, -70 - ro * 6, 2, -70 - ro * 8); g.bezierCurveTo(-46, -70 - w * 20, -72, -52 - w * 26, -66, -20); g.bezierCurveTo(-60, 4, -20, 6, 20, 4); g.bezierCurveTo(56, 2, 88, -2, 94, -14); g.fill();
    g.fillStyle = `rgba(255,255,255,${.5 + ro * .3})`; g.beginPath(); g.ellipse(4, -12 - ro * 22, 54, 15 + ro * 8, -.04, 0, TAU); g.fill();
    g.fillStyle = 'rgba(112,130,205,.42)'; if (ro < .5) for (const [x, y, r] of [[18, -56, 7], [38, -46, 5.4], [52, -32, 4], [30, -62, 3.6], [-2, -62, 4.4], [60, -42, 3]]) { g.beginPath(); g.ellipse(x, y, r * 1.2, r, .4, 0, TAU); g.fill(); } g.restore();
    g.save(); g.translate(-18, -14); g.rotate(-.35 - w * .5 - ro * 1.3 + (o.clap || 0) * sin(t * 16) * .5); g.fillStyle = '#93a3dd'; g.beginPath(); g.ellipse(-14, 8, 25, 10, .5, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-16, 4, 15, 4, .5, 0, TAU); g.fill(); g.restore();
    // 顔
    g.translate(lerp(-62, -66, w), lerp(-34, -74, w) + sin(t * 1.5) * 1.2); g.rotate(lerp(-.12, .1, w) + (o.toss || 0) * .5); const h = g.createRadialGradient(-12, -16, 3, 0, 0, 38); h.addColorStop(0, '#ffffff'); h.addColorStop(.5, '#dfe7fc'); h.addColorStop(1, '#9dafe4'); g.fillStyle = h; g.beginPath(); g.ellipse(0, 0, 35, 32, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(248,120,130,.42)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(-4 + d * 23, 9, 7, 4.8, 0, 0, TAU); g.fill(); }
    g.fillStyle = g.strokeStyle = '#3b3450'; g.lineCap = 'round'; g.lineWidth = 3.2; for (const d of [-1, 1]) { const x = -4 + d * 14; g.beginPath(); if (w < .5) g.arc(x, -5, 5.6, .15 * PI, .85 * PI); else if (o.joy > .5) g.arc(x, 1, 5.6, 1.12 * PI, 1.88 * PI); else { g.ellipse(x, -2, 5, 6.4, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.6, -4.4, 2, 0, TAU); g.fill(); g.fillStyle = '#3b3450'; continue; } g.stroke(); }
    g.fillStyle = '#ffffff'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(-4 + d * 7, 11, 9.5, 7.6, 0, 0, TAU); g.fill(); } g.fillStyle = '#4a3a55'; g.beginPath(); g.ellipse(-4, 5.6, 6, 4.4, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-5.8, 4.2, 2, 1.1, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(90,96,150,.45)'; g.lineWidth = 1.6; g.beginPath(); for (const d of [-1, 1]) for (const q of [0, 1]) { g.moveTo(-4 + d * 11, 11 + q * 3); g.lineTo(-4 + d * 29, 8 + q * 7); } g.stroke();
    if (w < .5) { const u = (t * .38) % 1; g.fillStyle = `rgba(255,255,255,${.75 * (1 - u)})`; g.beginPath(); g.arc(-26 - u * 10, 2 - u * 26, 3 + u * 10, 0, TAU); g.fill(); }
    g.restore();
  }

  /* ---- 氷の柱 ---- 足もと原点 */
  const GEM = ['#79dcf6', '#f3a6de', '#ffd98a'];
  function crystal(g, k, i, seed) {
    const c = GEM[i], r = k.mulberry(seed); k.shadow(g, 10, 0, 56, 20, .4, '#2a4aa0');
    const prism = (x, y, w, h, lean) => { const T = [x + lean, y - h], a = [x - w, y - 4], b = [x + w * .2, y + 6], d = [x + w, y - 2], u = .24; const at = (p, q) => [lerp(p[0], T[0], q) + (q ? (p[0] - x) * (1 - q) * .1 : 0), lerp(p[1], T[1], q)]; const A = [x - w * .92 + lean * .78, y - h * .78], B = [x + w * .16 + lean * .78, y - h * .72], E = [x + w * .92 + lean * .78, y - h * .76];
      const f = (P, c0, c1) => { const q = g.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };
      f([a, A, B, b], k.mix(c, '#ffffff', .72), k.mix(c, '#ffffff', .25)); f([b, B, E, d], k.mix(c, '#ffffff', .3), k.mix(c, '#4a63c8', .38)); f([A, T, B], '#ffffff', k.mix(c, '#ffffff', .6)); f([B, T, E], k.mix(c, '#ffffff', .5), k.mix(c, '#5a74d0', .2));
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...A); g.lineTo(...T); g.moveTo(...b); g.lineTo(...B); g.lineTo(...T); g.moveTo(...A); g.lineTo(...B); g.lineTo(...E); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(x - w * .66, y - h * .2); g.lineTo(x - w * .6 + lean * .6, y - h * .66); g.lineTo(x - w * .36 + lean * .6, y - h * .64); g.lineTo(x - w * .42, y - h * .16); g.fill(); };
    prism(-24, -6, 13, 72, -12); prism(25, -8, 14, 84, 12); prism(2, 2, 20, 128, 3); prism(-14, 8, 10, 44, -8); prism(20, 10, 9, 36, 7);
    for (let j = 0; j < 7; j++) { const x = -34 + j * 11.5 + r() * 4, z = 7 + r() * 9 - abs(j - 3) * .8; const q = g.createRadialGradient(x - 3, 5 - z * .5, 1, x, 8, z * 1.2); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#f2f6ff'); q.addColorStop(1, 'rgba(200,214,250,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, 8, z * 1.2, 0, TAU); g.fill(); }
  }

  /* ================= 部屋 ================= */
  TOYBOX.room({
    id: '05', slug: 'penguin', accent: '#6cc5e8',
    create(api) {
      const { W, H, BLEED: B, range, pick, rand, sfx, smooth, easeOut, easeBack, glow, shadow, alpha, tone, mix } = api, k = api;
      const BR = 40, LX = 683, LY = 800; // ペンギンの半径（地面）と、出発する場所
      let t = 0, round = 0, lay, pal, homes = [], obs = [], pens = [], show = null, wash = null, held = null, fin = null, delivered = 0, sparks = 0, order = [], beat = 0, night = 0, nightTo = 0, matchRun = 0;
      const poro = { x: 822, y: 966, s: 1.16, joy: 0, lx: 0, ly: 0 }, QL = [[556, 950], [470, 972], [386, 986], [306, 1000]];
      const bear = { x: 1058, y: 868, pull: 0, joy: 0, n: 0, fish: null }, sl = { x: 0, y: 0, wake: 0, to: 0, joy: 0, toss: 0, roll: 0, clap: 0 }, pile = { x: 0, y: 0, sq: api.spring(0, 160, 9), a: 1 };
      const spray = api.motes(110), deco = api.motes(70), frosts = [], pops = [], bumps = [];
      const look = { x: LX, y: LY };
      const fish = []; for (let i = 0; i < 5; i++) fish.push({ a: range(.13, .22), b: range(.16, .27), p: range(0, 6), q: range(0, 6), s: range(.7, 1.25), w: range(.35, .72), h: range(.3, .66) });
      const flakes = []; for (let i = 0; i < 48; i++) flakes.push([rand(), rand(), rand(), .5 + rand() * .5]);
      const glints = []; for (let i = 0; i < 18; i++) { const a = rand() * TAU, d = sqrt(rand()) * .86; glints.push([CX + cos(a) * d * RX, CY + sin(a) * d * RY, rand() * 6, .5 + rand() * .8]); }

      /* ---- 焼いておく絵 ---- */
      const NEAR_Y = 640, bg = api.layer(B.w, B.h), front = api.layer(B.w, 1084 - NEAR_Y), frontN = api.layer(B.w, 1084 - NEAR_Y);
      const spr = [0, 1, 2, 3, 4].map(() => [api.layer(320, 280), api.layer(320, 280)]), gems = [0, 1, 2].map(i => api.layer(150, 170, g => { g.translate(75, 145); crystal(g, k, i, 5 + i); }));
      const boxes = COL.map((c, i) => api.layer(110, 110, g => parcel(g, k, 55, 92, .82, PI / 2 + (i - 2) * .13, c))); // そりの上の小包
      const gb = GIFTS.map(q => api.layer(160, 140, g => { g.translate(80, 148 - 0); g.beginPath(); q.b(g, k); })); // 原点は (80,148)
      const TR = { x: 180, y: 300, w: 1006, h: 580 }, trail = api.layer(TR.w, TR.h, null, 1), tglow = api.layer(TR.w, TR.h, null, 1), tg = trail.getContext('2d');
      const ctxOf = (c, w, h) => { const g = c.getContext('2d'); g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return g; };
      const DARK = '#5560bd';
      const dusky = (n, im, w, h, col = DARK) => { n.clearRect(0, 0, w, h); n.drawImage(im, 0, 0, w, h); n.globalCompositeOperation = 'multiply'; n.fillStyle = col; n.fillRect(0, 0, w, h); n.globalCompositeOperation = 'destination-in'; n.drawImage(im, 0, 0, w, h); n.globalCompositeOperation = 'source-over'; }; // 夜の色ちがい
      const vig = (g, x, y, w, h) => { const q = g.createRadialGradient(CX, 570, 430, CX, 570, 1050); q.addColorStop(0, 'rgba(20,14,84,0)'); q.addColorStop(.45, 'rgba(20,14,84,.26)'); q.addColorStop(1, 'rgba(20,14,84,.62)'); g.fillStyle = q; g.fillRect(x, y, w, h); };
      let iceClip = null; const clipOf = L => { const P = new Path2D(); for (let i = 0; i < 160; i++) { const p = rim(L, i / 160 * TAU, -10); P.lineTo(p[0], p[1]); } P.closePath(); return P; };
      // ごほうびの回数と、その時の色。部屋を出ても残る
      const memo = api.memo, seen = Number.isInteger(memo.n) && memo.n > 0 && memo.n < 99999 ? memo.n : 0; let grown = typeof memo.c === 'string' ? memo.c.replace(/[^0-4]/g, '').slice(0, 14) : ''; while (grown.length < min(seen, 14)) grown += grown.length % 5; if (!seen) grown = ''; round = seen;
      const keeps = []; function addKeep(i, fresh) { const [x, y, z] = KEEP[i], c = COL[+grown[i]], im = api.layer(150, 180, g => { g.translate(75, 158); keepsake(g, k, i, c); }), nt = api.layer(150, 180); dusky(ctxOf(nt, 150, 180), im, 150, 180, '#8d95ea'); keeps.push({ i, x, y, z, c, im, nt, t: fresh ? 0 : 1, fresh, sq: api.spring(0, 170, 7) }); }
      const winSeen = th => sin(th) * KZ * cos(.5) + sin(.5) * KY >= .22;
      function windows(h) { // 窓を家の絵（昼と夜）に焼く。明かりがともったら焼きなおす
        const on = h.lit, lc = on ? COL[h.cc] : COL[h.col]; for (const im of spr[h.i]) { const g = ctxOf(im, 320, 280); g.save(); g.translate(160, 160); for (const d of [-1, 1]) { const th = h.dl + d * .94; if (!winSeen(th)) continue; onDome(g, th, .5, () => { g.fillStyle = tone(lc, -.16); g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.fill(); g.fillStyle = tone(lc, .12); g.beginPath(); g.arc(-1, -1.5, 19.5, 0, TAU); g.fill(); const q = g.createRadialGradient(-4, -5, 1, 0, 0, 16); if (on) { q.addColorStop(0, '#fffce0'); q.addColorStop(.7, '#ffe07a'); q.addColorStop(1, '#ffb84d'); } else { q.addColorStop(0, '#8fa9ec'); q.addColorStop(1, '#4a5cb4'); } g.fillStyle = q; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); g.strokeStyle = tone(lc, .1); g.lineWidth = 3.4; g.beginPath(); g.moveTo(-15, 0); g.lineTo(15, 0); g.moveTo(0, -15); g.lineTo(0, 15); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 18, 19, 5.5, 0, 0, TAU); g.fill(); }); } g.restore(); }
      }
      let paint = null; // 描きかえの工程（夜あけの絵を見せているあいだに、1コマに1つずつ）
      function planPaint() {
        const L = lay, Z = pal, steps = landSteps(k, L, Z, 31 + round % 3, B).map(fn => () => { const g = ctxOf(bg, B.w, B.h); g.save(); g.translate(-B.x, -B.y); fn(g); g.restore(); });
        steps.push(() => { // 手前の土手（ペンギンより前に重なる）
          const g = ctxOf(front, B.w, 1084 - NEAR_Y), h = 1084 - NEAR_Y; g.clearRect(0, 0, B.w, h); g.save(); g.translate(-B.x, -NEAR_Y); g.beginPath(); g.rect(B.x, NEAR_Y, B.w, h); for (let i = 0; i < 160; i++) { const p = rim(L, i / 160 * TAU, -20); i ? g.lineTo(p[0], p[1] - 14) : g.moveTo(p[0], p[1] - 14); } g.closePath(); g.clip('evenodd'); g.drawImage(bg, B.x, B.y, B.w, B.h); g.restore();
          // 遠いほうは消していく
          g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, 0, 0, 60); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, B.w, 60); g.globalCompositeOperation = 'source-over';
          const n = ctxOf(frontN, B.w, h); dusky(n, front, B.w, h); n.globalCompositeOperation = 'source-atop'; n.save(); n.translate(-B.x, -NEAR_Y); vig(n, B.x, NEAR_Y, B.w, h); n.restore(); n.globalCompositeOperation = 'source-over';
        });
        homes.forEach((h, i) => steps.push(() => { const g = ctxOf(spr[i][0], 320, 280); g.clearRect(0, 0, 320, 280); g.save(); g.translate(160, 160); igloo(g, k, h.dl, 7 + i * 3 + round); g.restore(); const n = ctxOf(spr[i][1], 320, 280); dusky(n, spr[i][0], 320, 280, '#7e86de'); windows(h); }));
        if (grown.length > keeps.length && keeps.length < KEEP.length) steps.push(() => addKeep(keeps.length, true));
        return steps;
      }
      for (let i = 0; i < min(KEEP.length, grown.length); i++) addKeep(i, false);
      // 光の花びら（色ごとに焼く）
      const petals = COL.map(c => api.layer(120, 210, g => {
        const path = s => { g.beginPath(); g.moveTo(60, 198 - s); g.bezierCurveTo(60 - 64 + s, 138, 60 - 48 + s, 36 + s, 60, 14 + s); g.bezierCurveTo(60 + 48 - s, 36 + s, 60 + 64 - s, 138, 60, 198 - s); g.closePath(); };
        g.lineJoin = 'round'; for (const [w, a] of [[26, .07], [18, .1], [11, .16]]) { g.strokeStyle = alpha(c, a); g.lineWidth = w; path(9); g.stroke(); }
        const q = g.createLinearGradient(0, 14, 0, 198); q.addColorStop(0, tone(c, .6)); q.addColorStop(.26, tone(c, .22)); q.addColorStop(.62, c); q.addColorStop(1, alpha(mix(c, '#4a3be0', .35), .8)); g.fillStyle = q; path(8); g.fill();
        for (const [k2, a] of [[22, .3], [34, .34]]) { const m = g.createLinearGradient(0, 40, 0, 180); m.addColorStop(0, alpha(tone(c, .75), a)); m.addColorStop(1, alpha(tone(c, .5), 0)); g.fillStyle = m; path(k2); g.fill(); }
        for (const [w, a, cc] of [[6, .55, tone(c, .4)], [2.4, 1, '#fffdf0']]) { g.strokeStyle = alpha(cc, a); g.lineWidth = w; path(8); g.stroke(); }
        g.lineCap = 'round'; g.fillStyle = '#fffdf0'; for (const [y, r] of [[52, 4.6], [72, 3.4], [88, 2.4]]) { g.beginPath(); g.arc(60, y, r, 0, TAU); g.fill(); }
      }, 1));

      // 2日目・3日目の光のもよう（大きな雪の結晶と、糸車のようなうず）。ごほうびのたびに、届けた順の色で焼きなおす
      const pats = [api.layer(620, 620, null, 1), api.layer(620, 620, null, 1)];
      function weave(v, cols) {
        for (const j of [0, 1]) { const g = ctxOf(pats[j], 620, 620), R = 296; g.clearRect(0, 0, 620, 620); g.save(); g.translate(310, 310); g.lineCap = g.lineJoin = 'round'; g.beginPath();
          if (v === 1) { const arms = 6, L = j ? .74 : 1, off = j ? PI / 6 : 0; for (let i = 0; i < arms; i++) { const q = i * TAU / arms + off, c = cos(q), s = sin(q); g.moveTo(c * R * .12, s * R * .12); g.lineTo(c * R * L, s * R * L); for (const [d, l] of j ? [[.3, .16], [.46, .2], [.62, .12]] : [[.28, .14], [.42, .22], [.57, .28], [.72, .2], [.86, .11]]) for (const e of [-1, 1]) { g.moveTo(c * R * d, s * R * d); g.lineTo(c * R * d + cos(q + e * .95) * R * l, s * R * d + sin(q + e * .95) * R * l); } } for (const d of j ? [.22, .5] : [.2]) { for (let i = 0; i <= 6; i++) { const q = i * TAU / 6 + off; i ? g.lineTo(cos(q) * R * d, sin(q) * R * d) : g.moveTo(cos(q) * R * d, sin(q) * R * d); } } }
          else { const [m, n, a, b] = j ? [5, 12, .52, .46] : [3, 11, .6, .38], N = 420; for (let i = 0; i <= N; i++) { const q = i / N * TAU * m, d = R * (a + b * cos(q * n / m)); g.lineTo(cos(q) * d, sin(q) * d); } }
          for (const [w, al] of v === 1 ? [[24, .1], [14, .2], [8, .5], [3.6, .95]] : [[13, .08], [7, .2], [3.2, .8]]) { g.strokeStyle = `rgba(255,255,255,${al})`; g.lineWidth = w; g.stroke(); }
          g.globalCompositeOperation = 'source-atop'; const q = g.createRadialGradient(0, 0, 10, 0, 0, R); cols.forEach((c, i) => q.addColorStop(clamp(.08 + i / cols.length, 0, 1), mix(COL[c], '#ffffff', .04))); g.fillStyle = q; g.fillRect(-310, -310, 620, 620); g.restore(); g.globalCompositeOperation = 'source-over'; }
      }

      /* ---- 池の形とぶつかり ---- */
      const field = (X, Y) => { const u = (X - CX) / RX, v = (Y * KY - CY) / RY; return hyp(u, v) - wob(lay, Math.atan2(v, u)); };
      const wall = [0, 0, 0]; // 外へのはみ出し量と、外向きの向き
      const edge = (X, Y) => { const f = field(X, Y), gx = (field(X + 1, Y) - field(X - 1, Y)) / 2, gy = (field(X, Y + 1) - field(X, Y - 1)) / 2, l = hyp(gx, gy) || 1e-6; wall[0] = f / l; wall[1] = gx / l; wall[2] = gy / l; return wall; };
      // 前に届いてから何回すべらせたか。1回外したら向いたほうの家へ自分で曲がり、2回外したら必ず届く
      let tries = 0;
      const nearest = (b, a0, cone) => { let best = cone, at = -1; for (const h of homes) { if (h.lit || h.busy) continue; const q = abs(wrap(Math.atan2(h.SY - b.Y, h.SX - b.X) - a0)); if (q < best) { best = q; at = h.i; } } return at; };
      function dodge(X, Y, to, d) { // じゃまな物のふちを回っていく向き
        for (const o of obs) { const ex = o.X - X, ey = o.Y - Y, l = hyp(ex, ey), R = o.r + BR + 12; if (l > d + 12 || l > 340) continue; const c = Math.atan2(ey, ex), off = wrap(to - c), half = l > R ? Math.asin(R / l) : PI / 2 + min(.5, (R - l) * .03); if (abs(off) < half) to = c + (off < 0 ? -half : half); } return to;
      }
      function steer(b, dt) { // 羽でこいで、ねらった家へ。じゃまな物はよけて通る
        const h = homes[b.aim]; b.aimT -= dt; if (!h || h.lit || h.busy || b.aimT <= 0) { b.aim = -1; return; }
        const dx = h.SX - b.X, dy = h.SY - b.Y, d = hyp(dx, dy), to = dodge(b.X, b.Y, Math.atan2(dy, dx), d);
        let a = Math.atan2(b.vy, b.vx), sp = hyp(b.vx, b.vy); const w = (b.lvl > 1 ? 7 : 5) * dt, q = wrap(to - a); a += clamp(q, -w, w); if (sp < 480) sp = min(480, sp + 1500 * dt); if (sp > 620 && (abs(q) > .7 || d < 260)) sp *= 1 - 2.4 * dt; b.vx = cos(a) * sp; b.vy = sin(a) * sp;
      }
      // すべる動き1コマ分。b: {X,Y,vx,vy,z,aim}。ev があれば出来事を知らせる（お手本の先読みでは null）。届いた家の番号か -1 を返す
      function glide(b, dt, ev, carry) {
        let sp = hyp(b.vx, b.vy); if (sp > 0) { const ns = max(0, sp - (sp * .58 + (sp < 240 ? 150 : 90)) * dt), q = ns / sp; b.vx *= q; b.vy *= q; sp = ns; }
        if (carry && b.aim >= 0) { steer(b, dt); sp = hyp(b.vx, b.vy); }
        if (carry) for (let i = 0; i < homes.length; i++) { const h = homes[i], dx = h.SX - b.X, dy = h.SY - b.Y, d = hyp(dx, dy); if (!h.lit && !h.busy && d < 190 && d > 1) { const a = 1500 * (1 - d / 190); b.vx += dx / d * a * dt; b.vy += dy / d * a * dt; if (sp > 260) { b.vx *= 1 - .9 * dt; b.vy *= 1 - .9 * dt; } } if (d < (h.lit ? 40 : 76) && !h.busy && (!h.lit || sp < 620 && !b.lvl) && (b.z || 0) < 30) return i; }
        const n = max(1, Math.ceil(sp * dt / 16)); for (let q = 0; q < n; q++) {
          b.X += b.vx * dt / n; b.Y += b.vy * dt / n;
          const u = (b.X - CX) / RX, v = (b.Y * KY - CY) / RY; if (u * u + v * v > .45) { const w = edge(b.X, b.Y); if (w[0] > -BR) { b.X -= w[1] * (w[0] + BR); b.Y -= w[2] * (w[0] + BR); const vn = b.vx * w[1] + b.vy * w[2]; if (vn > 0) { b.vx -= 1.76 * vn * w[1]; b.vy -= 1.76 * vn * w[2]; if (carry && b.lvl > 0 && b.aim < 0) { b.aim = nearest(b, Math.atan2(b.vy, b.vx), 9); b.aimT = 5; } if (ev) ev.bank(vn, b.X + w[1] * BR, b.Y + w[2] * BR, w[1], w[2]); } } }
          if ((b.z || 0) < 22) for (const o of obs) { const dx = b.X - o.X, dy = b.Y - o.Y, d = hyp(dx, dy), R = o.r + BR - 8; if (d < R) { const nx = d > .01 ? dx / d : 0, ny = d > .01 ? dy / d : 1; b.X = o.X + nx * R; b.Y = o.Y + ny * R; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= (1 + o.e) * vn * nx; b.vy -= (1 + o.e) * vn * ny; if (carry && o.kind === 'seal') { b.aim = nearest(b, Math.atan2(ny, nx), 9); b.aimT = 5; } if (ev) ev.hit(o, -vn, nx, ny); } } }
        }
        return -1;
      }
      // はらった向きと速さ（画面）→ すべり出し（地面）。家のほうを向いていたら、少しだけ味方する。tap は指でつついただけ
      function launch(b, dx, dy, sp, tap, f0) {
        const f = f0 || (tap ? 380 : sp < 130 ? 330 : clamp(400 + sp * .72, 480, 1650)), l = hyp(dx, dy) || 1, lvl = b.box >= 0 ? min(2, tries) : 0; let vx = dx / l * f, vy = dy / l * f / KY; b.aim = -1; b.aimT = 0; b.lvl = lvl;
        if (b.box >= 0) { const a0 = Math.atan2(vy, vx), i = nearest(b, a0, tap ? (lvl ? 9 : 1.3) : [.24, 1.05, 9][lvl]); if (i >= 0) { const h = homes[i], q = wrap(Math.atan2(h.SY - b.Y, h.SX - b.X) - a0) * (lvl ? .35 : tap ? .8 : .6), c = cos(q), n = sin(q), x = vx * c - vy * n; vy = vx * n + vy * c; vx = x; if (lvl) { b.aim = i; b.aimT = 5; } } }
        b.vx = vx; b.vy = vy;
      }
      const ghostB = { X: 0, Y: 0, vx: 0, vy: 0, z: 0, box: 0, aim: -1 };
      function foresee(X, Y, dx, dy, sp) { ghostB.X = X; ghostB.Y = Y; ghostB.z = 0; launch(ghostB, dx, dy, sp); for (let i = 0; i < 240; i++) { const h = glide(ghostB, 1 / 60, null, true); if (h >= 0) return homes[h].lit ? -1 : h; if (i > 20 && hyp(ghostB.vx, ghostB.vy) < 8) return -1; } return -1; }

      /* ---- 1日のはじまり: 家と池をならべる ---- */
      function setup() {
        lay = LAYS[round % 3]; iceClip = clipOf(lay); pal = SKY[round % 3]; const cast = CAST[round % 4];
        homes = lay.homes.map((q, i) => {
          const h = { i, dl: q.dl * D, s: q.s, col: (i * 2 + round) % 5, kind: cast[i], lit: false, busy: false, door: api.spring(0, 130, 11), wob: api.spring(0, 210, 9), joy: 0, pop: api.spring(0, 170, 12), go: 0, hop: 0, gifts: [], glow: 0, knock: 0, call: 0, wave: i, smoke: rand() };
          const ux = cos(h.dl), uy = sin(h.dl), len = R0 * 1.4 * h.s; let P, out;
          if (q.isle) { const I = lay.isle; h.x = I[0]; h.y = I[1] - 16; h.wx = h.x + 4; h.wy = h.y + uy * len * KY + 15; h.SX = I[0]; h.SY = (I[1] + (I[2] + 44) * KY) / KY; h.ax = I[0] + 88; h.ay = I[1] + 32; h.gx = I[0] - 90; h.gy = I[1] + 30; }
          else {
            const th = q.th * D; P = rim(lay, th, 16); h.x = P[0] - ux * len; h.y = P[1] - uy * len * KY; h.wx = P[0]; h.wy = P[1] + 3; out = rim(lay, th, -BR - 4); h.SX = out[0]; h.SY = out[1] / KY;
            const along = (d, off) => { let a = th; const n = 24; for (let j = 0; j < n; j++) { const p = rim(lay, a), p2 = rim(lay, a + .01); a += d / n / (hyp(p2[0] - p[0], p2[1] - p[1]) / .01); } return rim(lay, a, off); };
            const a = along(q.a, 44), b = along(q.g, 46); h.ax = a[0]; h.ay = a[1]; h.gx = b[0]; h.gy = b[1];
          }
          h.as = lerp(.8, 1.06, clamp((h.ay - 320) / 420, 0, 1)); h.big = 0;
          // わたす時にペンギンがよける場所: 戸口から、ふちに沿って手前（まうえの家なら贈り物の側）へ
          if (q.isle) { h.PX = h.SX - 104; h.PY = (h.SY * KY + 6) / KY; } else { const th = q.th * D, up = abs(cos(th)) < .42, e = up ? (q.g < 0 ? -1 : 1) : cos(th) > 0 ? 1 : -1, p = rim(lay, th + e * (up ? .27 : .24), up ? -BR - 26 : -BR - 18); h.PX = p[0]; h.PY = p[1] / KY; } return h;
        });
        obs = lay.pillars.map(([x, y, c]) => ({ kind: 'gem', x, y, X: x, Y: y / KY, r: 30, e: .92, c, ring: 0, sh: 0 }));
        sl.x = lay.seal[0]; sl.y = lay.seal[1]; sl.dir = lay.seal[2]; sl.to = 0; obs.push({ kind: 'seal', x: sl.x, y: sl.y, X: sl.x, Y: (sl.y - 12) / KY, r: 58, e: .4 });
        obs.push({ kind: 'hole', x: lay.hole[0], y: lay.hole[1], X: lay.hole[0], Y: lay.hole[1] / KY, r: 40, e: .8 }); if (lay.isle) obs.push({ kind: 'isle', x: lay.isle[0], y: lay.isle[1], X: lay.isle[0], Y: lay.isle[1] / KY, r: lay.isle[2] + 6, e: .76 });
        pile.x = lay.pile[0]; pile.y = lay.pile[1]; pile.a = 1; bear.n = 0; delivered = 0; order = [];
        tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, TR.w, TR.h); frosts.length = 0;
        pens.length = 0; for (let i = 0; i < 4; i++) pens.push({ i, st: 'line', slot: i, x: QL[i][0], y: QL[i][1], X: 0, Y: 0, vx: 0, vy: 0, z: 0, psi: PI / 2, om: 0, face: PI / 2, side: i % 2 ? 1 : -1, sq: api.spring(0, 190, 9), tx: api.spring(0, 120, 6), ty: api.spring(0, 120, 6), wob: api.spring(0, 90, 5), box: -1, scarf: -1, t: 0, joy: 0, snowy: 0, rest: 0, flap: 0, hop: 0, stand: 1, aim: -1, aimT: 0, lvl: 0, tie: 0, off: false, tail: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], bank: 0 });
        send();
      }
      const active = () => { for (const p of pens) if (p.box >= 0 && (p.st === 'ice')) return p; return null; };
      const lineUp = () => { pens.filter(p => p.st === 'line').sort((a, b) => a.slot - b.slot).forEach((p, i) => { p.slot = i; }); };
      // 列の先頭に小包をわたして、氷へ送り出す
      function send() {
        if (show || wash && !wash.done) return false; if (pens.some(p => p.box >= 0 && p.st !== 'give')) return true;
        lineUp(); const p = pens.find(q => q.st === 'line' && q.slot === 0); if (!p || homes.every(h => h.lit || h.busy)) return false;
        const left = homes.filter(h => !h.lit && !h.busy), warm = delivered ? left.filter(h => !homes.some(q => (q.lit || q.busy) && q.cc === h.col)) : left.filter(h => h.col < 2); p.box = p.scarf = pick(warm.length ? warm : left).col; p.st = 'hop'; p.t = 0; p.tie = 0; p.off = false; p.x0 = p.x; p.y0 = p.y; p.snowy = 0; p.tune = 0; poro.joy = .8;
        for (const q of pens) if (q.st === 'line') q.slot--; sfx.note('marimba', 2, { vol: .1 }); sfx.note('marimba', 4, { vol: .1, delay: .09 }); return true;
      }
      setup(); for (const fn of planPaint()) fn(); sfx.ambience('wind', .45);
      const skate = sfx.hold({ type: 'noise', kind: 'bandpass', f: 1500, q: .8, vol: 0 });

      /* ---- 出来事 ---- */
      const puff = (x, y, n, sp, c = '#ffffff') => { for (let i = 0; i < n; i++) { const a = range(0, TAU), v = range(.3, 1) * sp; spray.add({ x: x + range(-10, 10), y: y + range(-8, 8), vx: cos(a) * v, vy: sin(a) * v * .7 - sp * .35, g: 420, drag: 1.6, r: range(4, 11), life: range(.35, .8), kind: 'puff', color: c, fade: .5 }); } };
      const burst = (x, y, n, sp, kinds, cols, up = 0) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + range(-.2, .2), v = range(.5, 1) * sp; deco.add({ x, y, vx: cos(a) * v, vy: sin(a) * v - up, g: 260, drag: 1.1, r: range(7, 13), life: range(.7, 1.3), kind: pick(kinds), color: pick(cols), spin: range(-4, 4), rot: range(0, 6) }); } };
      const frost = (x, y, r, c, life) => { if (frosts.length > 5) frosts.shift(); frosts.push({ x, y, r, t: 0, rot: range(0, 1), c: c || '#ffffff', life: life || 3.2, hit: false }); };
      let me = null; // いま出来事の主のペンギン
      const EV = {
        bank(vn, X, Y, nx, ny) {
          const p = me, x = X, y = Y * KY; if (vn < 60) return; const f = clamp(vn / 900, .15, 1);
          puff(x, y - 14, Math.round(5 + f * 11), 90 + f * 190); bumps.push({ x: x + nx * 18, y: y + ny * 18 * KY, t: 0, f }); if (bumps.length > 8) bumps.shift();
          p.sq.kick(-3.2 * f - 1); if (vn > 180) { p.om = (p.vx * -ny + p.vy * nx > 0 ? 1 : -1) * (4 + f * 11); p.bank++; } p.tx.kick(nx * 260 * f); p.ty.kick(ny * 180 * f); p.wob.kick(6 * f);
          sfx.fx('thud', { vol: .22 + f * .4, deg: 1 }); sfx.fx('crumble', { vol: .25 * f, deg: 2 }); if (p.snowy > .5 && vn > 380 && !homes.some(h => !h.lit && hyp(h.SX - p.X, h.SY - p.Y) < 170)) shed(p); for (const h of homes) if (hyp(h.x - x, h.y - y) < 190 && !h.lit) { h.knock = max(h.knock, .8); }
        },
        hit(o, v, nx, ny) {
          const p = me, x = o.x + nx * o.r * .8, y = o.y + ny * o.r * KY * .8, f = clamp(v / 900, .1, 1); p.sq.kick(-3 * f - .6); p.om = (rand() < .5 ? -1 : 1) * (3 + f * 9); p.tx.kick(-nx * 220 * f); p.ty.kick(-ny * 160 * f); p.wob.kick(5 * f);
          if (o.kind === 'gem') ringGem(o, .4 + f * .6, x, y); else if (o.kind === 'seal') bop(p, nx, ny); else if (o.kind === 'hole') { sfx.fx('splash', { vol: .35 }); burst(o.x, o.y - 8, 7, 130, ['drop'], ['#bfeaff', '#8fd4f8'], 160); nibble(); } else { sfx.fx('thud', { vol: .4 * f }); puff(x, y - 10, 8, 150); }
          if (p.snowy > .5 && v > 240 && o.kind !== 'seal') shed(p);
        },
      };
      function shed(p) { p.snowy = 0; puff(p.x, p.y - 30, 22, 260); sfx.fx('crumble', { vol: .6 }); p.joy = max(p.joy, .9); }
      function ringGem(o, f, x, y) { o.ring = 1; o.sh = 1; const n = o.c * 2 + Math.round(f * 4); sfx.note('bell', n, { vol: .1 + f * .06 }); sfx.note('musicbox', n + 3, { vol: .05, delay: .08 }); burst(x === undefined ? o.x : x, (y === undefined ? o.y - 50 : y - 26), 9, 210, ['spark', 'star'], [GEM[o.c], '#ffffff', tone(GEM[o.c], .3)], 60); frost(o.x, o.y + 4, 120, GEM[o.c]); }
      // アザラシが鼻でぽんと返す。まだ明かりのない家のほうへ
      function bop(p, nx, ny) {
        const h = homes[p.aim]; let vx = nx, vy = ny; if (h && p.box >= 0) { const dx = h.SX - p.X, dy = h.SY - p.Y, l = hyp(dx, dy) || 1; if (abs(wrap(Math.atan2(dy, dx) - Math.atan2(ny, nx))) < 1.5) { vx = dx / l; vy = dy / l; } }
        p.vx = vx * 860; p.vy = vy * 860; p.vz = 330; p.z = max(p.z, 2); p.om = (nx > 0 ? 1 : -1) * 11; p.joy = 1.4; sl.to = 1; sl.wakeT = 2.6; sl.toss = 1; sl.joy = 1.5; sl.clap = 1.6; sfx.fx('pop', { deg: -3, vol: .9 }); sfx.fx('giggle', { delay: .12, vol: .8, deg: -4 }); burst(p.x, p.y - 24, 8, 180, ['star', 'heart'], ['#ffd357', '#ff9db6', '#ffffff'], 80);
      }
      function nibble() { if (bear.pull > 0) return; bear.pull = 1.9; bear.caught = false; }
      // 小包が届いた
      function arrive(p, h) {
        const match = h.col === p.box, first = !h.lit; p.st = 'give'; p.t = 0; p.h = h; p.match = match; p.first = first; h.busy = true; h.door.to = 1; h.pop.to = 1; h.cc = p.box; if (first) tries = 0; p.aim = -1; if (held === p) held = null; p.x0 = p.X; p.y0 = p.Y; p.om = 0; p.given = p.opened = false;
        sfx.fx('whoosh', { vol: .3, deg: 2 }); sfx.note('flute', 5, { vol: .08 }); sfx.note('flute', 7, { vol: .08, delay: .1 });
      }
      function light(h, p) { // 窓に明かりがともる
        const c = COL[h.cc]; if (!h.lit) { h.lit = true; delivered++; order.push(h.cc); } windows(h); h.joy = 2.4; h.hop = .001; h.wob.kick(2.6); h.glow = 1.6; const n = min(delivered, 5);
        for (let i = 0; i < n + 1; i++) sfx.note('marimba', [0, 2, 3, 5, 7, 8][i], { vol: .13, delay: i * .08 }); sfx.note('bell', [0, 2, 3, 5, 7, 9][n], { vol: .12, delay: (n + 1) * .08 }); poro.joy = 1.6;
        const m = pose(h); burst(m.x, m.top - 34, 10, 200, ['heart', 'star'], [c, tone(c, .4), '#fff3b0'], 190);
        if (p.match) { matchRun++; sfx.fx('sparkle', { delay: .3, vol: .8 }); burst(h.x, h.y - 90, 14, 330, ['heart'], [COL[h.col], tone(COL[h.col], .35)], 150); for (let i = 0; i < 3; i++) frost(lerp(h.SX, CX, .24) + range(-70, 70), lerp(h.SY * KY, CY, .24) + range(-30, 30), range(50, 90), tone(COL[h.col], .5)); }
      }
      function unwrap(h, p) { // 小包が開いて中身が出る
        const c = COL[h.cc], used = homes.flatMap(q => q.gifts.map(z => z.kind)), free = GIFTS.map((_, i) => i).filter(i => !used.includes(i)), kind = p.snowyGift ? 3 : pick(free.length ? free : [0, 1, 4, 5, 6, 7]); if (h.gifts.length > 1) h.gifts.shift(); const n = h.gifts.length;
        h.gifts.push({ kind, t: 0, x: h.gx + (n ? (h.gx < CX ? -1 : 1) * 46 : 0), y: h.gy + (n ? 26 : 0), fx: pose(h).x, fy: pose(h).top, hop: 0 }); sfx.fx('pop', { deg: 3 }); sfx.fx('sparkle', { vol: .5, delay: .05 }); burst(pose(h).x, pose(h).top - 24, 16, 260, ['paper', 'petal', 'star'], [c, tone(c, .4), '#fff3b0', '#ffffff'], 210);
      }

      /* ---- ごほうび: 明かりの輪おどり ---- */
      const ringAt = (a, q = 1) => { const R = lay.ring; return [R[0] + cos(a) * R[2] * q, R[1] + sin(a) * R[3] * q]; };
      function startShow() {
        const v = round % 3; show = { t: 0, v, a: -PI / 2, w: .62, ext: 0, sparked: false, order: order.slice(), dance: [], boost: 0, nt: 0, beat: -1, out: 0, ex: round > 2 ? 1 + round % 3 : 0 }; nightTo = 1; held = null; beat = 0;
        const N = 6; homes.forEach((h, i) => { const m = pose(h); show.dance.push({ kind: h.kind, x0: m.x, y0: m.y, z0: m.z, j0: min(1, h.joy), m0: h.busy ? .96 : min(1, h.joy), a: i / N * TAU, col: COL[h.cc], hop: api.spring(0, 180, 9), s0: m.s, d: .25 + i * .1, h }); }); show.dance.push({ kind: 'poro', x0: poro.x, y0: poro.y, z0: abs(sin(poro.joy * 7)) * min(1, poro.joy) * 15, j0: min(1, poro.joy), m0: 0, a: 5 / N * TAU, col: '#ff8f6b', hop: api.spring(0, 180, 9), s0: poro.s, d: .7 });
        pens.slice().sort((a, b) => (a.st === 'line' ? a.slot : 9) - (b.st === 'line' ? b.slot : 9)).forEach((p, i) => { p.da = 2.05 + i * PI / 2; p.go = p.st === 'line' ? .3 + i * .22 : .5; p.st = 'dance'; p.t = 0; p.x0 = p.x; p.y0 = p.y; p.on = p.go === .5 && !p.back; p.back = false; p.ex = null; if (!p.off) p.tie = p.scarf < 0 ? 0 : p.tie; p.off = false; p.next = order[i % order.length]; p.box = -1; p.snowy = 0; });
        const g = ctxOf(tglow, TR.w, TR.h); g.clearRect(0, 0, TR.w, TR.h); g.drawImage(trail, 0, 0, TR.w, TR.h); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, 80, TR.w, TR.h - 80); show.order.forEach((c, i) => q.addColorStop(i / max(1, show.order.length - 1), tone(COL[c], .25))); g.fillStyle = q; g.fillRect(0, 0, TR.w, TR.h); g.globalCompositeOperation = 'source-over';
        if (v) weave(v, show.order); puff(pile.x, pile.y - 20, 20, 220); sl.to = 1; sl.wakeT = 99; sl.joy = 99; [0, 3, 5].forEach((n, i) => sfx.note('pad', n, { vol: .14, delay: i * .1, dur: 3 })); sfx.fx('whoosh', { vol: .5 });
      }
      const TUNES = [[7, 5, 5, 8, 7, 7, 5, 3, 4, 5, null, 5, 9, 8, 7, 8, 7, 5, 7, 5, 3, 5, null, null], [5, 7, 9, 10, 9, 7, 8, 7, 5, 7, null, null, 5, 7, 9, 10, 12, 10, 9, 7, 8, 5, null, null], [3, 5, 5, 7, 8, 8, 7, 5, 5, 3, null, 3, 5, 7, 7, 10, 9, 9, 8, 7, 7, 5, null, null]];
      const SHOW = 8.6, HALT = .13;
      function bloom(x, y, big) { frost(x, y, big ? 150 : 105, tone(COL[pick(show ? show.order : [0, 1, 2, 3, 4])], .3)); }
      function runShow(dt) {
        const s = show; s.t += dt; s.boost = max(0, s.boost - dt * .5); s.w = lerp(s.w, .62, dt * .5); if (s.stop) { const u = min(1, s.out / 1.5), [a0, v, d] = s.stop; s.a = a0 + v * u * (1 - u) * (1 - u) + d * u * u * (3 - 2 * u); } else s.a += s.w * dt * smooth((s.t - .6) / 1.2);
        if (!s.sparked && s.t > 1.9) { s.sparked = true; sparks++; if (grown.length < 14) grown += s.order[(round * 3 + 4) % 5] || 0; memo.n = round + 1; memo.c = grown; api.spark(lay.ring[0], lay.ring[1] - 20); sfx.fx('cheer', { vol: .8 }); s.boost = 1; burst(lay.ring[0], lay.ring[1] - 20, 22, 420, ['spark', 'star'], s.order.map(c => tone(COL[c], .35)), 60); }
        const T = TUNES[s.v], bt = Math.floor((s.t - 1.9) / .33); if (s.t > 1.9 && bt !== s.beat && s.t < SHOW + s.ext) { s.beat = bt; const n = T[bt % T.length]; if (n !== null) sfx.note('musicbox', n, { vol: .1 }); if (bt % 3 === 0) { sfx.note('bass', [0, 3, 4, 2][Math.floor(bt / 3) % 4], { vol: .11 }); s.dance.forEach((d, i) => { if ((i + bt / 3) % 2 < 1) d.hop.kick(210); }); s.nt = 1; } else sfx.note('pluck', [3, 5, 5][bt % 3], { vol: .045 }); }
        s.nt = max(0, s.nt - dt * 2);
        for (const d of s.dance) { d.hop.step(dt); const u = smooth((s.t - d.d) / 1.35), wave = s.v === 1 ? 1 + .13 * sin(s.t * 2.2 + d.a * 3) * smooth(s.t - 2) : 1, q = ringAt(s.a + d.a, wave); d.x = lerp(d.x0, q[0], u); d.y = lerp(d.y0, q[1], u); d.z = d.z0 * (1 - smooth(s.t * 4)) + max(0, d.hop.v) + sin(min(1, u * 1.6) * PI) * 46 * (u < .62 ? 1 : 0); d.u = u; d.s = lerp(d.s0, lerp(1.04, 1.36, (q[1] - 420) / 340), u); }
        if (s.sparked && rand() < .3) { const a = range(0, TAU), q = range(.2, 1); deco.add({ x: CX + cos(a) * RX * .85 * q, y: CY + sin(a) * RY * .85 * q, vx: range(-8, 8), vy: range(-70, -30), drag: .1, r: range(4, 9), life: range(1.4, 2.6), kind: rand() < .6 ? 'glow' : 'spark', color: tone(COL[pick(s.order)], .3), sway: 12, rot: range(0, 6) }); }
        if (s.t > SHOW + s.ext && !s.out) { s.out = .001; nightTo = 0; if (lay.isle) { const v = s.w * 1.5, g = v < 0 ? -1 : 1, q = PI / 3; s.stop = [s.a, v, g * (abs(v) * .3 + ((((HALT - s.a) * g - abs(v) * .3) % q) + q) % q)]; } // 3つめの並び: 柱にも家にも仲間の顔がかくれない角度で、ふわっと止まる
          sfx.fx('sparkle', { vol: .7 }); [0, 2, 3, 5, 7].forEach((n, i) => sfx.note('flute', n, { vol: .06, delay: .1 + i * .12, dur: .7 })); }
        if (s.out) { s.out += dt; if (s.out > 1.5) dawn(); }
      }
      let still = false;
      function dawn() { // いまの景色を1枚にとっておき、その下で次の朝を用意する
        night = nightTo = 0; still = true; const g = ctxOf(snap, B.w, B.h); g.clearRect(0, 0, B.w, B.h); g.save(); g.translate(-B.x, -B.y); scene(g, { x: B.x, y: B.y, w: B.w, h: B.h }); g.restore(); still = false;
        round++; show = null; wash = { t: 0, X: 2130, done: false }; setup(); for (const p of pens) { p.st = 'march'; p.stand = 0; p.psi = PI; p.x = 2300; } paint = planPaint(); sfx.fx('whoosh', { vol: .5 });
      }

      /* ---- ペンギン1羽の1コマ ---- */
      function faceTo(p, dt, still) { // 体がどちらを向いても、顔はこちらへ回す（いちばん横でも片目とくちばしが見える）
        const e = wrap(PI / 2 - p.psi), m = abs(e); if (m <= 2.5) p.side = e < 0 ? -1 : 1; let fy = p.psi + p.side * max(m * (still ? .9 : .62), m - 1); if (still && look.t > 0 && !held && abs(wrap(fy - PI / 2)) < .4) fy = PI / 2 + clamp(wrap(Math.atan2((look.y - p.y) / KY, look.x - p.x) - PI / 2), -.72, .72);
        p.face += wrap(fy - p.face) * min(1, dt * 9);
      }
      function follow(p, reset) { // マフラーの尾: 首の横から出て、うしろへたなびく
        const T = p.tail, c = cos(p.psi), n = sin(p.psi), sd = p.side, x = p.x + (c * 22 - n * 25 * sd) * p.s, y = p.y + (n * 22 + c * 25 * sd) * KY * p.s, bx = (-c * .8 - n * .6 * sd) * 15 * p.s, by = (-n * .8 + c * .6 * sd) * 15 * KY * p.s; T[0] = x; T[1] = y;
        for (let i = 2; i < T.length; i += 2) { const wv = sin(t * 9 - i) * (p.speed > 200 ? .5 : .1); T[i] += (T[i - 2] + bx - n * wv * 9 - T[i]) * .13; T[i + 1] += (T[i - 1] + by + c * wv * 9 * KY - T[i + 1]) * .13; const dx = T[i] - T[i - 2], dy = T[i + 1] - T[i - 1], l = hyp(dx, dy) || 1, L = 14 * p.s; if (reset) { T[i] = T[i - 2] + bx; T[i + 1] = T[i - 1] + by; } else if (l > L) { T[i] = T[i - 2] + dx / l * L; T[i + 1] = T[i - 1] + dy / l * L; } }
      }
      const size = y => lerp(1, 1.27, clamp((y - 330) / 490, 0, 1));
      function groove(x0, y0, x1, y1, p, sp) {
        const dx = x1 - x0, dy = (y1 - y0) / KY, l = hyp(dx, dy); if (l < .6) return; const ox = -dy / l * 15 * p.s, oy = dx / l * 15 * KY * p.s, a = clamp(sp / 700, .3, 1); tg.lineCap = 'butt'; const X = -TR.x, Y = -TR.y;
        tg.strokeStyle = `rgba(255,255,255,${.1 * a})`; tg.lineWidth = 34 * p.s; tg.beginPath(); tg.moveTo(x0 + X, y0 + Y); tg.lineTo(x1 + X, y1 + Y); tg.stroke(); tg.lineCap = 'round'; tg.strokeStyle = `rgba(255,255,255,${.62 * a})`; tg.lineWidth = 2.6; tg.beginPath(); for (const d of [-1, 1]) { tg.moveTo(x0 + X + ox * d, y0 + Y + oy * d); tg.lineTo(x1 + X + ox * d, y1 + Y + oy * d); } tg.stroke();
      }
      function runPen(p, dt) {
        p.t += dt; p.sq.step(dt); p.tx.step(dt); p.ty.step(dt); p.wob.step(dt); p.joy = max(0, p.joy - dt); p.hop = max(0, p.hop - dt * 2.4); p.s = size(p.y); p.tie += ((p.scarf >= 0 && !p.off ? 1 : 0) - p.tie) * min(1, dt * 9); if (p.off && p.tie < .05) { p.off = false; p.scarf = -1; }
        if (p.st === 'line') { p.stand += (1 - p.stand) * min(1, dt * 9); p.psi += wrap(PI / 2 - p.psi) * min(1, dt * 8); p.face += wrap(PI / 2 + clamp(wrap(Math.atan2((look.y - p.y) / KY, look.x - p.x) - PI / 2), -.55, .55) - p.face) * min(1, dt * 6); p.z = 0; const q = QL[p.slot] || QL[3]; const dx = q[0] - p.x, dy = q[1] - p.y; p.walk = min(1, hyp(dx, dy) / 20); p.x += dx * min(1, dt * 5); p.y += dy * min(1, dt * 5); return; }
        if (p.st === 'hop') { // 列から氷へ、おなかで着地
          const u = clamp(p.t / .62, 0, 1); p.x = lerp(p.x0, LX, u); p.y = lerp(p.y0, LY, u); p.z = sin(u * PI) * 118; p.stand = 1 - smooth((p.t - .1) / .36); p.psi = PI / 2 - sin(u * PI) * .8; p.face += wrap(PI / 2 - p.face) * min(1, dt * 9); follow(p, p.t < .1);
          if (u >= 1) { p.st = 'ice'; p.X = LX; p.Y = LY / KY; p.vx = 0; p.vy = -70; p.z = 0; p.vz = 0; p.om = 0; p.rest = 0; p.sq.kick(4); p.ty.kick(90); p.wob.kick(5); p.joy = .7; p.speed = 0; for (const d of [-1, 1]) puff(LX + d * 62, LY + 4, 6, 150); sfx.fx('thud', { vol: .35, deg: 3 }); sfx.fx('rub', { vol: .4, deg: 5 }); p.bank = 0; }
          return;
        }
        if (p.st === 'give') {
          const h = p.h, u = smooth(p.t / .42); p.X = lerp(p.x0, h.PX, u); p.Y = lerp(p.y0, h.PY, u); p.x = p.X; p.y = p.Y * KY; p.z = p.t > .62 && p.t < 1.05 ? abs(sin((p.t - .62) / .43 * PI)) * 46 : 0; const to = Math.atan2((h.wy - p.y) / KY, h.wx - p.x + .01); p.psi += wrap((p.t < .34 ? to : PI / 2 + (h.PX < h.wx ? -.45 : .45)) - p.psi) * min(1, dt * (p.t < .34 ? 12 : 9)); faceTo(p, dt, true);
          if (!p.given && p.t > .2) { p.given = true; pops.push({ t: 0, x0: p.x, y0: p.y - 52 * p.s, h, col: p.box, psi: p.psi }); p.snowyGift = p.snowy > .5; p.box = -1; sfx.fx('pop', { vol: .7, deg: 1 }); }
          if (!p.opened && p.t > .66) { p.opened = true; light(h, p); p.joy = 1.6; } if (!p.un && p.t > 1.12) { p.un = true; unwrap(h, p); if (p.bank > 1) { unwrap(h, p); sfx.fx('cheer', { vol: .35, delay: .1 }); burst(h.x, h.y - 70, 16, 360, ['star', 'spark'], ['#ffd357', '#ffffff', COL[h.cc]], 140); } }
          if (p.t > .3 && !p.sent) p.sent = send();
          if (p.t > 1.45) { p.st = 'home'; p.t = 0; p.un = p.sent = p.opened = false; p.off = true; p.vx = p.vy = 0; h.busy = false; h.door.to = .55; if (delivered >= 5 && !show && !wash) p.fin = true; }
          follow(p); return;
        }
        if (p.st === 'home') { // すべって列へ帰る
          if (p.back) { const u = clamp(p.t / .55, 0, 1), q = QL[3]; p.x = lerp(p.x0, q[0], u); p.y = lerp(p.y0, q[1], u); p.z = sin(u * PI) * 96; p.stand = smooth((u - .2) / .7); p.psi += wrap(PI / 2 - p.psi) * min(1, dt * 7); p.face += wrap(PI / 2 - p.face) * min(1, dt * 9); if (u >= 1) { p.back = false; p.st = 'line'; p.z = 0; p.slot = 9; p.snowy = 0; lineUp(); if (!pens.some(q => q.box >= 0)) send(); } follow(p); return; }
          const GX = 476, GY = 772 / KY; let dx = GX - p.X, dy = GY - p.Y; const d = hyp(dx, dy) || 1; { const q = dodge(p.X, p.Y, Math.atan2(dy, dx), d); dx = cos(q); dy = sin(q); } const a = held || active(); if (a && a !== p && a.st === 'ice') { const ex = p.X - a.X, ey = p.Y - a.Y, l = hyp(ex, ey) || 1; if (l < 210) { const f = 3.4 * (1 - l / 210); dx += ex / l * f; dy += ey / l * f - f * .5; } }
          const l = hyp(dx, dy) || 1, S = 560; p.vx += (dx / l * S - p.vx) * min(1, dt * 3.2); p.vy += (dy / l * S - p.vy) * min(1, dt * 3.2); const ox = p.x, oy = p.y; p.X += p.vx * dt; p.Y += p.vy * dt; const w = edge(p.X, p.Y); if (w[0] > -BR) { p.X -= w[1] * (w[0] + BR); p.Y -= w[2] * (w[0] + BR); } p.x = p.X; p.y = p.Y * KY; p.psi += p.om * dt + (abs(p.om) < 3 ? wrap(Math.atan2(p.vy, p.vx) - p.psi) * min(1, dt * 7) : 0); p.om *= Math.exp(-2 * dt); faceTo(p, dt); groove(ox, oy, p.x, p.y, p, 260); follow(p);
          if (d < 60 || p.t > 4.5) { p.back = true; p.t = 0; p.x0 = p.x; p.y0 = p.y; sfx.fx('pop', { vol: .3, deg: 4 }); } return;
        }
        if (p.st === 'march') { // 雪けむりを引いてすべってきて、列の場所で立ちあがる
          const q = QL[p.slot], X = wash ? wash.X - 190 - p.slot * 104 : -999; if (X > q[0]) { p.x = X; p.y = q[1] - 8 + sin(t * 9 + p.i * 2) * 4; p.psi = PI + sin(t * 7 + p.i) * .12; p.joy = 1; faceTo(p, dt); if (rand() < .5) spray.add({ x: p.x + 50, y: p.y - 6, vx: range(60, 260), vy: range(-150, -40), g: 340, drag: 2, r: range(5, 12), life: range(.4, .8), kind: 'puff', color: '#ffffff', fade: .6 }); }
          else { if (p.x > q[0]) { p.x = q[0]; p.hop = 1; p.sq.kick(3); } p.y += (q[1] - p.y) * min(1, dt * 8); p.stand = min(1, p.stand + dt * 3.4); p.psi += wrap(PI / 2 - p.psi) * min(1, dt * 9); p.face += wrap(PI / 2 - p.face) * min(1, dt * 9); if (p.stand >= 1) p.st = 'line'; } return;
        }
        if (p.st === 'dance' && show && show.out > 0) { // 輪をはなれて、右の雪原へ
          if (!p.ex) p.ex = [p.x, p.y, p.face]; const v = clamp((show.out - .06 - p.i * .07) / 1.2, 0, 1), ox = p.x, oy = p.y; p.x = lerp(p.ex[0], 2060, v * v); p.y = lerp(p.ex[1], 900 + p.i * 26, smooth(v * 1.3)); p.z = sin(clamp(v / .5, 0, 1) * PI) * 60; if (p.y > 720) p.on = false; if (hyp(p.x - ox, p.y - oy) > .5) p.psi += wrap(Math.atan2((p.y - oy) / KY, p.x - ox) - p.psi) * min(1, dt * 9); p.joy = 1; faceTo(p, dt); follow(p); return;
        }
        if (p.st === 'dance') { // 立つ → ぴょんと跳ぶ → おなかで着地 → 輪に入ってまわる
          const s = show; if (!s) return; const u = clamp((s.t - p.go) / 1.25, 0, 1), e = lerp(u, smooth(u), .6), a = p.da - s.t * 1.0 - (s.a + PI / 2) * .35, q = rim(lay, a, -66), q2 = rim(lay, a - .03, -66), w = clamp(u / .58, 0, 1); p.x = lerp(p.x0, q[0], e); p.y = lerp(p.y0, q[1], e); p.z = sin(w * PI) * 124; p.stand = min(p.stand, 1 - smooth((w - .12) / .55)); if (u > 0 && p.next >= 0) { p.scarf = p.next; p.next = -1; p.hop = 0; p.sq.kick(3); follow(p, true); sfx.note('marimba', 4 + p.i, { vol: .07 }); }
          if (w >= 1 && !p.on) { p.on = edge(p.x, p.y / KY)[0] < -46; if (p.on) { p.sq.kick(4); puff(p.x, p.y, 8, 150); } } if (w > .55 || p.on) p.psi += wrap(Math.atan2((q2[1] - q[1]) / KY, q2[0] - q[0]) - p.psi) * min(1, dt * 7); else p.psi += wrap(PI / 2 - .5 * w - p.psi) * min(1, dt * 8); p.joy = u > .1 ? 1 : 0; faceTo(p, dt); follow(p); return;
        }
        // 氷の上
        const ox = p.x, oy = p.y; me = p; let sp = hyp(p.vx, p.vy);
        if (held === p) {
          const gx = fin.x + p.gx, gy = (fin.y + p.gy) / KY; p.vx += ((gx - p.X) * 700 - p.vx * 47) * dt; p.vy += ((gy - p.Y) * 700 - p.vy * 47) * dt; const l = hyp(p.vx, p.vy); if (l > 2600) { p.vx *= 2600 / l; p.vy *= 2600 / l; }
          p.X += p.vx * dt; p.Y += p.vy * dt; const w = edge(p.X, p.Y); if (w[0] > -BR) { p.X -= w[1] * (w[0] + BR); p.Y -= w[2] * (w[0] + BR); const vn = p.vx * w[1] + p.vy * w[2]; if (vn > 0) { p.vx -= vn * w[1]; p.vy -= vn * w[2]; } } for (const o of obs) { const dx = p.X - o.X, dy = p.Y - o.Y, d = hyp(dx, dy), R = o.r + BR - 4; if (d < R && d > .01) { p.X = o.X + dx / d * R; p.Y = o.Y + dy / d * R; } }
          sp = hyp(p.vx, p.vy); p.rest = 0; p.sq.to = .14; for (const h of homes) if (!h.busy && !h.lit && hyp(h.SX - p.X, h.SY - p.Y) < 66 + min(2, tries) * 14 + min(24, fin.t * 8)) { arrive(p, h); break; }
        } else {
          p.sq.to = 0; if (p.vz || p.z > 0) { p.z += p.vz * dt; p.vz -= 900 * dt; if (p.z <= 0) { p.z = 0; if (p.vz < -120) { p.sq.kick(3); puff(p.x, p.y, 7, 130); sfx.fx('thud', { vol: .25, deg: 4 }); } p.vz = 0; } }
          const h = glide(p, dt, EV, p.box >= 0); if (h >= 0 && p.st === 'ice') { p.x = p.X; p.y = p.Y * KY; arrive(p, homes[h]); return; } sp = hyp(p.vx, p.vy);
        }
        p.x = p.X; p.y = p.Y * KY; p.speed = sp; if (p.st !== 'ice') return;
        // 向き: くるくる回り、おさまると進むほうへ。止まるとこちらを向く
        p.psi = wrap(p.psi + p.om * dt); p.om *= Math.exp(-1.25 * dt); if (sp > 70 && abs(p.om) < 3.4) { p.psi += wrap(Math.atan2(p.vy, p.vx) - p.psi) * min(1, dt * (held === p ? 16 : 8)); p.om *= .9; }
        p.rest = sp < 26 && held !== p ? p.rest + dt : 0; if (p.rest > .35) { p.om *= .92; p.psi += wrap(PI / 2 + p.side * .42 - p.psi) * min(1, dt * 3.4); if (p.rest > 1.4 && Math.floor(p.rest / 2.3) !== Math.floor((p.rest - dt) / 2.3)) { p.hop = 1; p.wob.kick(3); } }
        faceTo(p, dt, sp < 60); if (sp > 420 && held !== p) p.joy = max(p.joy, .3);
        if (p.z < 6) { groove(ox, oy, p.x, p.y, p, sp); if (sp > 260 && rand() < sp / 1500) { const a = Math.atan2(p.vy, p.vx) + PI + range(-.6, .6), v = sp * range(.15, .4); spray.add({ x: p.x - cos(p.psi) * 34 + range(-8, 8), y: p.y - sin(p.psi) * 26 + range(-4, 4), vx: cos(a) * v, vy: sin(a) * v * KY - range(20, 90), g: 320, drag: 2, r: range(3, 7 + sp / 260), life: range(.3, .7), kind: 'puff', color: '#ffffff', fade: .6 }); } }
        for (const q of pens) if (q.st === 'home' && !q.back && sp > 160 && abs(q.om) < 3 && hyp(q.X - p.X, q.Y - p.Y) < 84) { q.om = p.vx > 0 ? 13 : -13; q.joy = 1.2; p.sq.kick(-2); sfx.fx('giggle', { vol: .7, deg: q.i }); burst((q.x + p.x) / 2, (q.y + p.y) / 2 - 40, 6, 140, ['heart', 'star'], ['#ff9db6', '#fff3b0'], 90); }
        for (const f of frosts) if (!f.hit && f.t > .35 && p.z < 20 && sp > 80 && hyp(p.x - f.x, (p.y - f.y) / KY) < f.r * .5 + 34) { f.hit = true; f.life = min(f.life, f.t + .45); p.tune = (p.tune || 0) + 1; sfx.note('musicbox', 3 + p.tune % 9, { vol: .12 }); burst(f.x, f.y - 6, 9, 230, ['spark', 'star'], ['#ffffff', '#c9f4ff', '#fff3b0'], 90); p.joy = max(p.joy, .8); }
        if (pile.a > .5 && p.z < 20 && hyp(p.x - pile.x, (p.y - pile.y) / KY) < 62) { if (!p.in) { p.in = true; pile.sq.kick(-5); puff(pile.x, pile.y - 30, 20, 260); sfx.fx('crumble', { vol: .8 }); sfx.fx('whoosh', { vol: .3 }); if (!p.snowy) { p.snowy = .01; p.joy = 1; sfx.fx('giggle', { vol: .6, delay: .15 }); } } } else p.in = false; if (p.snowy) p.snowy = min(1, p.snowy + dt * 6);
        for (const h of homes) if (p.box >= 0) { const d = hyp(h.SX - p.X, h.SY - p.Y); h.near = !h.lit && (d < 250 || p.aim === h.i); } if (hyp(p.x - lay.hole[0], (p.y - lay.hole[1]) / KY) < 130 && sp > 90) nibble();
        follow(p);
      }

      /* ---- どこを触っても返事をする ---- */
      function touchAt(x, y) {
        look.x = x; look.y = y; look.t = 1.5; deco.add({ x, y, r: 34, kind: 'ring', color: 'rgba(255,255,255,.9)', life: .45 });
        if (show) { for (const d of show.dance) if (d.u > .5 && hyp(x - d.x, y - (d.y - 60)) < 72) { d.hop.kick(480); sfx.fx('giggle', { vol: .7, deg: pick([-3, 0, 2]) }); burst(d.x, d.y - 90, 8, 170, ['heart', 'star'], [d.col, '#fff3b0'], 90); return; } if (field(x, y / KY) < 0) { bloom(x, y, true); sfx.note('bell', Math.floor(clamp((x - 180) / 1000, 0, .99) * 10), { vol: .09 }); show.boost = min(1, show.boost + .35); } else { burst(x, y, 7, 150, ['spark', 'star'], show.order.map(c => tone(COL[c], .3)), 60); sfx.note('musicbox', 5 + Math.floor(rand() * 5), { vol: .08 }); } return; }
        for (const p of pens) if (p.st !== 'ice' && p.st !== 'give' && hyp(x - p.x, y - (p.y - (p.st === 'line' ? 52 : 24))) < 62) { p.hop = 1; p.joy = 1; if (p.st === 'home') p.om = 14; sfx.fx('giggle', { deg: 2 + p.i, vol: .7 }); burst(p.x, p.y - 90, 5, 110, ['heart'], ['#ff9db6', '#ffffff'], 80); return true; }
        if (hyp(x - poro.x, y - poro.y + 60) < 78) { poro.joy = 1.5; sfx.fx('giggle', { vol: .8, deg: -2 }); burst(poro.x, poro.y - 130, 7, 150, ['star', 'petal'], ['#ffd357', '#ff9db6'], 80); return true; }
        if (hyp(x - bear.x, y - bear.y + 60) < 84 || hyp(x - lay.hole[0], y - lay.hole[1]) < 58) { nibble(); sfx.fx('drop', { vol: .8 }); burst(lay.hole[0], lay.hole[1] - 6, 5, 90, ['drop'], ['#bfeaff', '#8fd4f8'], 120); return true; }
        for (const o of obs) { if (o.kind === 'gem' && abs(x - o.x) < 52 && y > o.y - 132 && y < o.y + 24) { ringGem(o, .5); return; } if (o.kind === 'seal' && hyp(x - o.x, y - (o.y - 36)) < 88) { sl.to = 1; sl.wakeT = 2.2; sl.joy = 1.6; sl.clap = 1.4; sfx.tone({ f: 330, to: 470, dur: .16, vol: .1, attack: .03 }); sfx.tone({ f: 330, to: 500, dur: .2, vol: .1, attack: .03, delay: .22 }); burst(o.x + sl.dir * 60, o.y - 90, 5, 100, ['heart'], ['#ff9db6'], 70); return true; } }
        for (const q of keeps) if (!q.fresh && hyp(x - q.x, y - q.y + 56 * q.z) < 60) { q.sq.kick(-6); sfx.fx('giggle', { vol: .5, deg: q.i - 3 }); sfx.note('marimba', q.i + 1, { vol: .12 }); burst(q.x, q.y - 100 * q.z, 7, 150, ['heart', 'star'], [q.c, '#fff3b0'], 80); return true; }
        if (pile.a > .5 && hyp(x - pile.x, y - pile.y + 26) < 74) { pile.sq.kick(-5); puff(pile.x, pile.y - 40, 14, 220); sfx.fx('crumble', { vol: .8 }); return; }
        for (const h of homes) { for (const q of h.gifts) if (hyp(x - q.x, y - q.y + 36) < 56) { q.hop = 1; sfx.note('marimba', q.kind + 1, { vol: .14 }); burst(q.x, q.y - 60, 5, 110, ['star'], [COL[h.cc], '#fff3b0'], 60); return true; } if (h.lit && hyp(x - h.ax, y - h.ay + 46) < 62) { h.hop = .001; h.joy = 1.6; sfx.fx('giggle', { vol: .7, deg: h.i - 2 }); burst(h.ax, h.ay - 90, 5, 110, ['heart'], [COL[h.cc]], 70); return true; } }
        for (const h of homes) if (hyp(x - h.x, (y - h.y + 16) * 1.2) < 104 * h.s) { h.wob.kick(1.6); h.knock = 1.3; h.joy = max(h.joy, .8); sfx.note('wood', 1 + h.i, { vol: .14 }); sfx.note('wood', 1 + h.i, { vol: .12, delay: .13 }); puff(x, y, 7, 120); return; }
        if (field(x, y / KY) < 0) { frost(x, y, range(80, 112), '#ffffff', 11); sfx.note('musicbox', Math.floor(clamp((x - 180) / 1000, 0, .99) * 6) + Math.floor(clamp((820 - y) / 480, 0, .99) * 4), { vol: .1 }); sfx.fx('tick', { vol: .5 }); return; }
        if (y < 214) { burst(x, y, 7, 120, ['star', 'spark'], ['#fff3b0', '#ffffff', '#ffc9dd'], 30); sfx.note('bell', 5 + Math.floor(x / 280), { vol: .07 }); return; }
        puff(x, y, 12, 200); deco.add({ x, y, r: 46, kind: 'puff', color: 'rgba(255,255,255,.7)', life: .5 }); sfx.fx('crumble', { vol: .5 }); sfx.fx('thud', { vol: .2, deg: 3 });
      }
      function grab(p, q) { held = p; p.gx = p.x - q.x; p.gy = p.y - q.y; p.sq.kick(3.4); p.joy = max(p.joy, .35); p.om = 0; p.wob.kick(3); p.rest = 0; fin.go = 0; fin.t = 0; sfx.fx('pop', { vol: .8, deg: 1 }); for (const d of [-1, 1]) puff(p.x + d * 56, p.y, 3, 90); }
      // 氷や家にさわると「おいで」。ペンギンが指のほうへすべってくる
      function call(x, y) {
        const a = active(); if (!a || a.aim >= 0 || a.z > 4 || (a.speed || 0) > 300) return; const dx = x - a.x, dy = y - a.y, d = hyp(dx, dy / KY); if (d < 34) return;
        launch(a, dx, dy, 0, false, clamp(190 + d * .95, 330, 860)); tries++; const v = Math.atan2(a.vy, a.vx); a.psi += wrap(v - a.psi) * .5; a.om = 0; a.hop = 1; a.rest = 0; a.joy = max(a.joy, .7); a.sq.kick(-3); a.wob.kick(3); a.tx.kick(-a.vx * .12); sfx.fx('whoosh', { vol: .22, deg: 3 }); sfx.note('flute', 4, { vol: .05 }); for (const e of [-1, 1]) puff(a.x + e * 40, a.y, 4, 110);
      }
      function release(p) {
        const F = fin.h; let vx = (fin.x - F[fin.i]) * 12, vy = (fin.y - F[fin.i + 1]) * 12; if (hyp(fin.vx, fin.vy) > hyp(vx, vy)) { vx = fin.vx; vy = fin.vy; }
        const tap = fin.go < 16; let sp = hyp(vx, vy), dx = vx, dy = vy; if (tap) { dx = p.x - fin.x; dy = p.y - 22 - fin.y; if (hyp(dx, dy) < 8) { dx = 0; dy = -1; } sp = 100; p.hop = 1; } else if (sp < 130) { dx = fin.dx; dy = fin.dy; if (hyp(dx, dy) < .01) { dx = 0; dy = -1; } }
        launch(p, dx, dy, sp, tap); tries++; const v = [p.vx, p.vy], f = clamp(hyp(v[0], v[1] * KY) / 1500, .2, 1); p.psi = Math.atan2(v[1], v[0]); p.om = 0; p.sq.kick(-2 - f * 3); p.joy = .5 + f; p.tx.kick(-v[0] * .16); p.ty.kick(-v[1] * .1); p.wob.kick(3 + f * 4); p.flap = 1;
        sfx.fx('whoosh', { vol: .35 + f * .5, deg: Math.round(f * 6) - 2 }); if (f > .55) sfx.fx('giggle', { vol: .5, deg: 3, delay: .05 }); for (let j = 0; j < 9 + f * 9; j++) { const a = p.psi + PI + range(-.7, .7), w = range(120, 420) * f; spray.add({ x: p.x, y: p.y - 6, vx: cos(a) * w, vy: sin(a) * w * KY - range(30, 130), g: 380, drag: 1.6, r: range(4, 10), life: range(.35, .8), kind: 'puff', color: '#ffffff', fade: .6 }); }
      }

      /* ================= 描く ================= */
      const twk = api.layer(64, 64, g => { g.fillStyle = '#ffffff'; k.starPath(g, 32, 32, 31, 0, 4, .17); g.fill(); }), gold = api.layer(64, 64, g => { g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#ffd24a'; g.lineWidth = 6; k.starPath(g, 32, 34, 24); g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; k.starPath(g, 30, 31, 12); g.fill(); });
      const strip = [['#5dffc4', '#7a7bff'], ['#6fd8ff', '#a56bff'], ['#7dffb0', '#ff7fd0'], ['#ff9ad8', '#8f6bff'], ['#ffe08a', '#ff7fb0']].map(([c, d]) => api.layer(60, 160, g => { const q = g.createLinearGradient(0, 0, 0, 160); q.addColorStop(0, alpha(d, 0)); q.addColorStop(.35, alpha(d, .3)); q.addColorStop(.66, alpha(mix(d, c, .6), .62)); q.addColorStop(.88, alpha(c, .92)); q.addColorStop(1, alpha(c, 0)); g.fillStyle = q; g.fillRect(0, 0, 60, 160); g.globalCompositeOperation = 'destination-in'; const w = g.createLinearGradient(0, 0, 60, 0); for (let i = 0; i <= 8; i++) w.addColorStop(i / 8, `rgba(0,0,0,${.5 - .5 * cos(i / 8 * TAU)})`); g.fillStyle = w; g.fillRect(0, 0, 60, 160); }, 1));
      function sky(g) {
        if (night < .03) return; g.save(); g.globalAlpha = night; for (let i = 0; i < 34; i++) { const x = -200 + (i * .618 % 1) * 1760, y = -40 + ((i * .7548 + .3) % 1) * 200, a = .45 + .55 * abs(sin(t * 1.3 + i * 1.7)); g.globalAlpha = night * a; g.fillStyle = '#fff7d9'; const r = i % 5 ? 1.8 + (i % 3) * .7 : 8 + a * 4; if (i % 5) g.fillRect(x - r / 2, y - r / 2, r, r); else g.drawImage(twk, x - r, y - r, r * 2, r * 2); }
        g.globalCompositeOperation = 'lighter'; const v = show ? show.v : 0; for (let c = 0; c < 2; c++) for (let i = 0; i < 42; i++) { const u = i / 41, x = -270 + u * 1850, y = 138 + c * 40 + sin(u * 8 + t * .45 + c * 2) * 34 + sin(u * 19 - t * .7 + c) * 13, h = 170 + 70 * sin(u * 13 + t * .8 + c * 3) + 24 * sin(u * 47), a = night * (.3 + .2 * sin(u * 10 - t * 1.1 + c * 1.7) + .17 * sin(u * 58 + t * 1.7) + .1 * sin(u * 101 - t * 2)); if (a > .01) { g.globalAlpha = a; g.drawImage(strip[(c * 3 + v) % 5], x, y - h, 86, h); } }
        if (show && show.ex === 1) for (let i = 0; i < 4; i++) { const c = show.t * .62 + i * .27, u = c % 1, n = Math.floor(c), x = 1500 - ((n * .618 + i * .31) % 1) * 1100 - u * 620, y = -30 + ((n * .37 + i * .23) % 1) * 90 + u * 210; if (show.t < 1.6) continue; g.globalAlpha = night * sin(u * PI); g.save(); g.translate(x, y); g.rotate(-.32); g.drawImage(comet, 0, -20, 220, 40); g.restore(); } // 流れ星
        if (show && show.ex === 3) { const u = smooth((show.t - 1.5) / 1.6); if (u > 0) { const w = 1420 * lerp(.86, 1, u); g.globalAlpha = night * u * (.86 + .1 * sin(t * 1.7)); g.drawImage(arcI, CX - w / 2, lerp(130, 14, u), w, w * .27); } } // 夜のにじ
        g.restore();
      }
      const comet = api.layer(220, 40, g => { const q = g.createLinearGradient(20, 0, 220, 0); q.addColorStop(0, 'rgba(255,250,215,.95)'); q.addColorStop(.3, 'rgba(180,215,255,.5)'); q.addColorStop(1, 'rgba(160,140,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(20, 13); g.lineTo(220, 20); g.lineTo(20, 27); g.fill(); g.fillStyle = '#ffffff'; k.starPath(g, 20, 20, 19, 0, 4, .3); g.fill(); }, 1);
      const arcI = api.layer(1420, 384, g => { // にじ: 山のむこうへ消えていく
        g.save(); g.translate(710, 384); g.scale(1, .56); const q = g.createRadialGradient(0, 0, 510, 0, 0, 670), C = [4, 2, 3, 1, 0]; q.addColorStop(0, alpha(COL[4], 0)); C.forEach((c, i) => q.addColorStop(.16 + i * .165, alpha(COL[c], .55))); q.addColorStop(1, alpha(COL[0], 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 672, PI, TAU); g.arc(0, 0, 508, TAU, PI, true); g.fill(); g.restore();
        g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, 150, 0, 330); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = f; g.fillRect(0, 150, 1420, 234); g.globalCompositeOperation = 'source-over';
      }, 1);
      const paperL = COL.map(c => api.layer(60, 80, g => { const q = g.createRadialGradient(30, 52, 2, 30, 38, 38); q.addColorStop(0, '#fffbe0'); q.addColorStop(.5, tone(c, .35)); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.moveTo(16, 70); g.bezierCurveTo(-4, 30, 10, 6, 30, 6); g.bezierCurveTo(50, 6, 64, 30, 44, 70); g.closePath(); g.fill(); g.fillStyle = tone(c, -.2); g.fillRect(16, 68, 28, 5); }, 1));
      function floaters(g) { // 空へのぼる紙の灯ろう
        if (!show || show.ex !== 2) return; for (let i = 0; i < 9; i++) { const u = (show.t - 1.7 - i * .42) / 5.6; if (u <= 0 || u >= 1) continue; const a = i * 2.4, x = CX + cos(a) * (150 + i * 42) + sin(t * 1.1 + i) * 16, y = lerp(CY + sin(a) * 120, -20 - (i % 3) * 30, u), z = lerp(1, .62, u); g.globalAlpha = night * min(1, u * 6, (1 - u) * 5); glow(g, x, y - 34 * z, 76 * z, '#ffd98a', .7); g.drawImage(paperL[show.order[i % 5]], x - 30 * z, y - 74 * z, 60 * z, 80 * z); } g.globalAlpha = 1;
      }
      function fishes(g) {
        const lit = night, n = 5;
        for (let i = 0; i < n; i++) { const f = fish[i], u = t * (1 + (show ? .8 : 0)), at = q => [CX + sin(q * f.a + f.p) * RX * f.w, CY + 20 + sin(q * f.b + f.q) * RY * f.h], p = at(u), p2 = at(u + .15), a = Math.atan2(p2[1] - p[1], p2[0] - p[0]); fishAt(g, p[0], p[1], a, f.s, i, lit); }
        if (show && show.v === 1) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU * 2 + t * 1.1, d = .34 + (i % 4) * .13, q = ringAt(a, d * 1.7 + .1); fishAt(g, q[0], q[1], Math.atan2(cos(a) * KY, -sin(a)), .55 + (i % 3) * .14, i, lit * smooth((show.t - 1.6) / 1.4), 1); }
        if (show && show.v === 2) whale(g, smooth((show.t - 1.7) / 1.6) * lit);
      }
      function fishAt(g, x, y, a, s, i, lit, only) {
        const w = sin(t * 6 + i * 2) * .3; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s * .8); const body = () => { g.beginPath(); g.moveTo(31, 0); g.bezierCurveTo(28, -19, -4, -21, -21, -4 + w * 5); g.bezierCurveTo(-28, -17 + w * 20, -42, -19 + w * 26, -40, -7 + w * 24); g.quadraticCurveTo(-37, w * 20, -40, 7 + w * 24); g.bezierCurveTo(-42, 19 + w * 26, -28, 17 + w * 20, -21, 4 + w * 5); g.bezierCurveTo(-4, 21, 28, 19, 31, 0); g.fill(); };
        if (!only) { g.fillStyle = `rgba(20,84,168,${.24 * (1 - lit)})`; body(); } if (lit > .02) { const c = COL[i % 5]; g.globalCompositeOperation = 'lighter'; g.globalAlpha = lit; glow(g, 0, 0, 58, c, .5); g.fillStyle = tone(c, .3); g.globalAlpha = lit * .75; body(); } g.restore();
      }
      function whale(g, a) {
        if (a < .02) return; const u = -t * .42, p = ringAt(u, .62), h = Math.atan2(-cos(u) * KY, sin(u)), w = sin(t * 1.8) * .16; g.save(); g.translate(p[0], p[1]); g.rotate(h); g.scale(1, .82); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; glow(g, 0, 0, 250, '#49b8ff', .55);
        const q = g.createLinearGradient(150, 0, -200, 0); q.addColorStop(0, 'rgba(190,245,255,.75)'); q.addColorStop(.5, 'rgba(90,190,255,.55)'); q.addColorStop(1, 'rgba(150,120,255,.35)'); g.fillStyle = q; g.beginPath(); g.moveTo(150, 0); g.bezierCurveTo(140, -62, 20, -74, -110, -14); g.quadraticCurveTo(-150, -8 + w * 60, -176, -50 + w * 130); g.quadraticCurveTo(-158, w * 100, -178, 50 + w * 130); g.quadraticCurveTo(-150, 8 + w * 60, -110, 14); g.bezierCurveTo(20, 74, 140, 62, 150, 0); g.fill();
        for (const d of [-1, 1]) { g.beginPath(); g.moveTo(56, d * 48); g.quadraticCurveTo(20, d * (112 + w * 40), -26, d * (104 + w * 60)); g.quadraticCurveTo(-4, d * 66, 14, d * 48); g.fill(); } g.fillStyle = '#ffffff'; for (let i = 0; i < 13; i++) { const x = 120 - i * 18, y = sin(i * 2.4) * (40 - i * 1.6); g.globalAlpha = a * (.5 + .5 * sin(t * 3 + i)); g.beginPath(); g.arc(x, y, 3 + (i % 3) * 1.6, 0, TAU); g.fill(); } g.restore();
      }
      const FL = []; for (let j = 1; j <= 9; j++) { const P = new Path2D(), u = j / 9; for (let i = 0; i < 6; i++) { const q = i * TAU / 6, c = cos(q), n = sin(q); P.moveTo(0, 0); P.lineTo(c, n); for (const [d, l] of [[.36, .3], [.6, .26], [.82, .15]]) { if (u < d) continue; const L = l * min(1, (u - d) * 5); for (const e of [-1, 1]) { P.moveTo(c * d, n * d); P.lineTo(c * d + cos(q + e * .85) * L, n * d + sin(q + e * .85) * L); } } } FL.push(P); }
      function frostDraw(g, f) { // さわった所に咲く霜の花
        const u = easeOut(f.t / .55), a = min(1, (f.life - f.t) / 1.1); if (a <= 0) return; g.save(); g.translate(f.x, f.y); g.scale(1, KY); g.rotate(f.rot); g.globalAlpha = a; if (night > .3) g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, f.r * 1.1 * u, f.c, night > .3 ? .6 : .55, night > .3); g.lineCap = 'round'; g.strokeStyle = f.c; const R = max(3, f.r * u), P = FL[min(8, Math.floor(u * 9))]; g.scale(R, R); for (const [w, al] of [[7, .28], [2.8, 1]]) { g.globalAlpha = a * al; g.lineWidth = w / R; g.stroke(P); }
        g.restore();
      }
      function lights(g) { // 氷に広がる光の花もよう
        const s = show; if (!s) { for (const h of homes) if (h.lit) glow(g, h.SX, h.SY * KY - 4, 120 * (1 + h.glow * .4), COL[h.cc], .34 + h.glow * .3, false); return; }
        const fade = night, C = lay.ring; g.save(); g.clip(iceClip); g.globalCompositeOperation = 'lighter';
        // すべった筋が光る
        g.globalAlpha = fade * (.85 + .15 * sin(t * 4)); g.drawImage(tglow, TR.x, TR.y, TR.w, TR.h); g.globalAlpha = fade * .4; g.drawImage(tglow, TR.x - 2, TR.y - 2, TR.w, TR.h); g.drawImage(tglow, TR.x + 2, TR.y + 2, TR.w, TR.h); g.globalAlpha = 1;
        // 家々の光がまん中へ流れる
        homes.forEach((h, i) => { const u = smooth((s.t - .35 - i * .1) / 1.1); if (u <= 0) return; const x1 = lerp(h.SX, C[0], u), y1 = lerp(h.SY * KY, C[1], u), c = COL[h.cc === undefined ? h.col : h.cc], k2 = fade * (1 - smooth((s.t - 3) / 2) * .6); g.lineCap = 'round'; for (const [w, a] of [[46, .12], [24, .2], [9, .5], [3, .95]]) { g.strokeStyle = alpha(w < 5 ? '#ffffff' : c, a * k2); g.lineWidth = w; g.beginPath(); g.moveTo(h.SX, h.SY * KY); g.quadraticCurveTo((h.SX + x1) / 2 + (h.SY * KY - y1) * .18, (h.SY * KY + y1) / 2 - (h.SX - x1) * .12, x1, y1); g.stroke(); } glow(g, x1, y1, 60, c, k2); });
        const T0 = s.t - 1.55; if (T0 > 0) {
          const pulse = 1 + .03 * s.nt + s.boost * .04, grow = easeOut(T0 / 1.6); g.save(); g.translate(CX, CY); g.scale(1, .55); glow(g, 0, 0, 520 * grow, '#4f6cff', .6 * fade);
          const V = [[[22, 8, 140], [72, 8, 196], [140, 16, 206], [206, 16, 216], [286, 24, 168]], [[30, 6, 150], [128, 12, 92]], [[30, 10, 150], [138, 20, 82]]][s.v];
          if (s.v) for (const j of [1, 0]) { const e = T0 - (1 - j) * .5; if (e <= 0) continue; const q = easeOut(e / 1.7), z = 452 * q * pulse; g.save(); g.rotate((j ? -.5 : .42) * s.a + (1 - q) * (j ? -1.2 : 1.2)); g.globalAlpha = fade * min(1, e * 2) * clamp(.9 + .2 * sin(t * 3 + j * 2) + s.boost * .3, 0, 1); g.drawImage(pats[j], -z, -z, z * 2, z * 2); if (s.nt > .4) { g.globalAlpha *= s.nt * .28; g.drawImage(pats[j], -z, -z, z * 2, z * 2); } g.restore(); }
          g.globalCompositeOperation = 'source-over'; for (let j = V.length - 1; j >= 0; j--) { const [r0, n, len] = V[j], e = T0 - j * .36; if (e <= 0) continue; const q = easeBack(e / .9), rot = s.a * (j % 2 ? -.55 : .5) + (j % 2 ? PI / n : 0) + t * (j % 2 ? -.05 : .05), im = petals[s.order[j % s.order.length]]; g.globalAlpha = fade * min(1, e * 3) * clamp(.86 + .14 * sin(t * 2.6 - j * 1.2) + s.boost * .1, 0, 1); const L = len * q * pulse, w = min(TAU * (r0 + len * .62) / n * 1.62, len * 1.3) * q, y = -r0 * min(1, q) * pulse - L; g.save(); g.rotate(rot); for (let i = 0; i < n; i++) { g.rotate(TAU / n); g.drawImage(im, -w / 2, y, w, L); } g.restore(); }
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; glow(g, 0, 0, (120 + 24 * s.nt) * grow, '#fff0b8', .8 * fade); g.restore();
          g.globalAlpha = fade * .42; g.drawImage(tglow, TR.x, TR.y, TR.w, TR.h); g.globalAlpha = 1;
        }
        g.restore();
      }
      function halo(g) { if (!show || show.t < 1.5) return; const a = smooth((show.t - 1.5) / 2) * night, O = show.order, m = CX; g.save(); g.scale(1, .62); for (let i = 0; i < 5; i++) { const q = i / 5 * TAU + t * .25; glow(g, m + cos(q) * 360, CY / .62 + sin(q) * 330, 400, COL[O[i % O.length]], a * .3); } g.restore(); }
      const YUKI = [33, 66, 80, 96, 111, 126, 140].map((a, i) => ({ a: a * D, i })); // 土手の雪あかり（小さな雪のほこらの中のろうそく）
      const yk = [0, 1].map(on => api.layer(80, 70, g => { shadow(g, 45, 52, 32, 10, .3, '#4a5cb8'); const c = g.createRadialGradient(30, 24, 2, 40, 40, 32); c.addColorStop(0, on ? '#b9c4ff' : '#ffffff'); c.addColorStop(.6, on ? '#8794ea' : '#f2f3ff'); c.addColorStop(1, on ? '#5c69cc' : '#bccaf6'); g.fillStyle = c; g.beginPath(); g.moveTo(15, 50); g.bezierCurveTo(14, 10, 66, 10, 65, 50); g.quadraticCurveTo(40, 59, 15, 50); g.fill(); g.fillStyle = on ? '#ffd98a' : '#8f9fe0'; g.beginPath(); g.moveTo(29, 52); g.bezierCurveTo(28, 29, 52, 29, 51, 52); g.fill(); g.fillStyle = '#fff'; k.rr(g, 37, 43, 6, 9, 2); g.fill(); g.fillStyle = '#ffb84a'; g.beginPath(); g.ellipse(40, 40, 2.4, 5, 0, 0, TAU); g.fill(); }));
      function yuki(g, q) { const [x, y] = rim(lay, q.a, 74), on = clamp(show ? (show.t - .5 - q.i * .16) * 2 : 0, 0, 1) * night; g.drawImage(yk[0], x - 40, y - 50, 80, 70); if (on > .01) { g.globalAlpha = on; g.drawImage(yk[1], x - 40, y - 50, 80, 70); g.globalAlpha = 1; } glow(g, x, y - 8, 22 + on * 74 + sin(t * 7 + q.i) * 3, '#ffc766', .35 + .15 * sin(t * 4 + q.i * 2) + on * .6); }
      function shoreLight(g) { // 花の光が手前の雪にも映る
        if (!show || show.t < 1.6) return; const a = smooth((show.t - 1.6) / 2) * night * (.8 + .2 * show.nt), O = show.order; for (let i = 0; i < 6; i++) { const p = rim(lay, (18 + i * 29) * D, 34); g.save(); g.translate(p[0], p[1]); g.scale(1, .5); glow(g, 0, 0, 190, tone(COL[O[(i + Math.floor(show.t / 1.98)) % O.length]], .15), a * .42); g.restore(); } }
      function hole(g) { if (night > .97) return; g.save(); g.globalAlpha = 1 - night; const [x, y] = lay.hole; g.fillStyle = '#eef6ff'; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, d = 50 + sin(a * 5) * 3 + sin(a * 3 + 1) * 3; g.lineTo(x + cos(a) * d, y - 3 + sin(a) * d * KY); } g.fill(); g.fillStyle = '#b8d4f6'; g.beginPath(); g.ellipse(x, y, 40, 27, 0, 0, TAU); g.fill(); const q = g.createLinearGradient(0, y - 22, 0, y + 26); q.addColorStop(0, '#173f86'); q.addColorStop(1, '#2f7fc4'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y + 3, 36, 23, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(190,230,255,.55)'; g.lineWidth = 2; for (let i = 0; i < 2; i++) { const u = (t * .45 + i * .5) % 1; g.globalAlpha = (1 - u) * (1 - night); g.beginPath(); g.ellipse(x + 2, y + 5, 6 + u * 26, 4 + u * 16, 0, 0, TAU); g.stroke(); } g.restore(); }

      function house(g, h) {
        g.save(); g.translate(h.x, h.y); const w = h.wob.v; g.scale(h.s * (1 + w * .05), h.s * (1 - w * .07)); g.drawImage(spr[h.i][0], -160, -160, 320, 280); if (night > .01) { g.globalAlpha = night; g.drawImage(spr[h.i][1], -160, -160, 320, 280); g.globalAlpha = 1; }
        const c = COL[h.col], ax = cos(h.dl), ay = sin(h.dl), s = R0 * 1.4, ri = R0 * .39, on = h.lit ? 1 : 0;
        // 旗
        const top = -R0 * .94 * KZ; g.strokeStyle = '#b98254'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, top + 4); g.lineTo(0, top - 66); g.stroke(); g.strokeStyle = 'rgba(255,235,205,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-1.4, top); g.lineTo(-1.4, top - 64); g.stroke(); k.ball(g, 0, top - 69, 6.5, '#ffd357');
        { const y = top - 62, n = 6, call = min(1, h.joy + h.call), amp = 4 + call * 6, up = [], lo = []; for (let i = 0; i <= n; i++) { const u = i / n, f = sin(h.wave - u * 4 + h.i) * amp * u; up.push([u * 62, y + f + u * 5]); lo.push([u * 62, y + 38 + f - u * 5]); } g.fillStyle = c; g.beginPath(); for (const p of up) g.lineTo(p[0], p[1]); g.lineTo(50, (up[n][1] + lo[n][1]) / 2); for (const p of lo.reverse()) g.lineTo(p[0], p[1]); g.fill(); const q = g.createLinearGradient(0, 0, 62, 0); q.addColorStop(0, 'rgba(255,255,255,.38)'); q.addColorStop(.35, 'rgba(255,255,255,0)'); q.addColorStop(.62, 'rgba(60,30,90,.2)'); q.addColorStop(1, 'rgba(255,255,255,.2)'); g.fillStyle = q; g.fill(); g.fillStyle = 'rgba(255,255,255,.92)'; k.heartPath(g, 24, y + 20 + sin(h.wave - 1.6 + h.i) * amp * .4, 8.5); g.fill(); }
        // 戸の中
        const arch = (hx, hy, dx, dy, r, y0 = 0) => { g.beginPath(); for (let i = 0; i <= 8; i++) { const b = i / 8 * PI, u = r - cos(b) * r, p = P3(hx + dx * u, hy + dy * u, r * 1.2 * sin(b)); g.lineTo(p[0], p[1] + y0); } g.closePath(); };
        const lx = -ay, ly = ax, hx = ax * s - lx * ri, hy = ay * s - ly * ri, open = clamp(h.door.v, 0, 1.1); const m = P3(ax * s, ay * s, ri * .5);
        if (open > .02 || on) { arch(hx, hy, lx, ly, ri); const q = g.createRadialGradient(m[0], m[1] + 6, 2, m[0], m[1], ri * 1.3); if (on || h.busy) { q.addColorStop(0, '#fff9d4'); q.addColorStop(.6, '#ffd36a'); q.addColorStop(1, '#f59b4a'); } else { q.addColorStop(0, '#ffd9a0'); q.addColorStop(1, '#8a6bc0'); } g.fillStyle = q; g.fill(); }
        // 戸
        { const a = open * 1.95, dx = lx * cos(a) + ax * sin(a), dy = ly * cos(a) + ay * sin(a); arch(hx, hy, dx, dy, ri); const fc = dx > 0 ? -.02 : .06; const q = g.createLinearGradient(0, m[1] - 30, 0, m[1] + 22); q.addColorStop(0, tone(c, .28 + fc)); q.addColorStop(1, tone(c, -.2 + fc)); g.fillStyle = q; g.fill(); g.strokeStyle = tone(c, -.3); g.lineWidth = 2; g.stroke(); g.strokeStyle = 'rgba(60,20,60,.2)'; g.lineWidth = 1.8; g.beginPath(); for (const u of [.5, 1, 1.5]) { const z = 1.2 * ri * sqrt(max(0, 1 - (u - 1) * (u - 1))), p = P3(hx + dx * u * ri, hy + dy * u * ri, 0), p2 = P3(hx + dx * u * ri, hy + dy * u * ri, z * .96); g.moveTo(p[0], p[1]); g.lineTo(p2[0], p2[1]); } g.stroke(); const kn = P3(hx + dx * ri * 1.62, hy + dy * ri * 1.62, ri * .5); k.ball(g, kn[0], kn[1], 4.2, '#ffe08a'); }
        // 窓
        if (on) for (const d of [-1, 1]) { const th = h.dl + d * .94; if (!winSeen(th)) continue; const c5 = cos(.5), p = P3(R0 * c5 * cos(th), R0 * c5 * sin(th), R0 * .94 * sin(.5)); glow(g, p[0], p[1], 46 + h.glow * 26 + sin(t * 3 + h.i) * 2, '#ffdf80', .5 + night * .35); }
        if (on) { const p = P3(ax * (s + 16), ay * (s + 16), 6); glow(g, p[0], p[1], 78 + h.glow * 40, '#ffd070', .42 + night * .4); }
        g.restore();
      }
      const bl = p => (t * 1.0 + p * 1.7) % 4.1 < .13;
      const TOP = { bunny: 112, elephant: 97, frog: 104, duck: 106 };
      function pose(h) { // 家の動物のいる所・大きさ・頭のてっぺん
        const u = smooth(h.go), hop = h.hop > 0 ? abs(sin(min(1, h.hop) * PI * 2)) * 26 * (1 - h.hop * .5) : 0, x = lerp(h.wx, h.ax, u), y = lerp(h.wy, h.ay, u), s = h.as * lerp(.9, 1.12, h.big), z = hop + (h.go > 0 && h.go < 1 ? abs(sin(h.go * PI * 2)) * 24 : 0) + (h.lit ? max(0, sin(t * 2.1 + h.i * 1.3) - .8) * 40 : 0); return { x, y, s, z, top: y - z - ((TOP[h.kind] || 100) + 2) * s };
      }
      function dweller(g, h) { // 家の動物
        const v = h.pop.v; if (v < .02 || show) return; const { x, y, s, z } = pose(h); shadow(g, x + 4, y, 36 * s, 11 * s, .3 * v, '#4a5cb8'); const a = held || active(), px = a ? a.x : look.x, py = a ? a.y : look.y;
        g.save(); g.translate(x, y - z); g.scale(v, v * (1 + (1 - clamp(v, 0, 1)) * .2)); k.friend(g, h.kind, { x: 0, y: 0, s, t: t + h.i, joy: min(1, h.joy), arm: h.busy ? .96 : undefined, lookX: (px - x) / 260, lookY: (py - y) / 260, blink: bl(h.i), scarf: h.lit ? COL[h.cc] : COL[h.col], step: h.go > 0 && h.go < 1 ? sin(t * 22) : 0 }); g.restore();
      }
      function present(g, q) { const u = clamp(q.t / .55, 0, 1), s = easeBack(u) * lerp(.86, 1.05, clamp((q.y - 330) / 400, 0, 1)) * .92, x = lerp(q.fx, q.x, smooth(u)), y = lerp(q.fy, q.y, smooth(u)) - sin(u * PI) * 96 - q.hop * q.hop * 0 - sin(q.hop * PI) * 34; g.save(); g.translate(x, y); g.scale(s, s); GIFTS[q.kind].l(g, k, t, gb[q.kind]); g.restore(); }
      function pen(g, p) {
        const y0 = p.y, a = held === p ? 1 : 0;
        const up = p.stand, s = p.s * (1 - up * .1), wave = p.st === 'line' ? (p.hop > 0 ? .6 + .4 * sin(t * 26) : max(0, sin(t * .8 + p.i * 1.9) - .72) * 3.4 * (.5 + .5 * sin(t * 22))) : 0, sp = p.speed || 0, fast = up > .5 ? 1.45 - wave * 1.9 : p.st === 'ice' ? clamp(sp / 900, 0, 1) : p.st === 'dance' || p.st === 'home' ? .5 : 0, air = p.z, tail = p.scarf >= 0 ? p.tail.map((v, i) => i % 2 ? (v - p.y) / s - 34 * KZ + 8 + i * 1.6 : (v - p.x) / s) : null;
        const flap = a ? sin(t * 24) * .8 : p.st === 'ice' && p.aim >= 0 && p.speed < 560 ? sin(t * 20) * .9 : p.st === 'ice' && p.rest > 1 ? max(0, sin(t * 2.4)) * sin(t * 17) * .7 : p.st === 'dance' ? sin(t * 9 + p.i) * .4 : air > 4 ? sin(t * 30) * .8 : 0;
        const o = { x: p.x, y: y0, s, psi: p.psi, face: p.face, z: air + sin(p.hop * PI) * (up > .5 ? 34 : 20), sq: p.sq.v, joy: min(1, p.joy), blink: bl(p.i), sweep: fast, flap, kick: a || p.hop ? sin(t * 26) : sin(t * 3) * .2, nod: sin(t * 2 + p.i) * .3, col: p.scarf >= 0 ? COL[p.scarf] : null, box: p.box >= 0 && (p.st !== 'hop' || p.t > .54) ? COL[p.box] : null, tx: p.tx.v, ty: p.ty.v, wob: p.wob.v, snowy: p.snowy, tail, tie: p.tie, wave: t * 12 + p.i, stand: up, tilt: up > .5 ? sin(t * 1.3 + p.i) * .03 + (p.walk > .3 ? sin(t * 16) * .07 : 0) : 0 }; if (up > .5) { o.flap = wave * .7; o.kick = p.walk > .3 ? sin(t * 16) : 0; o.nod = 0; }
        if (air < 50 && night < .5 && up < .1 && p.st !== 'hop' && !p.back) { g.save(); g.globalAlpha *= .24 * (1 - air / 50); slider(g, k, { ...o, mirror: true, tail: null }); g.restore(); }
        shadow(g, p.x + 7, y0 + 3, lerp(62, 40, up) * s, lerp(33, 14, up) * s, .42 * (1 - min(.6, air / 160)), night > .5 ? '#10104a' : '#1c4c9e'); slider(g, k, o);
      }
      function dancer(g, d) { const e = smooth(show.t * 2.4); shadow(g, d.x + 4, d.y, lerp(36, 46, e) * d.s, lerp(11, 15, e) * d.s, lerp(.3, .4, e), '#10104a'); if (d.u > .3) glow(g, d.x, d.y, 74, d.col, .3 * night); const o = { x: d.x, y: d.y - d.z, s: d.s, t: t + (d.h ? lerp(d.h.i, d.a, e) : 0), joy: lerp(d.j0, 1, e), tilt: sin(show.t * 4.7 + d.a) * .06 * e, scarf: d.kind === 'poro' ? undefined : d.col, arm: lerp(d.m0, .6 + .1 * sin(show.t * 4.7 + d.a), e), step: sin(show.t * 9 + d.a) * (d.u < 1 ? min(1, d.u * 12) : .5), lookX: 0 }; if (d.kind === 'poro') k.buddy(g, { ...o, joy: lerp(d.j0, .8, e) }); else k.friend(g, d.kind, o); }
      function ribbonLink(g, a, b) { const q = min(a.u, b.u); if (q < .7) return; const e = smooth((q - .7) / .3), d = clamp((b.x - a.x) / 90, -1, 1), x0 = a.x + d * 41 * a.s, y0 = a.y - a.z - 41 * a.s, x1 = b.x - d * 41 * b.s, y1 = b.y - b.z - 41 * b.s, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 24 + sin(t * 3 + a.a) * 7; g.save(); g.globalAlpha = e; g.lineCap = 'round'; for (const [w, c] of [[15, tone(a.col, -.14)], [10, tone(a.col, .22)], [2.6, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0 + (w < 3 ? -2 : 0)); g.quadraticCurveTo(mx, my + (w < 3 ? -2 : 0), x1, y1 + (w < 3 ? -2 : 0)); g.stroke(); } g.restore(); }
      function gem(g, o) { const s = 1 + sin(o.sh * 26) * o.sh * .05; g.save(); g.translate(o.x + sin(o.sh * 40) * o.sh * 3, o.y); if (o.ring > 0 || night > .1) glow(g, 0, -56, 120, GEM[o.c], .55 * o.ring + night * .45, night > .3); const low = 1 - night * .5; g.scale(low / s * (1 + night * .2), s * low); g.drawImage(gems[o.c], -75, -145, 150, 170); g.globalAlpha = .25 + .35 * max(0, sin(t * 1.4 + o.c * 2)) + o.ring * .3; g.drawImage(twk, -9, -117, 26, 26); g.restore(); }
      const heap = api.layer(230, 150, g => { g.translate(110, 116); shadow(g, 10, 2, 92, 30, .34, '#2a4aa0'); const L = (P, c0, c1, c2) => { const c = g.createRadialGradient(-26, -62, 4, 6, -20, 92); c.addColorStop(0, c0); c.addColorStop(.5, c1); c.addColorStop(1, c2); g.fillStyle = c; g.beginPath(); g.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 6) g.bezierCurveTo(P[i], P[i + 1], P[i + 2], P[i + 3], P[i + 4], P[i + 5]); g.closePath(); g.fill(); };
        L([-88, 2, -76, -12, -62, -20, -50, -42, -38, -70, -20, -88, 2, -86, 24, -84, 34, -58, 48, -42, 62, -26, 78, -14, 88, 2, 50, 20, -50, 20, -88, 2], '#ffffff', '#eef1ff', '#a9baf0'); L([-50, 0, -44, -22, -34, -44, -12, -46, 8, -46, 16, -20, 26, 2, 8, 12, -30, 12, -50, 0], 'rgba(255,255,255,.95)', 'rgba(255,255,255,.75)', 'rgba(214,223,252,.25)');
        g.fillStyle = 'rgba(148,166,232,.5)'; for (const [x, y, r] of [[34, -36, 5], [46, -20, 6.5], [20, -58, 4], [58, -8, 4.5]]) { g.beginPath(); g.ellipse(x, y, r * 1.3, r * .8, .5, 0, TAU); g.fill(); } for (const [x, y, r] of [[-78, 6, 9], [74, 8, 10], [-40, 13, 7], [38, 14, 8], [92, 2, 5]]) k.ball(g, x, y, r, '#eef2ff'); });
      function mound(g) { if (pile.a < .02) return; const q = pile.sq.v; g.save(); g.translate(pile.x, pile.y); g.globalAlpha = pile.a; g.scale(1 + q * .3, 1 - q * .55); g.drawImage(heap, -110, -116, 230, 150);
        for (let i = 0; i < 4; i++) { const a = max(0, sin(t * 1.7 + i * 1.8)); g.globalAlpha = a * pile.a; g.drawImage(twk, -41 + i * 23, -43 - (i % 2) * 18, 14, 14); } g.restore(); }
      const seat = api.layer(200, 90, g => { const x = 80, y = 50; shadow(g, x + 8, y + 4, 66, 20, .32, '#4a5cb8'); const c = g.createLinearGradient(x - 34, 0, x + 34, 0); c.addColorStop(0, '#d39a68'); c.addColorStop(1, '#99623f'); g.fillStyle = c; k.rr(g, x - 34, y - 26, 68, 30, 8); g.fill(); g.fillStyle = '#e8b888'; g.beginPath(); g.ellipse(x, y - 26, 34, 11, 0, 0, TAU); g.fill(); shadow(g, x + 79, y + 14, 32, 10, .3, '#4a5cb8'); }), pail = api.layer(80, 62, g => { k.block(g, 16, 10, 48, 36, 9, '#6fb6ee'); g.fillStyle = '#cfe9ff'; g.fillRect(17, 20, 46, 4); });
      function angler(g) { // 釣りをするくま
        const [hx, hy] = lay.hole, p = show ? night : bear.pull > 0 ? smooth(min(1, (1.9 - bear.pull) * 3)) : 0, bx = bear.x, by = bear.y, tug = bear.pull > .9 ? sin(t * 34) * 3 : 0;
        g.drawImage(seat, bx - 80, by - 50, 200, 90);
        k.friend(g, 'bear', { x: bx, y: by - 14, s: 1.12, t, joy: show ? max(night, min(1, bear.joy)) : min(1, bear.joy), arm: .5 + p * .3, scarf: '#3fb56c', lookX: -.7, lookY: .25, blink: bl(3), tilt: p * .07 });
        const x0 = bx - 38, y0 = by - 58, tx = show ? lerp(hx + 16, bx - 74, p) : hx + 16 + p * 12, ty = show ? lerp(hy - 92, by - 214, p) : hy - 92 - p * 24 + tug; g.strokeStyle = '#a5714f'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + 16, y0 + 9); g.quadraticCurveTo(lerp(x0, tx, .6), lerp(y0, ty, .6) - 22 - p * 16, tx, ty); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(tx, ty); const fx = show ? lerp(hx + 2, tx + sin(t * 2) * 8, night) : hx + 2, fy = show ? lerp(hy, ty + 50, night) : hy + sin(t * 2) * 2 + tug; g.quadraticCurveTo(tx - 4, (ty + fy) / 2, fx, fy); g.stroke(); if (show) { glow(g, fx, fy, 70, '#ffd76a', .9 * night); g.fillStyle = '#ffd24a'; const r = 7 + 15 * smooth(night * 3); k.starPath(g, fx, fy, r, sin(t * 2) * .3); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; k.starPath(g, fx - 2, fy - 3, r / 2, sin(t * 2) * .3); g.fill(); } else if (bear.pull < 1) { k.ball(g, hx + 2, fy, 7.5, '#f0566f'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(hx + 2, fy - 4, 5, 3, 0, 0, TAU); g.fill(); }
        const kx = bx + 74, ky = by + 14; for (let i = 0; i < min(3, bear.n); i++) { g.save(); g.translate(kx - 10 + i * 10, ky - 36); g.rotate(-1.4 + i * .3 + sin(t * 5 + i) * .08); littleFish(g, COL[(i * 2 + 1) % 5], .8); g.restore(); } g.drawImage(pail, kx - 40, ky - 46, 80, 62);
        const f = bear.fish; if (f) { const u = f.t / .8; g.save(); g.translate(lerp(hx, kx, u), lerp(hy, ky - 34, u) - sin(u * PI) * 130); g.rotate(-2.2 + u * 4); littleFish(g, f.c, 1.15); g.restore(); }
      }
      function littleFish(g, c, s) { g.save(); g.scale(s, s); const q = g.createLinearGradient(0, -12, 0, 12); q.addColorStop(0, tone(c, .4)); q.addColorStop(1, tone(c, -.15)); g.fillStyle = q; g.beginPath(); g.moveTo(24, 0); g.quadraticCurveTo(4, -18, -14, -3); g.lineTo(-27, -11); g.lineTo(-23, 0); g.lineTo(-27, 11); g.lineTo(-14, 3); g.quadraticCurveTo(4, 18, 24, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(2, 4, 11, 4, 0, 0, TAU); g.fill(); g.fillStyle = '#3a2c3c'; g.beginPath(); g.arc(13, -2.5, 2.6, 0, TAU); g.fill(); g.restore(); }
      const sled = api.layer(190, 80, g => { const x = 95, y = 60; shadow(g, x + 8, y, 84, 20, .32, '#4a5cb8'); g.strokeStyle = '#d9a44e'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 64, y - 4); g.lineTo(x - 52, y - 4); g.quadraticCurveTo(x - 82, y - 4, x - 74, y - 34); g.stroke(); for (const d of [-34, 34]) { g.beginPath(); g.moveTo(x + d, y - 4); g.lineTo(x + d, y - 20); g.stroke(); } k.block(g, x - 62, y - 32, 124, 16, 7, '#e0605f'); });
      function depot(g) { // 小包をのせたそりと、ぽろ
        const x = 940, y = 996; g.drawImage(sled, x - 95, y - 60, 190, 80);
        const next = pens.find(p => p.st === 'hop'), left = homes.filter(h => !h.lit && !h.busy && !pens.some(p => p.box === h.col && !(p.st === 'hop' && p.t < .1))); left.forEach((h, i) => { if (show || i > 3) return; const q = [[-34, 0], [22, 0], [-6, -34], [46, -30]][i]; g.drawImage(boxes[h.col], x + q[0] - 55, y - 128 + q[1] - (i === 0 ? abs(sin(t * 2.4)) * 3 : 0), 110, 110); });
        if (!show) { shadow(g, poro.x + 6, poro.y, 46, 14, .32, '#4a5cb8'); k.buddy(g, { x: poro.x, y: poro.y - abs(sin(poro.joy * 7)) * min(1, poro.joy) * 15, s: poro.s, t, joy: min(1, poro.joy), lookX: poro.lx, lookY: poro.ly, blink: bl(1.2), tilt: next ? .12 * sin(next.t * 5) : sin(t * 1.2) * .02 }); }
      }
      const listA = [], listB = [];
      const snap = api.layer(B.w, B.h), poof = api.layer(200, 200, g => { const q = g.createRadialGradient(78, 70, 6, 100, 100, 98); q.addColorStop(0, '#ffffff'); q.addColorStop(.42, 'rgba(255,255,255,.96)'); q.addColorStop(.7, 'rgba(226,233,255,.62)'); q.addColorStop(1, 'rgba(206,216,252,0)'); g.fillStyle = q; g.fillRect(0, 0, 200, 200); }, 1);
      // 粒: 形を1つだけ作っておいて、色と大きさだけ変えてぬる
      const unit = f => { const P = new Path2D(); f(P); return P; }, starP = (n, q) => unit(P => { for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + i * PI / n, r = i % 2 ? q : 1; P.lineTo(cos(a) * r, sin(a) * r); } P.closePath(); });
      const PS = starP(5, .5), PT = starP(4, .28), PO = unit(P => P.arc(0, 0, 1, 0, TAU)), PH = unit(P => { P.moveTo(0, .95); P.bezierCurveTo(-1.35, .1, -1, -.85, -.45, -.85); P.bezierCurveTo(-.15, -.85, 0, -.6, 0, -.45); P.bezierCurveTo(0, -.6, .15, -.85, .45, -.85); P.bezierCurveTo(1, -.85, 1.35, .1, 0, .95); }), PD = unit(P => { P.moveTo(0, -1.5); P.quadraticCurveTo(1, 0, 0, 1); P.quadraticCurveTo(-1, 0, 0, -1.5); });
      function bits(g, M) {
        for (const p of M.list) {
          const u = p.t / p.life, al = min(1, (1 - u) / p.fade) * min(1, p.t * 14 + .25), K = p.kind; if (al <= .01) continue; g.save(); g.globalAlpha *= al; g.translate(p.x, p.y);
          if (K === 'glow' || K === 'spark') glow(g, 0, 0, p.r * (K === 'glow' ? 2.4 : 1.9), p.color, K === 'glow' ? 1 : .8); if (K === 'ring') { g.strokeStyle = p.color; g.lineWidth = max(1, p.r * .16 * (1 - u)); g.beginPath(); g.arc(0, 0, p.r * (.3 + .7 * easeOut(u)), 0, TAU); g.stroke(); }
          else if (K !== 'glow') { let r = p.r, r2 = r; g.fillStyle = K === 'spark' ? '#fffdf0' : p.color; if (K === 'puff') r = r2 = r * (.5 + .6 * easeOut(u)); else g.rotate(K === 'heart' ? sin(p.rot) * .3 : K === 'drop' ? Math.atan2(p.vy, p.vx) + PI / 2 : p.rot); if (K === 'paper') r2 = r * cos(p.t * 6 + p.rot); else if (K === 'petal') r2 = r * .6 * (.55 + .45 * abs(cos(p.t * 4 + p.rot))); else if (K === 'spark') r = r2 = r * (1 - u * .4); else if (K === 'heart') r = r2 = r * .95;
            g.scale(r, r2 || .01); if (K === 'paper') g.fillRect(-1, -.6, 2, 1.2); else g.fill(K === 'star' ? PS : K === 'spark' ? PT : K === 'heart' ? PH : K === 'drop' ? PD : PO); if (K === 'star' || K === 'petal') { g.fillStyle = 'rgba(255,255,255,.4)'; g.scale(.5, .5); g.translate(-.2, -.25); g.fill(K === 'star' ? PS : PO); } }
          g.restore();
        }
      }
      function draw(g, view) {
        if (!wash) { scene(g, view); return; }
        const X = wash.X, R = B.x + B.w, kx = snap.width / B.w, strip = (a, b, al) => { a = max(B.x, Math.round(a)); b = min(R, Math.round(b)); if (b <= a) return; g.globalAlpha = al; g.drawImage(snap, (a - B.x) * kx, 0, (b - a) * kx, snap.height, a, B.y, b - a, B.h); };
        if (!paint && X < R + 40) scene(g, view); if (paint) strip(B.x, R, 1); else { strip(B.x, X - 250, 1); for (let i = 0; i < 12; i++) strip(X - 250 + i * 20, X - 230 + i * 20, 1 - (i + .5) / 12); } g.globalAlpha = 1;
        for (const p of pens.slice().sort((a, b) => a.y - b.y)) pen(g, p); bits(g, spray);
        for (let c = 0; c < 3; c++) for (let i = 0; i < 11; i++) { const u = (i + c * .33) / 10.7, z = lerp(74, 200, u) * (1 + .12 * sin(t * 7 + i * 2.1 + c)), x = X - 128 + c * 66 + sin(t * 5 + i * 1.7 + c * 2) * 26 + u * 40, y = 226 + u * 860; g.globalAlpha = [.9, 1, .7][c]; g.drawImage(poof, x - z, y - z, z * 2, z * 2); } g.globalAlpha = 1; bits(g, deco); snowfall(g);
      }
      function snowfall(g) { // 粉雪（濃さ3段）
        g.fillStyle = '#ffffff'; for (let c = 0; c < 3; c++) { g.globalAlpha = .55 + c * .17; g.beginPath(); for (let i = c; i < flakes.length; i += 3) { const f = flakes[i], z = 1.6 + f[2] * 3.4, y = ((f[1] * 1200 + t * (16 + f[2] * 34)) % 1200) - 80, x = ((f[0] * 1900 + sin(t * .6 + f[2] * 9) * 34 + t * 9 * f[3]) % 1900) - 260; g.moveTo(x + z, y); g.arc(x, y, z, 0, TAU); } g.fill(); } g.globalAlpha = 1;
      }
      function keepDraw(g, q) { if (q.fresh) return; const a = easeBack(q.t / .6) * q.z, w = q.sq.v, b = show ? abs(sin(show.t * 4.76 + q.i)) * 11 * night : 0, dy = KGLOW[q.i]; g.save(); g.translate(q.x, q.y - b); if (show) g.rotate(sin(show.t * 4.76 + q.i) * .07 * night); g.scale(a * (1 + w * .22), a * (1 - w * .3)); g.drawImage(q.im, -75, -158, 150, 180); if (night > .01) { g.globalAlpha = night; g.drawImage(q.nt, -75, -158, 150, 180); g.globalAlpha = 1; } if (dy) glow(g, 0, dy, 74 + sin(t * 3 + q.i) * 5, tone(q.c, .3), .3 + night * .65); g.restore(); }
      function treeStars(g, near) { for (let i = 0; i < grown.length - 8 - (show && show.sparked ? 1 : 0) && i < 6; i++) { const [x, y, z] = TREES[i]; if ((y > 600) !== near) continue; const r = 26 * z * (1 + .08 * sin(t * 2.4 + i * 2)); glow(g, x, y, r * 2.6, '#ffd76a', .35 + night * .6); g.drawImage(gold, x - r, y - r, r * 2, r * 2); } }
      function scene(g, view) {
        g.drawImage(bg, B.x, B.y, B.w, B.h);
        // 朝日のゆらめき
        glow(g, 486, 168, 190 + sin(t * .8) * 14, pal.sun, .28 * (1 - night)); for (let i = 0; i < 3; i++) { const x = ((t * (5 + i * 2) + i * 640 + 200) % 1900) - 260; k.cloud(g, x, 54 + i * 40, .62 + i * .16, mix('#ffffff', pal.sky[2], .1), .86 * (1 - night)); }
        if (night > .01) { g.globalCompositeOperation = 'multiply'; g.fillStyle = mix('#ffffff', DARK, night); g.fillRect(view.x, view.y, view.w, view.h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = night; vig(g, view.x, view.y, view.w, view.h); g.globalAlpha = 1; } sky(g); treeStars(g, false);
        fishes(g); if (night < .98) { g.globalAlpha = .95 * (1 - night); g.drawImage(trail, TR.x, TR.y, TR.w, TR.h); g.globalAlpha = 1; } halo(g); lights(g); for (const f of frosts) frostDraw(g, f); hole(g);
        for (const q of glints) { const a = sin(t * q[3] * 2 + q[2]); if (a > .3) { const r = 11 * a; g.globalAlpha = (a - .3) * (1 - night * .4); g.drawImage(twk, q[0] - r, q[1] - r, r * 2, r * 2); } } g.globalAlpha = 1;
        if (night > .02) for (const h of homes) if (h.lit) { g.save(); g.translate(h.x + cos(h.dl) * 60, h.y + 34); g.scale(1, .62); glow(g, 0, 0, 220, '#ffb35c', .5 * night); g.restore(); } listA.length = listB.length = 0; const add = (y, f, o, late) => (late ? listB : listA).push({ y, f, o });
        for (const h of homes) { const isle = lay.homes[h.i].isle; add(h.y + 40 * h.s, house, h, !isle && h.y > 540); if (!show || show.t < .02) add(lerp(h.wy, h.ay, h.go) + (h.go < .5 ? 60 : 0), dweller, h, (h.go > .5 ? h.ay : h.wy) > 660 && !isle); for (const q of h.gifts) add(q.y, present, q, q.y > 660 && !isle); }
        for (const o of obs) if (o.kind === 'gem') add(o.y, gem, o); else if (o.kind === 'seal') add(o.y, sealDraw, o); if (pile.a > 0) add(pile.y + 8, mound, pile);
        for (const q of keeps) add(q.y, keepDraw, q, true); if (!still && !wash) for (const p of pens) add(p.y, pen, p, p.st === 'line' || p.st === 'hop' || p.st === 'home' && p.back || p.st === 'dance' && !p.on);
        if (show) { const A = show.dance; for (let i = 0; i < A.length; i++) { const d = A[i], e = A[(i + 1) % A.length]; add(d.y, dancer, d, d.u < .4 && d.y0 > 640); add((d.y + e.y) / 2, (q, o) => ribbonLink(q, o[0], o[1]), [d, e]); } }
        const by = (a, b) => a.y - b.y; listA.sort(by); for (const q of listA) q.f(g, q.o); bumpDraw(g, false); if (!still && !wash) bits(g, spray);
        g.globalAlpha = min(1, (1 - night) * 4); if (g.globalAlpha > .01) g.drawImage(front, B.x, NEAR_Y, B.w, 1084 - NEAR_Y); g.globalAlpha = 1; if (night > .01) { g.globalAlpha = night; g.drawImage(frontN, B.x, NEAR_Y, B.w, 1084 - NEAR_Y); g.globalAlpha = 1; } shoreLight(g); bumpDraw(g, true); for (const q of YUKI) yuki(g, q);
        treeStars(g, true); angler(g); depot(g); listB.sort(by); for (const q of listB) q.f(g, q.o);
        floaters(g);
        for (const p of pens) if (p.st === 'hop' && p.t <= .54) { const u = smooth(p.t / .54); parcel(g, k, lerp(906, p.x, u), lerp(956, p.y - p.z * KZ - 44, u) - sin(u * PI) * 90, .98, PI / 2 + u * 5.072, COL[p.box]); }
        for (const q of pops) { const u = clamp(q.t / .44, 0, 1), e = smooth(u), w = q.t > .5 ? (q.t - .5) / .42 : 0, m = pose(q.h); parcel(g, k, lerp(q.x0, m.x, e) + sin(q.t * 60) * w * 3, lerp(q.y0, m.top, e) - sin(u * PI) * 84, (.9 + w * .12) * lerp(1, m.s, e), lerp(q.psi + 3.5, PI / 2 + .35, e), COL[q.col], { wob: sin(q.t * 40) * w }); }
        for (const h of homes) if (h.smoke2) for (const q of h.smoke2) { const u = q.t / 2.6; g.globalAlpha = .5 * (1 - u) * (1 - night * .4); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(q.x + sin(u * 5) * 9, q.y - u * 74, 5 + u * 14, 0, TAU); g.fill(); } g.globalAlpha = 1; if (!still && !wash) { bits(g, deco); snowfall(g); }
        if (night > .02) { const q = g.createLinearGradient(0, 760, 0, 1084); q.addColorStop(0, 'rgba(24,18,92,0)'); q.addColorStop(1, `rgba(24,18,92,${.34 * night})`); g.fillStyle = q; g.fillRect(view.x, 760, view.w, 330); }
      }
      function sealDraw(g, o) { seal(g, k, { x: o.x, y: o.y, s: lerp(.86, 1, clamp((o.y - 400) / 300, 0, 1)), dir: sl.dir, t, wake: sl.wake, roll: sl.roll, joy: sl.joy, toss: sl.toss, clap: show ? .6 : min(1, sl.clap) }); if (show && show.t > 1) { const u = t * 3.1, y = o.y - 108 - abs(sin(u)) * 34, c = tone(COL[show.order[Math.floor(u / PI) % show.order.length]], .3); glow(g, o.x + sl.dir * 62, y, 42, c, .8 * night); k.ball(g, o.x + sl.dir * 62, y, 15 * smooth((show.t - 1) * 3) * night + .01, c); } }
      const lump = api.layer(64, 64, g => { const q = g.createRadialGradient(19, 16, 1, 32, 32, 32); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#f6f7ff'); q.addColorStop(1, 'rgba(196,208,248,.1)'); g.fillStyle = q; g.beginPath(); g.arc(32, 32, 32, 0, TAU); g.fill(); });
      function bumpDraw(g, near) { for (const b of bumps) { if ((b.y > 660) !== near) continue; const u = b.t / .7, s = sin(min(1, u * 1.15) * PI) * b.f; if (s <= 0) continue; for (const [dx, r] of [[-26, 20], [22, 22], [-2, 29]]) { const R = r * (.55 + s * .75), x = b.x + dx, y = b.y - 14 - s * 15; g.globalAlpha = min(1, s * 3); g.drawImage(lump, x - R, y - R, R * 2, R * 2); } g.globalAlpha = 1; } }

      /* ================= 毎コマ ================= */
      let fadeT = 0, noise = 0;
      function update(dt) {
        t += dt; look.t = max(0, (look.t || 0) - dt); if (fin) { const F = fin.h; F[fin.i] = fin.x; F[fin.i + 1] = fin.y; fin.i = (fin.i + 2) % F.length; fin.t += dt; }
        night += (nightTo - night) * min(1, dt * (nightTo ? 2 : 3)); poro.joy = max(0, poro.joy - dt); bear.joy = max(0, bear.joy - dt); spray.update(dt); deco.update(dt); pile.sq.step(dt); pile.a = clamp(pile.a + (show ? -dt * 2 : 0), 0, 1);
        for (const h of homes) h.near = false; for (const p of pens) runPen(p, dt);
        const a = held || active(), tgx = look.t > 0 ? look.x : a ? a.x : LX, tgy = look.t > 0 ? look.y : a ? a.y : LY; if (look.t <= 0 && a) { look.x = lerp(look.x, a.x, .1); look.y = lerp(look.y, a.y, .1); } poro.lx = lerp(poro.lx, clamp((tgx - poro.x) / 260, -1, 1), .12); poro.ly = lerp(poro.ly, clamp((tgy - poro.y) / 260, -1, 1), .12);
        for (const h of homes) { h.call += ((a && a.box === h.col && !h.lit ? 1 : 0) - h.call) * min(1, dt * 4); h.wave += dt * (3 + min(1, h.joy + h.call) * 4); h.knock = max(0, h.knock - dt); h.joy = max(0, h.joy - dt); h.glow = max(0, h.glow - dt); const peek = !h.lit && !h.busy && (h.near || h.knock > 0); if (!h.lit && !h.busy) { h.door.to = peek ? 1 : 0; h.pop.to = peek ? .8 : 0; } h.door.step(dt); h.wob.step(dt); h.pop.step(dt); h.big += ((h.busy || h.joy > .4 ? 1 : 0) - h.big) * min(1, dt * 9); if (h.pop.v < 0) h.pop.v = 0; if (h.hop > 0) { h.hop += dt * 1.3; if (h.hop >= 1) h.hop = 0; } if (h.lit && !h.busy) h.go = min(1, h.go + dt * 1.6); for (const q of h.gifts) { q.t += dt; q.hop = max(0, q.hop - dt * 1.8); }
          if (h.lit) { h.smoke2 = h.smoke2 || []; h.smoke += dt; if (h.smoke > .8) { h.smoke = 0; if (h.smoke2.length < 5) h.smoke2.push({ x: h.x + 34 * h.s, y: h.y - 66 * h.s, t: 0 }); } for (let i = h.smoke2.length - 1; i >= 0; i--) { h.smoke2[i].t += dt; if (h.smoke2[i].t > 2.6) h.smoke2.splice(i, 1); } } }
        for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; if (pops[i].t > .92) pops.splice(i, 1); } for (let i = frosts.length - 1; i >= 0; i--) { frosts[i].t += dt; if (frosts[i].t > frosts[i].life) frosts.splice(i, 1); } for (let i = bumps.length - 1; i >= 0; i--) { bumps[i].t += dt; if (bumps[i].t > .7) bumps.splice(i, 1); } for (const o of obs) if (o.kind === 'gem') { o.ring = max(0, o.ring - dt * 1.1); o.sh = max(0, o.sh - dt * 2); }
        if (sl.wakeT > 0) { sl.wakeT -= dt; if (sl.wakeT <= 0) sl.to = 0; } sl.wake += (sl.to - sl.wake) * min(1, dt * (sl.to ? 14 : 3)); sl.joy = max(0, sl.joy - dt); sl.toss = max(0, sl.toss - dt * 3); sl.clap = max(0, sl.clap - dt); { const u = (t % 13) / 13, r = u > .55 && u < .85 ? sin((u - .55) / .3 * PI) : 0; sl.roll = r * (1 - sl.wake); }
        if (bear.pull > 0) { const q = bear.pull; bear.pull -= dt; if (q > .9 && bear.pull <= .9) { bear.fish = { t: 0, c: COL[(bear.n * 2 + 1) % 5] }; bear.joy = 1.8; sfx.fx('splash', { vol: .6 }); sfx.note('marimba', 4, { vol: .12, delay: .1 }); burst(lay.hole[0], lay.hole[1] - 6, 9, 150, ['drop'], ['#bfeaff', '#8fd4f8', '#ffffff'], 180); } } if (bear.fish) { bear.fish.t += dt; if (bear.fish.t > .8) { bear.fish = null; bear.n = min(3, bear.n + 1); sfx.fx('drop', { vol: .6 }); } }
        if (!show && !(wash && !wash.done) && !pens.some(p => p.box >= 0)) { if (delivered >= 5) { if (pens.some(p => p.fin)) { for (const p of pens) p.fin = false; startShow(); } } else send(); }
        if (show) runShow(dt);
        if (wash) { const w = wash; if (paint) { for (let i = paint.length > 6 ? 1 : 2; i > 0 && paint.length; i--) paint.shift()(); if (!paint.length) paint = null; } else { w.t += dt; const u = min(1, w.t / 1.85); w.X = lerp(2130, -480, u); if (w.X < 300 && !w.done) { w.done = true; } if (u >= 1) wash = null; } }
        for (const q of keeps) { q.sq.step(dt); if (!q.fresh) q.t = min(1, q.t + dt); else if (!paint && (!wash || wash.X < q.x - 60)) { q.fresh = false; q.t = 0; burst(q.x, q.y - 70, 14, 260, ['star', 'heart', 'spark'], [q.c, '#fff3b0', '#ffffff'], 120); [4, 6, 9].forEach((n, i) => sfx.note('bell', n, { vol: .09, delay: i * .1 })); sfx.fx('pop', { deg: 2 }); } }
        fadeT += dt; if (fadeT > 1.2) { fadeT = 0; tg.save(); tg.globalCompositeOperation = 'destination-out'; tg.fillStyle = 'rgba(0,0,0,.012)'; tg.fillRect(0, 0, TR.w, TR.h); tg.restore(); }
        if (++noise % 4 === 0) { const v = a && a.z < 6 ? min(1, (a.speed || 0) / 1300) : 0; skate.set({ vol: show ? .012 : v * .05, f: 900 + v * 1500 }); }
      }

      return {
        update, draw,
        down(p) {
          fin = { x: p.x, y: p.y, vx: 0, vy: 0, h: [p.x, p.y, p.x, p.y, p.x, p.y, p.x, p.y, p.x, p.y], i: 0, go: 0, t: 0, dx: 0, dy: 0, tick: 0 };
          const a = active(); if (!show && a && hyp(p.x - a.x, p.y - (a.y - 24 * a.s)) < 98) { grab(a, p); return; } fin.busy = touchAt(p.x, p.y);
        },
        move(p) {
          if (!fin) return; const dx = p.x - fin.x, dy = p.y - fin.y, d = hyp(dx, dy); fin.go += d; fin.dx = fin.dx * .7 + dx; fin.dy = fin.dy * .7 + dy; fin.x = p.x; fin.y = p.y; fin.vx = p.vx; fin.vy = p.vy;
          if (show) { const R = lay.ring, ux = (p.x - R[0]) / R[2], uy = (p.y - R[1]) / R[3], l = hyp(ux, uy); if (l > .3) { const w = (ux * dy / R[3] - uy * dx / R[2]) / (l * l); show.w = clamp(show.w + w * .5, -3.2, 3.2); show.boost = min(1, show.boost + d / 900); show.ext = min(3, show.ext + d / 1400); } fin.tick += d; if (fin.tick > 110) { fin.tick = 0; if (field(p.x, p.y / KY) < 0) bloom(p.x, p.y); sfx.note('musicbox', 3 + Math.floor(clamp(p.x / W, 0, .99) * 8), { vol: .06 }); } return; }
          if (held) return; const a = active(); if (a) { const l2 = dx * dx + dy * dy, u = l2 ? clamp(((a.x - p.px) * dx + (a.y - 22 - p.py) * dy) / l2, 0, 1) : 0; if (hyp(p.px + dx * u - a.x, p.py + dy * u - (a.y - 22)) < 66) { grab(a, p); fin.go = 60; return; } }
          fin.tick += d; if (fin.tick > 90) { fin.tick = 0; if (field(p.x, p.y / KY) < 0) { frost(p.x, p.y, range(48, 72), '#ffffff', 8); sfx.note('musicbox', Math.floor(clamp((p.x - 180) / 1000, 0, .99) * 9), { vol: .06 }); } else { puff(p.x, p.y, 6, 130); sfx.fx('rub', { vol: .4 }); } } else if (rand() < .4) spray.add({ x: p.x, y: p.y, vx: range(-40, 40), vy: range(-70, -10), g: 260, r: range(3, 6), life: .5, kind: 'puff', color: '#ffffff' });
        },
        up(p) { if (!fin) return; fin.x = p.x; fin.y = p.y; if (held) { const h = held; held = null; if (h.st === 'ice') release(h); } else if (!show && (fin.go > 60 || !fin.busy)) call(p.x, p.y); fin = null; },
        hint() {
          if (show) { if (show.t > 3.2 && show.t < SHOW + show.ext - 1.4) { const P = []; for (let i = 0; i <= 6; i++) { const q = ringAt(.35 + i * .3, 1.02); P.push([q[0], q[1]]); } return { path: P, ms: 900 }; } return null; }
          const a = active(); if (!a || held || (a.speed || 0) > 130 || a.z > 2) return null;
          const order = homes.filter(h => !h.lit && !h.busy).sort((p, q) => (q.col === a.box) - (p.col === a.box)); if (!order.length) return null; const sx = a.x, sy = a.y - 22 * a.s; let best = null;
          const tryDir = (dx, dy, len, sp) => foresee(a.X + dx * (len - 45), (a.y + dy * (len - 45)) / KY, dx, dy, sp);
          for (const [h, any] of [[order[0], false], ...order.map(h => [h, true])]) { const ex = h.SX - a.x, ey = h.SY * KY - a.y, l = hyp(ex, ey) || 1, len = clamp(l * .5, 120, 215), a0 = Math.atan2(ey, ex); for (const sp of [620, 900]) { for (const o of [0, .1, -.1, .22, -.22, .4, -.4]) { const dx = cos(a0 + o), dy = sin(a0 + o); if (field(a.x + dx * len, (a.y + dy * len) / KY) > -.06) continue; const to = tryDir(dx, dy, len, sp); if (any ? to >= 0 : to === h.i) { best = [dx, dy, len, sp]; break; } } if (best) break; } if (best) break; }
          if (!best) for (let i = 0; i < 36 && !best; i++) { const q = i * 2.4, dx = cos(q), dy = sin(q); if (field(a.x + dx * 150, (a.y + dy * 150) / KY) < -.06 && tryDir(dx, dy, 150, 900) >= 0) best = [dx, dy, 150, 900]; }
          if (!best) { const h = order[0], ex = CX - a.x, ey = CY - a.y, l = hyp(ex, ey) || 1; best = l > 60 ? [ex / l, ey / l, 150, 700] : [cos(h.i), -abs(sin(h.i + .5)), 150, 700]; }
          return { path: [[sx, sy], [clamp(sx + best[0] * best[2], 20, W - 20), clamp(sy + best[1] * best[2], 160, H - 20)]], ms: Math.round(best[2] / best[3] * 1000) };
        },
        state() { const a = active() || pens.find(p => p.st !== 'line') || pens[0]; return { round, delivered, lit: homes.map(h => h.lit ? h.cc : -1), gifts: homes.map(h => h.gifts.length), x: Math.round(a.x), y: Math.round(a.y), st: a.st, box: a.box, snowy: +a.snowy.toFixed(1), held: !!held, show: show ? +show.t.toFixed(1) : -1, sparks, bear: bear.n, seal: +sl.wake.toFixed(2), roll: +sl.roll.toFixed(2), frost: frosts.length, tries, keep: keeps.length, t: +t.toFixed(2) }; },
        dispose() { skate.stop(); },
      };
    },

    /* ---- おうちの小窓: 小包を背負って、おなかですべる ---- */
    thumb(g, t, k) {
      const q = g.createLinearGradient(0, 0, 0, 210); q.addColorStop(0, '#b9a4ee'); q.addColorStop(.3, '#ffc2cf'); q.addColorStop(.42, '#ffe9cf'); q.addColorStop(.43, '#c9eefa'); q.addColorStop(1, '#4fb0e2'); g.fillStyle = q; g.fillRect(0, 0, 300, 210);
      for (const [x, w, h] of [[34, 150, 52], [150, 170, 40], [262, 160, 58]]) { g.fillStyle = '#fff6f4'; g.beginPath(); g.moveTo(x - w / 2, 90); g.lineTo(x, 90 - h); g.lineTo(x + w * .06, 90); g.fill(); g.fillStyle = '#b3b2ee'; g.beginPath(); g.moveTo(x, 90 - h); g.lineTo(x + w / 2, 90); g.lineTo(x + w * .06, 90); g.fill(); }
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 82); g.quadraticCurveTo(80, 72, 160, 84); g.quadraticCurveTo(240, 94, 300, 80); g.lineTo(300, 98); g.quadraticCurveTo(150, 108, 0, 100); g.fill();
      const u = (t * .5) % 1; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3.5; for (const d of [0, 1, 2]) { const v = (u + d * .33) % 1; g.globalAlpha = 1 - v * .7; g.beginPath(); g.moveTo(300 - v * 420, 130 + d * 32); g.lineTo(356 - v * 420, 124 + d * 32); g.stroke(); } g.globalAlpha = 1;
      const b = Math.sin(t * 3.2) * 3; k.shadow(g, 146, 178, 104, 26, .4, '#1c4c9e'); slider(g, k, { x: 138, y: 172 + b * .4, s: 1.72, psi: .42 + Math.sin(t * 1.6) * .12, face: 1.16 + Math.sin(t * 1.1) * .14, joy: Math.sin(t * .9) > .2 ? 1 : 0, sweep: .5, flap: Math.sin(t * 6) * .4, col: '#f0566f', box: '#f0566f', tx: Math.sin(t * 3.2) * 3, kick: Math.sin(t * 8) });
      g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const v = (t * .9 + i * .27) % 1; g.globalAlpha = 1 - v; g.beginPath(); g.arc(52 - v * 60, 172 - v * 26 + i * 5, 4 + v * 9, 0, 7); g.fill(); } g.globalAlpha = 1;
    },
    /* ---- おみやげ: リボンのかかった小包 ---- */
    gift(g, t, k) { const j = Math.max(0, Math.sin(t * 2)) * 3; parcel(g, k, 0, -19 - j * .4, 1.42, Math.PI / 2 + .5 + Math.sin(t * .8) * .12, '#f0566f', { wob: Math.sin(t * 3) * .5, tx: Math.sin(t * 2) * 1.5 }); },
  });
})();
