/* 部屋03 おりがみが動物になる
   紙 = 多角形の重なり。折る = 折り線で切って裏返し、積み直す。折っている途中は、紙の角が指の真下に来るように円柱へ巻きつけて描く。 */
(() => {
  const TAU = Math.PI * 2, PI = Math.PI, A = 250, SH = A * Math.SQRT2, R2 = Math.SQRT1_2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot;

  /* ================= 折りの芯 ================= */
  // m は「紙の上の座標 q（0〜SH の正方形）→ 机の上の座標 p」。折っても q は変わらず m だけが裏返る
  const M0 = [R2, R2, -R2, R2, 0, -A];
  const ap = (m, q) => [m[0] * q[0] + m[2] * q[1] + m[4], m[1] * q[0] + m[3] * q[1] + m[5]];
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const inv = m => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
  const reflM = (n, s) => [1 - 2 * n[0] * n[0], -2 * n[0] * n[1], -2 * n[0] * n[1], 1 - 2 * n[1] * n[1], 2 * s * n[0], 2 * s * n[1]];
  const mk = (q, m, up, gen, cr) => ({ q, m, up, gen, cr, p: q.map(v => ap(m, v)) });
  const sheet0 = () => [mk([[0, 0], [SH, 0], [SH, SH], [0, SH]], M0, 0, 0, null)];
  function clipF(f, n, s, keep) { // keep=1: n·p ≥ s の側を残す
    const q = [], P = f.p, Q = f.q, N = P.length; let cut = false;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, a = (P[i][0] * n[0] + P[i][1] * n[1] - s) * keep, b = (P[j][0] * n[0] + P[j][1] * n[1] - s) * keep;
      if (a >= -1e-6) q.push(Q[i]); else cut = true;
      if ((a > 1e-6 && b < -1e-6) || (a < -1e-6 && b > 1e-6)) { const t = a / (a - b); q.push([Q[i][0] + (Q[j][0] - Q[i][0]) * t, Q[i][1] + (Q[j][1] - Q[i][1]) * t]); }
    }
    return !cut ? f : q.length > 2 ? mk(q, f.m, f.up, f.gen, f.cr) : null;
  }
  const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length; a += p[i][0] * p[j][1] - p[j][0] * p[i][1]; } return Math.abs(a) / 2; };
  const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const topAt = (fs, c) => { for (let i = fs.length - 1; i >= 0; i--) if (fs[i].p.some(v => hyp(v[0] - c[0], v[1] - c[1]) < 1.5)) return i; return fs.length - 1; };
  // どの紙が動くか: 省略=全部 / 'top'=その角のいちばん上の1枚 / 関数=条件
  const picker = (fs, h) => { if (!h.sel) return () => true; if (h.sel === 'top') { const k = fs[topAt(fs, h.from)]; return f => f === k; } return h.sel; };
  function fold(fs, h, gen) {
    const d = [h.from[0] - h.to[0], h.from[1] - h.to[1]], L = hyp(d[0], d[1]), n = [d[0] / L, d[1] / L], s = ((h.from[0] + h.to[0]) * n[0] + (h.from[1] + h.to[1]) * n[1]) / 2, r = reflM(n, s), stay = [], mv = [], sel = picker(fs, h);
    for (const f of fs) {
      if (!sel(f)) { stay.push(f); continue; }
      const a = clipF(f, n, s, -1), b = clipF(f, n, s, 1);
      if (a && area(a.p) > 4) stay.push(a);
      if (b && area(b.p) > 4) { const i = inv(f.m), t = [-n[1] * 100, n[0] * 100], c = [n[0] * s, n[1] * s]; mv.push(mk(b.q, mul(r, b.m), b.up ? 0 : 1, gen, [ap(i, c), ap(i, [c[0] + t[0], c[1] + t[1]])])); }
    }
    mv.reverse(); if (h.under) { const k = stay.findIndex(f => f.gen === h.under); if (k >= 0) return stay.slice(0, k).concat(mv, stay.slice(k)); } // 顔の紙の下へすべりこませる
    return stay.concat(mv);
  }
  const turn = (fs, a) => { const r = [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]; return fs.map(f => mk(f.q, mul(r, f.m), f.up, f.gen, f.cr)); };
  const bbox = fs => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const f of fs) for (const p of f.p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };

  /* ================= 折り方 ================= 長さは半対角=1 で書き、px に直す */
  const pt = (x, y) => [x * A, y * A], rad = d => d * PI / 180;
  const at = (px, py, len, deg, sx) => pt(px + sx * len * Math.cos(rad(deg)), py - len * Math.sin(rad(deg))); // 軸から長さ len、水平から deg 上へ
  const two = (px, py, len, deg) => [{ from: pt(-1, 0), to: at(-px, py, len, deg, -1) }, { from: pt(1, 0), to: at(px, py, len, deg, 1) }];
  const K1 = Math.SQRT2 - 1, NK = at(-.05, 0, 1.05, 76, 1);
  const COR = { N: pt(0, -1), E: pt(1, 0), S: pt(0, 1), W: pt(-1, 0) };
  // first: 角と、遠く(1)か まんなか(0)か → それだけで動物が決まる。steps: まとまりの中はどの順でもよい
  const REC = {
    dog: { c: 'N', far: 1, rot: 0, steps: [[...two(.42, 0, .58, -74), { from: pt(0, 1), to: pt(0, .46), sel: 'top' }]] },
    butterfly: { c: 'N', far: 0, rot: 0, steps: [[{ from: pt(-1, 0), to: pt(1, 0) }], [{ from: pt(0, 1), to: pt(.78, .42) }]] },
    cat: { c: 'S', far: 1, rot: 0, steps: [[{ from: pt(0, -1), to: pt(0, -.3), sel: f => f.gen <= 1, alt: pt(0, .5), other: 'bunny' }, ...two(.2, 0, .8, 70)]] },
    bunny: { c: 'S', far: 1, rot: 0, steps: [[{ from: pt(0, -1), to: pt(0, .5) }], two(.05, 0, .95, 76).map(h => ({ ...h, sel: f => f.gen !== 2, under: 2 }))] }, // ねこと同じ三角から、上の角をずっと下まで折ると うさぎ
    bear: { c: 'S', far: 0, rot: 0, steps: [[{ from: pt(0, -1), to: pt(0, .74) }], two(.2, .5, .943, 82)] },
    whale: { c: 'W', far: 1, rot: -90, steps: [[{ from: pt(0, -1), to: pt(K1, 0) }], [{ from: pt(1, 0), to: pt(.62, -.16) }, { from: pt(-1, 0), to: at(-.5, 0, .5, 66, -1) }]] },
    frog: { c: 'W', far: 0, rot: -90, steps: [[{ from: pt(0, -1), to: pt(0, .8) }], two(.5, .5, .7071, 82)] },
    swan: { c: 'E', far: 1, rot: 90, steps: [[{ from: pt(0, -1), to: pt(-K1, 0) }], [{ from: pt(1, 0), to: NK }], [{ from: NK, to: [NK[0] + .27 * A, NK[1] + .25 * A], sel: f => f.gen === 3 }]] },
    fox: { c: 'E', far: 0, rot: 90, steps: [[{ from: pt(0, -1), to: pt(0, .3) }], two(0, .5, 1.118, 64)] },
  };
  const KINDS = Object.keys(REC), ORDER = ['dog', 'bear', 'whale', 'cat', 'fox', 'butterfly', 'bunny', 'swan', 'frog'];
  const kindOf = (c, far) => KINDS.find(k => REC[k].c === c && REC[k].far === far);
  function finished(kind) { const r = REC[kind]; let g = 1, fs = fold(sheet0(), { from: COR[r.c], to: r.far ? pt(-COR[r.c][0] / A, -COR[r.c][1] / A) : [0, 0] }, g++); if (r.rot) fs = turn(fs, rad(r.rot)); for (const st of r.steps) for (const h of st) fs = fold(fs, h, g++); return fs; }

  /* ================= 千代紙 ================= */
  const PAPERS = [
    { k: 'sakura', a: '#f0618f', b: '#ffd9e4', c: '#ffe08a', back: '#fff0ee' },
    { k: 'seigaiha', a: '#3b86d6', b: '#bfe2ff', c: '#ffffff', back: '#edf6ff' },
    { k: 'dots', a: '#f6b52e', b: '#fff3cf', c: '#f07f3c', back: '#fff8e2' },
    { k: 'asanoha', a: '#35a985', b: '#c9f3dc', c: '#ffffff', back: '#eefaf0' },
    { k: 'yabane', a: '#e5504f', b: '#ffd2c4', c: '#fff4e6', back: '#fff1ea' },
    { k: 'shippo', a: '#8e68cf', b: '#dccbf8', c: '#ffe2f0', back: '#f6f0ff' },
    { k: 'ichimatsu', a: '#f58a3c', b: '#ffc983', c: '#fff3dc', back: '#fff5e6' },
    { k: 'kikko', a: '#1fa7b5', b: '#b9f0ee', c: '#ffffff', back: '#ebfafa' },
    { k: 'uroko', a: '#e25fa6', b: '#ffbfe0', c: '#fff0f8', back: '#fff0f8' },
    { k: 'ume', a: '#57a8e8', b: '#ffffff', c: '#ff7f9f', back: '#eff8ff' },
  ];
  function pattern(g, P, n) { // 中心 (0,0)、±n を埋める
    const { a, b, c } = P; g.fillStyle = a; g.fillRect(-n, -n, n * 2, n * 2); g.lineCap = g.lineJoin = 'round';
    const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
    switch (P.k) {
      case 'seigaiha': { const r = 27; let k = 0; for (let y = -n - r; y < n + r * 2; y += r / 2, k++) for (let x = -n - r + (k % 2) * r; x < n + r; x += r * 2) { g.fillStyle = a; circ(x, y, r); g.fill(); g.strokeStyle = b; for (const [q, w] of [[.94, 2.2], [.68, 3], [.42, 3]]) { g.lineWidth = w; circ(x, y, r * q); g.stroke(); } g.fillStyle = c; circ(x, y, r * .14); g.fill(); } break; }
      case 'dots': { let k = 0; for (let y = -n; y < n + 20; y += 21, k++) for (let x = -n + (k % 2) * 21; x < n + 20; x += 42) { g.fillStyle = (k + Math.round(x / 42)) % 3 ? b : c; circ(x, y, 8.4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; circ(x - 2.4, y - 2.6, 2.6); g.fill(); } break; }
      case 'asanoha': { const s = 46, h = s * .866; g.strokeStyle = b; g.lineWidth = 2.2; for (let j = Math.floor(-n / h) - 1; j * h < n + h; j++) for (let i = Math.floor(-n / s) - 1; i * s < n + s; i++) { const x = i * s + (j & 1 ? s / 2 : 0), y = j * h; for (const T of [[[x, y], [x + s, y], [x + s / 2, y + h]], [[x + s, y], [x + s * 1.5, y + h], [x + s / 2, y + h]]]) { const m = [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3]; g.globalAlpha = .8; g.beginPath(); g.moveTo(...T[0]); g.lineTo(...T[1]); g.lineTo(...T[2]); g.closePath(); for (const v of T) { g.moveTo(...v); g.lineTo(...m); } g.stroke(); } } g.globalAlpha = 1; break; }
      case 'yabane': { const w = 30, h = 52; let i = 0; for (let x = -n - w; x < n + w; x += w * 2, i++) for (let y = -n - h * 2, j = 0; y < n + h; y += h, j++) { const q = (j + i) % 2; for (const d of [0, 1]) { g.fillStyle = q ? b : a; const x0 = x + d * w, y0 = y + (d ? 22 : 0), y1 = y + (d ? 0 : 22); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + w, y1); g.lineTo(x0 + w, y1 + h); g.lineTo(x0, y0 + h); g.closePath(); g.fill(); } } g.strokeStyle = c; g.lineWidth = 2.4; for (let x = -n - w; x < n + w; x += w * 2) { g.beginPath(); g.moveTo(x + w, -n); g.lineTo(x + w, n); g.stroke(); } g.globalAlpha = .45; g.lineWidth = 1.2; for (let x = -n - w; x < n + w; x += w * 2) { g.beginPath(); g.moveTo(x, -n); g.lineTo(x, n); g.stroke(); } g.globalAlpha = 1; break; }
      case 'shippo': { const r = 26; g.strokeStyle = b; g.lineWidth = 3.4; for (let j = Math.floor(-n / r) - 1; j * r < n + r; j++) for (let i = Math.floor(-n / r) - 1; i * r < n + r; i++) if (!((i + j) & 1)) { circ(i * r, j * r, r); g.stroke(); } else { g.fillStyle = c; g.beginPath(); g.moveTo(i * r, j * r - 5); g.lineTo(i * r + 5, j * r); g.lineTo(i * r, j * r + 5); g.lineTo(i * r - 5, j * r); g.fill(); } break; }
      case 'ichimatsu': { const s = 29; for (let j = -8; j < 9; j++) for (let i = -8; i < 9; i++) if ((i + j) & 1) { g.fillStyle = b; g.fillRect(i * s, j * s, s, s); } else if (!((i - j) % 4) && !(j & 1)) { g.fillStyle = c; circ(i * s + s / 2, j * s + s / 2, 5); g.fill(); } break; }
      case 'kikko': { const s = 25, h = s * 1.732; g.strokeStyle = b; for (let j = Math.floor(-n / (h / 2)) - 1; j * h / 2 < n + h; j++) for (let i = Math.floor(-n / (s * 3)) - 1; i * s * 3 < n + s * 3; i++) { const x = i * s * 3 + (j & 1 ? s * 1.5 : 0), y = j * h / 2; for (const [q, w] of [[1, 3.2], [.6, 2]]) { g.lineWidth = w; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * PI / 3) * s * q, y + Math.sin(k * PI / 3) * s * q); g.closePath(); g.stroke(); } g.fillStyle = c; circ(x, y, 4); g.fill(); } break; }
      case 'uroko': { const s = 38, h = 33; for (let j = -9; j < 9; j++) for (let i = -9; i < 9; i++) { const x = i * s + (j & 1 ? s / 2 : 0), y = j * h; g.fillStyle = (i + j) % 3 ? b : c; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + s / 2, y); g.lineTo(x + s, y + h); g.fill(); } break; }
      case 'ume': { g.fillStyle = 'rgba(255,255,255,.2)'; for (let x = -n; x < n; x += 30) g.fillRect(x, -n, 11, n * 2); let k = 0; for (let y = -n; y < n + 30; y += 45, k++) for (let x = -n + (k % 2) * 34; x < n + 40; x += 68) { const q = (k * 2 + Math.round(x / 34)) % 3; g.fillStyle = q ? b : c; for (let i = 0; i < 5; i++) { circ(x + Math.cos(i * TAU / 5 - 1.57) * 9, y + Math.sin(i * TAU / 5 - 1.57) * 9, 7.4); g.fill(); } g.fillStyle = q ? '#ffc94d' : '#fff3c4'; circ(x, y, 5); g.fill(); } break; }
      default: { let k = 0; const petal = (x, y, r, q) => { for (let i = 0; i < 5; i++) { g.save(); g.translate(x, y); g.rotate(q + i * TAU / 5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .62, -r * .35, -r * .5, -r, -r * .13, -r); g.lineTo(0, -r * .8); g.lineTo(r * .13, -r); g.bezierCurveTo(r * .5, -r, r * .62, -r * .35, 0, 0); g.fill(); g.restore(); } }; for (let y = -n; y < n + 30; y += 42, k++) for (let x = -n + (k % 2) * 36 + (k % 3) * 9; x < n + 40; x += 72) { const j = Math.round((x + n) / 72), r = [23, 16, 19][(j + k) % 3]; g.fillStyle = (j + k) % 4 === 1 ? '#ffffff' : b; petal(x, y, r, j * 1.3 + k); g.fillStyle = a; circ(x, y, 3.6); g.fill(); g.fillStyle = c; circ(x, y, 2.4); g.fill(); circ(x + 34, y + 8, 3); g.fill(); } }
    }
  }

  /* ================= 動物の体（足もと原点・右向き・頭は折った紙そのもの）================= */
  // body/tail の面: [点, 明るさ(-1..1), 0=おもて 1=うら, 模様の向き]
  const LEG = [[[[-132, -150], [-26, -150], [-14, -78], [-84, 0], [-146, 0]], .06, 0, .3], [[[-26, -150], [84, -150], [106, 0], [46, 0], [-14, -78]], -.1, 0, -.5], [[[-132, -150], [84, -150], [66, -122], [-128, -122]], .3, 0, 0]];
  const FIG = {
    dog: { type: 'walk', h: [64, -212, .66], hc: pt(0, .42), foot: .42, body: LEG, tail: { x: -122, y: -138, f: [[[[8, 14], [-14, -22], [-66, -76], [-46, -14]], .12, 0, .8], [[[8, 14], [-46, -14], [-66, -76], [-30, 22]], -.22, 0, .8]] }, eyes: [[-.235, .24], [.235, .24]], e: 23, nose: [0, .6, 21], mouth: [0, .7, 15], cheek: [[-.42, .37], [.42, .37]] },
    cat: { type: 'walk', h: [66, -196, .68], hc: pt(0, -.36), foot: .36, body: LEG, tail: { x: -126, y: -140, f: [[[[10, 12], [-16, 2], [-50, -34], [-30, -46]], .05, 0, .3], [[[-30, -46], [-50, -34], [-60, -92], [-36, -88]], .2, 0, 1.2], [[[-36, -88], [-60, -92], [-28, -132], [-10, -112]], -.12, 0, 2]] }, eyes: [[-.19, -.24], [.19, -.24]], e: 22, nose: [0, -.115, 11, '#ff8fa3'], mouth: [0, -.075, 11], cheek: [[-.3, -.1], [.3, -.1]], whisk: 1 },
    fox: { type: 'walk', h: [66, -204, .62], hc: pt(0, .0), foot: .5, body: LEG, tail: { x: -118, y: -118, f: [[[[12, 16], [-6, -22], [-92, -62], [-104, 2]], .1, 0, .5], [[[12, 16], [-104, 2], [-40, 34]], -.16, 0, .5], [[[-92, -62], [-104, 2], [-160, -54]], .2, 1, 0]] }, eyes: [[-.27, .02], [.27, .02]], e: 22, nose: [0, .43, 17], mouth: null, cheek: [[-.4, .12], [.4, .12]], over: [[[[0, .5], [-.33, .16], [0, .2]], .35, 1, 0], [[[0, .5], [.33, .16], [0, .2]], .1, 1, 0]] },
    bunny: { type: 'hop', h: [0, -150, .66], hc: pt(0, -.2), foot: .6, body: [[[[56, -44], [84, -66], [112, -44], [100, -14], [66, -14]], .5, 1, 0], [[[-70, -34], [-40, -132], [0, -138], [0, 0], [-54, 0]], .1, 0, .4], [[[70, -34], [40, -132], [0, -138], [0, 0], [54, 0]], -.12, 0, -.4], [[[0, -104], [-30, -52], [0, -12], [30, -52]], .3, 1, 0], [[[-68, 0], [-56, -26], [-12, -22], [-8, 0]], .2, 0, 1], [[[68, 0], [56, -26], [12, -22], [8, 0]], .02, 0, 1]], eyes: [[-.23, -.02], [.23, -.02]], e: 25, nose: [0, .16, 13, '#ff7f96'], mouth: [0, .215, 13], cheek: [[-.35, .12], [.35, .12]], over: [[[[-.3, -.78], [-.355, -.6], [-.315, -.3], [-.19, -.3]], .1, 1, 0, '#ffb3c4'], [[[.3, -.78], [.355, -.6], [.315, -.3], [.19, -.3]], 0, 1, 0, '#ffb3c4']] },
    bear: { type: 'walk', h: [0, -178, .74], hc: pt(0, .1), foot: .6, body: [[[[-84, -44], [-50, -140], [0, -140], [0, 0], [-62, 0]], .1, 0, .4], [[[84, -44], [50, -140], [0, -140], [0, 0], [62, 0]], -.12, 0, -.4], [[[0, -116], [-38, -56], [0, -10], [38, -56]], .3, 1, 0], [[[-76, 0], [-62, -30], [-12, -24], [-8, 0]], .22, 0, 1], [[[76, 0], [62, -30], [12, -24], [8, 0]], .02, 0, 1], [[[-52, -118], [-104, -62], [-84, -44], [-44, -84]], .2, 0, 2], [[[52, -118], [104, -62], [84, -44], [44, -84]], -.05, 0, 2]], eyes: [[-.2, .1], [.2, .1]], e: 22, nose: [0, .285, 17], mouth: [0, .35, 13], cheek: [[-.33, .24], [.33, .24]], over: [[[[-.15, .3], [-.08, .2], [.08, .2], [.15, .3], [.1, .45], [-.1, .45]], .3, 1, 0], [[[-.36, -.32], [-.47, -.2], [-.42, -.06], [-.31, -.1]], .2, 1, 0], [[[.36, -.32], [.47, -.2], [.42, -.06], [.31, -.1]], .1, 1, 0]] },
    frog: { type: 'hop', h: [0, -112, .66], hc: pt(0, .18), foot: .6, body: [[[[-52, -16], [-104, -84], [-156, -30], [-120, 0], [-40, 0]], .1, 0, .7], [[[52, -16], [104, -84], [156, -30], [120, 0], [40, 0]], -.16, 0, -.7], [[[-64, -82], [0, -90], [0, 0], [-54, 0]], .1, 0, .2], [[[64, -82], [0, -90], [0, 0], [54, 0]], -.08, 0, -.2], [[[-34, -84], [34, -84], [40, -8], [-40, -8]], .2, 1, 0], [[[-70, 0], [-48, -40], [-26, 0]], .2, 0, 1], [[[70, 0], [48, -40], [26, 0]], 0, 0, 1]], eyes: [[-.6, -.16], [.6, -.16]], e: 27, ball: 1, mouth: [0, .22, 44], cheek: [[-.5, .16], [.5, .16]], nose: null },
    whale: { type: 'swim', h: [0, -62, .92], hc: pt(.02, -.27), foot: .2, eyes: [[.52, -.25]], e: 19, cheek: [[.44, -.13]], mouth: [.66, -.115, 15], nose: null, over: [[[[-.5, 0], [-.42, -.075], [.42, -.085], [.6, 0]], .35, 1, 0], [[[-.7, -.4], [-.74, -.5], [-.93, -.56], [-.88, -.42]], .15, 0, 1], [[[-.7, -.4], [-.67, -.5], [-.5, -.62], [-.52, -.46]], .02, 0, 2]], tail: { x: 10, y: -30, f: [[[[-26, -14], [30, -12], [-34, 50], [-66, 34]], .25, 0, .9]] } },
    swan: { type: 'swim', h: [0, -96, .92], hc: pt(-.13, -.4), foot: .2, eyes: [[.325, -.775]], e: 10.5, cheek: null, mouth: null, nose: null, tail: { x: 22, y: -88, f: [[[[14, 26], [18, -26], [-96, -58], [-62, -8]], .22, 0, .5], [[[14, 26], [-62, -8], [-104, -10], [-54, 34]], .05, 1, .5]] } },
    butterfly: { type: 'fly', h: [0, 0, .62], hc: pt(0, 0), foot: 0, eyes: [], tail: null },
  };

  TOYBOX.room({
    id: '03', slug: 'origami', accent: '#f07fa5',
    create(api) {
      const { W, H, BLEED, smooth, easeOut, easeBack, mix, alpha, tone } = api, sfx = api.sfx;
      const CX = 683, CY = 742, GY = 468; // 紙を置く所 / 庭の手前のふち
      sfx.ambience('birds', .6);

      /* ---------- 紙の絵（使うときに焼いて取っておく） ---------- */
      const FK = 1.4, BK = 1, ink = PAPERS.map(() => null);
      function paper(i) {
        if (ink[i]) return ink[i]; const P = PAPERS[i];
        const f = api.layer(SH, SH, g => { g.save(); g.translate(SH / 2, SH / 2); g.rotate(-PI / 4); pattern(g, P, 252); g.restore(); api.texture(g, 'paper', 0, 0, SH, SH, .9); }, FK);
        const b = api.layer(SH, SH, g => { g.fillStyle = P.back; g.fillRect(0, 0, SH, SH); g.globalAlpha = .1; g.drawImage(f, 0, 0, SH, SH); g.globalAlpha = 1; api.texture(g, 'paper', 0, 0, SH, SH, .8); }, BK);
        return ink[i] = { f, b, P };
      }
      const poly = (g, p) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); };
      function skin(g, q, M, img, k) { // 紙の q の部分を M で貼る（clip 済みの所へ）
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of q) { if (v[0] < x0) x0 = v[0]; if (v[0] > x1) x1 = v[0]; if (v[1] < y0) y0 = v[1]; if (v[1] > y1) y1 = v[1]; }
        x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(SH, x1 + 2); y1 = Math.min(SH, y1 + 2); if (x1 - x0 < .5 || y1 - y0 < .5) return;
        g.transform(M[0], M[1], M[2], M[3], M[4], M[5]); g.drawImage(img, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, x0, y0, x1 - x0, y1 - y0);
      }
      const side = (g, ip, q, M, front) => skin(g, q, M, front ? ip.f : ip.b, front ? FK : BK);
      // 凸多角形を外へ d だけ広げた道（影のぼかしを、広さの違う塗りを重ねて作る）
      function grow(g, p, d) {
        const N = p.length; let ar = 0; for (let i = 0; i < N; i++) { const j = (i + 1) % N; ar += p[i][0] * p[j][1] - p[j][0] * p[i][1]; } const sg = ar > 0 ? 1 : -1; g.beginPath();
        for (let i = 0; i < N; i++) { const a = p[(i + N - 1) % N], b = p[i], c = p[(i + 1) % N]; let x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1]; const l1 = hyp(x1, y1) || 1, l2 = hyp(x2, y2) || 1; x1 /= l1; y1 /= l1; x2 /= l2; y2 /= l2; g.lineTo(b[0] + y1 * sg * d + x1 * d * .4, b[1] - x1 * sg * d + y1 * d * .4); g.lineTo(b[0] + y2 * sg * d - x2 * d * .4, b[1] - x2 * sg * d - y2 * d * .4); }
        g.closePath();
      }
      function softShadow(g, p, dx, dy, blur, a, n = 3) { g.save(); g.translate(dx, dy); g.fillStyle = `rgba(92,38,66,${a})`; for (let i = 0; i < n; i++) { grow(g, p, blur * (1 - i * 2 / (n - 1)) * .8); g.fill(); } g.restore(); }
      function facet(g, f, ip, sh) {
        if (sh !== 0) softShadow(g, f.p, 2, f.gen ? 3 : 7, f.gen ? 4 : 9, f.gen ? .1 : .075);
        g.save(); poly(g, f.p); g.clip(); side(g, ip, f.q, f.m, f.up); g.restore();
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of f.p) { if (v[0] < x0) x0 = v[0]; if (v[0] > x1) x1 = v[0]; if (v[1] < y0) y0 = v[1]; if (v[1] > y1) y1 = v[1]; }
        let gr;
        if (f.cr) { // 折り目のきわは暗く、先へ行くほど明るい
          const a = ap(f.m, f.cr[0]), b = ap(f.m, f.cr[1]); let n = [-(b[1] - a[1]) / 100, (b[0] - a[0]) / 100]; const cx = (x0 + x1) / 2 - a[0], cy = (y0 + y1) / 2 - a[1]; if (n[0] * cx + n[1] * cy < 0) n = [-n[0], -n[1]];
          const lit = clamp((-n[0] * .5 - n[1] * .7), -1, 1); gr = g.createLinearGradient(a[0], a[1], a[0] + n[0] * 170, a[1] + n[1] * 170); gr.addColorStop(0, `rgba(84,24,70,${.3 - lit * .1})`); gr.addColorStop(.09, `rgba(84,24,70,${.1 - lit * .05})`); gr.addColorStop(.4, `rgba(255,250,235,${.1 + lit * .1})`); gr.addColorStop(1, `rgba(255,250,235,${.2 + lit * .12})`);
        } else { gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,252,240,.2)'); gr.addColorStop(.55, 'rgba(255,252,240,0)'); gr.addColorStop(1, 'rgba(110,40,80,.13)'); }
        poly(g, f.p); g.fillStyle = gr; g.fill();
        gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.5, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(90,30,70,.3)'); g.strokeStyle = gr; g.lineWidth = 1.6; g.stroke();
      }
      /* 角をつまんでめくる絵。C=もとの角 Q=今の角。円柱（半径 r）に巻いてから裏返す */
      const LX = -.42, LY = -.56, LZ = .71, TILT = .55;
      function curlSet(c) { // c:{C,Q,sel,flat} → 折り線
        let dx = c.C[0] - c.Q[0], dy = c.C[1] - c.Q[1]; let D = hyp(dx, dy); if (D < 3) return false;
        const r = Math.max(1.2, Math.min(25, D / (PI * 2.1)) * (c.flat === undefined ? 1 : c.flat)); dy -= TILT * 2 * r * .6; D = Math.max(3, hyp(dx, dy));
        c.n = [dx / D, dy / D]; c.r = r; const sc = c.C[0] * c.n[0] + c.C[1] * c.n[1]; c.s0 = sc - (D + PI * r) / 2; return true;
      }
      function bandM(c, a, Pa, e) { const n = c.n, ex = e[0] - n[0], ey = e[1] - n[1]; return [1 + ex * n[0], ey * n[0], ex * n[1], 1 + ey * n[1], Pa[0] - e[0] * a, Pa[1] - e[1] * a]; }
      function drawCurl(g, fs, c, ip) {
        const { n, r, s0 } = c, end = s0 + PI * r, on = fs.filter(c.sel), lift = [0, -TILT * 2 * r];
        const flap = []; for (const f of on) { const q = clipF(f, n, end, 1); if (q) flap.push(q); }
        const B = bandM(c, end, [n[0] * s0 + lift[0], n[1] * s0 + lift[1]], [-n[0], -n[1]]);
        for (const f of flap) softShadow(g, f.q.map(v => { const p = ap(B, ap(f.m, v)); return [p[0], p[1] + TILT * r]; }), 2 + r * .5, 3 + r * .55, 3 + r * .55, .085 / Math.sqrt(flap.length), 4);
        const N = r > 14 ? 9 : r > 6 ? 7 : r > 2.5 ? 5 : 3;
        for (let i = 0; i < N; i++) {
          const u0 = PI * i / N, u1 = PI * (i + 1) / N, a = s0 + r * u0, b = s0 + r * u1, um = (u0 + u1) / 2;
          const P0 = r * Math.sin(u0), P1 = r * Math.sin(u1), z0 = r * (1 - Math.cos(u0)), z1 = r * (1 - Math.cos(u1)), under = um > PI / 2;
          const Pa = [n[0] * (s0 + P0), n[1] * (s0 + P0) - TILT * z0], e = [(n[0] * (P1 - P0)) / (b - a), (n[1] * (P1 - P0) - TILT * (z1 - z0)) / (b - a)], M = bandM(c, a, Pa, e);
          const sn = Math.sin(um), cs = Math.cos(um), sg = under ? 1 : -1, br = ((sg * sn * n[0]) * LX + (sg * sn * n[1]) * LY + (under ? -cs : cs) * LZ) / LZ;
          const col = br < 1 ? `rgba(124,44,66,${clamp((1 - br) * .23, 0, .4)})` : `rgba(255,253,244,${clamp((br - 1) * .75, 0, .6)})`;
          const list = under ? on.slice().reverse() : on;
          for (const f of list) { let q = clipF(f, n, a - .6, 1); q = q && clipF(q, n, b + .9, -1); if (!q) continue; const MM = mul(M, f.m), p = q.q.map(v => ap(MM, v)); g.save(); poly(g, p); g.clip(); side(g, ip, q.q, MM, under ? !f.up : f.up); g.restore(); poly(g, p); g.fillStyle = col; g.fill(); }
        }
        for (let i = flap.length - 1; i >= 0; i--) {
          const f = flap[i], MM = mul(B, f.m), p = f.q.map(v => ap(MM, v)); if (i < flap.length - 1) softShadow(g, p, 1, 2, 2, .07);
          g.save(); poly(g, p); g.clip(); side(g, ip, f.q, MM, !f.up); g.restore();
          const gx = n[0] * s0, gy = n[1] * s0 + lift[1], t0 = p[0][0] * -n[1] + p[0][1] * n[0], ox = gx - n[1] * t0, oy = gy + n[0] * t0, gr = g.createLinearGradient(ox, oy, ox - n[0] * 150, oy - n[1] * 150), up = clamp(n[0] * LX + n[1] * LY, -1, 1);
          gr.addColorStop(0, up > 0 ? 'rgba(255,253,244,.34)' : 'rgba(84,24,70,.2)'); gr.addColorStop(.25, 'rgba(255,253,244,.08)'); gr.addColorStop(1, 'rgba(255,253,244,.22)'); poly(g, p); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.stroke();
        }
      }
      function drawPaper(g, fs, ip, curls) {
        const L = curls.filter(curlSet);
        for (const f0 of fs) { let f = f0; for (const c of L) { if (f && c.sel(f0)) f = clipF(f, c.n, c.s0 + .5, -1); } if (f) facet(g, f, ip); }
        for (const c of L) drawCurl(g, fs, c, ip);
      }

      /* ---------- 動物を焼く（部品3つ: 頭 / 体 / しっぽ・羽）---------- */
      const CELL = 440, slots = [], freeSlots = [];
      const newSlot = k => ({ k, c: api.canvas(CELL * 3 * k, CELL * k) });
      const big = newSlot(1.1);
      function piece(g, ip, F) { // 体の面1枚
        const [p, sh, bk, ang, col] = F; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of p) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); }
        softShadow(g, p, 2, 3, 3, .1); g.save(); poly(g, p); g.clip(); g.translate((x0 + x1) / 2, (y0 + y1) / 2); g.rotate(ang); if (col) { g.fillStyle = col; g.fillRect(-SH, -SH, SH * 2, SH * 2); } else g.drawImage(bk ? ip.b : ip.f, -SH / 2, -SH / 2, SH, SH); g.restore();
        poly(g, p); g.fillStyle = sh >= 0 ? `rgba(255,252,238,${sh})` : `rgba(80,20,66,${-sh})`; g.fill(); const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(90,24,72,.2)'); g.fillStyle = gr; g.fill();
        const e = g.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, 'rgba(255,255,255,.8)'); e.addColorStop(1, 'rgba(90,30,70,.25)'); g.strokeStyle = e; g.lineWidth = 1.8; g.stroke();
      }
      function bake(slot, kind, fs, ip) {
        const F = FIG[kind], g = slot.c.getContext('2d'), k = slot.k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, slot.c.width, slot.c.height);
        const cell = (i, ox, oy, fn) => { g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.beginPath(); g.rect(i * CELL, 0, CELL, CELL); g.clip(); g.translate(i * CELL + ox, oy); fn(); g.restore(); };
        cell(0, 220 - F.hc[0], 220 - F.hc[1], () => {
          if (kind === 'butterfly') g.translate(-150, 0); for (const f of fs) facet(g, f, ip);
          if (F.over) for (const q of F.over) piece(g, ip, [q[0].map(v => pt(v[0], v[1])), q[1], q[2], q[3], q[4]]);
        });
        if (F.body) cell(1, 220, 330, () => { for (const q of F.body) piece(g, ip, q); });
        if (F.tail) cell(2, 220, 220, () => { for (const q of F.tail.f) piece(g, ip, q); });
      }
      const cellImg = (g, slot, i, ox, oy) => g.drawImage(slot.c, i * CELL * slot.k, 0, CELL * slot.k, CELL * slot.k, -ox, -oy, CELL, CELL);
      /* 顔: まるい紙の目・ほっぺ。座標は折った紙の座標 */
      function faceOn(g, F, o) {
        const hc = F.hc, open = o.open === undefined ? 1 : o.open; if (open <= 0) return; const X = v => v[0] * A - hc[0], Y = v => v[1] * A - hc[1], lx = clamp(o.lx || 0, -1, 1), ly = clamp(o.ly || 0, -1, 1), joy = o.joy || 0;
        if (F.cheek) { g.fillStyle = `rgba(255,132,140,${.74 * open})`; for (const c of F.cheek) { g.beginPath(); g.ellipse(X(c), Y(c), F.e * .82, F.e * .56, 0, 0, TAU); g.fill(); } }
        g.lineCap = 'round';
        for (const v of F.eyes) {
          const x = X(v), y = Y(v), e = F.e * Math.min(1.2, open), sq = o.blink ? .12 : 1;
          if (F.ball || joy <= .5) { g.fillStyle = 'rgba(255,253,246,.96)'; g.beginPath(); g.ellipse(x, y, e * 1.26, e * 1.34 * (F.ball ? 1 : Math.max(.34, sq)), 0, 0, TAU); g.fill(); }
          else { g.fillStyle = 'rgba(255,253,246,.85)'; g.beginPath(); g.ellipse(x, y, e * 1.2, e * .95, 0, 0, TAU); g.fill(); }
          if (joy > .5) { g.strokeStyle = '#3f2630'; g.lineWidth = e * .34; g.beginPath(); g.arc(x, y + e * .38, e * .72, 1.13 * PI, 1.87 * PI); g.stroke(); continue; }
          if (o.blink) { g.strokeStyle = '#3f2630'; g.lineWidth = e * .3; g.beginPath(); g.moveTo(x - e * .7, y); g.quadraticCurveTo(x, y + e * .3, x + e * .7, y); g.stroke(); continue; }
          const px = x + lx * e * .3, py = y + ly * e * .28; g.fillStyle = '#3f2630'; g.beginPath(); g.ellipse(px, py, e * .86, e, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - e * .28, py - e * .36, e * .32, 0, TAU); g.fill(); if (o.lite) continue; g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(px + e * .3, py + e * .4, e * .15, 0, TAU); g.fill();
        }
        if (F.nose) { const [nx, ny, nr, nc] = F.nose, x = nx * A - hc[0] + lx * 3, y = ny * A - hc[1] + ly * 2, r = nr * Math.min(1, open); g.fillStyle = nc || '#4a2c38'; g.beginPath(); g.moveTo(x - r, y - r * .55); g.quadraticCurveTo(x, y - r * .95, x + r, y - r * .55); g.quadraticCurveTo(x + r * .7, y + r * .4, x, y + r * .75); g.quadraticCurveTo(x - r * .7, y + r * .4, x - r, y - r * .55); g.fill(); if (!o.lite) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x - r * .3, y - r * .38, r * .28, r * .16, 0, 0, TAU); g.fill(); } }
        if (F.mouth) { const x = F.mouth[0] * A - hc[0], y = F.mouth[1] * A - hc[1], w = F.mouth[2]; g.strokeStyle = '#4a2c38'; g.lineWidth = Math.max(4, w * .16); g.beginPath(); if (F.ball) { g.moveTo(x - w, y); g.quadraticCurveTo(x, y + w * (.5 + joy * .35), x + w, y); } else { g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .5, y + w * .8, x, y + w * .1); g.quadraticCurveTo(x + w * .5, y + w * .8, x + w, y); } g.stroke(); }
        if (F.whisk) { g.strokeStyle = 'rgba(74,44,56,.5)'; g.lineWidth = 3; for (const d of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.moveTo(d * 62, 38 + k * 14); g.lineTo(d * 112, 30 + k * 24); g.stroke(); } }
      }
      /* 1ぴきを描く。原点=足もと。o: joy blink lx ly t sq(のび) wag flap spout pop(体が出てくる0..1) hk(頭の位置 0=折った場所 1=立った場所) h0 */
      function fig(g, kind, slot, o) {
        const F = FIG[kind], t = o.t, pop = o.pop === undefined ? 1 : o.pop, hk = o.hk === undefined ? 1 : o.hk, joy = o.joy || 0;
        if (kind === 'butterfly') { // 2枚の羽 + 体
          const fl = o.flap, op = lerp(.0, 1, pop); g.save(); g.rotate(o.tilt || 0); g.scale(F.h[2], F.h[2]);
          for (const d of op > .02 ? [-1, 1] : [1]) { g.save(); g.scale(d * (d < 0 ? op : 1) * (pop < 1 ? lerp(1, fl, pop) : fl), 1); g.rotate(-.2 * pop); cellImg(g, slot, 0, 70, 220); g.restore(); }
          if (pop > .05) { g.save(); g.scale(pop, pop); g.fillStyle = '#6a4048'; g.beginPath(); g.moveTo(0, -128); g.quadraticCurveTo(13, -60, 0, 78); g.quadraticCurveTo(-13, -60, 0, -128); g.fill(); g.strokeStyle = '#6a4048'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -122); g.quadraticCurveTo(-10, -170, -40, -182); g.moveTo(0, -122); g.quadraticCurveTo(10, -170, 40, -182); g.stroke(); g.fillStyle = '#ffcf5a'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 40, -182, 8, 0, TAU); g.fill(); }
            g.fillStyle = '#fff3de'; g.beginPath(); g.arc(0, -122, 27, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,120,130,.5)'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 16, -113, 6, 0, TAU); g.fill(); } g.fillStyle = g.strokeStyle = '#3f2630'; g.lineWidth = 3.4; for (const d of [-1, 1]) { g.beginPath(); if (joy > .5) { g.arc(d * 10, -121, 5.4, 1.1 * PI, 1.9 * PI); g.stroke(); } else { g.ellipse(d * 10, -124, 4.6, o.blink ? 1 : 6, 0, 0, TAU); g.fill(); } } g.restore(); }
          g.restore(); return;
        }
        const sq = o.sq || 0; g.save(); g.scale(1 + sq * .5, 1 - sq);
        const h0 = o.h0, hx = h0 ? lerp(h0[0], F.h[0], hk) : F.h[0], hy = h0 ? lerp(h0[1], F.h[1], hk) : F.h[1], hs = h0 ? lerp(h0[2], F.h[2], hk) : F.h[2];
        if (pop > .02 && F.type !== 'swim') {
          if (F.tail) { g.save(); g.translate(F.tail.x * pop, F.tail.y * pop); g.rotate((o.wag || 0)); g.scale(pop, pop); cellImg(g, slot, 2, 220, 220); g.restore(); }
          if (F.body) { g.save(); g.translate(0, -60 * (1 - pop)); g.scale(pop, pop); cellImg(g, slot, 1, 220, 330); g.restore(); }
        }
        if (pop > .02 && kind === 'whale') { // しおふき: くるんと巻いた紙テープ
          const sp = (o.spout || 0) * pop; if (sp > .02) { g.save(); g.translate(44, -62 - 100 * .92); g.lineCap = 'round'; for (const d of [-1, 1]) for (const k of [0, 1]) { g.strokeStyle = k ? '#d8f1ff' : '#7cc7f2'; g.lineWidth = k ? 5 : 11; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(0, -60 * sp, d * 44 * sp, -86 * sp, d * 56 * sp, -44 * sp); g.stroke(); } g.restore(); } }
        g.save(); g.translate(hx, hy); g.rotate(o.nod || 0); g.scale(hs, hs); cellImg(g, slot, 0, 220, 220); faceOn(g, F, o); g.restore();
        if (pop > .02 && F.type === 'swim' && F.tail) { g.save(); g.translate(F.tail.x, F.tail.y); g.rotate(o.wag || 0); g.scale(pop, pop); cellImg(g, slot, 2, 220, 220); g.restore(); }
        g.restore();
      }

      /* ================= 情景（焼く）================= */
      let R = api.mulberry(77); const rr = (a, b) => a + (b - a) * R();
      const BL = (w, h, x, y, fn, k) => { const c = api.layer(w, h, g => { g.translate(-x, -y); fn(g); }, k); return { c, x, y, w, h, d(g) { g.drawImage(c, x, y, w, h); } }; };
      const tmpPat = i => paper(i).f;
      // ちぎった紙: 白いけばのふち + 影 + 紙の手ざわり
      function torn(g, pts, col, o = {}) {
        const J = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 9)); for (let k = 0; k < n; k++) { const u = k / n; J.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + rr(-2, 2)]); } } J.push(pts[pts.length - 1]);
        const path = (dy, j) => { g.beginPath(); J.forEach((p, i) => g.lineTo(p[0], p[1] + dy + (j ? Math.sin(i * 2.3) * 1.5 + Math.sin(i * .9) * 1.5 : 0))); g.lineTo(BLEED.x + BLEED.w, o.base || 520); g.lineTo(BLEED.x, o.base || 520); g.closePath(); };
        for (const [dy, a] of [[-9, .05], [-6, .06], [-3, .08]]) { path(dy, 0); g.fillStyle = `rgba(110,50,80,${a})`; g.fill(); }
        path(-3, 1); g.fillStyle = '#fffaf2'; g.fill(); path(3, 0); const y0 = Math.min(...pts.map(p => p[1])), gr = g.createLinearGradient(0, y0, 0, o.base || 520); gr.addColorStop(0, tone(col, .26)); gr.addColorStop(.5, col); gr.addColorStop(1, tone(col, -.1)); g.fillStyle = gr; g.fill();
        g.save(); g.clip(); if (o.deco) o.deco(g); api.texture(g, 'paper', BLEED.x, y0 - 10, BLEED.w, (o.base || 520) - y0 + 10, 1); g.restore();
      }
      const curve = (y, amp, f, ph, step = 26) => { const p = []; for (let x = BLEED.x; x <= BLEED.x + BLEED.w + step; x += step) p.push([x, y + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.3 + ph * 2) * amp * .4]); return p; };
      const washi = (g, x, y, r, i, a) => { g.save(); g.globalAlpha *= a; for (let yy = y; yy < y + r; yy += SH * .8) for (let xx = x; xx < x + BLEED.w; xx += SH * .8) g.drawImage(tmpPat(i), xx, yy, SH * .8 + 1, SH * .8 + 1); g.restore(); };
      // 奥: 和室のかべ・丸窓
      const wall = BL(BLEED.w, 560, BLEED.x, BLEED.y, g => {
        const s = g.createLinearGradient(0, -60, 0, 460); s.addColorStop(0, '#fbd9d0'); s.addColorStop(1, '#f7bfc0'); g.fillStyle = s; g.fillRect(BLEED.x, BLEED.y, BLEED.w, 560); api.texture(g, 'paper', BLEED.x, BLEED.y, BLEED.w, 560, .9);
        api.glow(g, 683, 215, 620, '#fff2d8', .8, false);
        // ふすま
        for (const d of [-1, 1]) { const x = d < 0 ? -240 : 1108, w = 498; g.fillStyle = 'rgba(120,50,60,.12)'; g.fillRect(x - 6, 6, w + 12, 520); const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#fff3e2'); q.addColorStop(1, '#ffe9d9'); g.fillStyle = q; g.fillRect(x, 0, w, 520);
          g.save(); g.beginPath(); g.rect(x, 0, w, 520); g.clip(); // 金の雲と花の絵
          for (const [cx, cy, s2] of [[x + 110, 120, 1.5], [x + 380, 210, 1.2], [x + 240, 300, 1.7]]) { g.fillStyle = 'rgba(247,196,120,.35)'; g.beginPath(); for (const [a, b, r] of [[-70, 0, 26], [-30, -16, 34], [20, -8, 40], [66, 4, 26]]) { g.moveTo(cx + (a + r) * s2, cy + b * s2); g.arc(cx + a * s2, cy + b * s2, r * s2, 0, TAU); } g.fill(); }
          for (let i = 0; i < 16; i++) api.flower(g, x + rr(20, w - 20), rr(40, 330), rr(9, 17), i % 3 ? '#f9b9c4' : '#fff', { rot: rr(0, 6), core: '#f7a9b8' }); api.texture(g, 'paper', x, 0, w, 520, .8); g.restore();
          g.strokeStyle = '#a8694c'; g.lineWidth = 9; g.strokeRect(x, 4, w, 540); g.strokeStyle = 'rgba(255,220,180,.5)'; g.lineWidth = 2; g.strokeRect(x - 2, 2, w, 540); api.ball(g, d < 0 ? x + w - 34 : x + 34, 250, 15, '#c98d55'); }
        // 丸窓
        const cx = 683, cy = 218, r = 268; g.fillStyle = 'rgba(130,60,60,.16)'; g.beginPath(); g.arc(cx + 5, cy + 9, r + 20, 0, TAU); g.fill(); g.fillStyle = '#b9764f'; g.beginPath(); g.arc(cx, cy, r + 15, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,222,180,.65)'; g.lineWidth = 4; g.beginPath(); g.arc(cx - 1.5, cy - 1.5, r + 11, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(90,40,40,.35)'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r + 2, 0, TAU); g.stroke();
        g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip(); const w = g.createRadialGradient(cx - 60, cy - 70, 20, cx, cy, r); w.addColorStop(0, '#fffdf4'); w.addColorStop(.6, '#fff0da'); w.addColorStop(1, '#ffd9c4'); g.fillStyle = w; g.fillRect(cx - r, cy - r, r * 2, r * 2);
        for (let i = -4; i <= 4; i++) for (const [x, y, ww, hh] of [[cx + i * 66 - 2.5, cy - r, 5, r * 2], [cx - r, cy + i * 66 - 2.5, r * 2, 5]]) { g.fillStyle = 'rgba(201,140,98,.62)'; g.fillRect(x, y, ww, hh); g.fillStyle = 'rgba(255,240,214,.7)'; g.fillRect(x, y, ww > hh ? ww : 1.4, ww > hh ? 1.4 : hh); }
        api.texture(g, 'paper', cx - r, cy - r, r * 2, r * 2, .9); g.restore();
        // かもい
        const b = g.createLinearGradient(0, -60, 0, 26); b.addColorStop(0, '#c98a5c'); b.addColorStop(1, '#a8694c'); g.fillStyle = 'rgba(120,50,60,.16)'; g.fillRect(BLEED.x, 20, BLEED.w, 16); g.fillStyle = b; g.fillRect(BLEED.x, BLEED.y, BLEED.w, 84); api.texture(g, 'wood', BLEED.x, BLEED.y, BLEED.w, 84, 1); g.fillStyle = 'rgba(255,225,185,.4)'; g.fillRect(BLEED.x, 20, BLEED.w, 3);
      });
      // 中: 紙の山と野原、机
      const WATER = { x: 330, y: 414, rx: 292, ry: 52 };
      const RIV = [[778, 268, 7], [762, 286, 10], [786, 306, 14], [752, 326, 19], [690, 342, 25], [640, 356, 31], [588, 376, 36], [540, 396, 42]];
      const riv = []; for (let i = 0; i < RIV.length - 1; i++) for (let k = 0; k < 5; k++) { const u = k / 5, P = RIV, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], cr = j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); riv.push([cr(0), cr(1), cr(2)]); } riv.push(RIV[RIV.length - 1]);
      const rivPath = (g, n, grow) => { g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(riv[i][0] - riv[i][2] - grow, riv[i][1] + (i ? 0 : -grow)); for (let i = n; i >= 0; i--) g.lineTo(riv[i][0] + riv[i][2] + grow, riv[i][1] + (i === n ? 5 : 0)); g.closePath(); };
      function peak(g, x, y, w, h, col, snow) { // 折り紙の山: 左が明るく右が暗い
        const L = [x - w, y], T = [x, y - h], Rr = [x + w, y], M = [x + w * .16, y]; softShadow(g, [L, T, Rr], 4, -2, 7, .07);
        for (const [p, k] of [[[L, T, M], .2], [[M, T, Rr], -.16]]) { g.save(); poly(g, p); g.clip(); const q = g.createLinearGradient(x, y - h, x, y); q.addColorStop(0, tone(col, k)); q.addColorStop(1, tone(col, k + .18)); g.fillStyle = q; g.fillRect(x - w, y - h, w * 2, h); api.texture(g, 'paper', x - w, y - h, w * 2, h, .9); g.restore(); }
        if (snow) { const s = .34, z = [[-1, 1], [-.52, .78], [-.2, 1.08], [.16, .8]], y1 = v => y - h + h * s * v, xL = v => x + w * s * v; g.fillStyle = '#fffaf4'; g.beginPath(); g.moveTo(...T); for (const [a, b] of z) g.lineTo(xL(a), y1(b)); g.closePath(); g.fill(); g.fillStyle = '#f3dbe6'; g.beginPath(); g.moveTo(...T); for (const [a, b] of [[.16, .8], [.5, 1.1], [.72, .84], [1, 1]]) g.lineTo(xL(a), y1(b)); g.closePath(); g.fill(); }
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(...L); g.lineTo(...T); g.stroke();
      }
      function fir(g, x, y, s, col) { api.shadow(g, x + 6 * s, y, 34 * s, 9 * s, .3); g.fillStyle = '#a8694c'; g.fillRect(x - 4 * s, y - 16 * s, 8 * s, 16 * s); for (let i = 0; i < 3; i++) { const w = (38 - i * 8) * s, h = 44 * s, b = y - (12 + i * 25) * s; g.fillStyle = tone(col, .22 - i * .02); g.beginPath(); g.moveTo(x, b - h); g.lineTo(x - w, b); g.lineTo(x, b + 5 * s); g.fill(); g.fillStyle = tone(col, -.14); g.beginPath(); g.moveTo(x, b - h); g.lineTo(x + w, b); g.lineTo(x, b + 5 * s); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - w, b); g.lineTo(x, b - h); g.stroke(); } }
      // 季節の色: 奥の山なみ far / 紙の山 pk / 中の丘 mid / 木 fir / 野原 mead / 草のふち gr / 空 sky
      const PAL = [
        { far: '#f4b3c4', pk: ['#e58fb0', '#c894cf', '#d59acb', '#eaa0b2', '#e9a4b4'], mid: '#a9d694', fir: ['#5fae8f', '#7cc191', '#86c58a'], mead: '#8fcb7c', gr: ['#79bd72', '#94d07c'] },
        { far: '#8d84cc', pk: ['#776fc0', '#6a68b8', '#7f76c6', '#8a80cc', '#867ccb'], mid: '#5f98a8', fir: ['#3f7f8c', '#4f8f92', '#5a9a98'], mead: '#58a08c', gr: ['#3f8a7c', '#5aa58c'], sky: ['#5560b4', .92] },
        { far: '#dfe6f8', pk: ['#c3cff0', '#bcc7ee', '#cbd4f3', '#d8e0f7', '#d5ddf6'], mid: '#e9f1fc', fir: ['#7fb9b4', '#92c5bd', '#8abfb6'], mead: '#f1f6ff', gr: ['#cfdff5', '#eef5ff'], sky: ['#cfe0ff', .8, '#e3f0ff', .42], snow: 1 },
        { far: '#b5e0ea', pk: ['#7fc0dc', '#82b2e2', '#8fcadb', '#a3d6e0', '#9fd2de'], mid: '#a6e283', fir: ['#4fb07c', '#6cc486', '#86cf7e'], mead: '#7fd46f', gr: ['#5fc062', '#8bdc74'], sky: ['#a9e0ff', .8, '#a8e4ff', .45] },
        { far: '#f7bd8c', pk: ['#e2905c', '#cf7f66', '#e6a062', '#efae74', '#ecaa70'], mid: '#f3c565', fir: ['#d9793f', '#e9a544', '#c85f3e'], mead: '#ebb651', gr: ['#d6913f', '#f0bd58'], sky: ['#ffbf86', .8] },
      ];
      function hills(g, P) {
        const R0 = R; R = api.mulberry(31); const pi2 = P.snow ? 1 : 8, sn = P.snow ? .05 : .1;
        torn(g, curve(286, 26, .0062, 1.2), P.far, { deco: q => washi(q, BLEED.x, 230, 160, pi2, sn) });
        peak(g, 660, 330, 235, 178, P.pk[0], 1); peak(g, 905, 336, 170, 120, P.pk[1], 1); peak(g, 420, 338, 180, 112, P.pk[2], 1); peak(g, 1120, 344, 150, 88, P.pk[3], P.snow); peak(g, 210, 344, 150, 84, P.pk[4], P.snow);
        torn(g, curve(318, 11, .0085, 2.4), P.mid, { deco: q => washi(q, BLEED.x, 300, 120, 3, sn) });
        for (const [x, y, s, c] of [[-60, 344, 1.1, 0], [30, 338, .9, 2], [96, 346, 1.15, 0], [986, 336, .8, 1], [1040, 342, 1, 0], [1330, 346, 1.1, 0], [1402, 350, 1.3, 0], [1500, 346, 1, 2]]) { fir(g, x, y, s, P.fir[c]); if (P.snow) for (let i = 0; i < 3; i++) { const w = (38 - i * 8) * s, h = 44 * s, b = y - (12 + i * 25) * s, L = v => [x - w * v, b - h + h * v]; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, b - h - 2); g.lineTo(...L(.8)); g.lineTo(x - w * .42, b - h * .36); g.lineTo(x - w * .16, b - h * .3); g.lineTo(x + w * .1, b - h * .42); g.lineTo(x + w * .5, b - h * .34); g.lineTo(x + w * .56, b - h * .44); g.fill(); } }
        torn(g, curve(346, 7, .006, .6), P.mead, { base: GY + 8, deco: q => { washi(q, BLEED.x, 336, 160, 3, sn * 1.2); api.texture(q, P.snow ? 'snow' : 'grass', BLEED.x, 330, BLEED.w, 160, .5); } });
        // 川の床と池のふち
        rivPath(g, riv.length - 1, 7); g.fillStyle = '#fff6e6'; g.fill(); rivPath(g, riv.length - 1, 2); g.fillStyle = '#e6eef0'; g.fill(); api.shadow(g, WATER.x, WATER.y + 6, WATER.rx + 30, WATER.ry + 18, .22); g.fillStyle = '#fff6e6'; g.beginPath(); g.ellipse(WATER.x, WATER.y, WATER.rx + 11, WATER.ry + 9, 0, 0, TAU); g.fill(); g.fillStyle = '#5fb4e4'; g.beginPath(); g.ellipse(WATER.x, WATER.y, WATER.rx, WATER.ry, 0, 0, TAU); g.fill();
        for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rr(-.08, .08), x = WATER.x + Math.cos(a) * (WATER.rx + 10), y = WATER.y + Math.sin(a) * (WATER.ry + 8), r = rr(5, 10); if (x > 540 && y < 420) continue; api.ball(g, x, y, r, ['#f3d9c8', '#e8c9d4', '#fbeadb'][i % 3], { shine: .3 }); }
        R = R0;
      }
      const land = BL(BLEED.w, BLEED.y + BLEED.h - 130, BLEED.x, 130, g => {
        hills(g, PAL[0]);
        // 机
        const dg = g.createLinearGradient(0, GY, 0, 1084); dg.addColorStop(0, '#dba070'); dg.addColorStop(.25, '#ecb987'); dg.addColorStop(1, '#d99c69'); g.fillStyle = dg; g.fillRect(BLEED.x, GY, BLEED.w, 620);
        g.save(); g.translate(BLEED.x, GY); g.scale(2.2, 1.1); api.texture(g, 'wood', 0, 0, BLEED.w / 2.2, 620 / 1.1, 1.1); g.restore();
        for (const y of [566, 706, 872]) { g.fillStyle = 'rgba(112,52,30,.3)'; g.fillRect(BLEED.x, y, BLEED.w, 2.4); g.fillStyle = 'rgba(255,232,196,.4)'; g.fillRect(BLEED.x, y + 2.4, BLEED.w, 2); }
        const sg = g.createLinearGradient(0, GY, 0, GY + 60); sg.addColorStop(0, 'rgba(96,40,50,.42)'); sg.addColorStop(1, 'rgba(96,40,50,0)'); g.fillStyle = sg; g.fillRect(BLEED.x, GY, BLEED.w, 60);
        // 敷きもの
        const mx = 352, my = 494, mw = 662, mh = 508; for (const [k, a] of [[26, .05], [16, .07], [8, .1]]) { g.fillStyle = `rgba(96,40,40,${a})`; api.rr(g, mx - k * .4, my - k * .1 + 7, mw + k, mh + k * .8, 40 + k * .5); g.fill(); }
        const mg = g.createLinearGradient(mx, my, mx + mw, my + mh); mg.addColorStop(0, '#f9b3bd'); mg.addColorStop(1, '#ee909f'); g.fillStyle = mg; api.rr(g, mx, my, mw, mh, 38); g.fill(); g.save(); g.clip(); api.texture(g, 'felt', mx, my, mw, mh, 1); api.glow(g, 600, 690, 420, '#ffe3dc', .4, false); g.restore();
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); api.rr(g, mx + 2, my + 2, mw - 4, mh - 4, 36); g.stroke(); g.setLineDash([15, 10]); g.strokeStyle = '#fff1e4'; g.lineWidth = 3.6; api.rr(g, mx + 18, my + 18, mw - 36, mh - 36, 25); g.stroke(); g.setLineDash([]);
        // 小物: マスキングテープ・はさみ・えんぴつ・紙くず
        const tape = (x, y, r, c1, c2) => { api.shadow(g, x + 6, y + r * .62, r * 1.25, r * .62, .34); g.fillStyle = tone(c1, -.28); g.beginPath(); g.ellipse(x, y + 13, r, r * .78, 0, 0, TAU); g.fill(); g.fillStyle = c1; g.beginPath(); g.ellipse(x, y, r, r * .78, 0, 0, TAU); g.fill(); g.save(); g.clip(); g.strokeStyle = c2; g.lineWidth = 7; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .4); g.lineTo(x + Math.cos(a + .25) * r, y + Math.sin(a + .25) * r * .8); g.stroke(); } g.restore(); g.fillStyle = '#e9c9a3'; g.beginPath(); g.ellipse(x, y, r * .6, r * .46, 0, 0, TAU); g.fill(); g.fillStyle = '#c98f63'; g.beginPath(); g.ellipse(x, y + 3, r * .52, r * .38, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y, r * .96, r * .74, 0, PI * .95, PI * 1.6); g.stroke(); };
        tape(1108, 566, 40, '#7cc9c0', '#d8f5ee'); tape(1196, 586, 46, '#f6c34e', '#fff0bd'); tape(1132, 636, 34, '#ef7f9d', '#ffd9e2');
        const pencil = (x, y, a, L, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(80,30,40,.2)'; api.rr(g, 4, 9, L, 16, 5); g.fill(); for (const [yy, h, k] of [[0, 6, .3], [5, 6, 0], [10, 6, -.2]]) { g.fillStyle = tone(c, k); g.fillRect(0, yy, L - 28, h); } g.fillStyle = '#f7dcb4'; g.beginPath(); g.moveTo(L - 28, 0); g.lineTo(L, 8); g.lineTo(L - 28, 16); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(L - 9, 5.4); g.lineTo(L, 8); g.lineTo(L - 9, 10.6); g.fill(); g.fillStyle = '#f7a9b8'; api.rr(g, -14, 0, 16, 16, 4); g.fill(); g.fillStyle = '#e8d5c2'; g.fillRect(-1, 0, 7, 16); g.restore(); };
        pencil(66, 560, .16, 176, '#5fae8f'); pencil(92, 604, -.1, 158, '#f0885c');
        // はさみ（先のまるい子ども用）
        g.save(); g.translate(1302, 640); g.rotate(.42); g.fillStyle = 'rgba(80,30,40,.18)'; g.beginPath(); g.ellipse(8, 14, 28, 86, 0, 0, TAU); g.fill(); for (const d of [-1, 1]) { g.save(); g.rotate(d * .16); g.fillStyle = d < 0 ? '#dfe6ee' : '#c4cfdd'; g.beginPath(); g.moveTo(-8, 10); g.lineTo(-7, -72); g.quadraticCurveTo(0, -84, 7, -72); g.lineTo(9, 10); g.fill(); g.restore(); g.strokeStyle = '#f6b52e'; g.lineWidth = 13; g.beginPath(); g.ellipse(-d * 24, 52, 17, 27, d * .3, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,250,220,.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(-d * 24 - 2, 50, 19, 29, d * .3, PI, PI * 1.6); g.stroke(); } api.ball(g, 0, 8, 7, '#b9c4d2'); g.restore();
        for (let i = 0; i < 16; i++) { const L = i % 2, x = L ? rr(1030, 1330) : rr(40, 330), y = rr(520, 1000); if (x < 330 && y > 660 && y < 930) continue; if (x > 1080 && y > 760) continue; g.save(); g.translate(x, y); g.rotate(rr(0, 6)); g.fillStyle = 'rgba(80,30,40,.16)'; g.fillRect(-6, -2, 16, 9); g.fillStyle = PAPERS[i % 10].a; g.beginPath(); g.moveTo(-8, -5); g.lineTo(8, -4); g.lineTo(6, 5); g.lineTo(-5, 6); g.fill(); g.restore(); }
      });
      // 庭の手前のぎざぎざ草（紙を切ったふち）
      const fringeOf = (P, k) => BL(BLEED.w, 62, BLEED.x, GY - 30, g => { const R0 = R; R = api.mulberry(47); for (const [y, c, s, q] of [[GY - 8, P.gr[0], 15, 0], [GY + 2, P.gr[1], 19, 7]]) { const P = []; for (let x = BLEED.x - 10 + q; x < BLEED.x + BLEED.w + 20; x += s) { P.push([x, y + rr(-3, 3)]); P.push([x + s / 2 + rr(-3, 3), y - rr(12, 21)]); } g.beginPath(); P.forEach(p => g.lineTo(p[0], p[1] - 2)); g.lineTo(BLEED.x + BLEED.w + 20, GY + 22); g.lineTo(BLEED.x - 20, GY + 22); g.closePath(); g.fillStyle = 'rgba(60,70,50,.16)'; g.fill(); g.beginPath(); P.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(BLEED.x + BLEED.w + 20, GY + 18); g.lineTo(BLEED.x - 20, GY + 18); g.closePath(); const k = g.createLinearGradient(0, y - 20, 0, GY + 18); k.addColorStop(0, tone(c, .3)); k.addColorStop(1, tone(c, -.12)); g.fillStyle = k; g.fill(); } g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(BLEED.x, GY + 15, BLEED.w, 3); R = R0; }, k);
      const fringe = fringeOf(PAL[0]);
      // 小さな部品
      const pleat = (g, r, n, c1, c2) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i / n * TAU) * r * (i % 2 ? .96 : 1), Math.sin(i / n * TAU) * r * (i % 2 ? .96 : 1)); g.lineTo(Math.cos((i + 1) / n * TAU) * r * (i % 2 ? 1 : .96), Math.sin((i + 1) / n * TAU) * r * (i % 2 ? 1 : .96)); g.fill(); } };
      const sunC = api.layer(220, 220, g => { g.translate(110, 110); g.fillStyle = 'rgba(160,60,50,.16)'; g.beginPath(); g.arc(3, 6, 100, 0, TAU); g.fill(); pleat(g, 100, 48, '#ff7d5e', '#ff9a74'); const q = g.createRadialGradient(-34, -40, 6, 0, 0, 104); q.addColorStop(0, 'rgba(255,240,190,.65)'); q.addColorStop(.6, 'rgba(255,220,150,.1)'); q.addColorStop(1, 'rgba(200,40,60,.16)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 100, 0, TAU); g.fill(); { const q2 = g.createRadialGradient(-20, -24, 6, 0, 0, 66); q2.addColorStop(0, '#ffd08f'); q2.addColorStop(.6, '#ff9f6e'); q2.addColorStop(1, '#f87f5c'); g.fillStyle = q2; g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 60, PI * .9, PI * 1.6); g.stroke(); } g.fillStyle = 'rgba(255,110,110,.5)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 36, 12, 12, 8, 0, 0, TAU); g.fill(); } g.strokeStyle = '#8d3a3a'; g.lineCap = 'round'; g.lineWidth = 5; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 21, 2, 9, 1.12 * PI, 1.88 * PI); g.stroke(); } g.beginPath(); g.arc(0, 8, 12, .15 * PI, .85 * PI); g.stroke(); });
      const rayC = api.layer(400, 400, g => { g.translate(200, 200); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * TAU); const L = i % 2 ? 158 : 192; g.fillStyle = i % 2 ? '#ffd27a' : '#ffb765'; g.beginPath(); g.moveTo(-15, -112); g.lineTo(0, -L); g.lineTo(0, -108); g.fill(); g.fillStyle = i % 2 ? '#ffbf5e' : '#ff9f56'; g.beginPath(); g.moveTo(15, -112); g.lineTo(0, -L); g.lineTo(0, -108); g.fill(); g.restore(); } });
      const cloudC = ['#ffffff', '#ffe3e8'].map(c => api.layer(220, 130, g => { api.cloud(g, 102, 82, 1, c, 1); g.globalCompositeOperation = 'source-atop'; api.texture(g, 'paper', 0, 0, 220, 130, 1); }));
      const kiriC = ['#f0618f', '#8e68cf', '#35a985'].map((c, j) => api.layer(96, 96, g => { g.translate(48, 48); const n = 8; for (const [dy, col] of [[3, 'rgba(120,50,70,.18)'], [0, c]]) { g.save(); g.translate(dy * .6, dy); g.fillStyle = col; g.beginPath(); for (let i = 0; i <= n * 6; i++) { const a = i / (n * 6) * TAU, r = 36 + 7 * Math.cos(a * n) + (j === 1 ? 3 * Math.cos(a * n * 3) : 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, x = Math.cos(a) * 25, y = Math.sin(a) * 25, b = i / n * TAU; g.moveTo(x + 6, y); g.arc(x, y, j === 2 ? 5 : 6.5, 0, TAU, true); g.moveTo(Math.cos(b) * 20, Math.sin(b) * 20); g.lineTo(Math.cos(b - .22) * 11, Math.sin(b - .22) * 11); g.lineTo(Math.cos(b) * 7, Math.sin(b) * 7); g.lineTo(Math.cos(b + .22) * 11, Math.sin(b + .22) * 11); g.closePath(); } g.fill('evenodd'); g.restore(); } }));
      const FCOL = ['#ff7f9f', '#ffb84d', '#b48be8', '#ff8f6b', '#fff3f6', '#6fc3f0'];
      const flowC = FCOL.map(c => api.layer(110, 110, g => { g.translate(55, 55); for (const k of [0, 1]) for (let i = 0; i < 6; i++) { g.save(); g.rotate((i + k * .5) * TAU / 6); const r = k ? 34 : 47; g.fillStyle = tone(c, k ? .34 : .1); g.beginPath(); g.moveTo(0, 0); g.lineTo(-13, -r * .62); g.lineTo(0, -r); g.fill(); g.fillStyle = tone(c, k ? .12 : -.14); g.beginPath(); g.moveTo(0, 0); g.lineTo(13, -r * .62); g.lineTo(0, -r); g.fill(); g.restore(); } api.ball(g, 0, 0, 10, '#ffd357'); }));
      const waveC = ['#58aee2', '#79c5ee', '#a5dcf6'].map((c, j) => api.layer(720, 80, g => { g.beginPath(); g.moveTo(0, 80); for (let x = 0; x < 720; x += 40) { g.lineTo(x, 22); g.quadraticCurveTo(x + 20, -4, x + 40, 22); } g.lineTo(720, 80); g.closePath(); const q = g.createLinearGradient(0, 6, 0, 80); q.addColorStop(0, tone(c, .3)); q.addColorStop(1, c); g.fillStyle = q; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; for (let x = 0; x < 720; x += 40) for (const r of [0, 9]) { g.beginPath(); g.moveTo(x + r * .4, 24 + r); g.quadraticCurveTo(x + 20, -2 + r * 1.5, x + 40 - r * .4, 24 + r); g.globalAlpha = r ? .45 : .9; g.stroke(); } g.globalAlpha = 1; api.texture(g, 'paper', 0, 0, 720, 80, .7); g.restore(); }));
      const lilyC = api.layer(110, 60, g => { api.shadow(g, 56, 36, 52, 20, .25); for (const [c, dy] of [['#4f9f6b', 3], ['#7cc87f', 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(55, 30 + dy); g.ellipse(55, 30 + dy, 46, 18, 0, .35, TAU - .1); g.closePath(); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; for (let i = 1; i < 7; i++) { const a = .35 + i * .8; g.beginPath(); g.moveTo(55, 30); g.lineTo(55 + Math.cos(a) * 38, 30 + Math.sin(a) * 14); g.stroke(); } });
      const bridgeC = api.layer(150, 80, g => { const arc = (y, dy) => { g.moveTo(8, y + 34); g.quadraticCurveTo(75, y - 16 + dy, 142, y + 34); }; g.lineCap = 'round'; g.strokeStyle = 'rgba(110,40,50,.22)'; g.lineWidth = 16; g.beginPath(); arc(32, 0); g.stroke(); g.strokeStyle = '#d14a4a'; g.lineWidth = 14; g.beginPath(); arc(26, 0); g.stroke(); g.strokeStyle = '#f58a75'; g.lineWidth = 5; g.beginPath(); arc(23, 0); g.stroke(); for (const u of [.06, .28, .5, .72, .94]) { const x = 8 + 134 * u, y = 26 + 34 - 100 * u * (1 - u); g.fillStyle = '#e2584f'; g.fillRect(x - 4, y - 27, 8, 26); g.fillStyle = '#ffcf6a'; g.beginPath(); g.arc(x, y - 28, 5, 0, TAU); g.fill(); } g.strokeStyle = '#e2584f'; g.lineWidth = 5; g.beginPath(); arc(8, 0); g.stroke(); });
      const blossomC = ['#ffc3d3', '#ffd9e2'].map((c, j) => api.layer(130, 110, g => { for (let i = 0; i < 22; i++) { const a = rr(0, TAU), r = Math.sqrt(R()) * 44; api.flower(g, 65 + Math.cos(a) * r * 1.1, 55 + Math.sin(a) * r * .85, rr(9, 14), i % 3 ? c : '#fff2f5', { rot: rr(0, 6), core: '#ff8fae' }); } }));
      const treeC = api.layer(260, 210, g => { api.shadow(g, 128, 200, 70, 12, .3); const L = (pts, c) => { g.fillStyle = c; poly(g, pts); g.fill(); }; L([[112, 202], [122, 120], [132, 60], [134, 120], [128, 202]], '#b0765a'); L([[128, 202], [134, 120], [132, 60], [144, 122], [148, 202]], '#8a5546'); L([[124, 128], [62, 74], [66, 66], [130, 108]], '#a86f55'); L([[138, 120], [202, 62], [208, 70], [142, 136]], '#8a5546'); L([[128, 96], [96, 34], [104, 30], [136, 84]], '#a86f55'); L([[134, 90], [166, 26], [172, 32], [140, 104]], '#8a5546'); });
      const BLOS = [[-68, -134, 1.1, 0], [-34, -172, 1.15, 1], [6, -186, 1.2, 0], [42, -178, 1.1, 1], [76, -138, 1.1, 0], [-8, -138, 1.2, 1], [36, -132, 1, 0], [-94, -112, .8, 1], [98, -112, .8, 1]];
      const beamC = api.layer(560, 460, g => { g.globalAlpha = 1; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = 60 + i * 130 + j * 34, y = 40 + j * 130; const p = [[x, y], [x + 104, y], [x + 132, y + 108], [x + 28, y + 108]]; for (const [w, a] of [[16, .1], [8, .16], [0, .5]]) { poly(g, p); g.fillStyle = g.strokeStyle = `rgba(255,236,190,${a})`; g.lineJoin = 'round'; g.lineWidth = w; if (w) g.stroke(); else g.fill(); } } }, .6);

      /* ---------- 庭の場面: 0 春の虹 / 1 ちょうちんの夜 / 2 雪 / 3 こいのぼり / 4 もみじ。使う前に焼く ---------- */
      const SC = [{}], star4 = (g, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * .36 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); };
      const puff = (c, fn) => [0, 1].map(j => api.layer(130, 110, g => { for (let i = 0; i < 24; i++) { const a = rr(0, TAU), r = Math.sqrt(R()) * 44; g.save(); g.translate(65 + Math.cos(a) * r * 1.1, 55 + Math.sin(a) * r * .85); g.rotate(rr(0, 6)); fn(g, c[(i + j) % c.length], rr(.8, 1.2)); g.restore(); } }));
      function koiArt(i, c) { // 千代紙のこいのぼり（口が右・しっぽが左）
        return api.layer(250, 72, g => { const P = [[4, 4], [34, 20], [60, 14], [130, 6], [246, 8], [246, 64], [130, 66], [60, 58], [34, 52], [4, 68], [18, 36]], ip = paper(i); g.save(); poly(g, P); g.clip(); g.drawImage(ip.f, 0, -140, SH, SH); g.fillStyle = 'rgba(255,253,244,.92)'; g.beginPath(); g.moveTo(176, 0); g.quadraticCurveTo(160, 36, 176, 72); g.lineTo(250, 72); g.lineTo(250, 0); g.fill(); g.strokeStyle = 'rgba(255,253,244,.8)'; g.lineWidth = 3.5; for (const x of [146, 116, 86]) { g.beginPath(); g.moveTo(x + 14, 0); g.quadraticCurveTo(x, 36, x + 14, 72); g.stroke(); } const q = g.createLinearGradient(0, 0, 0, 72); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(70,20,70,.28)'); g.fillStyle = q; g.fillRect(0, 0, 250, 72); g.fillStyle = c; g.fillRect(238, 0, 12, 72); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.arc(210, 30, 14, 0, TAU); g.fill(); g.fillStyle = '#3f2630'; g.beginPath(); g.arc(212, 30, 9, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(208, 26, 3.4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,120,130,.6)'; g.beginPath(); g.ellipse(200, 52, 8, 5, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.6; poly(g, P); g.stroke(); });
      }
      function prep(k) {
        if (SC[k]) return SC[k]; const o = SC[k] = {}; o.hill = BL(BLEED.w, GY - 140, BLEED.x, 140, g => hills(g, PAL[k]), .7); o.fringe = fringeOf(PAL[k], .7);
        if (k === 1) {
          o.star = api.layer(44, 44, g => { g.translate(22, 22); api.glow(g, 0, 0, 21, '#fff3c0', .5, false); star4(g, 13, '#fff6cf'); });
          o.moon = api.layer(230, 230, g => { g.translate(115, 115); api.glow(g, 0, 0, 114, '#fff2c4', .55, false); pleat(g, 76, 40, '#ffe9a6', '#fff6d2'); const q = g.createRadialGradient(-20, -26, 6, 0, 0, 80); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(230,170,90,.25)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 76, 0, TAU); g.fill(); g.fillStyle = '#fff8df'; g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,140,140,.5)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 29, 11, 9, 6, 0, 0, TAU); g.fill(); } g.strokeStyle = '#7a4a52'; g.lineWidth = 4; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 17, -3, 8, .12 * PI, .88 * PI); g.stroke(); } g.beginPath(); g.arc(0, 8, 8, .15 * PI, .85 * PI); g.stroke(); });
          o.lamp = [['#ff7f6b', '#ffd98a'], ['#ffb347', '#fff0a8'], ['#f77fb0', '#ffd5e6']].map(([c, l]) => api.layer(120, 150, g => { g.translate(60, 70); api.glow(g, 0, 0, 60, l, .8, false); g.fillStyle = '#6b4038'; api.rr(g, -17, -41, 34, 9, 3); g.fill(); api.rr(g, -17, 32, 34, 9, 3); g.fill(); const q = g.createRadialGradient(0, 4, 4, 0, 0, 44); q.addColorStop(0, '#fffbe0'); q.addColorStop(.45, l); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 35, 35, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(140,50,50,.28)'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { const y = i * 12, w = Math.sqrt(35 * 35 - y * y); g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 5, w, y); g.stroke(); } g.strokeStyle = c; g.lineWidth = 3; for (const x of [-5, 0, 5]) { g.beginPath(); g.moveTo(x, 41); g.lineTo(x * 1.3, 62); g.stroke(); } }));
          o.fire = [['#ff9db6', '#ffe08a'], ['#8fd8ff', '#fff6cf'], ['#ffc65c', '#ff8f6b'], ['#c9a6ff', '#ffd9f0']].map(([a, b]) => api.layer(220, 220, g => { g.translate(110, 110); for (const [n, r0, r1, c, w] of [[16, 50, 104, a, 7], [12, 26, 64, b, 6]]) for (let i = 0; i < n; i++) { g.save(); g.rotate((i + (n === 12 ? .5 : 0)) / n * TAU); g.fillStyle = c; g.beginPath(); g.moveTo(0, -r1); g.lineTo(w, -r1 + 15); g.lineTo(0, -r0); g.lineTo(-w, -r1 + 15); g.fill(); g.restore(); } star4(g, 17, '#fffbe6'); }));
          o.bug = api.layer(40, 40, g => api.glow(g, 20, 20, 20, '#f4ff9a', 1, false));
        }
        if (k === 2) {
          o.puff = puff(['#ffffff', '#f4f9ff', '#e3edfb'], (g, c, z) => { g.fillStyle = 'rgba(120,140,190,.12)'; g.beginPath(); g.arc(1, 3, 15 * z, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 14 * z, 0, TAU); g.fill(); });
          o.flake = [api.layer(48, 48, g => { g.translate(24, 24); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -20); g.moveTo(-6, -17); g.lineTo(0, -11); g.lineTo(6, -17); g.moveTo(-5, -9); g.lineTo(0, -5); g.lineTo(5, -9); g.stroke(); g.restore(); } }), api.layer(24, 24, g => { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(12, 12, 12, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(12, 12, 8, 0, TAU); g.fill(); })];
          o.man = api.layer(150, 170, g => { g.translate(75, 158); api.shadow(g, 0, 0, 58, 12, .3); api.ball(g, 0, -40, 44, '#f3f7ff'); api.ball(g, 0, -98, 32, '#fafcff'); g.fillStyle = '#f0618f'; api.rr(g, -30, -76, 60, 13, 6); g.fill(); api.rr(g, 12, -72, 14, 34, 5); g.fill(); g.fillStyle = '#3f2630'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 11, -103, 4.4, 5.4, 0, 0, TAU); g.fill(); } g.fillStyle = '#ff8f4d'; g.beginPath(); g.moveTo(-4, -97); g.lineTo(20, -92); g.lineTo(-3, -89); g.fill(); g.fillStyle = 'rgba(255,140,150,.6)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 21, -93, 6, 4, 0, 0, TAU); g.fill(); } g.fillStyle = '#5fae8f'; g.beginPath(); g.moveTo(-26, -122); g.lineTo(-20, -152); g.lineTo(20, -152); g.lineTo(26, -122); g.fill(); g.fillStyle = '#3f8a70'; api.rr(g, -33, -126, 66, 9, 4); g.fill(); g.fillStyle = '#8e68cf'; for (const y of [-52, -34]) { g.beginPath(); g.arc(0, y, 4.4, 0, TAU); g.fill(); } });
        }
        if (k === 3) { o.puff = puff(['#8fd46f', '#b7e680', '#6fc06a', '#d3f0a0'], (g, c, z) => { g.scale(z, z); for (const [dy, q] of [[3, 'rgba(40,90,50,.16)'], [0, c]]) { g.fillStyle = q; g.beginPath(); g.moveTo(0, 17 + dy); g.quadraticCurveTo(-15, 2 + dy, 0, -18 + dy); g.quadraticCurveTo(15, 2 + dy, 0, 17 + dy); g.fill(); } g.strokeStyle = 'rgba(255,255,230,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 13); g.lineTo(0, -11); g.stroke(); }); o.koi = [koiArt(7, '#fff'), koiArt(0, '#ffe08a'), koiArt(2, '#fff')]; }
        if (k === 4) o.puff = puff(['#e5504f', '#f58a3c', '#ffb84d', '#d63f4a'], (g, c, z) => { g.scale(z, z); g.fillStyle = 'rgba(120,40,40,.14)'; g.beginPath(); g.arc(1, 3, 12, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i / 10 * TAU, q = i % 2 ? 7 : 17; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,240,200,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -12); g.moveTo(-9, -3); g.lineTo(0, 4); g.lineTo(9, -3); g.stroke(); });
        return o;
      }
      const sceneOf = n => n < 3 ? 0 : (Math.floor(n / 3) - 1) % 5;
      // 生まれた子の数だけ増える、千代紙の小旗
      const flagC = []; const flagOf = i => flagC[i] || (flagC[i] = api.layer(44, 52, g => { const P = [[3, 3], [41, 3], [22, 48]]; g.fillStyle = 'rgba(110,40,60,.16)'; g.beginPath(); g.moveTo(5, 6); g.lineTo(44, 6); g.lineTo(24, 52); g.fill(); g.save(); poly(g, P); g.clip(); g.drawImage(paper(i).f, -60, -60, SH * .62, SH * .62); const q = g.createLinearGradient(0, 0, 40, 40); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(90,24,72,.12)'); g.fillStyle = q; g.fillRect(0, 0, 44, 52); g.restore(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; poly(g, P); g.stroke(); }));

      /* ================= うごくもの ================= */
      let T = 0, joy = 0, look = [CX, CY], lookW = 0; const motes = api.motes(190), hop = api.spring(0, 170, 11);
      const FL = [[650, 424], [716, 452], [792, 402], [858, 446], [934, 412], [1006, 454], [1084, 408], [1150, 452], [1226, 420], [1304, 450], [40, 452], [-30, 420], [1380, 424], [612, 456], [880, 384], [1040, 380], [1190, 386], [1460, 446]].map((p, i) => ({ x: p[0], y: p[1], c: i % 6, s: .5 + (i * 7 % 5) * .06, at: .06 + (i * 5 % 18) / 18 * .86, open: api.spring(0, 120, 9), sw: api.spring(0, 60, 4), poke: 0 }));
      const hang = [[262, 128, 0, 'k', 0], [1030, 84, 1.1, 'k', 1], [1284, 118, 2, 'k', 2], [386, 92, .6, 'c', 0, 1], [1004, 214, 2.4, 'c', 1, .7], [1172, 72, 3.6, 'c', 0, .92]].map(h => ({ x: h[0], y: h[1], ph: h[2], k: h[3], i: h[4], s: h[5] || 1, a: api.spring(0, 16, 1.4) }));
      const pads = [{ x: 566, y: 436, b: api.spring(0, 90, 7) }, { x: 96, y: 430, b: api.spring(0, 90, 7) }];
      let count = 0, bloom = 0, flow = .0, sunY = 0, fest = null, bow = 0, storm = 0, seen = [], total = 0;
      let scn = 0, prev = 0, scT = 1; const V = [1, 0, 0, 0, 0], vv = k => smooth(V[k]); // 今の場面 / 前の場面 / 入れかわりの進み
      const flags = [], far = [], fire = []; let flagT = 9, fireT = 1; const STARS = Array.from({ length: 26 }, (_, i) => [((i * 197.3) % 1500) - 70, 40 + (i * 83.7) % 190, .5 + (i * 37 % 10) / 14, i * 1.7]);
      const LAMPS = [[214, 96], [330, 74], [448, 112], [806, 70], [916, 108], [1030, 72], [1144, 104], [1262, 76], [96, 72], [1384, 100], [-60, 96], [1500, 74]];
      const sunXY = () => [812 - 62 * smooth(sunY), 248 - 132 * smooth(sunY) + (sunY < 0 ? -sunY * 130 : 0)];
      const pets = [];

      /* 庭の住人 */
      // 手前4か所・池のむこう3か所。いつも空いた所へ着地し、古い子は 手前 → 池のむこう → 山のおか へゆずる
      const SPOT = [[908, 444], [1104, 438], [718, 440], [1296, 442], [344, 345], [480, 348], [208, 348]], FRONT = [0, 1, 2, 3], BACK = [4, 5, 6];
      const FARX = [280, 812, 1184, 412, 556], farXY = i => [FARX[i], 332 + Math.sin(FARX[i] * .0085 + 2.4) * 11 + Math.sin(FARX[i] * .01955 + 4.8) * 4.4];
      let farN = 0; const farC = api.canvas(5 * 116, 108);
      function farDraw(i, kind, slot) { const g = farC.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(i * 116, 0, 116, 108); g.beginPath(); g.rect(i * 116, 0, 116, 108); g.clip(); g.translate(i * 116 + 58, 100); g.scale(.36, .36); fig(g, kind, slot, { t: 0, joy: 0, sq: 0, wag: 0, nod: 0 }); g.restore(); }
      const taken = q => pets.some(p => p.spot === q && !p.out && !(p.trip && p.trip.far));
      const oldest = list => pets.find(p => list.includes(p.spot) && !p.trip && !p.out);
      const send = (p, x, y, toFar) => { p.trip = { t: 0, x0: p.x, y0: p.y, x1: x, y1: y, far: toFar }; p.dir = x < p.x ? -1 : 1; p.leap = 0; p.u = 1; p.sq.kick(-4); };
      function toHill(p) { const i = farN++ % 5; if (far[i]) far[i].bye = .001; const c = farXY(i); send(p, c[0], c[1], true); p.trip.i = i; }
      function spotFor(kind) {
        if (kind === 'frog') for (const q of [20, 21]) if (!taken(q)) return q;
        const free = FRONT.filter(q => !taken(q)); if (free.length) { let b = free[0], bs = -1; for (const q of free) { let n = 400; for (const p of pets) if (p.spot >= 0 && p.spot < 4) n = Math.min(n, Math.abs(SPOT[p.spot][0] - SPOT[q][0])); n += api.rand() * 60; if (n > bs) { bs = n; b = q; } } return b; }
        const m = oldest(FRONT); if (!m) return 0; const at = m.spot; let q = BACK.find(q => !taken(q)); if (q === undefined) { const o = oldest(BACK); if (o) { q = o.spot; o.spot = -1; toHill(o); } else q = 4; }
        m.spot = q; send(m, SPOT[q][0], SPOT[q][1], false); return at;
      }
      const spotXY = i => i >= 20 ? [pads[i - 20].x, pads[i - 20].y - 4] : SPOT[i];
      const swimX = () => { const q = pets.filter(p => FIG[p.kind].type === 'swim' && !p.out).pop(); return q ? (q.x > 300 ? api.range(200, 240) : api.range(400, 450)) : api.range(200, 430); };
      const homeFor = (kind, spot) => { const ty = FIG[kind].type; if (ty === 'swim') return [swimX(), kind === 'swan' ? 412 : 436]; if (ty === 'fly') return [api.range(420, 980), api.range(180, 280)]; return spotXY(spot); };
      const depth = y => lerp(.3, .47, clamp((y - 340) / 110, 0, 1));
      function settle(kind, pi, x, y, spot) {
        let slot = freeSlots.pop(); if (!slot) { slot = newSlot(.52); slots.push(slot); } bake(slot, kind, finals[kind] || (finals[kind] = finished(kind)), paper(pi));
        const p = { kind, slot, pi, spot, x, y, tx: x, ty: y, dir: kind === 'swan' || api.rand() < .5 ? 1 : -1, face: 1, wait: api.range(.6, 1.6), u: 1, x0: x, y0: y, z: 0, sq: api.spring(0, 190, 11), joy: 1.4, bl: api.range(0, 4), ph: api.range(0, 6), leap: 0, spout: 0, out: 0, wag: 0, hops: 0 }; p.face = p.dir; pets.push(p); return p;
      }
      const finals = {};
      function jump(p, k = 1) { if (p.leap > 0 && FIG[p.kind].type !== 'swim') return; p.leapT = .62; p.leap = .62; p.leapH = 74 * k; p.sq.kick(-3); p.joy = Math.max(p.joy, 1); p.spout = 1; }
      function stepPet(p, dt) {
        const F = FIG[p.kind], ty = F.type; p.joy = Math.max(0, p.joy - dt); p.sq.step(dt); p.spout = Math.max(0, p.spout - dt * .55); p.bl += dt; p.wag += dt * (p.joy > 0 ? 15 : 5);
        p.face = lerp(p.face, p.dir, 1 - Math.exp(-15 * dt)); let z = 0;
        if (p.leap > 0) { p.leap -= dt; const u = 1 - Math.max(0, p.leap) / p.leapT; z = Math.sin(u * PI) * p.leapH; if (p.leap <= 0) { p.sq.kick(5); if (ty === 'swim') splash(p.x, p.y - 6, 7); } }
        if (p.trip) { const t = p.trip; t.t += dt / .95; const u = Math.min(1, t.t); p.x = lerp(t.x0, t.x1, u); p.y = lerp(t.y0, t.y1, u); p.z = Math.sin(u * PI) * 120; p.joy = 1; if (u >= 1) { p.trip = null; p.z = 0; if (t.far) { farDraw(t.i, p.kind, p.slot); far[t.i] = { kind: p.kind, pi: p.pi, ph: api.range(0, 6), hop: .4, bye: 0 }; save(); return false; } p.sq.kick(6); p.wait = 1; } return true; }
        if (p.out) { p.out += dt / 1.5; const u = p.out; p.x = lerp(p.x0, p.ox, u); p.y = lerp(p.y0, 300, u) - Math.sin(u * PI) * 190; p.z = 0; return u < 1; }
        if (ty === 'swim') { p.x += p.dir * dt * (p.kind === 'swan' ? 24 : 30) * (p.joy > 0 ? 1.7 : 1); p.tc = Math.max(0, (p.tc || 0) - dt); for (const q of pets) if (q !== p && !q.out && FIG[q.kind].type === 'swim') { const dx = q.x - p.x, a = Math.abs(dx); if (a < 170) { p.x -= (dx < 0 || (dx === 0 && p.y > q.y) ? -1 : 1) * dt * 26 * (1 - a / 170); if (a < 130 && dx * p.dir > 0 && !p.tc) { p.dir = -p.dir; p.tc = 2.6; } } } if (p.x > 456) p.dir = -1; if (p.x < 196) p.dir = 1; if (p.leap <= 0) z = Math.sin(T * 1.7 + p.ph) * 3.5; p.wait -= dt; if (p.wait < 0) { p.wait = api.range(5, 10); if (p.kind === 'whale') { p.spout = 1; if (api.rand() < .5) { p.leapT = p.leap = .9; p.leapH = 62; } } } }
        else if (ty === 'fly') { p.wait -= dt; if (p.wait < 0) { p.wait = api.range(1.6, 3.4); const f = api.rand() < .55 ? api.pick(FL.filter(q => q.x > -20 && q.x < 1340 && !pets.some(o => o !== p && Math.abs(o.x - q.x) < 88 && FIG[o.kind].type !== 'swim')).concat({ x: 640, y: 210 })) : null; p.tx = f ? f.x : api.range(220, 1180); p.ty = f ? f.y - 74 : api.range(130, 330); } const dx = p.tx - p.x, dy = p.ty - p.y; p.x += clamp(dx * 1.1, -130, 130) * dt; p.y += clamp(dy * 1.2, -90, 90) * dt; if (Math.abs(dx) > 26) p.dir = Math.sign(dx); z += Math.sin(T * 3.1 + p.ph) * 9; }
        else if (p.u < 1) { const hopT = ty === 'hop' ? .44 : .3; p.u = Math.min(1, p.u + dt / hopT); const e = smooth(p.u); p.x = lerp(p.x0, p.nx, e); p.y = lerp(p.y0, p.ny, e); if (p.leap <= 0) z = Math.sin(p.u * PI) * (ty === 'hop' ? 34 : 12); if (p.u >= 1) { p.sq.kick(ty === 'hop' ? 3.2 : 1.5); if (--p.hops > 0) nextHop(p); else p.wait = api.range(1, 4); } }
        else { p.wait -= dt; if (p.wait < 0) { if (p.spot >= 20) { p.wait = api.range(2, 5); jump(p, .35); pads[p.spot - 20].b.kick(4); return true; } const m = spotXY(p.spot), w = p.spot > 3 ? 26 : 22; p.tx = m[0] + api.range(-w, w); p.ty = m[1] + api.range(-6, 6); p.hops = Math.ceil(hyp(p.tx - p.x, p.ty - p.y) / (ty === 'hop' ? 66 : 36)); p.hops = Math.min(p.hops, 9); nextHop(p); } }
        p.z = z; return true;
      }
      function nextHop(p) { const d = hyp(p.tx - p.x, p.ty - p.y), st = Math.min(d, FIG[p.kind].type === 'hop' ? 66 : 36); if (d < 4) { p.hops = 0; p.wait = 1.5; return; } p.x0 = p.x; p.y0 = p.y; p.nx = p.x + (p.tx - p.x) / d * st; p.ny = p.y + (p.ty - p.y) / d * st; p.u = 0; if (Math.abs(p.tx - p.x) > 8) p.dir = Math.sign(p.tx - p.x); }
      function drawPet(g, p) {
        const F = FIG[p.kind], s = F.type === 'swim' ? .42 : F.type === 'fly' ? .34 : depth(p.y); let k = s; if (p.out) k = s * (1 - p.out * .75); if (p.trip && p.trip.far) k = lerp(depth(p.trip.y0), .18, p.trip.t);
        if (F.type !== 'swim' && !p.out) api.shadow(g, p.x, F.type === 'fly' ? Math.max(p.y + 70, 400) : p.y, (F.type === 'fly' ? 90 : 150) * s * (1 - p.z / 260), 26 * s, F.type === 'fly' ? .12 : .3);
        const lx = clamp((look[0] - p.x) / 300, -1, 1) * lookW * Math.sign(p.face || 1), ly = clamp((look[1] - p.y) / 260, -1, 1) * lookW;
        g.save(); g.translate(p.x, p.y - p.z); if (F.type === 'swim') g.rotate(Math.sin(T * 1.3 + p.ph) * .035 - (p.leap > 0 ? Math.cos((1 - p.leap / p.leapT) * PI) * .42 * p.dir : 0)); else if (p.u < 1 && F.type === 'walk') g.rotate(Math.sin(p.hops * PI + p.u * PI) * .07 * (p.hops % 2 ? 1 : -1));
        const fc = Math.abs(p.face) < .3 ? .3 * Math.sign(p.face || 1) : p.face; g.scale(k * (F.type === 'fly' ? 1 : fc), k);
        fig(g, p.kind, p.slot, { lite: 1, t: T, joy: p.joy > .1 ? 1 : 0, blink: p.bl % 3.9 < .13, lx, ly, sq: p.sq.v * .1, wag: p.kind === 'dog' ? Math.sin(p.wag * 1.6) * .28 : F.type === 'swim' ? (p.kind === 'swan' ? Math.max(0, Math.sin(p.wag * .5)) * .3 * (p.joy > 0 ? 2.4 : .5) : Math.sin(p.wag * .6) * .3) : Math.sin(p.wag * .5) * .12, flap: .3 + .7 * Math.abs(Math.sin(T * (p.joy > 0 ? 9 : 5.4) + p.ph)), tilt: p.dir * .14, spout: Math.min(1, p.spout * 2.4), nod: Math.sin(T * 1.9 + p.ph) * .03 }); g.restore();
      }
      function splash(x, y, n) { for (let i = 0; i < n; i++) motes.add({ x: x + api.range(-20, 20), y, vx: api.range(-110, 110), vy: api.range(-240, -100), g: 620, r: api.range(4, 7), kind: 'drop', color: api.pick(['#bfe7fb', '#ffffff', '#8fd0f3']), life: .7 }); }

      /* ---------- 紙と折り ---------- */
      let fs = sheet0(), gen = 1, kind = null, step = 0, mode = 'slide', mt = 0, pi = 0, nextPi = 1, handles = [], hold = null, anim = null, aw = 0, folds = 0;
      const pos = { x: CX, y: CY, r: 0, z: 1, fx: CX, fy: CY, fr: 0, fz: 1, tx: CX, ty: CY, tz: 1, u: 1 }, sqz = api.spring(0, 260, 13), slip = [api.spring(0, 150, 13), api.spring(0, 150, 13)], wob = api.spring(0, 130, 8);
      let crease = null, nb = null, bag = [], riff = 0, lastRub = 0;
      const draw1 = () => { if (!bag.length) { bag = PAPERS.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(api.rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === nextPi) bag.reverse(); } return bag.pop(); };
      const firstHandles = () => Object.keys(COR).map(c => ({ c, from: COR[c], to: pt(-COR[c][0] / A, -COR[c][1] / A), first: true }));
      const arm = list => { handles = list.map(h => ({ ...h, on: true, pick: picker(fs, h) })); };
      function newSheet() { fs = sheet0(); gen = 1; kind = null; step = 0; folds = 0; pi = nextPi; nextPi = draw1(); paper(pi); paper(nextPi); arm(firstHandles()); Object.assign(pos, { x: CX, y: CY, r: 0, z: 1, fx: CX, fy: CY, fr: 0, fz: 1, tx: CX, ty: CY, tz: 1, u: 1 }); mode = 'slide'; mt = 0; aw = 0; sfx.fx('whoosh', { vol: .5, deg: 2 }); if (count % 3 === 2) prep(sceneOf(count + 1)); }
      const toS = p => { const c = Math.cos(pos.r), s = Math.sin(pos.r), z = pos.z; return [pos.x + slip[0].v + (p[0] * c - p[1] * s) * z, pos.y + slip[1].v + (p[0] * s + p[1] * c) * z]; };
      const toM = (x, y) => { const c = Math.cos(pos.r), s = Math.sin(pos.r), dx = (x - pos.x - slip[0].v) / pos.z, dy = (y - pos.y - slip[1].v) / pos.z; return [dx * c + dy * s, -dx * s + dy * c]; };
      function recenter(rot) { const b = bbox(fs), z = clamp(Math.min(470 / b.w, 400 / b.h), 1, 1.28); pos.fr = rot ? -rot : 0; const c = Math.cos(pos.fr), s = Math.sin(pos.fr); pos.fx = pos.x; pos.fy = pos.y; pos.fz = pos.z; pos.r = pos.fr; pos.tx = CX - b.cx * z; pos.ty = CY - b.cy * z; pos.tz = z; pos.u = 0; }
      const NOTES = [0, 2, 3, 5, 7, 8];
      function commit(h, power) { // ぱたん
        const far = h.first ? (h.to[0] || h.to[1] ? 1 : 0) : 0, turnTo = h.alt && h.to === h.alt ? h.other : null, a = toS(h.from), b = toS(h.to), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = hyp(b[0] - a[0], b[1] - a[1]) || 1, tx = -(b[1] - a[1]) / L, ty = (b[0] - a[0]) / L;
        const d = [h.from[0] - h.to[0], h.from[1] - h.to[1]], dl = hyp(d[0], d[1]); crease = { c: [(h.from[0] + h.to[0]) / 2, (h.from[1] + h.to[1]) / 2], t: [-d[1] / dl, d[0] / dl], a: 0, pr: null };
        fs = fold(fs, h, gen++); folds++; let rot = 0;
        if (h.first) { kind = kindOf(h.c, far); rot = rad(REC[kind].rot); if (rot) { fs = turn(fs, rot); const c = Math.cos(rot), s = Math.sin(rot), q = v => [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; crease.c = q(crease.c); crease.t = q(crease.t); } step = 0; }
        else handles.splice(handles.indexOf(h), 1); if (turnTo) { kind = turnTo; handles = []; } else for (const q of handles) q.alt = null;
        const left = h.first ? [] : handles.filter(q => !q.first), st = REC[kind].steps; let done = false;
        if (h.first || !left.length) { if (!h.first) step++; if (step < st.length) arm(st[step]); else { handles = []; done = true; } } else arm(left);
        recenter(rot); sqz.kick(-4 - power * 3); wob.kick(api.range(-.3, .3)); aw = 0;
        sfx.fx('snap', { vol: .7 + power * .4, deg: folds - 1 }); sfx.note('pluck', NOTES[Math.min(folds - 1, 5)], { vol: .17 }); sfx.note('wood', NOTES[Math.min(folds - 1, 5)] - 5, { vol: .1, delay: .02 });
        for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) motes.add({ x: mid[0] + tx * i * 34, y: mid[1] + ty * i * 34, vx: tx * i * 26 + (b[0] - a[0]) / L * s * api.range(50, 130), vy: ty * i * 26 + (b[1] - a[1]) / L * s * api.range(50, 130) - 20, drag: 3, r: api.range(5, 10) * (.8 + power * .5), kind: i % 2 ? 'puff' : 'spark', color: i % 2 ? 'rgba(255,250,240,.8)' : '#ffe9a8', life: api.range(.35, .6) });
        joy = Math.max(joy, .7); hop.kick(3);
        if (done) { mode = 'birth'; mt = 0; } else mode = 'ready';
      }
      const release = (h, Q, to, power) => { anim = { h: { ...h, to }, q0: Q.slice(), Q: Q.slice(), t: 0, d: clamp(hyp(Q[0] - to[0], Q[1] - to[1]) / 1500, .06, .24), power, src: h }; mode = 'snap'; hold = null; };

      /* 誕生 */
      function born() {
        const ip = paper(pi); bake(big, kind, fs, ip); const b = toS([0, 0]), F = FIG[kind], c = toS(F.hc);
        nb = { kind, pi, x: CX, y: F.type === 'swim' ? CY + 70 : F.type === 'fly' ? CY : CY + 170, t: 0, h0: null, s: 1, spot: -1, home: null, z: 0, sq: api.spring(0, 200, 10), flip: 1, fx: total % 3 };
        nb.spot = F.type === 'walk' || F.type === 'hop' ? spotFor(kind) : -1; nb.home = homeFor(kind, nb.spot); nb.h0 = [c[0] - nb.x, c[1] - nb.y, pos.z]; if (kind === 'butterfly') { nb.bx = c[0]; nb.x = c[0]; nb.y = c[1]; }
        api.spark(CX, CY - 60); total++; joy = 3; hop.kick(6); mode = 'wait'; mt = 0;
        if (!seen.includes(kind)) seen.push(kind); if (seen.length >= KINDS.length) seen = [kind];
        const P = PAPERS[pi]; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + api.range(-.1, .1), v = api.range(240, 620); motes.add({ x: CX, y: CY - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 330, drag: 1.5, r: api.range(8, 15), kind: i % 3 === 0 ? 'petal' : i % 3 === 1 ? 'paper' : 'spark', color: api.pick([P.a, P.b, '#ffd357', '#ffffff', '#ff9db6']), life: api.range(1, 1.9), spin: api.range(-5, 5), rot: api.range(0, 6), sway: 30 }); }
        
        const base = total % 3; [0, 2, 4, 5, 7].forEach((n, i) => sfx.note('musicbox', n + base, { vol: .13, delay: i * .08 })); sfx.fx('cheer', { vol: .55, delay: .1 }); for (const p of pets) jump(p, .8); for (const f of FL) f.sw.kick(api.range(-3, 3));
      }
      function landed() {
        const F = FIG[nb.kind]; const sw = F.type === 'swim' || F.type === 'fly' ? pets.filter(p => !p.out && FIG[p.kind].type === F.type) : []; if (sw.length >= 2) { const o = sw[0]; o.out = .001; o.x0 = o.x; o.y0 = o.y; o.ox = api.range(500, 820); }
        const p = settle(nb.kind, nb.pi, nb.home[0], nb.home[1], nb.spot); p.dir = p.face = nb.flip; p.sq.kick(7); if (F.type === 'swim') { splash(p.x, p.y - 4, 14); sfx.fx('splash', { vol: .7 }); } else { sfx.fx('thud', { vol: .35, deg: 3 }); for (let i = 0; i < 8; i++) motes.add({ x: p.x + api.range(-30, 30), y: p.y, vx: api.range(-130, 130), vy: api.range(-190, -60), g: 320, drag: 1, r: 8, kind: 'petal', color: api.pick(['#ffc3d3', '#fff', '#bfe6a0']), life: 1, spin: 4 }); }
        nb = null; count++; flags[(count - 1) % 26] = p.pi; flagT = 0; { const x = 196 + ((count - 1) % 26) * 44; for (let i = 0; i < 6; i++) motes.add({ x: x + api.range(-16, 16), y: 44, vx: api.range(-60, 60), vy: api.range(-20, 70), g: 60, r: 8, kind: 'spark', color: '#ffe9a8', life: .8 }); } for (const f of FL) if (hyp(f.x - p.x, f.y - p.y) < 190) f.sw.kick(api.range(-5, 5)); [3, 5, 7].forEach((n, i) => sfx.note('bell', n, { vol: .08, delay: i * .1 }));
        if (count % 3 === 0) { fest = { t: 0, k: sceneOf(count) }; toScene(sceneOf(count)); joy = 4; sfx.fx('cheer', { vol: .6, delay: .15 }); [0, 2, 3, 5, 7, 8, 10].forEach((n, i) => sfx.note(fest.k === 2 ? 'musicbox' : fest.k === 4 ? 'marimba' : 'bell', n, { vol: .09, delay: .3 + i * .13 })); sfx.fx(fest.k === 3 ? 'whoosh' : 'sparkle', { delay: .9 }); }
        save();
      }
      function toScene(k) { prep(k); if (k === scn) return; prev = scn; scn = k; scT = 0; }
      /* 思い出: 生まれた数・庭の子・小旗。知らない中身なら新しく始める */
      function save() {
        const m = api.memo; m.v = 1; m.n = count; m.seen = seen.map(k => KINDS.indexOf(k)); m.pets = pets.filter(p => !p.out && !(p.trip && p.trip.far)).map(p => [KINDS.indexOf(p.kind), p.pi, p.spot]); m.far = far.map(f => f && !f.bye ? [KINDS.indexOf(f.kind), f.pi] : 0); m.farN = farN; m.flags = flags.slice();
      }
      function recall() {
        const m = api.memo, int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, okK = q => Array.isArray(q) && int(q[0], 0, KINDS.length - 1) && int(q[1], 0, 9); if (!m || m.v !== 1 || !int(m.n, 1, 1e6) || !Array.isArray(m.pets)) return false;
        count = total = m.n; if (Array.isArray(m.seen)) seen = [...new Set(m.seen.filter(k => int(k, 0, KINDS.length - 1)).map(k => KINDS[k]))]; const used = [], num = { swim: 0, fly: 0 };
        for (const q of m.pets.slice(0, 16)) { if (!okK(q)) continue; const kind = KINDS[q[0]], ty = FIG[kind].type; let spot = -1; if (ty === 'walk' || ty === 'hop') { spot = int(q[2], 0, 6) || (kind === 'frog' && int(q[2], 20, 21)) ? q[2] : -1; if (spot < 0 || used.includes(spot)) continue; used.push(spot); } else if (++num[ty] > 2) continue; const h = homeFor(kind, spot), p = settle(kind, q[1], h[0], h[1], spot); p.joy = 0; if (ty === 'swim') { p.x = 90 + num.swim * 130; } }
        if (Array.isArray(m.far)) m.far.slice(0, 5).forEach((q, i) => { if (!okK(q)) return; const kind = KINDS[q[0]]; if (!FIG[kind].body) return; bake(big, kind, finals[kind] || (finals[kind] = finished(kind)), paper(q[1])); farDraw(i, kind, big); far[i] = { kind, pi: q[1], ph: i * 1.3, hop: 0, bye: 0 }; }); farN = int(m.farN, 0, 1e6) ? m.farN : far.length;
        if (Array.isArray(m.flags)) m.flags.slice(0, 26).forEach((q, i) => { flags[i] = int(q, 0, 9) ? q : i % 10; });
        bloom = clamp(count / 6, 0, 1); flow = clamp(count / 3, .4, 1); scn = prev = sceneOf(count); prep(scn); V.fill(0); V[scn] = 1; bow = count >= 3 && scn === 0 ? 1 : 0; sunY = sunGoal(); for (const f of FL) if (bloom >= f.at - .02) f.open.v = f.open.to = 1; return pets.length > 0;
      }
      const sunGoal = () => count < 3 ? count * .2 : [1, -.95, .3, .95, .16][scn];
      nextPi = draw1(); newSheet();
      { const a = draw1(), b = draw1(); if (!recall()) { const s = settle('swan', a, 300, 412, -1), m = settle('frog', b, pads[0].x, pads[0].y - 4, 20); s.joy = m.joy = 0; } }

      /* ---------- 折り鶴（群れ・遠くを飛ぶ） ---------- */
      function crane(g, c, fl) { const P = (p, k) => { g.fillStyle = tone(c, k); poly(g, p); g.fill(); }; P([[-6, 6], [-62, -30], [-30, 8]], -.12); P([[8, 4], [50, -34], [24, 10]], .1); P([[50, -34], [66, -22], [44, -26]], -.1); P([[-34, 6], [2, -8], [34, 6], [0, 24]], .16); P([[-34, 6], [0, 24], [34, 6], [0, 10]], -.18); P([[-20, 2], [6, -70 * fl], [16, 2]], .34); P([[6, -70 * fl], [16, 2], [24, 4]], -.06); }

      /* ================= 更新 ================= */
      function update(dt) {
        T += dt; joy = Math.max(0, joy - dt); hop.step(dt); sqz.step(dt); wob.step(dt); slip[0].step(dt); slip[1].step(dt); motes.update(dt); riff = Math.max(0, riff - dt); if (crease && (crease.a += dt / .5) > 1) crease = null;
        lookW = lerp(lookW, hold ? 1 : .0 + (nb ? 1 : .35), 1 - Math.exp(-5 * dt)); if (nb) { look[0] = nb.x; look[1] = nb.y - 80; }
        mt += dt; aw = Math.min(1, aw + dt * 1.6);
        if (pos.u < 1) { pos.u = Math.min(1, pos.u + dt / .42); const e = easeBack(pos.u) * .35 + smooth(pos.u) * .65; pos.x = lerp(pos.fx, pos.tx, e); pos.y = lerp(pos.fy, pos.ty, e); pos.r = pos.fr * (1 - e); pos.z = lerp(pos.fz, pos.tz, e); }
        if (mode === 'slide' && mt > .62) { mode = 'ready'; aw = 0; sqz.kick(-2.5); sfx.fx('thud', { vol: .22, deg: 5 }); }
        nudge = Math.max(0, nudge - dt); if (mode === 'ready' && !hold && handles.length === 1 && kind && step === REC[kind].steps.length - 1) { itch += dt; if (itch > 1.5) { itch = 0; wob.kick(api.pick([-1.5, 1.5])); sqz.kick(3.2); } } else itch = .7;
        if (hold) stepHold(dt);
        if (mode === 'snap' && anim) { anim.t += dt / anim.d; const u = Math.min(1, anim.t), e = u * u; anim.Q[0] = lerp(anim.q0[0], anim.h.to[0], e); anim.Q[1] = lerp(anim.q0[1], anim.h.to[1], e); if (u >= 1) { const a = anim; anim = null; const h = a.src; h.to = a.h.to; commit(h, a.power); } }
        for (const h of handles) if (h.back) { const b = h.back; b.t += dt / .4; const e = easeOut(b.t); const [ax, ay] = AX(h), pp = (b.pop || 0) * Math.sin(PI * clamp(b.t, 0, 1)), r = shown(h); b.Q[0] = lerp(b.q0[0], r[0], e) + ax * pp; b.Q[1] = lerp(b.q0[1], r[1], e) + ay * pp; if (b.t >= 1) { h.back = null; aw = Math.min(aw, .2); } }
        if (mode === 'birth') { if (mt > .24 && mt - dt <= .24) { sfx.fx('pop', { vol: .7, deg: 4 }); sfx.note('bell', 7, { vol: .1 }); } if (mt > .62) born(); }
        if (mode === 'wait' && mt > 1.55) newSheet();
        if (nb) stepBorn(dt);
        for (let i = pets.length - 1; i >= 0; i--) if (!stepPet(pets[i], dt)) { freeSlots.push(pets[i].slot); pets.splice(i, 1); }
        const bt = clamp(count / 6, 0, 1); bloom += clamp(bt - bloom, -dt * .35, dt * .22); flow += clamp((count ? clamp(count / 3, .4, 1) : .0) - flow, -dt, dt * .4); { const q = sunGoal(); sunY += clamp(q - sunY, -dt * 1.25, dt * .6); } scT = Math.min(1, scT + dt / 1.5); for (let k = 0; k < 5; k++) V[k] = clamp(V[k] + (k === scn ? dt : -dt) / 1.5, 0, 1); flagT += dt;
        for (const f of FL) { f.open.to = bloom >= f.at - .02 || f.poke > 0 ? 1 : 0; f.poke = Math.max(0, f.poke - dt); f.open.step(dt); f.sw.step(dt); }
        for (const h of hang) h.a.step(dt); for (const p of pads) p.b.step(dt);
        if (fest) { fest.t += dt; const t = fest.t; if (Math.floor(t / .5) !== Math.floor((t - dt) / .5) && t < 3) for (const p of pets) if (!p.out) jump(p, .6); if (fest.k !== 1 && fest.k !== 2 && t < 4) storm = 1; if (t > 6) fest = null; }
        // 夜: 花火（場面の始まりは続けて、あとは ときどき1つ）
        if (scn === 1 && scT >= .7 && (fireT -= dt) <= 0) { const big2 = fest && fest.k === 1; fireT = big2 ? .42 : api.range(5, 8); fire.push({ x: api.range(170, 1240), y: api.range(70, 190), t: 0, c: Math.floor(api.rand() * 4), s: api.range(.75, 1.25) }); if (big2) sfx.note('bell', Math.floor(api.range(3, 11)), { vol: .06 }); }
        for (let i = fire.length - 1; i >= 0; i--) if ((fire[i].t += dt / 1.5) >= 1) fire.splice(i, 1);
        for (const f of far) if (f) { f.hop = Math.max(0, f.hop - dt); if (f.bye) f.bye = Math.min(1, f.bye + dt / .5); }
        bow = clamp(bow + (count >= 3 && scn === 0 ? dt * .6 : -dt), 0, 1); storm = Math.max(0, storm - dt * .3);
        const COL = scn === 4 ? ['#e5504f', '#f58a3c', '#ffb84d', '#d63f4a'] : scn === 3 ? ['#a6de78', '#d3f0a0', '#ffffff', '#7fcf74'] : ['#ffc3d3', '#ffd9e2', '#fff4f6', '#ff9db6'], rate = scn === 2 ? 0 : .35 + bloom * (scn === 4 ? 1.3 : .9) + (storm > 0 ? (scn === 4 ? 6 : 9) * storm : 0) + (fest && fest.t < 3 ? 3 : 0); petalAcc += rate * dt; while (petalAcc > 1) { petalAcc -= 1; const st = storm > 0 || fest || (scn === 4 && api.rand() < .5); motes.add({ x: st ? api.range(-100, 1466) : api.range(1080, 1340), y: st ? api.range(-60, 60) : api.range(190, 300), vx: api.range(-46, -12) * (scn === 3 && st ? 3 : 1), vy: api.range(28, 60) * (st ? 2 : 1), r: api.range(6, 10), kind: scn > 2 ? 'leaf' : 'petal', color: api.pick(COL), life: st ? 5 : 4, spin: api.range(-2, 2), rot: api.range(0, 6), sway: 40, drag: 0, fade: .25 }); }
      }
      let petalAcc = 0, nudge = 0, itch = 0, gap = 0;
      function stepBorn(dt) {
        const b = nb; b.t += dt; b.sq.step(dt); const t = b.t; if (b.bx && t < 1) { b.x = lerp(b.bx, CX, smooth(t / .45)); b.y = lerp(b.y, CY - 20, .08); } if (t < 1.02) { if (t > .45 && t - dt <= .45) b.sq.kick(6); const u = (t - .42) / .5; b.z = u > 0 && u < 1 ? Math.abs(Math.sin(u * PI * 2)) * 34 : 0; b.y1 = b.y; b.x1 = b.x; }
        else if (t < 1.2) { b.z = 0; b.sq.to = 1.5; b.flip = b.home[0] < CX ? -1 : 1; }
        else { b.sq.to = 0; if (t - dt < 1.2) { b.sq.kick(-9); sfx.fx('whoosh', { vol: .7, deg: 3 }); sfx.tone({ f: 420, to: 880, dur: .3, vol: .07 }); } const u = clamp((t - 1.2) / .85, 0, 1); b.u = u; b.x = lerp(b.x1, b.home[0], u); b.y = lerp(b.y1, b.home[1], u) - Math.sin(u * PI) * (b.kind === 'butterfly' ? 90 : 210); if (Math.floor(u * 14) !== Math.floor((u - dt / .85) * 14)) motes.add({ x: b.x, y: b.y - 60, vx: api.range(-30, 30), vy: api.range(-10, 40), r: api.range(7, 12), kind: 'spark', color: api.pick(['#ffe9a8', '#ffd1dd']), life: .7 }); if (u >= 1) landed(); }
      }

      /* ================= 指 ================= */
      // 角は、進んだぶん(prog)だけ めくれたまま待つ
      const shown = h => { const [ax, ay, L] = AX(h), k = L * (h.prog || 0); return [h.from[0] + ax * k, h.from[1] + ay * k]; };
      const near = (h, x, y) => { const a = toS(h.from), b = toS(shown(h)); return Math.min(hyp(a[0] - x, a[1] - y), hyp(b[0] - x, b[1] - y)); };
      const pickHandle = (x, y) => { let b = null, bd = 1e9; for (const h of handles) { const d = near(h, x, y); if (d < bd) { bd = d; b = h; } } return [b, bd]; };
      const onPaper = (x, y) => { const m = toM(x, y); return fs.some(f => inPoly(f.p, m[0], m[1])); };
      const inMat = (x, y) => x > 330 && x < 1036 && y > GY + 12 && y < 1016;
      // 引いた向きに折れる角をえらぶ（最初の紙は四すみのどれか。あとの紙は、向きが合って近いもの）
      function choose(ux, uy, x, y) { let b = null, bs = -1e9; for (const h of handles) { const [ax, ay] = AX(h), s = (ux * ax + uy * ay) * (h.first ? 1 : .7) - near(h, x, y) / (h.first ? 2600 : 520); if (s > bs) { bs = s; b = h; } } return b; }
      function grab(h, sx, sy, x, y) {
        const m = toM(sx, sy), q = h.back ? h.back.Q.slice() : shown(h); h.back = null; hold = { h, off: [m[0] - q[0], m[1] - q[1]], sx, sy, x, y, lx: sx, ly: sy, Q: q, lift: 0, mv: 0, near: 0, ws: 0, t: 0, fu: null };
        sfx.noise({ f: 2600, q: .7, dur: .07, vol: .06, attack: .01 }); sfx.note('wood', 5, { vol: .06 });
      }
      const goBack = (h, Q, pop) => { h.back = { q0: Q.slice(), Q: Q.slice(), t: 0, pop: pop || 0 }; };
      // とんとん たたくと、角がだんだん高くめくれて 3回目でぱたん
      function tapOn(h, Q) {
        h.taps = (h.taps || 0) + 1; h.prog = Math.max(h.prog || 0, h.taps * (h.first ? .05 : .11)); if (h.taps >= 3) { release(h, Q, h.first ? (total % 2 ? h.to : [0, 0]) : h.to, .2); return; }
        goBack(h, Q, 40 + 40 * h.taps); nudge = 3; sfx.note('pluck', h.taps * 2 - 1, { vol: .1 });
      }
      function down(p) {
        look[0] = p.x; look[1] = p.y; lookW = 1; gap = 22;
        if (mode === 'ready') {
          const [h, d] = pickHandle(p.x, p.y), on = onPaper(p.x, p.y); if (h && (p.y < GY - 4 ? d < 74 : d < 128 || (on && d < 205))) { grab(h, p.x, p.y, p.x, p.y); return; }
          if (on) { hold = { seek: true, sx: p.x, sy: p.y, x: p.x, y: p.y, mv: 0, t: 0, on: true }; sqz.kick(-3); nudge = 3; sfx.fx('rub', { vol: .6 }); motes.add({ x: p.x, y: p.y, r: 46, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        } else if (mode === 'snap' && onPaper(p.x, p.y)) { sqz.kick(-2); motes.add({ x: p.x, y: p.y, r: 46, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        poke(p.x, p.y);
      }
      function poke(x, y) {
        if (nb && hyp(nb.x - x, nb.y - 120 - y) < 190) { nb.sq.kick(6); sfx.fx('giggle', { vol: .8 }); motes.add({ x, y: y - 20, vy: -90, r: 17, kind: 'heart', color: '#ff8fa3', life: .9 }); return; }
        // ぽろ
        if (hyp(x - 1196, (y - 850) * .8) < 105) { joy = Math.max(joy, 1.6); hop.kick(9); sfx.fx('giggle'); motes.add({ x: 1196, y: 760, vy: -60, r: 14, kind: 'heart', color: '#ff8fa3', life: .9 }); return; }
        // 紙のたば: 色をかえる
        if (hyp(x - 186, (y - 806) * 1.05) < 150) { riff = .5; sfx.fx('rub', { deg: 4 }); sfx.note('pluck', nextPi, { vol: .12 }); const o = nextPi; nextPi = draw1(); paper(nextPi); if (mode === 'ready' && !folds) { const c = pi; pi = o; sqz.kick(-4); wob.kick(.8); for (let i = 0; i < 10; i++) motes.add({ x: CX + api.range(-150, 150), y: CY + api.range(-150, 150), vx: api.range(-80, 80), vy: api.range(-160, -40), g: 200, r: 9, kind: 'paper', color: api.pick([PAPERS[pi].a, PAPERS[c].a, PAPERS[pi].b]), life: .8, spin: 5 }); } return; }
        if (y > GY + 14) { sfx.fx('tick', { vol: .8 }); sfx.note('wood', Math.floor((x / W) * 6), { vol: .08 }); motes.add({ x, y, r: 44, kind: 'ring', color: '#fff6e6', life: .45 }); for (let i = 0; i < 5; i++) motes.add({ x, y, vx: api.range(-130, 130), vy: api.range(-230, -90), g: 520, r: api.range(6, 10), kind: 'paper', color: PAPERS[Math.floor(api.rand() * 10)].a, life: .8, spin: 5, rot: api.range(0, 6) }); return; }
        // 庭
        let b = null, bd = 84; for (const p of pets) { const d = hyp(p.x - x, p.y - 46 - p.z - y); if (d < bd && !p.out) { bd = d; b = p; } }
        if (b) { b.joy = 1.6; jump(b, 1); const v = { dog: 0, cat: 4, fox: 3, bunny: 6, bear: -2, frog: -3, whale: -6, swan: 5, butterfly: 8 }[b.kind]; sfx.note(b.kind === 'whale' || b.kind === 'frog' ? 'bass' : 'flute', v, { vol: .14, dur: .3 }); sfx.note('marimba', v + 5, { vol: .08, delay: .12 }); motes.add({ x: b.x, y: b.y - 100, vy: -50, r: 12, kind: 'heart', color: '#ff8fa3', life: .9 }); if (FIG[b.kind].type === 'swim') splash(b.x, b.y - 8, 6); return; }
        for (let i = 0; i < 5; i++) if (far[i] && !far[i].bye) { const c = farXY(i); if (hyp(c[0] - x, c[1] - 24 - y) < 44) { far[i].hop = .8; sfx.fx('giggle', { vol: .5, deg: 3 }); motes.add({ x: c[0], y: c[1] - 50, vy: -50, r: 10, kind: 'heart', color: '#ff8fa3', life: .9 }); return; } }
        const inW = hyp((x - WATER.x) / WATER.rx, (y - WATER.y) / WATER.ry) < 1.05; if (inW) { splash(x, y, 7); motes.add({ x, y, r: 40, kind: 'ring', color: '#e6f8ff', life: .6 }); sfx.fx('splash', { vol: .45, deg: x / 200 }); for (const p of pads) p.b.kick(5); return; }
        for (const h of hang) if (hyp(h.x - x, h.y - y) < 74) { h.a.kick(x < h.x ? 3.4 : -3.4); sfx.note(h.k === 'c' ? 'pad' : 'bell', h.i * 2 + 3, { vol: .1, dur: .8 }); motes.add({ x, y, r: 34, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        let hit = 0; for (const f of FL) if (hyp(f.x - x, f.y - 14 - y) < 66) { f.sw.kick((f.x - x) / 14 || 3); f.poke = 2.5; hit++; if (hit < 3) motes.add({ x: f.x, y: f.y - 20, vy: -60, vx: api.range(-40, 40), r: 8, kind: 'petal', color: FCOL[f.c], life: .9, spin: 3 }); }
        if (hyp(x - 1235, (y - 250)) < 100) { for (let i = 0; i < 8; i++) motes.add({ x: 1235 + api.range(-90, 90), y: 250 + api.range(-50, 30), vx: api.range(-60, 30), vy: api.range(10, 60), r: 8, kind: 'petal', color: '#ffc3d3', life: 2, sway: 40, spin: 2 }); hit = 1; }
        sfx.note('musicbox', Math.floor(x / W * 7), { vol: .09 }); { const c = scn === 1 ? [608, 128] : sunXY(); if (hyp(x - c[0], y - c[1]) < 96) { hit = 1; sfx.fx('giggle', { vol: .5 }); if (scn === 1) fire.push({ x: x + 120, y: 110, t: 0, c: 1, s: 1 }); } } motes.add({ x, y, r: 40, kind: 'ring', color: '#ffffff', life: .5 }); if (!hit) for (let i = 0; i < 4; i++) motes.add({ x, y, vx: api.range(-70, 70), vy: api.range(-90, 10), g: 60, r: 8, kind: 'petal', color: api.pick(['#ffc3d3', '#ffffff']), life: 1, spin: 3 });
      }
      function move(p) {
        look[0] = p.x; look[1] = p.y; if (hold) { hold.x = p.x; hold.y = p.y; const d = hyp(p.x - p.px, p.y - p.py); hold.mv += d; hold.vx = p.vx; hold.vy = p.vy; hold.sp = hyp(p.vx, p.vy); if (hold.h && hold.mv - lastRub > 46) { lastRub = hold.mv; sfx.noise({ f: 1500 + api.range(0, 900), q: .8, dur: .06, vol: .035 + clamp(hold.sp / 20000, 0, .05), attack: .012 }); } return; }
        // 机や庭からなぞってきた指も、折ったあと なぞりつづける指も、紙に入れば角をつれていく
        if (mode === 'ready' && inMat(p.x, p.y) && (gap -= hyp(p.x - p.px, p.y - p.py)) <= 0) { hold = { seek: true, sx: p.x, sy: p.y, x: p.x, y: p.y, mv: 0, t: 0, on: false }; return; }
        if (p.y < GY) for (const f of FL) if (hyp(f.x - p.x, f.y - 14 - p.y) < 54) f.sw.kick(clamp((p.x - p.px) * .12, -2, 2));
      }
      const goals = h => h.first ? [[0, 0], h.to] : h.alt ? [h.to, h.alt] : [h.to]; // 近い順
      const AX = h => { const e = h.alt || h.to, d = [e[0] - h.from[0], e[1] - h.from[1]], L = hyp(d[0], d[1]); return [d[0] / L, d[1] / L, L]; };
      function stepHold(dt) {
        let o = hold; o.t += dt;
        if (o.seek) { // まだ何もつまんでいない: すこし引いた向きで、折れる角が決まる
          const dx = o.x - o.sx, dy = o.y - o.sy, D = hyp(dx, dy); slip[0].to = clamp(dx * .3, -20, 20); slip[1].to = clamp(dy * .3, -20, 20); if (!handles.length || (D < 16 && o.t < .7)) return;
          grab(D < 16 ? pickHandle(o.x, o.y)[0] : choose(dx / D, dy / D, o.sx, o.sy), o.sx, o.sy, o.x, o.y); o = hold; o.far = true;
        }
        const h = o.h, [ax, ay, L] = AX(h);
        // 角を外へ引っぱったら、向こうがわの角がおきてくる
        if (h.first && !o.re && o.mv > 24) { o.re = true; const dx = o.x - o.sx, dy = o.y - o.sy, D = hyp(dx, dy); if (D > 18 && (dx * ax + dy * ay) / D < -.45) { goBack(h, o.Q); grab(choose(dx / D, dy / D, o.sx, o.sy), o.sx, o.sy, o.x, o.y); hold.re = true; return; } }
        o.lift = Math.min(1, o.lift + dt / .12); const m = toM(o.x, o.y), k = 1 - clamp(o.mv / (o.far ? 150 : 110), 0, 1), q = [m[0] - o.off[0] * k, m[1] - o.off[1] * k], dx = q[0] - h.from[0], dy = q[1] - h.from[1]; let u = dx * ax + dy * ay, v = -dx * ay + dy * ax;
        // 折る向きに使われなかった動き（逆・横・まる・ぎざぎざ）も、紙をこするうちに角を少しずつ起こす。押しっぱなしでも起きてくる
        const fu = m[0] * ax + m[1] * ay, d = hyp(o.x - o.lx, o.y - o.ly) / pos.z, eff = o.fu !== null && u > 2 && u < L ? (o.far ? Math.max(0, fu - o.fu) : Math.abs(fu - o.fu)) : 0; o.fu = fu; o.lx = o.x; o.ly = o.y; o.ws += Math.max(0, d - eff) + (o.mv < 14 && o.t > .6 ? dt * 55 : 0);
        const ua = L * Math.min(1, (h.prog || 0) + o.ws * .62 / Math.max(L, 150));
        if (u < 0) { slip[0].to = clamp((o.x - o.sx) * .16, -26, 26); slip[1].to = clamp((o.y - o.sy) * .16, -26, 26); u = 0; } else slip[0].to = slip[1].to = 0;
        const u0 = u; u = Math.max(u, ua, Math.min(26, L * .3) * o.lift); if (u > u0 + 1) v *= clamp(u0 / u, .3, 1); // さわっただけで角がめくれる
        if (h.first) { if (u > L) u = L; const lim = 40 + u * .9; v = clamp(v, -lim, lim); } else { const lim = 34 + 40 * Math.sin(clamp(u / L, 0, 1) * PI); v = lim * Math.tanh(v / lim); u = Math.min(u, L * 1.06); }
        const t = [h.from[0] + ax * u - ay * v, h.from[1] + ay * u + ax * v]; // すいつき
        { let g = 0; for (const c of goals(h)) { const d = hyp(t[0] - c[0], t[1] - c[1]), w = clamp(1 - d / 78, 0, 1); if (w > 0) { const s = smooth(w) * .85; t[0] = lerp(t[0], c[0], s); t[1] = lerp(t[1], c[1], s); g = Math.max(g, w); } } if (g > .3 && o.near <= .3) { sfx.fx('tick', { vol: .8, deg: 2 }); } o.near = g; }
        const e = 1 - Math.exp((o.far ? -20 : -34) * dt); o.Q[0] += (t[0] - o.Q[0]) * e; o.Q[1] += (t[1] - o.Q[1]) * e; o.u = u / L;
        const end = h.alt || h.to; if (hyp(o.Q[0] - end[0], o.Q[1] - end[1]) < (h.first ? 26 : 22)) { gap = 90; release(h, o.Q, end, clamp((o.sp || 0) / 1600, 0, 1)); }
      }
      function up(p) {
        const o = hold; hold = null; slip[0].to = slip[1].to = 0; lastRub = 0; if (!o) return;
        if (o.seek) { if (o.on && !p.cancelled && handles.length) { const h = pickHandle(o.x, o.y)[0]; tapOn(h, h.back ? h.back.Q : shown(h)); } return; }
        const h = o.h; if (!p.cancelled && o.mv < 14 && o.t < .6) { tapOn(h, o.Q); return; }
        const [ax, ay, L] = AX(h), pw = clamp((o.sp || 0) / 1600, 0, 1), th = clamp((p.vx * ax + p.vy * ay) / 1000, -.3, 1) * .18, qu = ((o.Q[0] - h.from[0]) * ax + (o.Q[1] - h.from[1]) * ay) / L, u = Math.max(qu, (o.u || 0) * .92) + th; // 速い指は紙が追いつく前に離れるので、行き先でも見る
        if (!p.cancelled && h.first && u > .17) { release(h, o.Q, u > .66 ? h.to : [0, 0], pw); return; }
        if (!p.cancelled && h.alt && u > .2) { release(h, o.Q, u > .73 ? h.alt : h.to, pw); return; }
        if (!p.cancelled && !h.first && !h.alt && u > .36) { release(h, o.Q, h.to, pw); return; }
        // とどかなかった: ふわっともどる。でも進んだぶんは、めくれたまま残る
        h.prog = clamp(Math.max((h.prog || 0) + (h.first ? .04 : .09), u * .6), 0, h.first ? .14 : .3); goBack(h, o.Q); sfx.noise({ f: 1100, to: 600, q: .8, dur: .16, vol: .05, attack: .03 }); wob.kick(.35); nudge = 3;
      }

      /* ================= 描く ================= */
      function draw(g, view) {
        wall.d(g);
        g.save(); g.beginPath(); g.rect(BLEED.x, 23, BLEED.w, 500); g.clip(); // かもいの奥
        for (let k = 1; k < 5; k++) if (V[k] > 0) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = PAL[k].sky[1] * vv(k); g.fillStyle = PAL[k].sky[0]; g.fillRect(BLEED.x, 23, BLEED.w, 330); g.restore(); if (PAL[k].sky[2]) { g.globalAlpha = PAL[k].sky[3] * vv(k); g.fillStyle = PAL[k].sky[2]; g.fillRect(BLEED.x, 23, BLEED.w, 330); g.globalAlpha = 1; } }
        if (V[1] > 0) { const o = SC[1], e = vv(1); for (const q of STARS) { const r = 17 * q[2] * (.75 + .25 * Math.sin(T * 1.6 + q[3])) * e; g.globalAlpha = e * (.65 + .35 * Math.sin(T * 1.6 + q[3])); g.drawImage(o.star, q[0] - r, q[1] - r, r * 2, r * 2); } g.globalAlpha = 1; const my = lerp(330, 128, easeBack(V[1])); g.drawImage(o.moon, 608 - 115, my - 115 + Math.sin(T * .8) * 3, 230, 230); for (const f of fire) { const r = 120 * f.s * easeOut(f.t * 1.5), a = clamp((1 - f.t) * 1.7, 0, 1); g.globalAlpha = a * e; api.glow(g, f.x, f.y, r * 1.1, '#fff2c8', .35, true); g.drawImage(o.fire[f.c], f.x - r, f.y - r + f.t * f.t * 14, r * 2, r * 2); } g.globalAlpha = 1; }
        // 紙テープのにじ
        if (bow > 0) { const C = ['#ff8a8a', '#ffb866', '#ffe07a', '#9edc8c', '#86cdf2', '#c6a4ee'], e = easeOut(bow); for (const pass of [0, 1]) for (let i = 0; i < 6; i++) { const r = 402 - i * 19, a = PI + PI * clamp(e * 1.15 - i * .03, 0, 1); if (a <= PI + .01) continue; g.beginPath(); g.arc(560, 452, r, PI, a); if (!pass) { if (i) continue; g.strokeStyle = 'rgba(130,50,70,.13)'; g.lineWidth = 128; g.beginPath(); g.arc(565, 460, 354, PI, a); g.stroke(); continue; } g.strokeStyle = C[i]; g.lineWidth = 19.5; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(560, 452, r + 9, PI, a); g.stroke(); } }
        // 太陽
        const [sx, sy] = sunXY(), sz = 1 + .4 * vv(4), sg = smooth((sunY - .45) / .5), hopS = fest ? Math.abs(Math.sin(fest.t * 6.28)) * 8 * clamp(3 - fest.t, 0, 1) : 0; if (sunY > -.9) { api.glow(g, sx, sy, 230 + 120 * Math.max(0, sunY), '#ffd9a0', clamp(.45 + .3 * sunY, 0, 1) * clamp(1 + sunY * 1.1, 0, 1), false);
          if (sg > .01) { const r = 200 * (.6 + .4 * easeBack(sg)); g.save(); g.translate(sx, sy - hopS); g.rotate(T * .12); g.globalAlpha = sg; g.drawImage(rayC, -r * .92, -r * .92, r * 1.84, r * 1.84); g.restore(); }
          g.save(); g.translate(sx, sy - hopS); g.rotate(Math.sin(T * .7) * .05); g.drawImage(sunC, -88 * sz, -88 * sz, 176 * sz, 176 * sz); g.restore(); }
        // 小旗（1ぴき生まれるたびに1まい）
        if (count) { const N = Math.min(26, count), last = (count - 1) % 26; g.strokeStyle = 'rgba(150,90,80,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(170, 24); g.quadraticCurveTo(170 + (N * 44) / 2, 38, 186 + N * 44, 24); g.stroke(); for (let i = 0; i < N; i++) { const u = (i + .5) / N, x = 196 + i * 44, y = 25 + 4 * u * (1 - u) * 6, z = i === last ? easeBack(clamp(flagT / .5, 0, 1)) : 1, a = Math.sin(T * 1.5 + i * .8) * .08 * (1 + V[3] * 1.6) + V[3] * .14; if (z <= 0) continue; g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); g.drawImage(flagOf(flags[i] || 0), -20, -3, 40, 47); g.restore(); } }
        // こいのぼり（風で右から左へおよぐ）
        const koi = (img, x, y, s, len, ph, n = 14) => { const w = 250 / n; for (let i = 0; i < n; i++) { const a = Math.sin(T * 4.2 - i * 6 / n + ph) * (2 + i * 12.6 / n), z = s * len; g.drawImage(img, (250 - (i + 1) * w) * img.width / 250, 0, w * img.width / 250, img.height, x - (i + 1) * w * z, y - 36 * s + a * s, w * z + .8, 72 * s); } };
        if (V[3] > 0) { const e = easeBack(V[3]), h = 306 * e; g.strokeStyle = '#8a5546'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(560, 356); g.lineTo(560, 356 - h); g.stroke(); g.strokeStyle = 'rgba(255,220,180,.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(558, 356); g.lineTo(558, 356 - h); g.stroke(); api.ball(g, 560, 352 - h, 12, '#ffcf5a'); [[84, 1.02], [150, .88], [208, .74]].forEach(([y, s], i) => { const w = smooth((V[3] - .3 - i * .12) / .4); if (w > .02) koi(SC[3].koi[i], 554, 356 - (356 - y) * e, s, w, i * 1.3); });
          if (fest && fest.k === 3 && fest.t > .6) koi(SC[3].koi[1], 1900 - (fest.t - .6) * 470, 190 - Math.sin(fest.t * 1.4) * 40, 2.1, 1, 0, 32); }
        // つるした雲と切り紙
        for (const h of hang) { const a = Math.sin(T * .8 + h.ph) * .035 + h.a.v * .1, hide = h.k === 'c' ? Math.max(vv(1), vv(4), h.x < 700 ? vv(3) : 0) : Math.max(vv(1), h.x < 700 ? vv(3) : 0); if (hide > .99) continue; g.save(); g.translate(h.x, 24 - hide * (h.y + 90)); g.rotate(a); g.strokeStyle = 'rgba(150,100,90,.55)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, h.y - 40); g.stroke(); if (h.k === 'c') g.drawImage(cloudC[h.i], -110 * h.s, h.y - 24 - 65 * h.s, 220 * h.s, 130 * h.s); else { g.translate(0, h.y - 24); g.rotate(Math.sin(T * .5 + h.ph) * .4); g.scale(Math.cos(T * .6 + h.ph) * .12 + .88, 1); g.drawImage(kiriC[h.i], -46, -46, 92, 92); } g.restore(); }
        // ちょうちん
        if (V[1] > 0) { const e = easeBack(V[1]), o = SC[1]; g.strokeStyle = 'rgba(255,224,170,.75)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(BLEED.x, 22 + 14 * e); for (let i = 0; i < 9; i++) g.quadraticCurveTo(BLEED.x + (i + .5) * 206, (22 + 40 * e), BLEED.x + (i + 1) * 206, 22 + 14 * e); g.stroke(); LAMPS.forEach(([x, y], i) => { const a = Math.sin(T * 1.1 + i * 1.3) * .07; g.save(); g.translate(x, 30 - (1 - e) * 170); g.rotate(a); g.strokeStyle = 'rgba(255,224,170,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, y - 60); g.stroke(); g.globalAlpha = .92 + .08 * Math.sin(T * 5 + i * 2); g.drawImage(o.lamp[i % 3], -54, y - 96, 108, 135); g.restore(); }); }
        g.restore();
        if (fest && fest.k === 4 && fest.t < 6) for (let i = 0; i < 7; i++) { const u = fest.t / 5 - (i % 4) * .06 - Math.floor(i / 4) * .12; if (u < 0 || u > 1) continue; g.save(); g.translate(-120 + u * 1620, 210 - Math.sin(u * PI) * 110 + (i % 4) * 34 + Math.sin(T * 2 + i) * 9); g.scale(.62 + (i % 3) * .12, .62 + (i % 3) * .12); g.rotate(-.12 + u * .24); crane(g, PAPERS[(i * 3) % 10].a, .35 + .65 * Math.sin(T * 9 + i * 1.7)); g.restore(); }
        land.d(g); const lay = (k, a) => { if (k && a > 0) { g.globalAlpha = a; SC[k].hill.d(g); g.globalAlpha = 1; } }, eT = smooth(scT); lay(prev, scT >= 1 ? 0 : scn ? 1 : 1 - eT); lay(scn, eT);
        // 山のおかに うつった子たち
        far.forEach((f, i) => { if (!f || f.bye >= 1) return; const [x, y] = farXY(i), z = 1 - f.bye, h = f.hop > 0 ? Math.abs(Math.sin(f.hop * 7.8)) * 16 : 0, b = Math.sin(T * 1.7 + f.ph) * .03; api.shadow(g, x, y, 22 * z, 4, .25); g.drawImage(farC, i * 116, 0, 116, 108, x - 29 * z, y - (50 * (1 + b)) * z - h, 58 * z, 54 * (1 + b) * z); });
        if (V[2] > 0) { const z = easeBack(smooth((V[2] - .4) / .6)); if (z > 0) g.drawImage(SC[2].man, 1006 - 48 * z, 366 - 102 * z - (fest ? Math.abs(Math.sin(fest.t * 5)) * 8 : 0), 96 * z, 109 * z); }
        // 川
        const n = Math.round((riv.length - 1) * clamp(flow, 0, 1)); if (n > 1) { rivPath(g, n, 0); const q = g.createLinearGradient(0, 268, 0, 400); q.addColorStop(0, '#a9def7'); q.addColorStop(1, '#5fb4e4'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; for (let i = 0; i < 13; i++) { const u = ((i / 13 + T * .11) % 1) * n, a = Math.floor(u), k = u - a, p = riv[a], q2 = riv[Math.min(n, a + 1)], x = lerp(p[0], q2[0], k), y = lerp(p[1], q2[1], k), w = lerp(p[2], q2[2], k) * .62, off = ((i * 5) % 3 - 1) * w * .32; g.lineWidth = 1.4 + w * .06; g.globalAlpha = Math.min(1, u * .4, (n - u) * .6 + .15); g.beginPath(); g.moveTo(x - w * .6 + off, y); g.quadraticCurveTo(x + off, y - w * .32, x + w * .6 + off, y); g.stroke(); } g.globalAlpha = 1; }
        g.drawImage(bridgeC, 640, 298, 132, 70);
        // 池: 紙の波を3枚かさね、あいだを泳ぐ
        const swim = pets.filter(p => FIG[p.kind].type === 'swim').sort((a, b) => a.y - b.y); g.save(); g.beginPath(); g.ellipse(WATER.x, WATER.y, WATER.rx, WATER.ry, 0, 0, TAU); g.rect(-300, 100, 0, 0); g.clip(); g.drawImage(waveC[0], WATER.x - 360 + Math.sin(T * .7) * 16, 366 + Math.sin(T * 1.1) * 2, 720, 80); g.restore();
        const wv = (i, y, ph) => { g.save(); g.beginPath(); g.ellipse(WATER.x, WATER.y, WATER.rx, WATER.ry, 0, 0, TAU); g.clip(); g.drawImage(waveC[i], WATER.x - 360 + Math.sin(T * .7 + ph) * 18, y + Math.sin(T * 1.1 + ph) * 2.4, 720, 80); g.restore(); };
        for (const p of swim) if (p.y < 425) drawPet(g, p); wv(1, 398, 2); for (const p of swim) if (p.y >= 425) drawPet(g, p); wv(2, 428, 4);
        if (V[1] > 0) { g.globalAlpha = vv(1); g.fillStyle = 'rgba(52,54,140,.36)'; g.beginPath(); g.ellipse(WATER.x, WATER.y, WATER.rx, WATER.ry, 0, 0, TAU); g.fill(); api.glow(g, 330, 414, 90, '#fff2c4', .5, true); g.globalAlpha = 1; } if (V[2] > 0) { g.globalAlpha = vv(2) * .34; g.fillStyle = '#f2f8ff'; g.beginPath(); g.ellipse(WATER.x, WATER.y, WATER.rx, WATER.ry, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (const [x, y, w] of [[180, 396, 60], [330, 440, 80], [470, 404, 50], [250, 424, 34]]) { g.moveTo(x, y); g.lineTo(x + w, y - 10); } g.stroke(); g.globalAlpha = 1; }
        for (const p of pads) g.drawImage(lilyC, p.x - 52, p.y - 28 + p.b.v * 1.4 + Math.sin(T * 1.4 + p.x) * 1.5, 104, 57);
        // さくら
        { const ts = 1 + .2 * smooth(count / 18), tb = .32 + .68 * smooth(bloom * 1.15); g.save(); g.translate(1235, 372); g.scale(ts, ts); g.drawImage(treeC, -130, -202, 260, 210); const cl = (im, a) => { if (a > 0) { g.globalAlpha = a; BLOS.forEach((b, i) => { const s = b[2] * tb * (1 + Math.sin(T * 1.1 + i) * .025); g.drawImage(im[b[3]], b[0] - 65 * s + Math.sin(T * .9 + i * .7) * 2, b[1] - 55 * s, 130 * s, 110 * s); }); g.globalAlpha = 1; } }, art = k => (SC[k] && SC[k].puff) || blossomC; const A0 = art(prev), A1 = art(scn); if (scT < 1 && A0 !== A1) cl(A0, 1); cl(A1, scT < 1 && A0 !== A1 ? eT : 1); g.restore(); }
        // 花と動物を奥から
        const items = FL.concat(pets.filter(p => FIG[p.kind].type !== 'swim' && FIG[p.kind].type !== 'fly')).sort((a, b) => a.y - b.y);
        for (const it of items) if (it.kind) drawPet(g, it); else {
          const sw = it.sw.v * .12 + Math.sin(T * 1.2 + it.x) * .05, o = it.open.v, hh = 30 * it.s * (1 + .5 * o) + 8, tx = it.x + Math.sin(sw) * hh, ty = it.y - Math.cos(sw) * hh; g.strokeStyle = '#4f9f6b'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(it.x, it.y); g.quadraticCurveTo(it.x, it.y - hh * .5, tx, ty); g.stroke(); g.fillStyle = '#7cc87f'; g.beginPath(); g.moveTo(it.x, it.y - 3); g.lineTo(it.x + 15 * it.s, it.y - 15 * it.s); g.lineTo(it.x + 5, it.y - 1); g.fill();
          if (o < .5) { g.fillStyle = FCOL[it.c]; g.beginPath(); g.moveTo(tx - 7, ty + 2); g.lineTo(tx, ty - 13); g.lineTo(tx + 7, ty + 2); g.lineTo(tx, ty + 7); g.fill(); } if (o > .05) { const r = 55 * it.s * o; g.save(); g.translate(tx, ty); g.rotate(sw * 2 + it.x); g.drawImage(flowC[it.c], -r, -r, r * 2, r * 2); g.restore(); } }
        for (const p of pets) if (FIG[p.kind].type === 'fly') drawPet(g, p);
        if (V[1] > 0) { const e = vv(1); for (let i = 0; i < 14; i++) { const x = (i * 131.7) % 1400 + Math.sin(T * .5 + i * 2.1) * 46, y = 350 + (i * 47) % 100 + Math.sin(T * .8 + i) * 18; g.globalAlpha = e * (.45 + .55 * Math.max(0, Math.sin(T * 1.9 + i * 1.7))); g.drawImage(SC[1].bug, x - 13, y - 13, 26, 26); } g.globalAlpha = 1; }
        if (V[2] > 0) { const e = vv(2), N = fest && fest.k === 2 ? 84 : 46; g.save(); g.beginPath(); g.rect(BLEED.x, 23, BLEED.w, GY - 23); g.clip(); for (let i = 0; i < N; i++) { const f = i % 3 ? 1 : 0, r = f ? 4 + i % 4 : 8 + i % 5 * 1.6, x = 1640 - (i * 173.3 + T * (13 + i % 5 * 6)) % 1900 + Math.sin(T * .9 + i) * 16, y = (i * 97.7 + T * (36 + i % 7 * 8)) % 480 + 4; g.globalAlpha = e * (i < 46 ? .95 : clamp(3 - Math.abs(fest.t - 3), 0, 1) * .95); g.drawImage(SC[2].flake[f], x - r, y - r, r * 2, r * 2); } g.restore(); }
        fringe.d(g); { const fr = (k, a) => { if (k && a > 0) { g.globalAlpha = a; SC[k].fringe.d(g); g.globalAlpha = 1; } }; fr(prev, scT >= 1 ? 0 : scn ? 1 : 1 - eT); fr(scn, eT); }
        if (V[1] > 0) { g.fillStyle = `rgba(48,44,120,${.2 * vv(1)})`; g.fillRect(BLEED.x, GY + 18, BLEED.w, 620); } // 机も夜の色に
        // 机にさす窓の光
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .17 + .05 * Math.sin(T * .5); g.drawImage(beamC, 60 + Math.sin(T * .1) * 60, 500 + Math.sin(T * .13) * 14, 560, 460); g.globalAlpha *= .8; g.drawImage(beamC, 760 + Math.sin(T * .1) * 60, 540 + Math.sin(T * .13) * 14, 560, 460); g.restore();
        // 千代紙のたば
        drawStack(g);
        // ぽろ
        const bx = 1196, by = 905 - Math.abs(hop.v) * 26; api.shadow(g, 1200, 908, 74, 17, .34); const jl = clamp((look[0] - bx) / 420, -1, 1), jm = clamp((look[1] - 800) / 300, -1, 1); api.buddy(g, { x: bx, y: by, s: 1.42, lookX: lerp(-.7, jl, .4 + .6 * lookW), lookY: lerp(-.05, jm, lookW), joy: clamp(joy * 1.6, 0, 1), blink: T % 4.1 < .13, t: T, tilt: Math.sin(T * 1.3) * .02 });
        drawWork(g); if (nb) drawBorn(g); motes.draw(g);
      }
      function drawStack(g) {
        const k = .52, x = 186, y = 806, rif = riff > 0 ? Math.sin(riff * 26) * riff : 0; api.shadow(g, x + 8, y + 22, 156, 128, .3);
        for (let i = 4; i >= 0; i--) { const id = i ? (nextPi + i * 3) % 10 : nextPi, ip = ink[id]; g.save(); g.translate(x + i * 5 - 6 + (i ? 0 : rif * 20), y + i * 6 - 10 - (i ? 0 : Math.abs(rif) * 30)); g.rotate(-.12 + i * .105 + (i ? rif * .2 * i : rif * .5)); g.fillStyle = 'rgba(90,36,60,.16)'; g.fillRect(-SH * k / 2 + 2, -SH * k / 2 + 4, SH * k + 2, SH * k + 2); if (ip) g.drawImage(ip.f, -SH * k / 2, -SH * k / 2, SH * k, SH * k); else { g.fillStyle = PAPERS[id].a; g.fillRect(-SH * k / 2, -SH * k / 2, SH * k, SH * k); } g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.strokeRect(-SH * k / 2, -SH * k / 2, SH * k, SH * k); if (!i) { const q = g.createLinearGradient(-90, -90, 90, 90); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(90,30,70,.16)'); g.fillStyle = q; g.fillRect(-SH * k / 2, -SH * k / 2, SH * k, SH * k); } g.restore(); }
      }
      function drawWork(g) {
        if (mode === 'wait') return; const ip = ink[pi]; g.save(); let sx = 1, sy = 1, back = false;
        if (mode === 'slide') { // たばから ひらりと裏返って すべりこむ
          const u = clamp(mt / .62, 0, 1), e = easeOut(u), fl = Math.cos(PI * clamp(u * 1.25, 0, 1)); g.translate(lerp(186, CX, e), lerp(806, CY, e) - Math.sin(u * PI) * 130); g.rotate(lerp(-.9, 0, e)); const z = lerp(.52, 1, e); g.scale(z * Math.max(.04, Math.abs(fl)), z); back = fl > 0;
          if (back) { const c = fs[0]; facet(g, { ...c, up: 1 }, ip); } else facet(g, fs[0], ip); g.restore(); return; }
        g.translate(pos.x + slip[0].v, pos.y + slip[1].v); g.rotate(pos.r + wob.v * .03); g.scale(pos.z * (1 + sqz.v * .02), pos.z * (1 + sqz.v * .02));
        const C = []; const n = handles.length;
        handles.forEach((h, i) => { if (hold && hold.h === h) { C.push({ C: h.from, Q: hold.Q, sel: h.pick, flat: clamp(Math.min(...goals(h).map(c => hyp(hold.Q[0] - c[0], hold.Q[1] - c[1]))) / 110, .3, 1) }); return; } if (anim && anim.src === h) return; if (h.back) { C.push({ C: h.from, Q: h.back.Q, sel: h.pick }); return; }
          if (mode !== 'ready' || pos.u < .6) return; const w = Math.max(0, Math.sin(TAU * (T / (1.3 * Math.max(2, n)) - i / Math.max(2, n)))), D = (8 + (h.first ? 92 : 62) * w * w * w * (1 + .5 * clamp(nudge, 0, 1))) * easeOut(aw) * (hold ? .5 : 1) * (h.prog ? .45 : 1) + AX(h)[2] * (h.prog || 0), [ax, ay] = AX(h); C.push({ C: h.from, Q: [h.from[0] + ax * D, h.from[1] + ay * D], sel: h.pick }); });
        if (anim) C.push({ C: anim.h.from, Q: anim.Q, sel: anim.src.pick, flat: clamp(hyp(anim.Q[0] - anim.h.to[0], anim.Q[1] - anim.h.to[1]) / 110, .05, 1) });
        // 折りすじ（うっすら）と、行き先の光
        drawPaper(g, fs, ip, C);
        if (hold && hold.h) { const h = hold.h, pl = .5 + .5 * Math.sin(T * 6); for (const c of goals(h)) { const d = hyp(hold.Q[0] - c[0], hold.Q[1] - c[1]), a = clamp(d / 60, 0, 1); g.globalAlpha = a; api.glow(g, c[0], c[1], 46 + 8 * pl, '#fff1b8', .75, false); g.strokeStyle = '#fffaf0'; g.lineWidth = 4; g.beginPath(); g.arc(c[0], c[1], 17 + 5 * pl, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
        if (crease) { const u = crease.a, w = 220 * easeOut(u); g.globalAlpha = (1 - u) * .9; g.strokeStyle = '#fff8dc'; g.lineCap = 'round'; g.lineWidth = 7 * (1 - u) + 1; g.beginPath(); g.moveTo(crease.c[0] - crease.t[0] * w, crease.c[1] - crease.t[1] * w); g.lineTo(crease.c[0] + crease.t[0] * w, crease.c[1] + crease.t[1] * w); g.stroke(); g.globalAlpha = 1; }
        if (mode === 'birth') { const F = FIG[kind]; if (F.eyes.length) { g.translate(F.hc[0], F.hc[1]); faceOn(g, F, { open: clamp(easeBack((mt - .24) / .22), 0, 1.2) * (mt > .24 ? 1 : 0), blink: mt > .5 && mt < .57, lx: 0, ly: 0 }); } }
        g.restore();
      }
      function drawBorn(g) {
        const b = nb, t = b.t, F = FIG[b.kind], pop = clamp(easeBack(t / .34), 0, 1.15), fade = clamp(1.25 - t, 0, 1), s0 = F.type === 'fly' ? lerp(pos.z / F.h[2], 1.5, smooth(t / .4)) : 1, s = b.u ? lerp(F.type === 'fly' ? 1.5 : 1, F.type === 'swim' ? .42 : F.type === 'fly' ? .34 : depth(b.home[1]), smooth(b.u)) : s0;
        if (fade > 0) { // うしろに広がる紙のかざり: 光の帯 → 扇 → 折り紙の花 と毎回かわる
          const P = PAPERS[b.pi], r = 430 * easeOut(t / .4); g.save(); g.translate(CX, CY - 40); g.globalAlpha = Math.min(1, fade * (b.fx ? 1.7 : 1.1)); api.glow(g, 0, 0, r, '#fff0b8', .9, false);
          if (b.fx === 0) { g.rotate(t * .5); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, w = .085, q = r * (i % 2 ? .86 : 1); g.fillStyle = i % 3 === 0 ? P.b : i % 3 === 1 ? '#fff6dc' : '#ffd9a0'; g.beginPath(); g.moveTo(Math.cos(a - w) * 24, Math.sin(a - w) * 24); g.lineTo(Math.cos(a - w * .9) * q, Math.sin(a - w * .9) * q); g.lineTo(Math.cos(a + w * .9) * q, Math.sin(a + w * .9) * q); g.lineTo(Math.cos(a + w) * 24, Math.sin(a + w) * 24); g.fill(); } }
          else if (b.fx === 1) { // 扇がひらく
            const op = easeBack(t / .55) * 1.86 * (t > 1 ? 1 - smooth((t - 1) / .25) : 1), N = 18, R0 = 70, R1 = 262, R2f = 392, oy = 196; g.translate(0, oy); g.rotate(Math.sin(t * 5) * .02);
            g.fillStyle = 'rgba(110,40,70,.13)'; g.beginPath(); g.arc(6, 10, R2f, -PI / 2 - op, -PI / 2 + op); g.arc(6, 10, R0, -PI / 2 + op, -PI / 2 - op, true); g.fill();
            for (let i = 0; i < N; i++) { const a0 = -PI / 2 + (i / N * 2 - 1) * op, a1 = -PI / 2 + ((i + 1) / N * 2 - 1) * op, o = i % 2, k0 = o ? 1 : .975, k1 = o ? .975 : 1; const seg = (ra, rb, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(Math.cos(a0) * ra * k0, Math.sin(a0) * ra * k0); g.lineTo(Math.cos(a0) * rb * k0, Math.sin(a0) * rb * k0); g.lineTo(Math.cos(a1) * rb * k1, Math.sin(a1) * rb * k1); g.lineTo(Math.cos(a1) * ra * k1, Math.sin(a1) * ra * k1); g.fill(); };  seg(R0, R2f, o ? '#fffaf0' : '#ffe9cf'); seg(R1, R2f, o ? tone(P.a, .12) : tone(P.a, -.1)); seg(R1 + 22, R1 + 36, o ? '#ffe08a' : '#f7c65c'); seg(R2f - 20, R2f, o ? '#fffaf0' : '#ffe3cf'); g.strokeStyle = '#d99a5f'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * R0 * 1.15, Math.sin(a0) * R0 * 1.15); g.stroke(); }
          } else { g.rotate(t * .3); // 花びらが外から順にひらく
            for (let k = 0; k < 3; k++) { const n = 14, e = easeBack((t - k * .09) / .42), R3 = [400, 312, 215][k] * e, cs = [[P.a, .3], ['#ffd98f', .1], ['#fff6e0', .0]][k], c2 = k === 2 ? '#ffe6bd' : tone(cs[0], cs[1] - .13); if (e <= 0) continue; for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * TAU, w = TAU / n * .56, m = R3 * .62; for (const d of [-1, 1]) { g.fillStyle = d > 0 ? c2 : tone(cs[0], cs[1]); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a + w * d) * m, Math.sin(a + w * d) * m); g.lineTo(Math.cos(a) * R3, Math.sin(a) * R3); g.fill(); } } } }
          g.restore(); }
        if (!b.u) api.shadow(g, b.x, F.type === 'fly' ? b.y + 150 : b.y, 170 * Math.min(1, pop) * (1 - b.z / 200), 30, .34);
        g.save(); g.translate(b.x, b.y - b.z); g.scale(s * (b.u || t > 1.02 ? b.flip : 1), s); fig(g, b.kind, big, { t: T, pop, hk: smooth(t / .3), h0: b.h0, joy: t > .4 ? 1 : 0, sq: b.sq.v * .1, wag: Math.sin(t * 16) * .28, flap: t < .3 ? 1 : .35 + .65 * Math.abs(Math.cos((t - .3) * 9)), spout: t > .4 ? 1 : 0, lx: 0, ly: 0, nod: Math.sin(t * 8) * .04 }); g.restore();
      }

      function hint() {
        if (mode !== 'ready' || pos.u < 1) return null;
        const go = (a, b) => ({ path: [a, [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5)], b], ms: 850 });
        if (!folds) { const k = ORDER.find(q => !seen.includes(q)) || ORDER[total % 8], r = REC[k], c = COR[r.c]; return go(toS(c), toS(r.far ? pt(-c[0] / A, -c[1] / A) : [0, 0])); }
        const h = handles[0], want = ORDER.find(q => !seen.includes(q)); return h ? go(toS(shown(h)), toS(h.alt && h.other === want ? h.alt : h.to)) : null;
      }
      return { update, draw, down, move, up, hint, state: () => ({ mode, kind, folds, count, total, paper: pi, hold: !!hold, pets: pets.length, bloom: +bloom.toFixed(3), fest: fest ? fest.k : -1, scene: scn, far: far.filter(Boolean).length, x: pets.map(p => Math.round(p.x)).slice(0, 4), t: +T.toFixed(1) }) };
    },

    /* おうちの窓: 折り紙のきつね。耳を ひらいて また折る（いつ見ても顔が見える） */
    thumb(g, t, kit) {
      const { tone, smooth } = kit, per = 5, v = t % per; const bg = g.createLinearGradient(0, 0, 300, 210); bg.addColorStop(0, '#fbb7c4'); bg.addColorStop(1, '#ec7a9b'); g.fillStyle = bg; g.fillRect(0, 0, 300, 210);
      g.fillStyle = '#ffd2d8'; g.beginPath(); g.arc(150, 104, 96, 0, TAU); g.fill(); g.fillStyle = '#7fc48a'; g.beginPath(); g.moveTo(0, 210); g.lineTo(0, 178); g.lineTo(62, 160); g.lineTo(150, 182); g.lineTo(246, 158); g.lineTo(300, 176); g.lineTo(300, 210); g.fill();
      const ear = (a, b) => { const q = clamp((v - a) / (b - a), 0, 1); return q <= 0 || q >= 1 ? 1 : 1 - .52 * (q < .6 ? smooth(q / .6) : 1 - Math.pow((q - .6) / .4, 3)); }, KE = [ear(.3, 1.7), ear(1.7, 3.1)], pat = q => Math.max(0, 1 - Math.abs(v - q) / .16), hop = v > 3.3 ? Math.abs(Math.sin((v - 3.3) * TAU / 1.7)) * 15 : 0, sq = pat(1.7) + pat(3.1), z = .47; let fs = sheet0(); kit.shadow(g, 150, 188, 92 - hop, 13, .28);
      g.save(); g.translate(150, 117 - hop); g.rotate(Math.sin(t * TAU / per * 2) * .05); g.scale(z * (1 + sq * .05), z * (1 - sq * .05));
      [{ from: COR.S, to: [0, 0] }, ...REC.fox.steps[0]].forEach((h, i) => { fs = fold(fs, h, i + 1); }); REC.fox.steps[1].forEach((h, i) => { const e = KE[i]; fs = fold(fs, { from: h.from, to: [lerp(h.from[0], h.to[0], e), lerp(h.from[1], h.to[1], e)] }, i + 3); });
      for (const f of fs) { g.beginPath(); for (const p of f.p) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = f.up ? tone('#f5822f', [0, .05, -.12, .26, .06][f.gen] || 0) : '#fffaf0'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.stroke(); }
      g.fillStyle = 'rgba(255,240,214,.9)'; g.beginPath(); fs.forEach((f, i) => { if (f.up) for (let a = 38; a < SH; a += 69) for (let b = 38; b < SH; b += 69) { const p = ap(f.m, [a, b]); if (inPoly(f.p, p[0], p[1]) && !fs.some((q, j) => j > i && inPoly(q.p, p[0], p[1]))) { g.moveTo(p[0] + 9, p[1]); g.arc(p[0], p[1], 9, 0, TAU); } } }); g.fill();
      { const o = 1; g.fillStyle = '#fff6ea'; g.beginPath(); g.moveTo(0, 125); g.lineTo(-84, 40); g.lineTo(0, 52); g.lineTo(84, 40); g.fill(); g.fillStyle = 'rgba(255,120,130,.7)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 106, 34, 20, 13, 0, 0, TAU); g.fill(); } const bl = v > 4.7 && v < 4.84 ? .12 : 1; for (const d of [-1, 1]) { g.fillStyle = '#fffdf6'; g.beginPath(); g.ellipse(d * 70, -2, 31 * o, 34 * o * Math.max(.3, bl), 0, 0, TAU); g.fill(); g.fillStyle = '#3f2630'; g.beginPath(); g.ellipse(d * 70, 0, 22 * o, 26 * o * bl, 0, 0, TAU); g.fill(); if (bl === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * 70 - 7, -9, 8 * o, 0, TAU); g.fill(); } } g.fillStyle = '#4a2c38'; g.beginPath(); g.ellipse(0, 108, 18 * o, 13 * o, 0, 0, TAU); g.fill(); }
      g.restore();
    },
    /* おみやげ: 千代紙の折り鶴 */
    gift(g, t, kit) {
      const { tone } = kit, C = '#ef5f8d', f = 1 + Math.sin(t * 2.2) * .05, P = (p, k, c = C) => { g.beginPath(); for (const v of p) g.lineTo(v[0], v[1]); g.closePath(); g.fillStyle = tone(c, k); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.stroke(); };
      kit.shadow(g, 0, -3, 34, 7, .25); P([[-8, -22], [-48, -66], [-30, -22]], -.14); P([[10, -24], [36, -70], [26, -22]], .08); P([[36, -70], [49, -58], [31, -62]], -.12); P([[-2, -30], [-22, -92 * f], [16, -32]], -.2); P([[-32, -26], [0, -38], [30, -26], [0, -4]], .14); P([[-32, -26], [0, -4], [30, -26], [0, -20]], -.2); P([[-20, -28], [8, -97 * f], [22, -28]], .3); P([[8, -97 * f], [22, -28], [28, -26]], -.04);
      g.fillStyle = '#ffe9f0'; for (const [x, y, r] of [[4, -62, 4.2], [10, -44, 4.6], [-4, -40, 3.6], [-14, -20, 3.4], [12, -18, 3.6], [1, -13, 3]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    },
  });
})();
