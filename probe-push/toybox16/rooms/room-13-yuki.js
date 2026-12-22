/* 13 ゆきだまの野原 — 転がすほど雪がついて大きくなる。
   積もった雪は 360×161 の高さの表。玉はそこから本当に雪を拾って太り、拾った跡は草になる。 */
(() => {
  const TAU = Math.PI * 2, N = 144, FS = 76;

  /* ---- 乱れ模様（焼き込み用。部屋の乱数は使わない） ---- */
  const seeded = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let u = x - xi, v = y - yi, w = z - zi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const a0 = hash(xi, yi, zi), a1 = hash(xi, yi + 1, zi), a2 = hash(xi, yi, zi + 1), a3 = hash(xi, yi + 1, zi + 1);
    const b0 = a0 + (hash(xi + 1, yi, zi) - a0) * u, b1 = a1 + (hash(xi + 1, yi + 1, zi) - a1) * u, b2 = a2 + (hash(xi + 1, yi, zi + 1) - a2) * u, b3 = a3 + (hash(xi + 1, yi + 1, zi + 1) - a3) * u;
    const c0 = b0 + (b1 - b0) * v, c1 = b2 + (b3 - b2) * v; return c0 + (c1 - c0) * w;
  };
  const ramp = stops => { // 0..255 → rgb
    const o = [new Uint8Array(256), new Uint8Array(256), new Uint8Array(256)];
    for (let i = 0; i < 256; i++) {
      const v = i / 255; let k = 0; while (k < stops.length - 2 && v > stops[k + 1][0]) k++;
      const a = stops[k], b = stops[k + 1], u = Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0])));
      for (let c = 0; c < 3; c++) o[c][i] = Math.round(a[1 + c] + (b[1 + c] - a[1 + c]) * u);
    }
    return o;
  };

  /* ---- 雪玉の肌: 立方体に貼った、でこぼこの向き ---- */
  let TEX = null;
  function texture() {
    if (TEX) return TEX;
    const n = 6 * FS * FS, nx = new Float32Array(n), ny = new Float32Array(n), nz = new Float32Array(n), hh = new Float32Array(n), fl = new Float32Array(n);
    const bil = v => 1 - Math.abs(2 * v - 1);
    const hgt = (x, y, z) => 0.56 * noise(x * 2.6 + 9, y * 2.6 + 4, z * 2.6 + 7) + 0.16 * bil(noise(x * 3.1 + 31, y * 3.1 + 8, z * 3.1 + 3)) + 0.2 * noise(x * 6.2 + 2, y * 6.2 + 33, z * 6.2 + 12) + 0.08 * noise(x * 15 + 5, y * 15 + 61, z * 15 + 17);
    const M = FS + 2, P = new Float32Array(M * M * 4); // 面ごとに、でこぼこした点を並べて外積で向きを出す
    for (let f = 0; f < 6; f++) {
      const sg = f & 1 ? -1 : 1, ax = f >> 1;
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        const u = (i - 0.5) / FS * 2 - 1, v = (j - 0.5) / FS * 2 - 1; let x = ax === 0 ? sg : u, y = ax === 1 ? sg : ax === 0 ? u : v, z = ax === 2 ? sg : v;
        const L = Math.hypot(x, y, z); x /= L; y /= L; z /= L; const h = hgt(x, y, z), q = 1 + 0.4 * h, o = (j * M + i) * 4; P[o] = x * q; P[o + 1] = y * q; P[o + 2] = z * q; P[o + 3] = h;
      }
      for (let j = 0; j < FS; j++) for (let i = 0; i < FS; i++) {
        const o = ((j + 1) * M + i + 1) * 4, a = o - 4, b = o + 4, c = o - M * 4, d = o + M * 4, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2];
        let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const L = Math.hypot(x, y, z) * (x * P[o] + y * P[o + 1] + z * P[o + 2] < 0 ? -1 : 1), t = (f * FS + j) * FS + i, l = Math.hypot(P[o], P[o + 1], P[o + 2]);
        nx[t] = x / L; ny[t] = y / L; nz[t] = z / L; hh[t] = P[o + 3]; x = P[o] / l; y = P[o + 1] / l; z = P[o + 2] / l;
        const m = noise(x * 5 + y * 3 + 80, y * 13 + 20, z * 15 + 50); fl[t] = m > 0.86 ? Math.min(1, (m - 0.86) * 16) : 0;
      }
    }
    return (TEX = { nx, ny, nz, hh, fl });
  }
  const cube = (x, y, z) => {
    const a = x < 0 ? -x : x, b = y < 0 ? -y : y, c = z < 0 ? -z : z; let f, u, v, m;
    if (a >= b && a >= c) { m = a; f = x > 0 ? 0 : 1; u = y; v = z; } else if (b >= c) { m = b; f = y > 0 ? 2 : 3; u = x; v = z; } else { m = c; f = z > 0 ? 4 : 5; u = x; v = y; }
    let i = ((u / m + 1) * 0.5 * FS) | 0, j = ((v / m + 1) * 0.5 * FS) | 0; if (i >= FS) i = FS - 1; if (j >= FS) j = FS - 1;
    return (f * FS + j) * FS + i;
  };
  const BALL = ramp([[0, 92, 124, 190], [0.3, 128, 162, 217], [0.55, 184, 208, 240], [0.74, 230, 239, 252], [0.88, 255, 254, 250], [1, 255, 253, 244]]);
  const FIELD = ramp([[0, 96, 132, 198], [0.3, 146, 178, 226], [0.56, 196, 215, 241], [0.74, 223, 234, 248], [0.9, 248, 249, 252], [1, 255, 252, 242]]);

  const ell = (g, x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); g.fill(); };
  const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  const rad = (g, x, y, r0, x1, y1, r1, ...s) => { const q = g.createRadialGradient(x, y, r0, x1, y1, r1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  /* ---- もみの木 ---- part 0: 緑, 1: 枝の雪 */
  function paintFir(g, w, h, seed, part) {
    const r = seeded(seed), cx = w / 2, base = h - 26, tiers = 6;
    if (!part) {
      g.fillStyle = lin(g, cx - 16, 0, cx + 16, 0, '#a77a55', '#7a5238', '#4f3630'); g.beginPath(); g.moveTo(cx - 13, base - 60); g.lineTo(cx - 17, base + 8); g.quadraticCurveTo(cx, base + 17, cx + 17, base + 8); g.lineTo(cx + 13, base - 60); g.fill();
    }
    for (let i = 0; i < tiers; i++) {
      const ty = base - 34 - i * (h * 0.122), hw = w * 0.455 * Math.pow(1 - i / 6.5, 0.92), hi = h * (0.3 - i * 0.012), m = 7 - (i >> 1), pts = [];
      for (let k = 0; k <= m; k++) { const u = k / m * 2 - 1; pts.push([cx + u * hw, ty + 20 * (1 - u * u) * (1 - i * 0.1) + (r() - 0.5) * 7]); }
      const dr = pts.map(() => 9 + r() * 9);
      if (!part) {
        const p = new Path2D(); p.moveTo(cx, ty - hi); p.quadraticCurveTo(cx - hw * 0.42, ty - hi * 0.42, pts[0][0], pts[0][1]);
        for (let k = 1; k <= m; k++) { const a = pts[k - 1], b = pts[k]; p.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dr[k] * 1.6, b[0], b[1]); }
        p.quadraticCurveTo(cx + hw * 0.42, ty - hi * 0.42, cx, ty - hi);
        g.fillStyle = lin(g, cx - hw, 0, cx + hw, 0, '#7bb573', '#4b9163', '#2f6e55', '#21504a'); g.fill(p);
        g.save(); g.clip(p);
        g.lineCap = 'round';
        for (let k = 0; k < 120; k++) {
          const u = (r() * 2 - 1), v = r(), x = cx + u * hw * v, y = ty - hi * (1 - v) + 18 * (1 - u * u) * v, L = 8 + r() * 12;
          g.strokeStyle = r() < 0.5 - u * 0.35 ? 'rgba(172,214,138,.42)' : 'rgba(18,58,60,.34)'; g.lineWidth = 1.6 + r() * 1.8;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + u * L * 0.7, y + L * 0.5, x + u * L * 1.15, y + L); g.stroke();
        }
        if (i < tiers - 1) { const y2 = ty - h * 0.122 + 14; g.fillStyle = lin(g, 0, y2 - 6, 0, y2 + 26, 'rgba(14,50,58,.55)', 'rgba(14,50,58,0)'); g.fillRect(0, y2 - 6, w, 34); }
        g.restore();
      } else {
        const lob = []; for (let k = 1; k <= m; k++) { const a = pts[k - 1], b = pts[k], w1 = b[0] - a[0]; for (const u of [0.12, 0.5, 0.88]) lob.push([lerpU(a[0], b[0], u), lerpU(a[1], b[1], u) + (u === 0.5 ? dr[k] * 0.42 : 1) - 3 + (r() - 0.5) * 4, w1 * (0.3 + r() * 0.12), (u === 0.5 ? 10.5 : 7.5) + r() * 3.5]); }
        g.fillStyle = lin(g, cx - hw, 0, cx + hw, 0, '#a9c4ec', '#86a9de', '#6f95d2'); for (const q of lob) ell(g, q[0] + 1.5, q[1] + 5.5, q[2], q[3]);
        g.fillStyle = lin(g, cx - hw, ty - 14, cx + hw, ty + 26, '#ffffff', '#f6f9fe', '#dbe7f8', '#bcd1f0'); for (const q of lob) ell(g, q[0], q[1], q[2], q[3]);
        g.fillStyle = 'rgba(255,255,255,.8)'; for (const q of lob) if (q[0] < cx + hw * 0.3) ell(g, q[0] - 2, q[1] - q[3] * 0.4, q[2] * 0.6, q[3] * 0.35);
        for (let k = 0; k < 7 - i; k++) {
          const u = (k + r()) / (7 - i) * 1.7 - 0.85, v = 0.45 + r() * 0.3, x = cx + u * hw * v, y = ty - hi * (1 - v) + 12, q = 8 + r() * 11;
          g.fillStyle = 'rgba(126,162,216,.95)'; ell(g, x + 1, y + 4, q, q * 0.5); g.fillStyle = lin(g, 0, y - q * 0.5, 0, y + q * 0.5, u > 0.3 ? '#e2ecfa' : '#fffef8', '#c3d7f2'); ell(g, x, y, q, q * 0.52);
        }
        if (i === tiers - 1) { g.fillStyle = '#a9c3ea'; ell(g, cx + 2, ty - hi + 16, 15, 14); g.fillStyle = lin(g, cx - 12, ty - hi, cx + 12, ty - hi + 26, '#fffef8', '#c7daf4'); ell(g, cx, ty - hi + 12, 14, 15); }
      }
    }
    if (part) return;
    g.fillStyle = 'rgba(122,156,212,.9)'; ell(g, cx + 4, base + 13, 52, 12); g.fillStyle = lin(g, 0, base, 0, base + 24, '#fbfcff', '#bcd2f0'); ell(g, cx, base + 10, 50, 11);
  }
  const smoothU = t => t * t * (3 - 2 * t);
  const lerpU = (a, b, u) => a + (b - a) * u;
  const clampU = v => v < -1 ? -1 : v > 1 ? 1 : v;
  // 遠くの小さなもみ
  function tinyFir(g, x, y, s, r, far) {
    const c = far ? ['#8fb0c4', '#7497b3', '#eef4fb'] : ['#5f9a74', '#2f6a58', '#f4f8fe'];
    for (let i = 0; i < 4; i++) {
      const w = s * (0.36 - i * 0.075), y1 = y - i * s * 0.2, y0 = y1 - s * 0.36;
      g.fillStyle = lin(g, x - w, 0, x + w, 0, c[0], c[1]); g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x - w * 0.4, y1 - s * 0.08, x - w, y1); g.quadraticCurveTo(x, y1 + s * 0.09, x + w, y1); g.quadraticCurveTo(x + w * 0.4, y1 - s * 0.08, x, y0); g.fill();
      g.strokeStyle = c[2]; g.lineWidth = s * 0.055; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w * 0.86, y1 - s * 0.01); g.quadraticCurveTo(x - w * 0.4, y1 - s * 0.075, x - w * 0.12, y1 - s * (0.16 + r() * 0.05)); g.stroke();
    }
  }

  /* ---- 帽子・にんじん・拾いもの ---- */
  // 頭の半径を1とした大きさ。原点は帽子のふちの中央
  const HATS = [['#ee5b4e', '#b9343a', '#ffb09a'], ['#4f8fe0', '#2f5db0', '#cfe4ff'], ['#5fb36a', '#2f7a55', '#ffd763'], ['#a57be0', '#6b49ac', '#ffd3ea']];
  const SCARF = ['#ffc83d', '#f0605a', '#f58a3c', '#3fb5a2'];
  function hat(g, k, s) {
    const c = HATS[k]; g.save(); g.scale(s, s);
    const f = lin(g, -0.6, 0, 0.7, 0, c[2], c[0], c[1]);
    if (k === 0) { // バケツ
      g.strokeStyle = '#d9dfe8'; g.lineWidth = 0.06; g.beginPath(); g.moveTo(-0.62, -0.1); g.quadraticCurveTo(-0.98, 0.34, -0.2, 0.3); g.stroke();
      g.fillStyle = f; g.beginPath(); g.moveTo(-0.68, 0); g.lineTo(-0.48, -0.86); g.quadraticCurveTo(0, -0.98, 0.48, -0.86); g.lineTo(0.68, 0); g.quadraticCurveTo(0, 0.24, -0.68, 0); g.fill();
      g.fillStyle = c[0]; ell(g, 0, -0.87, 0.48, 0.1); g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -0.12, -0.89, 0.26, 0.045);
      g.strokeStyle = c[1]; g.lineWidth = 0.09; g.beginPath(); g.moveTo(-0.7, 0); g.quadraticCurveTo(0, 0.24, 0.7, 0); g.stroke();
      g.strokeStyle = 'rgba(255,240,220,.75)'; g.lineWidth = 0.08; g.beginPath(); g.moveTo(-0.6, -0.34); g.quadraticCurveTo(0, -0.14, 0.6, -0.34); g.stroke();
    } else if (k === 1 || k === 3) { // 毛糸の帽子
      if (k === 3) for (const d of [-1, 1]) { g.fillStyle = d < 0 ? c[0] : c[1]; ell(g, d * 0.74, 0.3, 0.2, 0.34, d * -0.15); g.fillStyle = c[2]; ell(g, d * 0.76, 0.68, 0.11, 0.11); }
      g.fillStyle = f; g.beginPath(); g.moveTo(-0.78, 0); g.bezierCurveTo(-0.76, -0.7, -0.36, -0.98, 0, -1); g.bezierCurveTo(0.36, -0.98, 0.76, -0.7, 0.78, 0); g.quadraticCurveTo(0, 0.24, -0.78, 0); g.fill();
      g.strokeStyle = c[2]; g.globalAlpha = 0.75; g.lineWidth = 0.09; for (const y of [-0.42, -0.66]) { const w = Math.sqrt(1 - y * y) * 0.76; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 0.2, w, y); g.stroke(); } g.globalAlpha = 1;
      g.fillStyle = lin(g, -0.8, 0, 0.8, 0, '#ffffff', c[2], c[0]); g.beginPath(); g.moveTo(-0.84, -0.16); g.quadraticCurveTo(0, 0.08, 0.84, -0.16); g.lineTo(0.84, 0.08); g.quadraticCurveTo(0, 0.34, -0.84, 0.08); g.fill();
      g.fillStyle = rad(g, -0.07, -1.18, 0.02, 0, -1.1, 0.25, '#ffffff', c[2]); ell(g, 0, -1.1, 0.24, 0.23);
    } else { // フェルト帽
      g.fillStyle = c[1]; ell(g, 0, 0.03, 1.02, 0.24); g.fillStyle = f; ell(g, 0, -0.03, 1.02, 0.22);
      g.beginPath(); g.moveTo(-0.6, -0.04); g.bezierCurveTo(-0.6, -0.7, -0.44, -0.86, -0.16, -0.8); g.quadraticCurveTo(0, -0.7, 0.16, -0.8); g.bezierCurveTo(0.44, -0.86, 0.6, -0.7, 0.6, -0.04); g.quadraticCurveTo(0, 0.16, -0.6, -0.04); g.fill();
      g.strokeStyle = c[2]; g.lineWidth = 0.15; g.beginPath(); g.moveTo(-0.59, -0.16); g.quadraticCurveTo(0, 0.04, 0.59, -0.16); g.stroke();
      g.fillStyle = '#ff8f6b'; g.beginPath(); g.moveTo(0.42, -0.12); g.quadraticCurveTo(0.44, -0.8, 0.86, -1.04); g.quadraticCurveTo(0.86, -0.5, 0.42, -0.12); g.fill();
    }
    g.restore();
  }
  function carrot(g, s, len) {
    g.save(); g.scale(s, s); g.fillStyle = lin(g, 0, -0.22, 0, 0.24, '#ffb04a', '#f5822e', '#cf5a1f');
    g.beginPath(); g.moveTo(-0.08, -0.2); g.quadraticCurveTo(-0.22, 0, -0.08, 0.2); g.quadraticCurveTo(len * 0.6, 0.17, len, 0.03); g.quadraticCurveTo(len * 0.6, -0.18, -0.08, -0.2); g.fill();
    g.strokeStyle = 'rgba(176,72,20,.45)'; g.lineWidth = 0.035; g.beginPath(); for (const x of [0.2, 0.46]) { g.moveTo(x * len, -0.13 + x * 0.1); g.lineTo(x * len + 0.03, 0.02); } g.stroke(); g.restore();
  }
  const LEAF = [[8, 17], [7, 11], [21, 8], [16, 3], [23, -7], [13, -5], [12, -12], [7, -9], [8, -18], [4, -16], [0, -25]];
  function trinket(g, k) { // 半径およそ 20
    if (k === 0 || k === 4) { // 木の葉
      const a = k ? '#ffd65a' : '#ff7a4f', b = k ? '#e59a2c' : '#c93a3a'; g.fillStyle = lin(g, -14, -14, 14, 16, a, b);
      if (k) { g.beginPath(); g.moveTo(0, 12); g.quadraticCurveTo(-22, 4, -21, -10); g.quadraticCurveTo(-10, -20, 0, -11); g.quadraticCurveTo(10, -20, 21, -10); g.quadraticCurveTo(22, 4, 0, 12); g.fill(); }
      else { g.beginPath(); g.moveTo(0, 14); for (const [x, y] of LEAF) g.lineTo(x, y); for (let i = LEAF.length - 1; i >= 0; i--) g.lineTo(-LEAF[i][0], LEAF[i][1]); g.closePath(); g.fill(); }
      g.strokeStyle = b; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, k ? 21 : 24); g.lineTo(0, -8); g.stroke();
    } else if (k === 1) { // まつぼっくり
      g.fillStyle = '#7b4c33'; ell(g, 0, 0, 14, 19); for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) { g.fillStyle = j < 1 ? '#b97f52' : '#93603f'; ell(g, j * 8 + (i & 1 ? 3 : -2), -11 + i * 7.5, 5, 3.6); }
    } else if (k === 2) { // どんぐり
      g.fillStyle = lin(g, -12, 0, 12, 0, '#e8b26c', '#a8662f'); ell(g, 0, 4, 12, 16); g.fillStyle = '#7d5436'; g.beginPath(); g.arc(0, -3, 14, Math.PI, 0); g.quadraticCurveTo(0, 5, -14, -3); g.fill(); g.fillRect(-2, -22, 4, 7); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, -4, 6, 2.6, 5);
    } else { // 赤い実
      g.fillStyle = '#4f9a5f'; ell(g, -12, -8, 13, 6, 0.5); ell(g, 12, -8, 13, 6, -0.5);
      for (const [x, y] of [[-7, 3], [8, 4], [0, 12]]) { g.fillStyle = '#d5333f'; ell(g, x, y, 8, 8); g.fillStyle = 'rgba(255,214,200,.85)'; ell(g, x - 2.6, y - 2.8, 2.4, 2.4); }
    }
  }

  TOYBOX.room({
    id: '13', slug: 'yuki', accent: '#c9dcf0',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, sfx } = api, tex = texture();
      const LIFT = 0.86, GY = 0.62; // 玉の中心の高さ / 地面の縦の縮み（ななめ上から）
      const R0 = 54, RMAX = 160, NEED = [98, 70], LIGHTS = 12;
      const WX = 900, WY = 628; // 目印のリース
      const X0 = 64, X1 = 1302, Y0 = 446, Y1 = 958;
      const scl = y => 0.62 + 0.5 * (y - 300) / 724;
      const NOTE = [261.63, 293.66, 329.63, 392, 440]; const note = i => NOTE[((i % 5) + 5) % 5] * Math.pow(2, Math.floor(i / 5));
      const trees = [{ x: 186, y: 596, s: 1, v: 0, rr: 40 }, { x: 1248, y: 528, s: 0.9, v: 1, rr: 36 }, { x: 392, y: 440, s: 0.5, v: 1, rr: 24 }].map(o => ({ ...o, snow: 1, sh: 0, sv: 0 }));
      const SLOT = [[540, 380], [708, 356], [876, 380]];
      const KORON = { x: 1236, y: 906 }, SLED = { x: 1096, y: 934 };

      /* ================= 積もった雪 ================= */
      const GW = 360, GH = 161, CS = BLEED.w / GW, FX = BLEED.x, FY = 262, GN = GW * GH;
      const snow = new Float32Array(GN).fill(1), baseLit = new Float32Array(GN), rag = new Float32Array(GN), rate = new Float32Array(GN), rip = new Float32Array(GN);
      let fver = 1, fdrawn = 0, ripOn = false;
      const uw = GW + 2, und = new Float32Array(uw * (GH + 2)); for (let j = 0; j < GH + 2; j++) for (let i = 0; i < uw; i++) und[j * uw + i] = noise(i / 62, j / 24, 3) + noise(i / 27, j / 10.4, 9) * 0.34;
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        const k = j * GW + i, o = (j + 1) * uw + i + 1, gx = (und[o + 1] - und[o - 1]) * 31, gy = (und[o + uw] - und[o - uw]) * 12, v = j / GH;
        baseLit[k] = 0.64 + gx * 0.15 + gy * 0.12 - Math.max(0, i / GW - 0.62) * 0.16 - v * v * 0.05 + (hash(i, j, 5) - 0.5) * 0.02;
        rag[k] = (noise(i * 0.3, j * 0.36, 2) - 0.5) * 0.3 + (hash(i, j, 1) - 0.5) * 0.07; rate[k] = 0.76 + noise(i * 0.22, j * 0.27, 8) * 0.48;
      }
      const fieldC = api.canvas(GW, GH), fieldG = fieldC.getContext('2d'), fieldI = fieldG.createImageData(GW, GH), fieldP = new Uint32Array(fieldI.data.buffer);
      // 指や玉の通った所をけずる。返り値はけずれた雪の量
      function carve(x, y, w, floor, berm) {
        const hh = w * GY, i0 = Math.max(1, Math.floor((x - w * 1.45 - FX) / CS)), i1 = Math.min(GW - 2, Math.ceil((x + w * 1.45 - FX) / CS)), j0 = Math.max(1, Math.floor((y - hh * 1.45 - FY) / CS)), j1 = Math.min(GH - 2, Math.ceil((y + hh * 1.45 - FY) / CS));
        let rem = 0;
        for (let j = j0; j <= j1; j++) {
          const dy = (FY + (j + 0.5) * CS - y) / hh;
          for (let i = i0; i <= i1; i++) {
            const dx = (FX + (i + 0.5) * CS - x) / w, d2 = dx * dx + dy * dy; if (d2 > 1.98) continue;
            const k = j * GW + i, o = snow[k];
            if (d2 < 1) { const d = Math.sqrt(d2); let q = d < 0.64 ? 0 : (d - 0.64) / 0.36; q = floor + q * q * (0.95 - floor); if (q < o) { rem += Math.max(0, Math.min(1, o) - q); snow[k] = q; } }
            else if (berm && o > 0.72) { const b = 1 + berm * (1 - Math.abs(Math.sqrt(d2) - 1.18) / 0.24); if (b > o) snow[k] = b; }
          }
        }
        fver++; return rem * CS * CS;
      }
      const depth = (x, y) => { const i = clamp(Math.floor((x - FX) / CS), 0, GW - 1), j = clamp(Math.floor((y - FY) / CS), 0, GH - 1); return snow[j * GW + i]; };
      function paintField() {
        if (fdrawn === fver) return; fdrawn = fver;
        const [R, G, B] = FIELD;
        for (let j = 0; j < GH; j++) {
          const up = j ? GW : 0, dn = j < GH - 1 ? GW : 0, fade = j < 9 ? j / 9 : 1;
          for (let i = 0; i < GW; i++) {
            const k = j * GW + i, s = snow[k], l = i ? 1 : 0, r = i < GW - 1 ? 1 : 0;
            let gx = snow[k + r] - snow[k - l], gy = snow[k + dn] - snow[k - up];
            if (ripOn) { gx += rip[k + r] - rip[k - l]; gy += rip[k + dn] - rip[k - up]; }
            let v = baseLit[k] + gx * 0.36 + gy * 0.34; v = v < 0 ? 0 : v > 1 ? 1 : v; const c = (v * 255) | 0;
            let a = (s + rag[k] - 0.12) / 0.42; a = a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a);
            if (a >= 1) { fieldP[k] = (((fade * 255) | 0) << 24) | (B[c] << 16) | (G[c] << 8) | R[c]; continue; }
            const w = i > 1 && j > 2 ? Math.min(1, snow[k - 2 - 3 * GW]) - s : 0, sh = w > 0.2 ? (w - 0.2) * 0.62 * (1 - a) : 0, o = a + sh;
            if (o < 0.004) { fieldP[k] = 0; continue; }
            const q = a / o, p = sh / o; fieldP[k] = (((o * 255) | 0) << 24) | (((B[c] * q + 78 * p) | 0) << 16) | (((G[c] * q + 62 * p) | 0) << 8) | ((R[c] * q + 26 * p) | 0);
          }
        }
        fieldG.putImageData(fieldI, 0, 0);
      }

      /* ================= 焼き込み ================= */
      const bg = api.layer(BLEED.w, 400, g => {
        g.translate(-BLEED.x, 60); const r = seeded(5);
        g.fillStyle = lin(g, 0, -60, 0, 280, '#7db3e8', '#a9d0f0', '#dcebf6', '#ffe8cf'); g.fillRect(BLEED.x, -60, BLEED.w, 400);
        g.fillStyle = rad(g, 210, 20, 10, 210, 20, 620, 'rgba(255,253,240,1)', 'rgba(255,250,232,.55)', 'rgba(255,248,232,0)'); g.fillRect(BLEED.x, -60, BLEED.w, 400);
        const peak = (x, y, w, by, far) => {
          const a = far ? ['#fdf3ea', '#c3d6ec', '#9dbbe0'] : ['#fffaf0', '#b3cbe9', '#86a8d8'];
          g.fillStyle = lin(g, x - w, y, x, by, a[0], far ? '#d5e2f1' : '#cfdff2'); g.beginPath(); g.moveTo(x, y); g.lineTo(x - w * 0.42, lerp(y, by, 0.36)); g.lineTo(x - w * 0.6, lerp(y, by, 0.62)); g.lineTo(x - w, by); g.lineTo(x + w * 0.2, by); g.closePath(); g.fill();
          g.fillStyle = lin(g, x, y, x + w, by, a[2], a[1]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.3, lerp(y, by, 0.3)); g.lineTo(x + w * 0.52, lerp(y, by, 0.56)); g.lineTo(x + w, by); g.lineTo(x - w * 0.1, by); g.lineTo(x + w * 0.1, lerp(y, by, 0.6)); g.lineTo(x - w * 0.07, lerp(y, by, 0.34)); g.closePath(); g.fill();
g.fillStyle = 'rgba(120,154,212,.28)'; g.beginPath(); g.moveTo(x + w * 0.3, lerp(y, by, 0.3)); g.lineTo(x + w * 0.52, lerp(y, by, 0.56)); g.lineTo(x + w, by); g.lineTo(x + w * 0.46, by); g.lineTo(x + w * 0.3, lerp(y, by, 0.62)); g.closePath(); g.fill();
        };
        for (const [x, y, w] of [[-120, 60, 260], [330, 90, 240], [610, 40, 280], [1010, 76, 250], [1400, 36, 300]]) peak(x, y, w, 262, 1);
        for (const [x, y, w] of [[120, 118, 230], [470, 142, 190], [820, 112, 250], [1230, 128, 230], [1560, 100, 240]]) peak(x, y, w, 270, 0);
        g.fillStyle = lin(g, 0, 170, 0, 268, 'rgba(255,240,222,0)', 'rgba(255,240,222,.85)'); g.fillRect(BLEED.x, 170, BLEED.w, 98);
        const hill = (y, amp, f, p, c0, c1) => { g.fillStyle = lin(g, 0, y - amp, 0, y + 90, c0, c1); g.beginPath(); g.moveTo(BLEED.x, 345); for (let x = BLEED.x; x <= BLEED.x + BLEED.w; x += 20) g.lineTo(x, y + Math.sin(x * f + p) * amp + Math.sin(x * f * 2.3 + p) * amp * 0.4); g.lineTo(BLEED.x + BLEED.w, 345); g.fill(); };
        hill(222, 16, 0.006, 1, '#f4f6fb', '#cbdcf1');
        for (let i = 0; i < 62; i++) { const x = BLEED.x + (i + r()) * BLEED.w / 62; tinyFir(g, x, 238 + Math.sin(x * 0.01) * 6 + r() * 9, 26 + r() * 22, r, 1); }
        hill(252, 12, 0.0046, 3.6, '#f8f9fc', '#c9dbf2');
        g.fillStyle = '#d6e4f6'; g.fillRect(BLEED.x, 296, BLEED.w, 50);
      });
      const cloud = api.layer(300, 110, g => { const r = seeded(9); for (const [c, dy] of [['rgba(196,214,238,.55)', 10], ['rgba(255,252,246,.9)', 0]]) for (let i = 0; i < 11; i++) { const u = i / 10, q = 18 + Math.sin(u * Math.PI) * 26 + r() * 6; g.fillStyle = c; ell(g, 34 + u * 232, 76 - Math.sin(u * Math.PI) * 22 + dy, q, q * 0.72); } });
      const grass = api.layer(BLEED.w, 734, g => {
        g.translate(-BLEED.x, -350); const r = seeded(21);
        g.fillStyle = lin(g, 0, 350, 0, 1084, '#93c763', '#7dbb4f', '#6aad43'); g.fillRect(BLEED.x, 350, BLEED.w, 734);
        for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(206,226,110,.16)' : 'rgba(50,130,66,.15)'; ell(g, BLEED.x + r() * BLEED.w, 350 + r() * 734, 50 + r() * 90, 22 + r() * 40); }
        g.lineCap = 'round';
        for (let i = 0; i < 7200; i++) { const y = 352 + Math.sqrt(i / 7200) * 730, x = BLEED.x + r() * BLEED.w, s = scl(y), L = (7 + r() * 11) * s, q = r(); g.strokeStyle = q < 0.42 ? 'rgba(196,232,122,.72)' : q < 0.76 ? 'rgba(58,136,60,.6)' : 'rgba(132,196,84,.8)'; g.lineWidth = (1.5 + r() * 1.6) * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 5, y - L * 0.6, x + (r() - 0.35) * 11, y - L); g.stroke(); }
        const fc = ['#ffe15c', '#ffffff', '#ff9fc0', '#b9a2ff'];
        for (let i = 0; i < 190; i++) { const y = 400 + r() * 640, x = BLEED.x + r() * BLEED.w, s = scl(y) * (0.8 + r() * 0.5), c = fc[Math.floor(r() * 4)], a0 = r() * 6; for (let k = 0; k < 5; k++) { const a = a0 + k * TAU / 5; g.fillStyle = c; ell(g, x + Math.cos(a) * 5 * s, y + Math.sin(a) * 3.8 * s, 3.9 * s, 3.2 * s); } g.fillStyle = c === '#ffe15c' ? '#f0932f' : '#ffd23f'; ell(g, x, y, 2.8 * s, 2.3 * s); }
      }, 1);
      const over = api.layer(BLEED.w, 822, g => {
        g.translate(-BLEED.x, -262); const r = seeded(77);
        const shade = (x, y, s) => { for (let k = 0; k < 8; k++) { const L = (310 - k * 9) * s, w = (62 - k * 5) * s, n = 4; g.fillStyle = 'rgba(58,100,178,.055)'; g.save(); g.translate(x, y + 4); g.transform(1, 0.34, -0.1, 1, 0, 0); g.beginPath(); g.moveTo(-20 * s, -10 * s); g.lineTo(26 * s, -w); for (const d of [-1, 1]) for (let i = 0; i < n; i++) { const q = d < 0 ? i : n - 1 - i, u0 = (q + (d < 0 ? 0 : 1)) / n, u1 = (q + (d < 0 ? 1 : 0)) / n, um = (q + 0.5) / n; g.quadraticCurveTo(26 * s + um * L, d * w * (1.18 - um * 1.02), 26 * s + u1 * L, d * w * (0.94 - u1 * 0.92)); } g.lineTo(-20 * s, 10 * s); g.closePath(); g.fill(); g.restore(); } };
        for (const o of trees) shade(o.x, o.y, o.s);
        g.fillStyle = lin(g, 0, 262, 0, 330, 'rgba(255,238,214,.35)', 'rgba(255,238,214,0)'); g.fillRect(BLEED.x, 262, BLEED.w, 68);
        g.fillStyle = rad(g, 330, 420, 20, 330, 420, 900, 'rgba(255,253,244,.62)', 'rgba(255,253,246,.24)', 'rgba(255,253,246,0)'); g.fillRect(BLEED.x, 262, BLEED.w, 822);
        g.fillStyle = rad(g, 620, 560, 520, 640, 600, 1150, 'rgba(70,112,190,0)', 'rgba(70,112,190,.10)', 'rgba(64,104,184,.30)'); g.fillRect(BLEED.x, 262, BLEED.w, 822);
        for (let i = 0; i < 2600; i++) { const y = 300 + r() * 780, s = scl(y); g.fillStyle = r() < 0.55 ? 'rgba(255,255,255,.55)' : 'rgba(104,142,206,.2)'; const q = (0.9 + r() * 1.5) * s; ell(g, BLEED.x + r() * BLEED.w, y, q * 1.3, q); }
      }, 1);
      const far = api.layer(BLEED.w, 270, g => { // 柵・家・小さな木
        g.translate(-BLEED.x, -90); const r = seeded(31);
        for (const [x, y, s] of [[1236, 300, 84], [1290, 306, 100], [1360, 302, 80], [1440, 308, 104], [1530, 304, 90], [950, 288, 62]]) { g.fillStyle = 'rgba(92,128,196,.28)'; ell(g, x + s * 0.24, y + 2, s * 0.42, s * 0.07); tinyFir(g, x, y, s, r, 0); }
        // 家
        g.fillStyle = 'rgba(82,120,192,.34)'; ell(g, 1118, 306, 106, 15);
        g.fillStyle = lin(g, 1010, 0, 1090, 0, '#f0b27a', '#d98d5c'); g.fillRect(1014, 226, 74, 78); g.fillStyle = lin(g, 1088, 0, 1170, 0, '#b96f4e', '#a05c48'); g.fillRect(1088, 226, 78, 72);
        g.strokeStyle = 'rgba(120,58,40,.28)'; g.lineWidth = 2; for (let y = 238; y < 302; y += 12) { g.beginPath(); g.moveTo(1014, y); g.lineTo(1088, y); g.lineTo(1166, y - 2); g.stroke(); }
        g.fillStyle = '#e0a06c'; g.beginPath(); g.moveTo(1010, 228); g.lineTo(1051, 174); g.lineTo(1092, 228); g.fill();
        g.fillStyle = '#8c5140'; g.fillRect(1124, 154, 20, 40); g.fillStyle = '#f7faff'; rrect(g, 1120, 148, 28, 11, 5); g.fill();
        g.fillStyle = '#a8c2e8'; g.beginPath(); g.moveTo(1052, 168); g.lineTo(1136, 166); g.lineTo(1180, 230); g.quadraticCurveTo(1140, 240, 1096, 234); g.closePath(); g.fill();
        g.fillStyle = lin(g, 1050, 160, 1150, 236, '#fffdf6', '#dbe7f8', '#b9cfee'); g.beginPath(); g.moveTo(1050, 160); g.quadraticCurveTo(1094, 152, 1138, 160); g.lineTo(1180, 224); g.quadraticCurveTo(1168, 234, 1152, 227); g.quadraticCurveTo(1138, 236, 1122, 228); g.quadraticCurveTo(1108, 237, 1096, 229); g.closePath(); g.fill();
        g.strokeStyle = '#fffdf8'; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(1004, 230); g.lineTo(1050, 167); g.lineTo(1095, 229); g.stroke();
        for (const [x, y, w, h] of [[1036, 200, 26, 22], [1112, 246, 32, 26]]) { g.fillStyle = '#7b4634'; rrect(g, x - 3, y - 3, w + 6, h + 6, 4); g.fill(); g.fillStyle = lin(g, x, y, x, y + h, '#fff2a6', '#ffc34f'); g.fillRect(x, y, w, h); g.fillStyle = '#7b4634'; g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x, y + h / 2 - 1.5, w, 3); g.fillStyle = '#fbfcff'; rrect(g, x - 5, y + h, w + 10, 6, 3); g.fill(); }
        g.fillStyle = '#6f8f5e'; rrect(g, 1034, 250, 32, 54, 8); g.fill(); g.fillStyle = '#ffd86b'; ell(g, 1059, 279, 2.6, 2.6);
        for (const x of [1012, 1172]) { g.fillStyle = lin(g, 0, 286, 0, 312, '#ffffff', '#b9cfee'); ell(g, x, 304, 32, 12); }
        // 柵
        const fy = x => 316 + Math.sin(x * 0.011) * 5 - (x - 320) * 0.012;
        g.fillStyle = 'rgba(82,120,192,.26)'; for (let x = 336; x < 1000; x += 44) { g.beginPath(); g.moveTo(x - 5, fy(x)); g.lineTo(x + 5, fy(x)); g.lineTo(x + 38, fy(x) + 17); g.lineTo(x + 28, fy(x) + 17); g.fill(); }
        for (const d of [38, 19]) { g.strokeStyle = '#a9754f'; g.lineWidth = 8; g.beginPath(); for (let x = 322; x <= 994; x += 20) g.lineTo(x, fy(x) - d + 2); g.stroke(); g.strokeStyle = '#fbfcff'; g.lineWidth = 5; g.beginPath(); for (let x = 322; x <= 994; x += 20) g.lineTo(x, fy(x) - d - 3); g.stroke(); }
        for (let x = 336; x < 1000; x += 44) { const y = fy(x); g.fillStyle = lin(g, x - 8, 0, x + 8, 0, '#d9a273', '#94603f'); rrect(g, x - 7, y - 52, 14, 54, 5); g.fill(); g.fillStyle = '#9fbbe6'; ell(g, x + 1, y - 51, 10, 6); g.fillStyle = '#ffffff'; ell(g, x, y - 54, 10, 7); g.fillStyle = '#dce8f8'; ell(g, x, y + 3, 14, 4.5); }
      });
      const forest = api.layer(600, 380, g => { g.translate(240, 0); const r = seeded(13); for (const [x, y, s] of [[-170, 300, 210], [-60, 292, 190], [40, 304, 230], [130, 290, 176], [208, 302, 196], [280, 318, 150], [-110, 344, 236], [10, 346, 200], [100, 350, 226], [196, 346, 170], [258, 352, 128]]) { g.fillStyle = 'rgba(82,120,192,.26)'; ell(g, x + s * 0.24, y + 4, s * 0.42, s * 0.07); tinyFir(g, x, y, s, r, 0); g.fillStyle = '#eef4fc'; ell(g, x, y + 4, s * 0.3, s * 0.05); } });
      const firs = [101, 202].map(sd => [0, 1].map(p => api.layer(320, 430, g => paintFir(g, 320, 430, sd, p))));
      const front = api.layer(BLEED.w, 214, g => { // 手前の吹きだまりと赤い実の枝
        g.translate(-BLEED.x, -870); const r = seeded(55);
        const drift = (c0, c1, f) => { g.fillStyle = lin(g, 0, 940, 0, 1084, c0, c1); g.beginPath(); g.moveTo(BLEED.x, 1084); for (let x = BLEED.x; x <= BLEED.x + BLEED.w; x += 16) g.lineTo(x, f(x)); g.lineTo(BLEED.x + BLEED.w, 1084); g.fill(); };
        drift('rgba(168,194,234,.75)', '#8fb0e2', x => 1000 - 58 * Math.exp(-Math.pow((x + 60) / 240, 2)) - 40 * Math.exp(-Math.pow((x - 1420) / 210, 2)) + Math.sin(x * 0.013) * 4);
        const br = (x, y, a, L) => { g.strokeStyle = '#8a5a45'; g.lineWidth = 5; g.lineCap = 'round'; const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.7, ex, ey); g.stroke(); for (let i = 0; i < 7; i++) { const u = 0.35 + i * 0.1, bx = lerp(x, ex, u) + (r() - 0.5) * 26, by = lerp(y, ey, u) + (r() - 0.5) * 16; g.fillStyle = '#c42f3d'; ell(g, bx, by, 8.5, 8.5); g.fillStyle = 'rgba(255,220,206,.9)'; ell(g, bx - 2.6, by - 3, 2.6, 2.6); } g.fillStyle = '#fbfcff'; ell(g, ex, ey - 4, 13, 7); };
        br(44, 990, -1.25, 74); br(66, 992, -0.8, 84); br(24, 988, -1.8, 62);
        drift('#fbfcff', '#a9c3ea', x => 1007 - 58 * Math.exp(-Math.pow((x + 60) / 230, 2)) - 40 * Math.exp(-Math.pow((x - 1420) / 200, 2)) + Math.sin(x * 0.013) * 4);
      }, 1);
      const wreath = api.layer(320, 220, g => {
        g.translate(160, 110); const r = seeded(63);
        g.strokeStyle = 'rgba(58,98,176,.13)'; for (const lw of [54, 44, 34, 24]) { g.lineWidth = lw; g.beginPath(); g.ellipse(9, 11, 106, 66, 0, 0, TAU); g.stroke(); }
        g.lineCap = 'round';
        for (let q = 0; q < 4; q++) for (let i = 0; i < 150; i++) {
          const a = i / 150 * TAU + r() * 0.1, d = 104 + (r() - 0.5) * 30, x = Math.cos(a) * d, y = Math.sin(a) * d * GY, b = a + Math.PI / 2 + (r() - 0.5) * 1.7, L = 13 + r() * 13, lit = -Math.cos(a) * 0.3 - Math.sin(a) * 0.5;
          g.strokeStyle = q === 0 ? '#1f5a48' : q === 1 ? '#2f7a55' : r() < 0.45 + lit * 0.4 ? '#7fc274' : '#3f915f'; g.lineWidth = 4.4 - q * 0.6;
          g.beginPath(); g.moveTo(x, y - q * 2.4); g.lineTo(x + Math.cos(b) * L, y + Math.sin(b) * L * GY - q * 2.4 - 3); g.stroke();
        }
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.35, x = Math.cos(a) * 104, y = Math.sin(a) * 104 * GY - 8; g.fillStyle = 'rgba(255,255,255,.92)'; ell(g, x, y, 13, 5.5, r() - 0.5); }
      });
      const sledC = api.layer(230, 130, g => {
        g.translate(115, 96);
        g.fillStyle = 'rgba(66,104,178,.34)'; ell(g, 8, 11, 104, 18);
        g.lineCap = 'round'; for (const [y, c] of [[-10, '#a63238'], [12, '#e2524c']]) { g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.moveTo(92, y); g.lineTo(-70, y); g.quadraticCurveTo(-104, y, -100, y - 30); g.stroke(); }
        g.strokeStyle = '#8a5638'; g.lineWidth = 8; for (const x of [-46, 20, 72]) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, -22); g.stroke(); }
        for (let i = 0; i < 3; i++) { g.fillStyle = lin(g, 0, -38 + i * 12, 0, -26 + i * 12, '#e3b07c', '#b97c4c'); rrect(g, -74 + i * 2, -38 + i * 11, 166, 13, 5); g.fill(); }
      });
      const RAB = [0, 1].map(k => api.layer(130, 130, g => { // うさぎ 0:すわる 1:とぶ（右向き、足もと 65,112）
        g.translate(65, 112); const fur = (x, y, q) => rad(g, x - q * 0.4, y - q * 0.45, 1, x, y, q * 1.15, '#fffaf0', '#f0dcc6', '#c9a58c');
        if (k) g.rotate(-0.12);
        const bx = k ? -6 : -10, bw = k ? 33 : 26, bh = k ? 19 : 26, by = k ? -26 : -25;
        g.fillStyle = '#ffffff'; ell(g, bx - bw + 1, by + 2, 10, 10);
        g.fillStyle = '#d9b9a0'; if (k) { ell(g, -34, -12, 17, 6, 0.6); ell(g, 25, -12, 15, 5.5, -0.5); } else { ell(g, -14, -4, 19, 6); ell(g, 13, -4, 11, 5.5); }
        g.fillStyle = fur(bx, by, bw); ell(g, bx, by, bw, bh, k ? -0.15 : -0.35);
        g.fillStyle = fur(20, -48, 20); ell(g, 20, k ? -42 : -50, 20, 18);
        const hy = k ? -42 : -50; g.fillStyle = 'rgba(246,130,120,.5)'; ell(g, 24, hy + 7, 5.5, 4); g.fillStyle = '#4a3226'; ell(g, 27, hy - 2, 3.3, 4.2); g.fillStyle = '#fff'; ell(g, 26, hy - 3.6, 1.3, 1.3); g.fillStyle = '#ec8b86'; ell(g, 38.5, hy + 3, 3.2, 2.5);
      }));
      const ear = api.layer(30, 60, g => { g.fillStyle = lin(g, 4, 0, 26, 0, '#fff6ea', '#e6c9b2', '#c9a58c'); g.beginPath(); g.moveTo(9, 58); g.bezierCurveTo(-2, 30, 4, 3, 15, 3); g.bezierCurveTo(27, 3, 28, 30, 21, 58); g.fill(); g.fillStyle = '#f4a9a0'; g.beginPath(); g.moveTo(13, 52); g.bezierCurveTo(7, 32, 9, 12, 15, 12); g.bezierCurveTo(21, 12, 22, 32, 18, 52); g.fill(); });
      const shadowC = api.layer(160, 160, g => { g.fillStyle = rad(g, 80, 80, 8, 80, 80, 79, 'rgba(44,82,160,.72)', 'rgba(52,92,170,.5)', 'rgba(60,100,180,.14)', 'rgba(60,100,180,0)'); g.fillRect(0, 0, 160, 160); }, 1);
      const puffC = api.layer(80, 80, g => { g.fillStyle = rad(g, 36, 34, 2, 40, 40, 39, 'rgba(255,255,255,1)', 'rgba(250,252,255,.8)', 'rgba(224,235,250,.3)', 'rgba(214,228,248,0)'); g.fillRect(0, 0, 80, 80); }, 1);
      const clodC = api.layer(48, 48, g => { g.fillStyle = rad(g, 18, 16, 6, 23, 23, 24, '#ffffff', '#f7faff', '#d3e1f6', '#93b2e2'); g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, d = 19.5 + Math.sin(a * 3 + 1) * 1.3 + Math.sin(a * 5) * 0.8; g.lineTo(24 + Math.cos(a) * d, 24 + Math.sin(a) * d); } g.fill(); }, 1);
      const glowC = api.layer(200, 200, g => { g.fillStyle = rad(g, 100, 100, 4, 100, 100, 99, 'rgba(255,244,190,1)', 'rgba(255,226,130,.55)', 'rgba(255,214,110,.16)', 'rgba(255,214,110,0)'); g.fillRect(0, 0, 200, 200); }, 1);
      const rayC = api.layer(700, 700, g => { g.translate(350, 350); for (let i = 0; i < 14; i++) { g.save(); g.rotate(i / 14 * TAU); g.fillStyle = rad(g, 0, 0, 40, 0, 0, 345, 'rgba(255,246,204,.85)', 'rgba(255,248,214,.42)', 'rgba(255,250,226,0)'); g.beginPath(); g.moveTo(0, 0); g.lineTo(345, -34 - (i % 2) * 16); g.lineTo(345, 34 + (i % 2) * 16); g.fill(); g.restore(); } }, 0.7);

      /* ================= 状態 ================= */
      let t = 0, tick = 0, stage = 0, seat = null, asm = null, party = 0, nextHat = 1, hatPop = 1, spawnT = 0, lights = 0, lastLit = 0, ready = 0, squeeze = 0, inRing = false, joy = 0, flurry = 0, busy = 0;
      let ptr = null, held = null, spent = false, dig = 0, gx = 0, gy = 0, bud = { hop: 0, lx: -0.6, ly: 0 };
      const balls = [], men = [], parts = [], items = [], ripples = [];
      const flakes = Array.from({ length: 150 }, () => ({ x: api.range(BLEED.x, BLEED.x + BLEED.w), y: api.range(-60, 1084), v: api.range(34, 92), s: api.range(3, 8.5), p: api.range(0, TAU), a: api.range(10, 34) }));
      const glints = Array.from({ length: 34 }, () => { const y = api.range(330, 1000); return { x: api.range(-200, 1560), y, w: api.range(0.7, 1.7), p: api.range(0, TAU), s: api.range(7, 13) * scl(y) }; });
      const roll = sfx.hold({ type: 'noise', f: 320, vol: 0, kind: 'lowpass', q: 0.8 }); let rollV = 0;

      /* ---- 玉 ---- */
      const spare = Array.from({ length: 16 }, () => { const c = api.canvas(N, N); return { c, g: c.getContext('2d') }; });
      const ballI = spare[0].g.createImageData(N, N), ballP = new Uint32Array(ballI.data.buffer);
      const rdOf = b => b.r * scl(b.y);
      function newBall(x, y, r) {
        const a = api.range(0, TAU), c = Math.cos(a), s = Math.sin(a);
        const b = { x, y, z: 0, vx: 0, vy: 0, vz: 0, r, M: [c, -s, 0, s, c, 0, 0, 0, 1], skin: spare.pop() || null, ver: 1, drawn: 0, items: [], sq: 0, sv: 0, grow: 0, age: 0, melt: 0, n: 0 };
        balls.push(b); return b;
      }
      const freeSkin = b => { if (b.skin) { spare.push(b.skin); b.skin = null; } };
      const dropBall = b => { const i = balls.indexOf(b); if (i >= 0) balls.splice(i, 1); if (held === b) { held = null; spent = true; } };
      // 地面の上を (dx,dy) 転がった分だけ玉を回す
      function spin(b, dx, dy) {
        const rd = rdOf(b), SP = 0.78, CP = 0.626, vg = dy / SP; // U=(0,-CP,SP) G=(0,SP,CP)
        // ω = U × v / r,  v = (dx, vg*SP, vg*CP)
        const vy = vg * SP, vz = vg * CP; let wx = (-CP * vz - SP * vy) / rd, wy = (SP * dx) / rd, wz = (CP * dx) / rd;
        const a = Math.hypot(wx, wy, wz); if (a < 1e-6) return; wx /= a; wy /= a; wz /= a;
        const c = Math.cos(a), s = Math.sin(a), k = 1 - c, m = b.M;
        const R = [c + wx * wx * k, wx * wy * k - wz * s, wx * wz * k + wy * s, wy * wx * k + wz * s, c + wy * wy * k, wy * wz * k - wx * s, wz * wx * k - wy * s, wz * wy * k + wx * s, c + wz * wz * k], o = new Array(9);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = R[i * 3] * m[j] + R[i * 3 + 1] * m[3 + j] + R[i * 3 + 2] * m[6 + j];
        if ((++b.n & 31) === 0) { // ずれをならす
          let L = Math.hypot(o[0], o[1], o[2]); o[0] /= L; o[1] /= L; o[2] /= L; const d = o[0] * o[3] + o[1] * o[4] + o[2] * o[5]; o[3] -= d * o[0]; o[4] -= d * o[1]; o[5] -= d * o[2]; L = Math.hypot(o[3], o[4], o[5]); o[3] /= L; o[4] /= L; o[5] /= L;
          o[6] = o[1] * o[5] - o[2] * o[4]; o[7] = o[2] * o[3] - o[0] * o[5]; o[8] = o[0] * o[4] - o[1] * o[3];
        }
        b.M = o; b.ver++;
      }
      function paintBall(b) {
        if (!b.skin || b.drawn === b.ver) return; b.drawn = b.ver;
        const m = b.M, Rp = N / 2 - 1.5, lx = -0.5, ly = -0.62, lz = 0.605, Lx = m[0] * lx + m[3] * ly + m[6] * lz, Ly = m[1] * lx + m[4] * ly + m[7] * lz, Lz = m[2] * lx + m[5] * ly + m[8] * lz;
        const { nx, ny, nz, hh, fl } = tex, [R, G, B] = BALL;
        for (let py = 0, k = 0; py < N; py++) {
          const y = (py + 0.5 - N / 2) / Rp;
          for (let px = 0; px < N; px++, k++) {
            const x = (px + 0.5 - N / 2) / Rp, d2 = x * x + y * y; if (d2 >= 1) { ballP[k] = 0; continue; }
            let lim = 0.955, al = 255;
            if (d2 > 0.5) { const q = Math.sqrt(d2), ex = x / q, ey = y / q, h = hh[cube(m[0] * ex + m[3] * ey, m[1] * ex + m[4] * ey, m[2] * ex + m[5] * ey)], u = (d2 - 0.5) * 2; lim = 0.955 + (0.9 + 0.13 * h - 0.955) * u; const e = (lim - q) * Rp + 0.5; if (e <= 0) { ballP[k] = 0; continue; } if (e < 1) al = (e * 255) | 0; }
            const z = Math.sqrt(Math.max(0, 1 - d2 / (lim * lim))), c = cube(m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z);
            let v = 0.5 + 0.5 * (nx[c] * Lx + ny[c] * Ly + nz[c] * Lz); v = v * (0.6 + 0.6 * hh[c]) + 0.035; v -= Math.max(0, y * 0.7 + x * 0.3) * 0.13; v += Math.max(0, x + y - 1.08) * 0.35;
            const i = v <= 0 ? 0 : v >= 1 ? 255 : (v * 255) | 0, f = fl[c] * 0.6;
            ballP[k] = (al << 24) | (((B[i] * (1 - f) + 74 * f) | 0) << 16) | (((G[i] * (1 - f) + 140 * f) | 0) << 8) | ((R[i] * (1 - f) + 112 * f) | 0);
          }
        }
        b.skin.g.putImageData(ballI, 0, 0);
      }

      /* ---- 粒 ---- */
      function part(k, x, y, z, vx, vy, vz, s, dur, c) { if (parts.length < 240) parts.push({ k, x, y, z, vx, vy, vz, s, dur, t: 0, a: api.range(0, TAU), c: c || 0 }); }
      const puff = (x, y, n, s, z = 0) => { for (let i = 0; i < n; i++) { const a = api.range(0, TAU), v = api.range(30, 130) * s; part(1, x + Math.cos(a) * 12 * s, y + Math.sin(a) * 6 * s, z + api.range(0, 14) * s, Math.cos(a) * v, Math.sin(a) * v * GY, api.range(20, 110) * s, api.range(16, 34) * s, api.range(0.4, 0.8)); } };
      const clods = (x, y, z, n, s) => { for (let i = 0; i < n; i++) { const a = api.range(0, TAU), v = api.range(50, 190) * s; part(0, x, y, z, Math.cos(a) * v, Math.sin(a) * v * GY, api.range(130, 330) * Math.sqrt(s), api.range(4, 10) * s, 1.6); } };
      const twinkle = (x, y, z, n, s) => { for (let i = 0; i < n; i++) { const a = api.range(0, TAU), v = api.range(60, 260) * s; part(2, x, y, z, Math.cos(a) * v, Math.sin(a) * v * 0.5, api.range(-20, 240) * s, api.range(7, 15), api.range(0.6, 1.2), Math.floor(api.range(0, 3))); } };
      const ripple = (x, y, a, v, w, big) => { ripples.push({ x, y, R: 10, a, v, w, big: !!big, a0: a }); if (ripples.length > 4) ripples.shift(); };

      /* ---- 木の雪 ---- */
      function bump(tr, power, b) {
        tr.sv += power * (b && b.x > tr.x ? -1 : 1);
        const s = tr.s; if (tr.snow < 0.45) { sfx.noise({ f: 700, dur: 0.12, vol: 0.05, kind: 'lowpass' }); return; }
        if (power < 3.4) { tr.snow = Math.max(0.46, tr.snow - 0.14); for (let i = 0; i < 6; i++) part(0, tr.x + api.range(-90, 90) * s, tr.y + 6, api.range(90, 300) * s, api.range(-20, 20), 0, 0, api.range(5, 10) * s, 1.8); sfx.noise({ f: 900, to: 300, dur: 0.2, vol: 0.08, kind: 'lowpass' }); return; }
        tr.snow = 0.04; const n = 22;
        for (let i = 0; i < n; i++) { const z = api.range(80, 330) * s, u = api.range(-1, 1); if (b && i < 13) { const T = Math.sqrt(2 * Math.max(40, z - rdOf(b)) / 980); part(3, tr.x + u * 90 * s, tr.y + 4, z, (b.x + u * rdOf(b) * 0.6 - tr.x - u * 90 * s) / T, (b.y - tr.y) / T, 0, api.range(10, 19) * s, T); } else part(0, tr.x + u * 110 * s, tr.y + api.range(-10, 24) * s, z, u * 40, 0, 0, api.range(7, 17) * s, 2); }
        if (b) b.grow += 11; puff(tr.x, tr.y + 6, 9, 1.4 * s, 60 * s);
        sfx.noise({ f: 620, to: 130, dur: 0.5, vol: 0.2, kind: 'lowpass', delay: 0.12 }); sfx.tone({ f: 130.8, to: 98, dur: 0.3, vol: 0.14, delay: 0.3 }); ripple(tr.x, tr.y, 1.1, 420, 56);
      }

      /* ---- 拾いもの ---- */
      function strew(sky) { for (let q = 0; q < 12; q++) { const x = api.range(150, 1200), y = api.range(480, 930); if (Math.hypot(x - WX, (y - WY) / GY) < 190 || Math.hypot(x - 1170, (y - 930) / GY) < 210 || trees.some(o => Math.hypot(x - o.x, (y - o.y) / GY) < 90) || items.some(o => Math.hypot(x - o.x, y - o.y) < 130)) continue; items.push({ x, y, z: sky ? 700 : 0, k: Math.floor(api.range(0, 5)), a: api.range(0, TAU), p: api.range(0, TAU) }); return; } }

      /* ---- 雪だるま ---- */
      function makeMan(low, up, k) { return { x: WX, y: WY, br: low.r, hr: up.r, bs: low.skin, hs: up.skin, deco: low.items.map(o => o.k).slice(0, 3), top: up.items.length ? up.items[0].k : -1, hat: k, st: 'asm', t: 0, slot: -1, tilt: 0, tv: 0, hop: 0, sq: 0, sv: 0, arm: 0, sm: 1, ox: WX, oy: WY, tx: WX, ty: WY, nose: 0, hatOn: 0, face: 0, p: api.range(0, TAU), flip: 0, cap: 0, h0: 0 }; }
      const headY = m => -(m.br * 0.86 + m.br * 0.74 + m.hr * 0.66); // 足もとから頭の中心まで（大きさ1のとき）
      const manH = m => m.br * 1.6 + m.hr * 1.66;
      function pushMan() { // 奥の空いた場所。いっぱいなら古いものが森へ
        const home = men.filter(m => m.slot >= 0 && m.st !== 'leave' && m.st !== 'wave');
        if (home.length >= 3) { const o = home[0]; o.st = 'wave'; o.t = 0; const s = o.slot; return s; }
        for (let i = 0; i < 3; i++) if (!men.some(m => m.slot === i)) return i;
        return men.length ? men[0].slot : 0;
      }
      function capture(b) {
        const i = balls.indexOf(b); if (i >= 0) balls.splice(i, 1); if (held === b) { held = null; spent = true; }
        b.vx *= 0.4; b.vy *= 0.4;
        if (stage === 0) { stage = 1; seat = { b, t: 0 }; lights = 0; lastLit = 0; ready = 0; puff(WX, WY + 10, 10, 1.2); ripple(WX, WY, 1.6, 460, 60); sfx.noise({ f: 500, to: 120, dur: 0.35, vol: 0.18, kind: 'lowpass' }); sfx.tone({ f: note(0), to: note(0), dur: 0.5, type: 'triangle', vol: 0.18 }); sfx.tone({ f: note(3), dur: 0.6, type: 'triangle', vol: 0.14, delay: 0.12 }); joy = Math.max(joy, 1.2); }
        else {
          stage = 2; const o = seat.b, big = b.r > o.r; asm = { t: 0, low: big ? b : o, up: big ? o : b, big, hat: nextHat, landed: false, man: null }; for (const q of [b, o]) { q.ax = q.x; q.ay = q.y; } seat = null; ready = 0;
          sfx.tone({ f: note(2), to: note(7), dur: 0.42, type: 'triangle', vol: 0.18 });
        }
        spawnT = 0;
      }
      function birth(m) {
        m.st = 'dance'; m.t = 0; stage = 3; party = 5; joy = 5; flurry = 1; hatPop = 0; nextHat = (nextHat + 1) % 4;
        const hy = -headY(m) * scl(WY); api.spark(WX, WY - hy); for (let i = 0; i < 34; i++) { const a = api.range(0, TAU), q = api.range(110, 160), v = api.range(120, 420); part(2, WX + Math.cos(a) * q, WY, hy * 0.62 + Math.sin(a) * q * 1.1, Math.cos(a) * v, 0, Math.sin(a) * v + 90, api.range(9, 18), api.range(0.7, 1.3), i % 3); } clods(WX, WY, 40, 16, 1.2); puff(WX, WY + 10, 8, 1.7); ripple(WX, WY, 3.6, 540, 84, true);
        const mel = [5, 7, 9, 10, 9, 7, 9, 12, 10, 12, 14, 15]; mel.forEach((n, i) => { sfx.tone({ f: note(n), dur: 0.42, type: 'triangle', vol: 0.15, delay: i * 0.21 }); if (i % 2 === 0) sfx.tone({ f: note(n - 10), dur: 0.36, vol: 0.13, delay: i * 0.21 }); });
        sfx.noise({ f: 2600, to: 6000, dur: 1.2, vol: 0.04, kind: 'highpass', attack: 0.4 });
      }

      /* ---- うさぎ ---- */
      const rab = { x: 640, y: 560, st: 'under', t: 1.2, u: 0, x0: 0, y0: 0, x1: 0, y1: 0, dir: 1, n: 0, H: 60, d: 0.4, up: 0, ear: 0 };
      const okSpot = (x, y) => x > 120 && x < 1240 && y > 460 && y < 935 && Math.hypot(x - WX, (y - WY) / GY) > 150 && Math.hypot(x - 1170, (y - 930) / GY) > 170 && !trees.some(o => Math.hypot(x - o.x, (y - o.y) / GY) < 80) && !balls.some(b => Math.hypot(x - b.x, (y - b.y) / GY) < rdOf(b) + 70);
      function hop(ax, ay, d, h) { rab.st = 'hop'; rab.u = 0; rab.x0 = rab.x; rab.y0 = rab.y; rab.x1 = clamp(ax, 90, 1270); rab.y1 = clamp(ay, 456, 940); rab.d = d; rab.H = h; if (Math.abs(rab.x1 - rab.x) > 4) rab.dir = rab.x1 > rab.x ? 1 : -1; }
      function popOut() { rab.st = 'sit'; rab.n = 0; puff(rab.x, rab.y, 6, 0.8); clods(rab.x, rab.y, 6, 5, 0.7); hop(rab.x + rab.dir * 70, rab.y + 10, 0.5, 105); sfx.tone({ f: note(9), to: note(12), dur: 0.12, vol: 0.09 }); }
      function rabbit(dt) {
        rab.ear *= 0.94; rab.t -= dt;
        let danger = null; for (const b of balls) { const v = Math.hypot(b.vx, b.vy), d = Math.hypot(rab.x - b.x, (rab.y - b.y) / GY); if (v > 60 && d < rdOf(b) + 78) danger = b; }
        if (rab.st === 'hop') { rab.u += dt / rab.d; const u = Math.min(1, rab.u); rab.x = lerp(rab.x0, rab.x1, u); rab.y = lerp(rab.y0, rab.y1, u); if (u >= 1) { rab.st = 'sit'; rab.t = party > 0 ? 0.08 : api.range(0.5, 2.4); rab.ear = 1; rab.n++; carve(rab.x, rab.y, 13, 0.5, 0); } return; }
        if (rab.st === 'under') { rab.up = 0; if (rab.t <= 0) { for (let q = 0; q < 8; q++) { const x = api.range(150, 1220), y = api.range(480, 920); if (okSpot(x, y)) { rab.x = x; rab.y = y; rab.st = 'peek'; rab.t = 2.4; rab.up = 0; rab.dir = x < 683 ? 1 : -1; puff(x, y, 3, 0.5); break; } } if (rab.st === 'under') rab.t = 0.5; } return; }
        if (rab.st === 'peek') { rab.up = Math.min(1, rab.up + dt * 3); if (rab.t <= 0 || danger || party > 0) popOut(); return; }
        if (stage > 0 && Math.hypot(rab.x - WX, (rab.y - WY) / GY) < 168) { const d = rab.x < WX ? -1 : 1; hop(WX + d * 215, rab.y + (rab.y > WY ? 26 : -26), 0.44, 90); return; }
        if (party > 0) { if (rab.t <= 0) hop(rab.x + api.range(-26, 26), rab.y, 0.36, 64); return; }
        if (danger) { const a = Math.atan2((rab.y - danger.y) / GY, rab.x - danger.x) + 0.5; let x = rab.x + Math.cos(a) * 175, y = rab.y + Math.sin(a) * 175 * GY; if (!okSpot(x, y)) { x = lerp(rab.x, 640, 0.4); y = lerp(rab.y, 700, 0.4); } hop(x, y, 0.42, 92); sfx.tone({ f: note(9), to: note(11), dur: 0.09, vol: 0.07 }); return; }
        if (rab.t <= 0) {
          if (rab.n > 5) { puff(rab.x, rab.y, 6, 0.8); rab.st = 'under'; rab.t = api.range(2, 4); return; }
          for (let q = 0; q < 8; q++) { const a = api.range(0, TAU), x = rab.x + Math.cos(a) * 120, y = rab.y + Math.sin(a) * 74; if (okSpot(x, y)) { hop(x, y, 0.42, 52); return; } } rab.t = 0.6;
        }
      }

      /* ---- 玉の動き ---- */
      const mass = b => clamp((b.r - 40) / (RMAX - 40), 0, 1);
      function pushOut(b, ox, oy, rr, bounce) { // 地面の円とぶつける。ぶつかった強さを返す（離れていれば -1）
        const dx = b.x - ox, dy = (b.y - oy) / GY, R = rr + rdOf(b) * 0.62, d = Math.hypot(dx, dy); if (d >= R) return -1;
        const nx = d > 0.01 ? dx / d : 0, ny = d > 0.01 ? dy / d : 1; b.x = ox + nx * R; b.y = oy + ny * R * GY;
        const vn = b.vx * nx + b.vy / GY * ny; if (vn < 0) { b.vx -= vn * nx * (1 + bounce); b.vy -= vn * ny * (1 + bounce) * GY; return -vn; } return 0;
      }
      function moveBall(b, dt) {
        const m = mass(b), rd = rdOf(b); b.age += dt;
        if (b === held && ptr) {
          const k = Math.exp(-dt * 5); gx *= k; gy *= k;
          const tx = clamp(ptr.x - gx, X0, X1), ty = clamp(ptr.y - gy + rd * LIFT, Y0, Y1), vm = lerp(1500, 700, m), g = lerp(15, 7.5, m); let vx = (tx - b.x) * g, vy = (ty - b.y) * g; const v = Math.hypot(vx, vy); if (v > vm) { vx *= vm / v; vy *= vm / v; }
          const q = 1 - Math.exp(-dt * lerp(26, 9, m)); b.vx += (vx - b.vx) * q; b.vy += (vy - b.vy) * q;
        } else { const q = Math.exp(-dt * (b.z > 0 ? 0.2 : 1.7)); b.vx *= q; b.vy *= q; if (Math.hypot(b.vx, b.vy) < 5 && b.z <= 0) b.vx = b.vy = 0; }
        if (b.z > 0 || b.vz > 0) { b.vz -= 1500 * dt; b.z += b.vz * dt; if (b.z <= 0) { b.z = 0; const v = -b.vz; b.vz = v > 160 ? v * 0.3 : 0; b.sv += v * 0.006; if (v > 120) { puff(b.x, b.y, 6, rd / 60); carve(b.x, b.y, rd * 0.6, 0.12, 0.22); sfx.noise({ f: 420, to: 140, dur: 0.18, vol: 0.12, kind: 'lowpass' }); } } }
        const ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
        // 目印: 十分大きければ吸いよせる
        const need = stage < 2 ? NEED[stage] : 1e9, wd = Math.hypot(b.x - WX, (b.y - WY) / GY);
        if (stage < 2 && b.r >= need && b !== held && wd < 210 && wd > 1) { b.vx -= (b.x - WX) / wd * 760 * dt; b.vy -= (b.y - WY) / wd * 760 * dt; }
        if (b.x < X0 || b.x > X1) { const v = Math.abs(b.vx); b.x = clamp(b.x, X0, X1); if (v > 150) { puff(b.x, b.y, 4, 0.9); b.sv += 1.2; } b.vx *= -0.35; }
        if (b.y < Y0 || b.y > Y1) { const v = Math.abs(b.vy); b.y = clamp(b.y, Y0, Y1); if (v > 150) { puff(b.x, b.y, 4, 0.9); b.sv += 1.2; } b.vy *= -0.35; }
        for (const tr of trees) { const v = pushOut(b, tr.x, tr.y, tr.rr, 0.35); if (v > 90) { b.sv += 1.5; bump(tr, 2 + v * 0.012, b); } }
        pushOut(b, 104, 500, 130, 0.2); pushOut(b, 1306, 452, 96, 0.2); // 木のうしろに隠れない
        { const v = pushOut(b, 1170, 930, 128, 0.3); if (v > 80 && bud.hop <= 0) { bud.hop = 1; joy = Math.max(joy, 0.9); sfx.tone({ f: note(7), to: note(9), dur: 0.14, vol: 0.1 }); } }
        if (stage === 1 && b.r < need) { const v = pushOut(b, WX, WY, rdOf(seat.b) * 0.7, 0.4); if (v > 60) { seat.b.sv += 1.6; b.sv += 1.2; squeeze = 1; sfx.tone({ f: note(4), to: note(2), dur: 0.16, vol: 0.09 }); } }
        if (stage >= 2) pushOut(b, WX, WY, 74, 0.3);
        const dx = b.x - ox, dy = b.y - oy, L = Math.hypot(dx, dy);
        if (L > 0.02) spin(b, dx, dy);
        if (b.z <= 0 && L > 0.02) {
          const w = rd * 0.62, n = Math.max(1, Math.ceil(L / 4)); let rem = 0; for (let i = 1; i <= n; i++) rem += carve(ox + dx * i / n, oy + dy * i / n, w, 0, 0.3);
          const eff = rem / (1.07 * w * scl(b.y)) + L * 0.1; b.r += 2.5 * eff / b.r * (1 - Math.pow(b.r / RMAX, 6)); b.r = Math.min(b.r, RMAX);
          const v = L / dt; if (api.rand() < v * 0.0011 && eff > 0.4) { const q = Math.atan2(dy, dx) + api.range(-1.1, 1.1); part(0, b.x + Math.cos(q) * w, b.y + Math.sin(q) * w * GY, 5, dx / dt * 0.5 + Math.cos(q) * 60, dy / dt * 0.5, api.range(90, 220), api.range(4, 9) * rd / 60, 1.4); if (api.rand() < 0.5) puff(b.x, b.y + 6, 1, rd / 70); }
          for (let i = items.length - 1; i >= 0; i--) { const o = items[i]; if (o.z < 8 && b.items.length < 7 && Math.hypot(o.x - b.x, (o.y - b.y) / GY) < rd * 0.55 + 16) { // くっつく: 今地面についている向き
            const m2 = b.M, q = api.range(-0.35, 0.35), n0 = [q, 0.6, -0.5], l = Math.hypot(...n0), c = n0.map(e => e / l); const p = [m2[0] * c[0] + m2[3] * c[1] + m2[6] * c[2], m2[1] * c[0] + m2[4] * c[1] + m2[7] * c[2], m2[2] * c[0] + m2[5] * c[1] + m2[8] * c[2]];
            b.items.push({ k: o.k, p, a: o.a }); items.splice(i, 1); b.sv += 0.8; sfx.tone({ f: note(10 + b.items.length), dur: 0.22, type: 'triangle', vol: 0.14 }); twinkle(o.x, o.y, 12, 6, 0.7); } }
        }
        if (b.grow > 0) { const q = Math.min(b.grow, dt * 26); if (b.age > 0) { b.grow -= q; b.r = Math.min(RMAX, b.r + q); } }
        b.sv += (-b.sq * 190 - b.sv * 13) * dt; b.sq = clamp(b.sq + b.sv * dt, -0.22, 0.26);
        if (balls.includes(b) && stage < 2 && b.melt <= 0) {
          const d = Math.hypot(b.x - WX, (b.y - WY) / GY);
          if (stage === 0) { if (d < 78) { if (b.r >= need && b.z < 40) capture(b); else if (!inRing) { inRing = true; squeeze = 1; sfx.tone({ f: note(4), to: note(2), dur: 0.18, vol: 0.1 }); } } }
          else if (b.r >= need && seat.t > 0.45 && d < (rdOf(seat.b) + rd) * 0.66 + 14) capture(b);
        }
      }
      function meet(dt) { // 玉どうし: 小さいのは大きいのにくっつき、同じくらいなら押しあう
        for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i], b = balls[j]; if (a.melt || b.melt || a.age < 0.3 || b.age < 0.3) continue; const ra = rdOf(a), rb = rdOf(b), dx = b.x - a.x, dy = (b.y - a.y) / GY, d = Math.hypot(dx, dy) || 1, R = (ra + rb) * 0.86; if (d >= R) continue;
          const big = a.r >= b.r ? a : b, sm = big === a ? b : a;
          if (sm.r < big.r * 0.62) { const nr = Math.min(RMAX, Math.cbrt(big.r ** 3 + sm.r ** 3) + 3); big.grow += nr - big.r; big.sv += 2.4; for (const o of sm.items) if (big.items.length < 7) big.items.push(o); puff(sm.x, sm.y, 7, 1); clods(sm.x, sm.y, 20, 5, 0.8); if (held === sm) { held = big; gx = ptr ? ptr.x - big.x : 0; gy = ptr ? ptr.y - (big.y - rdOf(big) * LIFT) : 0; } freeSkin(sm); balls.splice(balls.indexOf(sm), 1); sfx.noise({ f: 520, to: 160, dur: 0.22, vol: 0.14, kind: 'lowpass' }); sfx.tone({ f: note(5), to: note(7), dur: 0.2, type: 'triangle', vol: 0.12 }); return; }
          const nx = dx / d, ny = dy / d, ov = R - d, wa = held === a ? 0 : held === b ? 1 : b.r / (a.r + b.r), wb = 1 - wa; a.x -= nx * ov * wa; a.y -= ny * ov * wa * GY; b.x += nx * ov * wb; b.y += ny * ov * wb * GY;
          const vr = (b.vx - a.vx) * nx + (b.vy - a.vy) / GY * ny; if (vr < 0) { const q = -vr * 0.95; a.vx -= nx * q * wa; a.vy -= ny * q * wa * GY; b.vx += nx * q * wb; b.vy += ny * q * wb * GY; if (vr < -90) { a.sv += 1; b.sv += 1; sfx.noise({ f: 380, dur: 0.1, vol: 0.09, kind: 'lowpass' }); } }
        }
      }

      /* ---- 雪だるまの暮らし ---- */
      const beat = 0.42;
      function man(m, dt) {
        m.t += dt; const s = scl(m.y);
        const land = v => { m.sv += v; };
        m.sv += (-m.sq * 170 - m.sv * 10) * dt; m.sq = clamp(m.sq + m.sv * dt, -0.24, 0.24); m.tv += (-m.tilt * 60 - m.tv * 5) * dt; m.tilt += m.tv * dt;
        if (m.st === 'asm') { const o = m.t; m.hatOn = clamp(o / 0.5, 0, 1); m.face = clamp((o - 0.18) / 0.15, 0, 1); m.nose = clamp((o - 0.2) / 0.45, 0, 1); if (m.hatOn >= 1 && !m.cap) { m.cap = 1; land(2.4); sfx.tone({ f: note(5), dur: 0.2, type: 'triangle', vol: 0.15 }); } if (o > 0.72) birth(m); return; }
        if (m.st === 'dance') {
          const d = m.t; m.arm = lerp(m.arm, 1, dt * 8);
          if (d < 0.62) { m.hop = Math.sin(clamp(d / 0.62, 0, 1) * Math.PI) * 120; m.sm = 1 + 0.14 * smooth(d / 0.35); m.flip = 0; if (d + dt >= 0.62) { land(3); puff(m.x, m.y, 6, 1.1); } }
          else if (d < 0.62 + beat * 4) { const u = (d - 0.62) / beat, k = Math.floor(u), f = u - k; m.hop = Math.sin(f * Math.PI) * 44; m.x = WX + (k & 1 ? 1 : -1) * Math.sin(f * Math.PI) * 26; m.tilt = lerp(m.tilt, (k & 1 ? 1 : -1) * 0.2, dt * 12); if (f + dt / beat >= 1) { land(1.8); clods(m.x, m.y, 4, 3, 0.7); } }
          else if (d < 3.3) { const u = clamp((d - 2.3) / 0.9, 0, 1); m.x = lerp(m.x, WX, dt * 8); m.hop = Math.sin(u * Math.PI) * 190; m.flip = smooth(u) * TAU; m.tilt *= 0.9; if (u >= 1 && !m.h0) { m.h0 = 1; land(4); m.flip = 0; puff(m.x, m.y + 6, 12, 1.6); clods(m.x, m.y, 8, 10, 1); twinkle(m.x, m.y, 90, 14, 1.2); ripple(m.x, m.y, 2, 480, 70); sfx.noise({ f: 460, to: 110, dur: 0.3, vol: 0.16, kind: 'lowpass' }); } }
          else if (d < 4.5) { if (m.slot < 0) m.slot = pushMan(); m.hop = 0; m.flip = 0; m.tilt = lerp(m.tilt, Math.sin((d - 3.3) * 9) * 0.13, dt * 10); }
          else { m.st = 'go'; m.t = -0.2; m.ox = m.x; m.oy = m.y; m.tx = SLOT[m.slot][0]; m.ty = SLOT[m.slot][1]; m.flip = 0; stage = 0; lastLit = 0; }
          return;
        }
        const goal = Math.min(1, 256 / manH(m));
        if (m.st === 'go' || m.st === 'leave') {
          const T = m.st === 'go' ? 5 : 7, u = Math.max(0, m.t / 0.4), k = Math.floor(u), f = u - k; m.arm = lerp(m.arm, 0.4, dt * 5);
          if (u >= T) { m.x = m.tx; m.y = m.ty; m.hop = 0; if (m.st === 'leave') { m.gone = true; return; } m.st = 'home'; m.t = 0; m.sm = goal; land(2); return; }
          const w = (k + smooth(f)) / T; m.x = lerp(m.ox, m.tx, w); m.y = lerp(m.oy, m.ty, w); if (m.st === 'go') m.sm = lerp(1.14, goal, w); m.hop = Math.sin(f * Math.PI) * 60 * s; m.tilt = lerp(m.tilt, Math.sin(k * Math.PI + f * Math.PI) * 0.1, dt * 8);
          if (f + dt / 0.4 >= 1) { land(2); if (m.y > 330) carve(m.x, m.y, 30 * s, 0.55, 0.12); puff(m.x, m.y, 2, 0.7 * s); sfx.tone({ f: note(m.st === 'go' ? k + 3 : 7 - k), dur: 0.14, vol: 0.06, type: 'triangle' }); }
          return;
        }
        if (m.st === 'wave') { m.arm = lerp(m.arm, 1, dt * 7); m.tilt = lerp(m.tilt, Math.sin(m.t * 8) * 0.1, dt * 9); if (m.t > 1.7) { m.st = 'leave'; m.t = 0; m.ox = m.x; m.oy = m.y; m.tx = 60; m.ty = 338; } return; }
        // home: ゆらゆら。ときどき手をふる
        const wv = Math.sin(t * 0.42 + m.p) > 0.9 ? 1 : 0; m.arm = lerp(m.arm, party > 0 ? 1 : wv, dt * 5); if (party > 0.6) { const f = ((party + m.p) % beat) / beat; m.hop = Math.sin(f * Math.PI) * 22; m.tilt = lerp(m.tilt, Math.sin((party + m.p) / beat * Math.PI) * 0.14, dt * 9); } else m.hop *= 0.86;
        m.tv += Math.sin(t * 1.3 + m.p) * 0.02;
      }

      /* ================= 始まりの景色 ================= */
      { const r0 = 78, h0 = 56, a = newBall(540, 380, r0), b = newBall(540, 380, h0); balls.length = 0; b.M = [0.6, 0, 0.8, 0, 1, 0, -0.8, 0, 0.6]; paintBall(a); paintBall(b); const m = makeMan(a, b, 0); Object.assign(m, { st: 'home', slot: 0, x: SLOT[0][0], y: SLOT[0][1], nose: 1, face: 1, hatOn: 1, cap: 1 }); men.push(m); }
      { const b = newBall(430, 736, R0); carve(b.x, b.y, 34, 0, 0.3); spin(b, 60, 20); }
      for (let i = 0; i < 6; i++) strew(false);

      /* ================= 絵 ================= */
      function drawTrinket(g, o, b, rd, cy, sc, front) { // 玉にくっついた物
        const m = b.M, p = o.p, x = m[0] * p[0] + m[1] * p[1] + m[2] * p[2], y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2], z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2];
        if ((z > 0) !== front || z < -0.45) return; const f = Math.atan2(y, x);
        g.save(); g.translate(b.x + x * rd * 0.96, cy + y * rd * 0.96); g.rotate(f); g.scale(Math.max(0.4, Math.abs(z)), 1); g.rotate(o.a + m[1] * 0.8 - f); g.scale(sc, sc); trinket(g, o.k); g.restore();
      }
      const SK = N / (N / 2 - 1.5) / 0.955; // 絵の幅 / 玉の半径
      function drawBall(g, b) {
        paintBall(b); const s = scl(b.y), k = b.melt > 0 ? 1 - b.melt : Math.min(1, 0.5 + b.age * 4), rd = b.r * s * k, z = b.z * s, cy = b.y - rd * LIFT - z, q = b.sq;
        const zs = 1 / (1 + z / 260); g.globalAlpha = zs; g.drawImage(shadowC, b.x - rd * 0.95 + rd * 0.3 + z * 0.4, b.y - rd * 0.5 + z * 0.2, rd * 2.35, rd * 1.12); g.globalAlpha = 1;
        g.save(); g.translate(b.x, b.y - z); g.scale(1 + q * 0.7, 1 - q); g.translate(-b.x, -(b.y - z));
        for (const o of b.items) drawTrinket(g, o, b, rd, cy, s * 1.05, false);
        const w = rd * SK; if (b.skin) g.drawImage(b.skin.c, b.x - w / 2, cy - w / 2, w, w);
        for (const o of b.items) drawTrinket(g, o, b, rd, cy, s * 1.05, true);
        g.restore();
      }
      function twig(g, x, y, a, L, d) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#7d5238'; g.lineCap = 'round'; g.lineWidth = L * 0.085; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, d * L * 0.08, L, 0); g.moveTo(L * 0.7, 0); g.lineTo(L * 0.94, -L * 0.24); g.moveTo(L * 0.72, 0); g.lineTo(L * 0.92, L * 0.2); g.stroke(); g.strokeStyle = 'rgba(214,166,120,.7)'; g.lineWidth = L * 0.026; g.beginPath(); g.moveTo(0, -L * 0.02); g.quadraticCurveTo(L * 0.5, d * L * 0.08 - L * 0.02, L * 0.95, -L * 0.02); g.stroke(); g.restore(); }
      function drawMan(g, m, focus) {
        const s = scl(m.y) * m.sm, br = m.br * s, hr = m.hr * s, hop = m.hop * (m.st === 'dance' ? 1 : m.sm), q = m.sq, by = -br * LIFT, hy = headY(m) * s, bw = br * SK, hw = hr * SK, zs = 1 / (1 + hop / 200);
        g.globalAlpha = zs; g.drawImage(shadowC, m.x - br * 0.95 + br * 0.34 + hop * 0.3, m.y - br * 0.5 + hop * 0.15, br * 2.5, br * 1.15); g.globalAlpha = 1;
        g.save(); g.translate(m.x, m.y - hop);
        if (m.flip) { const c = -manH(m) * s * 0.5; g.translate(0, c); g.rotate(m.flip); g.translate(0, -c); }
        g.rotate(m.tilt); g.scale(1 + q * 0.7, 1 - q);
        const wv = m.arm * (0.9 + 0.35 * Math.sin(t * 13 + m.p));
        if (m.face > 0) { const L = br * 0.95 * m.face; twig(g, -br * 0.72, by - br * 0.34, Math.PI + 0.25 + wv * 0.9, L, 1); twig(g, br * 0.72, by - br * 0.34, -0.25 - wv * 0.9, L, -1); }
        if (m.bs) g.drawImage(m.bs.c, -bw / 2, by - bw / 2, bw, bw);
        // ボタン: 転がした時に拾った物
        for (let i = 0; i < 3; i++) { const yy = by - br * 0.36 + i * br * 0.36, c = Math.cos((yy - by) / br); g.save(); g.translate(br * 0.03, yy); if (i < m.deco.length) { const e = br / 74 * (i ? 0.72 : 0.66); g.scale(e, e * c); trinket(g, m.deco[i]); } else if (m.face > 0) { const e = br * 0.075 * m.face; g.fillStyle = '#3f3d56'; ell(g, 0, 0, e, e * c); g.fillStyle = 'rgba(200,214,240,.8)'; ell(g, -e * 0.3, -e * 0.35, e * 0.3, e * 0.26); } g.restore(); }
        // 顔
        g.save(); g.translate(0, hy); g.rotate(m.tilt * 0.6);
        if (m.hs) g.drawImage(m.hs.c, -hw / 2, -hw / 2, hw, hw);
        if (m.face > 0) {
          const lx = clamp((focus.x - m.x) / 320, -1, 1) * hr * 0.07, ly = clamp((focus.y - 80 - m.y) / 300, -1, 1) * hr * 0.05, happy = m.st === 'dance' || party > 0.5, bl = (t + m.p) % 3.9 < 0.13;
          g.fillStyle = 'rgba(247,126,120,.5)'; for (const d of [-1, 1]) ell(g, d * hr * 0.5 + lx, hr * 0.2, hr * 0.16, hr * 0.1);
          for (const d of [-1, 1]) { const x = d * hr * 0.31 + lx, y = -hr * 0.12 + ly; if (happy || bl) { g.strokeStyle = '#37344d'; g.lineWidth = hr * 0.085; g.lineCap = 'round'; g.beginPath(); if (happy) g.arc(x, y + hr * 0.05, hr * 0.12, Math.PI * 1.08, Math.PI * 1.92); else { g.moveTo(x - hr * 0.1, y); g.lineTo(x + hr * 0.1, y); } g.stroke(); } else { g.fillStyle = '#37344d'; ell(g, x, y, hr * 0.105 * m.face, hr * 0.13 * m.face); g.fillStyle = '#fff'; ell(g, x - hr * 0.035, y - hr * 0.045, hr * 0.035, hr * 0.035); } }
          g.strokeStyle = '#37344d'; g.lineWidth = hr * 0.06; g.lineCap = 'round'; g.beginPath(); g.arc(lx, hr * (happy ? 0.22 : 0.12), hr * 0.3, Math.PI * 0.2, Math.PI * 0.8); if (happy) { g.fillStyle = '#d9534f'; g.closePath(); g.fill(); } g.stroke();
          if (m.nose > 0) { g.save(); g.translate(lx * 1.6, hr * 0.1); if (m.nose < 1) { const u = 1 - smooth(m.nose); g.translate(u * 190, -Math.sin(m.nose * Math.PI) * 110 + u * 160); g.rotate(-u * 7); } g.rotate(0.12); carrot(g, hr, 0.62 + (m.nose < 1 ? 0 : 0.1 * Math.max(0, m.sq))); g.restore(); }
        }
        if (m.hatOn >= 1) { g.save(); g.translate(0, -hr * 0.62); g.rotate(-0.1); hat(g, m.hat, hr * 0.86); if (m.top >= 0) { g.translate(-hr * 0.34, -hr * 0.28); g.rotate(-0.3); g.scale(hr / 74, hr / 74); trinket(g, m.top); } g.restore(); }
        g.restore();
        if (m.face > 0) { // マフラー
          const y = lerp(by - br * 0.74, hy + hr * 0.7, 0.5), w = Math.min(br * 0.72, hr * 0.8), c = SCARF[m.hat], sw = Math.sin(t * 2.4 + m.p) * 0.12 + m.tv * 0.05; g.globalAlpha = m.face;
          g.save(); g.translate(w * 0.52, y + hr * 0.08); g.rotate(0.2 + sw); g.fillStyle = c; rrect(g, -hr * 0.17, 0, hr * 0.34, hr * 0.82, hr * 0.08); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-hr * 0.17, hr * 0.46, hr * 0.34, hr * 0.09); g.fillRect(-hr * 0.17, hr * 0.62, hr * 0.34, hr * 0.06); g.restore();
          g.strokeStyle = 'rgba(60,80,150,.25)'; g.lineWidth = hr * 0.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w, y + hr * 0.05); g.quadraticCurveTo(0, y + hr * 0.42, w, y + hr * 0.05); g.stroke();
          g.strokeStyle = c; g.lineWidth = hr * 0.28; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + hr * 0.36, w, y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = hr * 0.06; g.beginPath(); g.moveTo(-w, y - hr * 0.06); g.quadraticCurveTo(0, y + hr * 0.3, w, y - hr * 0.06); g.stroke(); g.globalAlpha = 1;
        }
        g.restore();
      }
      function drawTree(g, o) {
        const w = 320 * o.s, h = 430 * o.s, [a, b] = firs[o.v], sh = (Math.sin(t * 0.9 + o.x) * 0.012 + o.sh * 0.05);
        g.save(); g.translate(o.x, o.y + 14 * o.s); g.transform(1, 0, -sh, 1, 0, 0); g.drawImage(a, -w / 2, -h + 6 * o.s, w, h);
        if (o.snow > 0.03) { g.globalAlpha = smooth(o.snow); g.drawImage(b, -w / 2, -h + 6 * o.s, w, h); g.globalAlpha = 1; } g.restore();
      }
      function star(g, x, y, r, a) { g.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, d = i & 1 ? r * 0.3 : r; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); g.fill(); }
      const STAR = ['#fff3b0', '#ffffff', '#bfe2ff'];
      function drawWreath(g) {
        const k = 1 + 0.035 * Math.sin(t * 5) * ready - squeeze * 0.13 * Math.cos((1 - squeeze) * 9), w = 320 * k, h = 220 * k;
        if (ready > 0.01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = ready * (0.5 + 0.2 * Math.sin(t * 5)); g.drawImage(glowC, WX - 220, WY - 140, 440, 280); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        g.drawImage(wreath, WX - w / 2, WY - h / 2, w, h);
        for (let i = 0; i < LIGHTS; i++) {
          const a = -Math.PI / 2 + (i & 1 ? 1 : -1) * (i + 0.5) / LIGHTS * Math.PI, x = WX + Math.cos(a) * 106 * k, y = WY + Math.sin(a) * 106 * GY * k - 9, on = clamp(lights * LIGHTS - i, 0, 1), tw = 0.82 + 0.18 * Math.sin(t * 6 + i * 1.9);
          if (on > 0.02) { g.globalAlpha = on * tw; g.drawImage(glowC, x - 27, y - 27, 54, 54); g.globalAlpha = 1; }
          g.fillStyle = on > 0.5 ? '#ffd23f' : '#dcd3dc'; ell(g, x, y, 7.6, 8.4); g.fillStyle = on > 0.5 ? '#fffbe0' : 'rgba(255,255,255,.75)'; ell(g, x - 2, y - 2.6, on > 0.5 ? 3.6 : 2.4, on > 0.5 ? 3.8 : 2.4);
        }
      }
      function drawRabbit(g) {
        if (rab.st === 'under') return; const s = scl(rab.y) * 1.12, u = rab.st === 'hop' ? Math.min(1, rab.u) : 0, z = rab.st === 'hop' ? Math.sin(u * Math.PI) * rab.H * s : 0, pk = rab.st === 'peek', fly = rab.st === 'hop' && u > 0.08 && u < 0.92;
        const ears = (x, y, lay) => { for (const d of [0, 1]) { g.save(); g.translate(x + d * 11 - 6, y); g.rotate(-0.12 + d * 0.22 - lay * 0.9 + Math.sin(t * 2.2 + d) * 0.05 + rab.ear * Math.sin(t * 30) * 0.12); g.drawImage(ear, -9, -42, 19, 44); g.restore(); } };
        g.save();
        if (pk) { // 雪から耳と顔だけ
          g.beginPath(); g.rect(rab.x - 90, rab.y - 170, 180, 170); g.clip(); g.translate(rab.x, rab.y + (1 - smooth(rab.up)) * 74 * s + 26 * s); g.scale(rab.dir * s, s); ears(17, -64, 0); g.drawImage(RAB[0], -65, -112, 130, 130); g.restore();
          g.fillStyle = 'rgba(112,148,212,.55)'; ell(g, rab.x + 3, rab.y + 5, 40 * s, 13 * s); g.fillStyle = '#fbfcff'; ell(g, rab.x, rab.y + 1, 38 * s, 11 * s); return;
        }
        g.globalAlpha = 0.8 / (1 + z / 90); g.drawImage(shadowC, rab.x - 34 * s + z * 0.2, rab.y - 12 * s + z * 0.1, 84 * s, 26 * s); g.globalAlpha = 1;
        g.translate(rab.x, rab.y - z); const sq = rab.st === 'sit' ? rab.ear * 0.14 : 0; g.scale(rab.dir * s * (1 + sq), s * (1 - sq)); if (fly) g.rotate((u - 0.5) * 0.7);
        ears(fly ? 13 : 17, fly ? -56 : -64, fly ? 0.9 : 0); g.drawImage(RAB[fly ? 1 : 0], -65, -112, 130, 130); g.restore();
      }
      const focusOf = () => { if (stage >= 2) return { x: WX, y: WY - 120 }; if (ptr) return { x: ptr.x, y: ptr.y }; if (held || balls[0]) { const b = held || balls[0]; return { x: b.x, y: b.y }; } return { x: 600, y: 600 }; };

      function draw(g) {
        paintField(); const fo = focusOf();
        g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, 400);
        for (let i = 0; i < 3; i++) { const x = ((i * 690 + t * (6 + i * 2.5)) % 2200) - 400, q = 0.8 + i * 0.22; g.globalAlpha = 0.85; g.drawImage(cloud, x, [2, 66, -26][i], 300 * q, 110 * q); } g.globalAlpha = 1;
        g.drawImage(grass, BLEED.x, 350, BLEED.w, 734);
        g.drawImage(fieldC, FX, FY, GW * CS, GH * CS);
        g.drawImage(over, BLEED.x, 262, BLEED.w, 822);
        g.drawImage(far, BLEED.x, 90, BLEED.w, 270);
        for (let i = 0; i < 7; i++) { const u = (t * 0.13 + i / 7) % 1, q = 14 + u * 40; g.globalAlpha = Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u) * 0.8; g.drawImage(puffC, 1134 + Math.sin(u * 5 + t * 0.5) * 10 * u + u * 46 - q / 2, 142 - u * 118 - q / 2, q, q); } g.globalAlpha = 1;
        for (const o of glints) { const q = Math.sin(t * o.w + o.p); if (q < 0.72 || depth(o.x, o.y) < 0.8) continue; g.globalAlpha = (q - 0.72) / 0.28; g.fillStyle = '#ffffff'; star(g, o.x, o.y, o.s, t * 0.3); } g.globalAlpha = 1;
        drawWreath(g);
        for (const o of items) { const s = scl(o.y) * 1.15, z = o.z; g.globalAlpha = 0.75 / (1 + z / 160); g.drawImage(shadowC, o.x - 24 * s + z * 0.12, o.y - 9 * s, 56 * s, 25 * s); g.globalAlpha = 1; g.save(); g.translate(o.x + Math.sin(t * 2.4 + o.p) * Math.min(46, z * 0.4), o.y - z - 4 * s); g.scale(s, s * (z > 0 ? 0.7 + 0.3 * Math.cos(t * 3 + o.p) : 0.82)); g.rotate(o.a + (z > 0 ? Math.sin(t * 2.4 + o.p) * 0.6 : 0)); trinket(g, o.k); g.restore(); }
        // 奥から手前へ
        const L = [[356, () => g.drawImage(forest, -240, 0, 600, 380)]];
        for (const o of trees) L.push([o.y, () => drawTree(g, o)]); for (const b of balls) L.push([b.y, () => drawBall(g, b)]);
        if (seat) L.push([seat.b.y, () => drawBall(g, seat.b)]);
        if (asm && !asm.man) { L.push([WY, () => { drawBall(g, asm.low); drawBall(g, asm.up); }]); }
        for (const m of men) L.push([m.y, () => { if (m.st === 'dance') aura(g, m, false); drawMan(g, m, fo); if (m.st === 'dance') aura(g, m, true); }]);
        L.push([rab.y, () => drawRabbit(g)]);
        L.push([SLED.y, () => { g.drawImage(sledC, SLED.x - 115, SLED.y - 96, 230, 130); const q = hatPop < 1 ? Math.max(0, 1 + 0.25 * Math.sin(hatPop * 9) * (1 - hatPop) - (1 - hatPop) ** 3) : 1; if (hatPop > 0) { g.save(); g.translate(SLED.x - 26, SLED.y - 38); g.scale(q, q); g.rotate(-0.06); if (!(asm && asm.man)) hat(g, nextHat, 50); g.restore(); g.save(); g.translate(SLED.x + 34, SLED.y - 46); g.rotate(-0.25); if (!(asm && asm.man && asm.man.nose > 0)) carrot(g, 50 * q, 0.85); g.restore(); } }]);
        L.push([KORON.y, () => { const z = Math.abs(Math.sin(bud.hop * Math.PI)) * 26 + (party > 0 ? Math.abs(Math.sin(t * 7.5)) * 24 : 0); g.globalAlpha = 0.8; g.drawImage(shadowC, KORON.x - 50, KORON.y - 22, 130, 44); g.globalAlpha = 1; api.buddy(g, { x: KORON.x, y: KORON.y - z, s: 1.12, lookX: bud.lx, lookY: bud.ly, joy: clamp(joy, 0, 1), blink: t % 3.6 < 0.13, tilt: party > 0 ? Math.sin(t * 7.5) * 0.08 : 0 }); }]);
        L.sort((a, b) => a[0] - b[0]); for (const o of L) o[1]();
        if (asm && asm.man && asm.man.hatOn < 1) { // 帽子が飛んでいく
          const m = asm.man, u = smooth(m.hatOn), s = scl(WY), hx = WX, hy = WY + (headY(m) - m.hr * 0.62) * s, x = lerp(SLED.x - 26, hx, u), y = lerp(SLED.y - 38, hy, u) - Math.sin(u * Math.PI) * 170; g.save(); g.translate(x, y); g.rotate(-0.1 - (1 - u) * TAU * 0.9); hat(g, m.hat, lerp(50, m.hr * s * 0.86, u)); g.restore();
        }
        for (const p of parts) {
          const s = scl(p.y), x = p.x, y = p.y - p.z * (p.k === 2 ? 1 : s), u = p.t / p.dur;
          if (p.k === 1) { const q = p.s * (1.1 + u * 1.6) * 2; g.globalAlpha = (1 - u) * 0.85; g.drawImage(puffC, x - q / 2, y - q / 2, q, q); }
          else if (p.k === 2) { g.globalAlpha = Math.sin(Math.min(1, (1 - u) * 1.6) * Math.PI / 2); g.fillStyle = STAR[p.c]; star(g, x, y, p.s * (1 - u * 0.4), p.a + p.t * 3); }
          else { const q = p.s * 2.3 * (u > 0.8 && p.k === 0 ? (1 - u) * 5 : 1); g.globalAlpha = 1; g.drawImage(clodC, x - q / 2, y - q / 2, q, q); }
        }
        g.globalAlpha = 1;
        g.drawImage(front, BLEED.x, 870, BLEED.w, 214);
        const nf = Math.floor(44 + flurry * 106); for (let i = 0; i < nf; i++) { const f = flakes[i], y = ((f.y + 60 + f.v * t * (i < 44 ? 1 : 1.5)) % 1150) - 60, x = f.x + Math.sin(t * 0.9 + f.p) * f.a; g.globalAlpha = i < 44 ? 0.9 : flurry * 0.9; g.drawImage(puffC, x - f.s, y - f.s, f.s * 2, f.s * 2); } g.globalAlpha = 1;
      }
      // 生まれた瞬間: 雪が渦になって舞い上がる
      function aura(g, m, front) {
        const d = m.t, e = smooth(d / 0.3) * smooth((4.4 - d) / 1.1); if (e <= 0) return; const cy = m.y - 130;
        if (!front) { g.save(); g.globalAlpha = e * 0.95; g.translate(WX, cy); g.rotate(d * 0.22); const q = 300 + 60 * smooth(d / 0.8); g.drawImage(rayC, -q * 1.25, -q * 1.25, q * 2.5, q * 2.5); g.restore(); g.globalAlpha = e * 0.7; g.drawImage(glowC, WX - 250, cy - 230, 500, 500); g.globalAlpha = 1; }
        for (let i = 0; i < 84; i++) { const u = (i / 84 + d * 0.34) % 1, a = i * 2.399 + d * 2.9, sn = Math.sin(a); if ((sn > 0) !== front) continue; const R = (120 + 95 * Math.sin(u * 2.6) + (i % 5) * 9) * (0.55 + 0.45 * smooth(d / 0.6)), x = WX + Math.cos(a) * R, y = WY + 14 + sn * R * 0.36 - u * 420, q = Math.sin(u * Math.PI) * e; g.globalAlpha = q; if (i % 3 === 0) { g.fillStyle = STAR[i % 9 / 3 | 0]; star(g, x, y, 13 + (i % 4) * 2, a); } else { const s = 11 + (i % 7) * 2.2; g.drawImage(i % 3 === 1 ? puffC : clodC, x - s, y - s, s * 2, s * 2); } } g.globalAlpha = 1;
      }

      /* ================= 進める ================= */
      function update(dt) {
        t += dt; tick++; joy = Math.max(0, joy - dt); party = Math.max(0, party - dt); squeeze = Math.max(0, squeeze - dt * 1.7); bud.hop = Math.max(0, bud.hop - dt * 2.4); if (hatPop < 1) hatPop = Math.min(1, hatPop + dt * (hatPop < 0.01 ? 0.004 : 1.6)); if (hatPop < 0.01 && stage !== 3) hatPop = 0.02; if (stage === 3 && hatPop < 0.01 && party < 2.4) hatPop = 0.02;
        flurry += ((party > 1 ? 1 : 0) - flurry) * dt * 1.5;
        const fo = focusOf(); bud.lx = lerp(bud.lx, clamp((fo.x - KORON.x) / 380, -1, 1), dt * 6); bud.ly = lerp(bud.ly, clamp((fo.y - KORON.y + 70) / 320, -1, 1), dt * 6);
        // さわっている玉
        for (const b of balls.slice()) { if (!balls.includes(b)) continue; if (b.melt > 0) { b.melt += dt * 1.6; if (b.melt >= 1) { freeSkin(b); dropBall(b); } continue; } moveBall(b, dt); }
        meet(dt); if (!balls.some(b => Math.hypot(b.x - WX, (b.y - WY) / GY) < 104)) inRing = false;
        if (seat) { const b = seat.b; seat.t += dt; const ox = b.x, oy = b.y; b.z = Math.max(0, b.z - 400 * dt); const q = 1 - Math.exp(-dt * 9); b.x = lerp(b.x, WX, q); b.y = lerp(b.y, WY, q); if (Math.hypot(b.x - ox, b.y - oy) > 0.05) spin(b, b.x - ox, b.y - oy); b.sv += (-b.sq * 190 - b.sv * 11) * dt; b.sq = clamp(b.sq + b.sv * dt, -0.2, 0.24); if (seat.t < 0.3) b.sv += 0.22; }
        if (stage === 2 && asm && !asm.man) {
          asm.t += dt; const u = clamp(asm.t / 0.52, 0, 1), { low, up } = asm; low.z = up.sq = 0;
          for (const b of [low, up]) { const ox = b.x, oy = b.y, w = b === low ? smooth(asm.t / 0.3) : smooth(u); b.x = lerp(b.ax, WX, w); b.y = lerp(b.ay, WY, w); spin(b, (b.x - ox) * (b === up ? 1.4 : 1) + (b === up && u < 0.8 ? 2.2 : 0), b.y - oy); }
          const top = low.r * 0.86 + low.r * 0.74 + up.r * 0.66 - up.r * LIFT; up.z = top * smooth(u) + Math.sin(u * Math.PI) * 130; low.sv += (-low.sq * 190 - low.sv * 11) * dt; low.sq = clamp(low.sq + low.sv * dt, -0.2, 0.24);
          if (u >= 1) { paintBall(low); paintBall(up); const m = makeMan(low, up, asm.hat); m.sv = 3.2; men.push(m); asm.man = m; clods(WX, WY, top + 10, 8, 0.9); puff(WX, WY, 7, 1, top); sfx.noise({ f: 460, to: 130, dur: 0.25, vol: 0.17, kind: 'lowpass' }); sfx.tone({ f: note(1), to: note(1), dur: 0.3, type: 'triangle', vol: 0.15 }); }
        }
        for (const m of men) man(m, dt); if (stage === 3 && asm) asm = null;
        for (let i = men.length - 1; i >= 0; i--) if (men[i].gone) { for (const k of [men[i].bs, men[i].hs]) if (k) spare.push(k); men.splice(i, 1); }
        // 玉がなくなったら、左の木から新しい小さな玉
        if (!balls.some(b => !b.melt)) { spawnT += dt; if (spawnT > 0.7) { spawnT = 0; const tr = trees[0], b = newBall(tr.x + 96, tr.y + 34, R0); b.z = 190; b.vx = 250; b.vy = 66; tr.sv += 3; for (let i = 0; i < 7; i++) part(0, tr.x + api.range(20, 110), tr.y + 10, api.range(120, 230), 20, 0, 0, api.range(6, 13), 1.6); sfx.tone({ f: note(8), to: note(5), dur: 0.22, vol: 0.1 }); } }
        // 目印の灯り: いま育てている玉の大きさ
        if (stage < 2) { let r = 0; if (held) r = held.r; else for (const b of balls) if (b.r > r) r = b.r; const nd = NEED[stage], p = clamp((r - 40) / (nd - 40), 0, 1); lights = lerp(lights, p, 1 - Math.exp(-dt * 7)); const n = r >= nd ? LIGHTS : Math.floor(p * LIGHTS); if (n > lastLit) { if (held || lastLit > 0) { sfx.tone({ f: note(n), dur: 0.26, type: 'triangle', vol: 0.11 }); if (held) held.sv += 0.5; } if (n >= LIGHTS) { for (let i = 0; i < 4; i++) sfx.tone({ f: note(10 + [0, 2, 3, 5][i]), dur: 0.4, type: 'triangle', vol: 0.12, delay: 0.08 + i * 0.09 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; part(2, WX + Math.cos(a) * 104, WY + Math.sin(a) * 64, 10, Math.cos(a) * 40, Math.sin(a) * 24, api.range(70, 160), 11, 0.9, i % 3); } joy = Math.max(joy, 0.8); } } lastLit = n; ready = lerp(ready, n >= LIGHTS ? 1 : 0, dt * 5); }
        else { lights = lerp(lights, stage === 3 ? 1 : lights, dt * 6); if (stage === 3) ready = lerp(ready, 1, dt * 6); }
        rabbit(dt);
        if (!ptr && tick % 340 === 0) for (const b of balls) if (b.z <= 0) { b.vz = 170; b.sv += 1.4; break; } // 玉がぴょこんと誘う
        // 木
        for (const o of trees) { o.sv += (-o.sh * 130 - o.sv * 4.2) * dt; o.sh = clamp(o.sh + o.sv * dt, -1.4, 1.4); o.snow = Math.min(1, o.snow + dt / (flurry > 0.4 ? 5 : 13)); }
        // 拾いもの
        for (const o of items) if (o.z > 0) { o.z = Math.max(0, o.z - 118 * dt); if (o.z === 0) carve(o.x, o.y, 13, 0.6, 0); } if (tick % 300 === 0 && items.length < 7) strew(true);
        // 雪の波
        for (let i = ripples.length - 1; i >= 0; i--) {
          const q = ripples[i], R1 = q.R + q.v * dt; q.a = q.a0 * Math.max(0, 1 - q.R / (q.big ? 1150 : 420));
          if (q.big) { for (const o of trees) { const d = Math.hypot(o.x - q.x, (o.y - q.y) / GY); if (d >= q.R && d < R1) bump(o, 4.2, null); } for (const m of men) if (m.st === 'home') { const d = Math.hypot(m.x - q.x, (m.y - q.y) / GY); if (d >= q.R && d < R1) m.sv += 3; } }
          q.R = R1; if (q.a <= 0.01) ripples.splice(i, 1);
        }
        if (ripples.length || ripOn) {
          rip.fill(0); ripOn = ripples.length > 0; fver++;
          for (const q of ripples) for (let j = 0; j < GH; j++) { const dy = (FY + (j + 0.5) * CS - q.y) / GY, o2 = (q.R + q.w) ** 2 - dy * dy; if (o2 <= 0) continue; const o = Math.sqrt(o2), in2 = Math.max(0, q.R - q.w) ** 2 - dy * dy, n = in2 > 0 ? Math.sqrt(in2) : 0; for (const sd of [-1, 1]) { const a = sd < 0 ? q.x - o : q.x + n, b = sd < 0 ? q.x - n : q.x + o, i0 = clamp(Math.floor((a - FX) / CS), 0, GW), i1 = clamp(Math.ceil((b - FX) / CS), 0, GW); for (let i = i0; i < i1; i++) { const dx = FX + (i + 0.5) * CS - q.x, u = (Math.sqrt(dx * dx + dy * dy) - q.R) / q.w; if (u > -1 && u < 1) { const e = 1 - u * u, k = j * GW + i; rip[k] = Math.max(rip[k], q.a * e * e); } } } }
        }
        // 雪がまた積もる
        if (tick % 6 === 0) { const k = (0.1 / 46) * (1 + flurry * 9); let ch = false; for (let i = 0; i < GN; i++) { const s = snow[i]; if (s < 1) { snow[i] = Math.min(1, s + k * rate[i]); ch = true; } else if (s > 1.001) { snow[i] = Math.max(1, s - 0.0035); ch = true; } } if (ch) fver++; }
        // 粒
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          if (p.k === 1) { const q = Math.exp(-dt * 4); p.vx *= q; p.vy *= q; p.vz *= q; } else if (p.k === 2) { const q = Math.exp(-dt * 1.8); p.vx *= q; p.vy *= q; p.vz = p.vz * q - 60 * dt; } else { p.vz -= 980 * dt; if (p.z < 0 && p.k === 0) { p.z = 0; p.vz = p.vz < -120 ? -p.vz * 0.25 : 0; p.vx *= 0.5; p.vy *= 0.5; p.t = Math.max(p.t, p.dur * 0.7); } }
          if (p.t >= p.dur) { if (p.k === 3) part(1, p.x, p.y, p.z, 0, 0, 20, p.s * 1.3, 0.35); parts.splice(i, 1); }
        }
        // 転がる音
        if (tick % 3 === 0) { let v = 0, r = 50; for (const b of balls) if (b.z <= 0) { const q = Math.hypot(b.vx, b.vy); if (q > v) { v = q; r = b.r; } } const vol = clamp(v / 700, 0, 1) * 0.15; if (Math.abs(vol - rollV) > 0.002) { rollV = vol; roll.set({ f: lerp(620, 210, clamp((r - 40) / 110, 0, 1)) + v * 0.25, vol }); } }
      }

      /* ================= 指 ================= */
      function nearest(x, y, k) { let o = null, bd = 1e9; for (const b of balls) { if (b.melt) continue; const rd = rdOf(b), d = Math.hypot(x - b.x, y - (b.y - rd * LIFT - b.z * scl(b.y))), lim = Math.max(rd * k, k > 1.1 ? 98 : 60); if (d < lim && d - rd < bd) { bd = d - rd; o = b; } } return o; }
      function grab(b, x, y) { held = b; gx = x - b.x; gy = y - (b.y - rdOf(b) * LIFT); b.sv += 1.6; }
      const solid = (x, y) => trees.some(o => Math.hypot(x - o.x, (y - o.y) / GY) < o.rr + 26) || Math.hypot(x - 1170, (y - 930) / GY) < 140 || (stage > 0 && Math.hypot(x - WX, (y - WY) / GY) < 120);
      function down(p) {
        ptr = { x: p.x, y: p.y }; spent = false; dig = 0; held = null;
        const b = nearest(p.x, p.y, 1.35); if (b) { grab(b, p.x, p.y); if (b.z <= 0) b.vz = 150; puff(b.x, b.y + 4, 4, 0.9); sfx.noise({ f: 1500, to: 500, dur: 0.11, vol: 0.12, kind: 'bandpass' }); sfx.tone({ f: note(Math.round(lerp(7, 2, mass(b)))), dur: 0.16, type: 'triangle', vol: 0.13 }); return; }
        // 雪だるま・うさぎ・ころん・木・家にも小さな返事
        for (const m of men) { const s = scl(m.y) * m.sm, h = manH(m) * s; if (Math.abs(p.x - m.x) < Math.max(56, m.br * s) && p.y < m.y + 16 && p.y > m.y - h - 20) { m.sv += 2.6; m.tv += (p.x < m.x ? 1 : -1) * 2.4; m.arm = 1; if (m.st === 'home') m.hop = 26; twinkle(m.x, m.y, h * 0.7, 6, 0.8); sfx.tone({ f: note(7), to: note(10), dur: 0.2, type: 'triangle', vol: 0.13 }); return; } }
        if (rab.st !== 'under' && Math.hypot(p.x - rab.x, p.y - rab.y + 36) < 74) { if (rab.st === 'peek') popOut(); else if (rab.st === 'sit') { hop(rab.x + rab.dir * 60, rab.y, 0.5, 120); sfx.tone({ f: note(9), to: note(12), dur: 0.12, vol: 0.1 }); } puff(rab.x, rab.y, 4, 0.7); return; }
        if (Math.hypot(p.x - KORON.x, p.y - KORON.y + 60) < 92 || Math.hypot(p.x - SLED.x, p.y - SLED.y + 40) < 92) { bud.hop = 1; joy = Math.max(joy, 1); sfx.tone({ f: note(7), to: note(9), dur: 0.16, vol: 0.12 }); puff(p.x, p.y, 3, 0.6); return; }
        for (const o of trees) if (Math.abs(p.x - o.x) < 120 * o.s * clamp((p.y - o.y + 420 * o.s) / (300 * o.s), 0.25, 1) && p.y < o.y + 12 && p.y > o.y - 410 * o.s) { bump(o, 3, null); puff(p.x, o.y, 4, 0.7, o.y - p.y); return; }
        if (seat && Math.hypot(p.x - seat.b.x, p.y - (seat.b.y - rdOf(seat.b) * LIFT)) < rdOf(seat.b) * 1.1) { seat.b.sv += 2.6; puff(p.x, seat.b.y, 4, 0.8, seat.b.y - p.y); sfx.tone({ f: note(4), dur: 0.2, type: 'triangle', vol: 0.12 }); return; }
        if (p.y > 300) { const s = scl(p.y); carve(p.x, p.y, 21 * s, 0.34, 0.24); puff(p.x, p.y, 6, 0.9 * s); clods(p.x, p.y, 4, 5, 0.75 * s); sfx.noise({ f: 1300, to: 420, dur: 0.12, vol: 0.1, kind: 'bandpass' }); } else { puff(p.x, 330, 5, 0.9, 330 - p.y); twinkle(p.x, 330, 330 - p.y, 5, 0.5); sfx.tone({ f: note(12), dur: 0.25, vol: 0.06 }); }
      }
      function move(p) {
        if (!ptr) return; ptr.x = p.x; ptr.y = p.y; if (held || spent) return;
        const L = Math.hypot(p.x - p.px, p.y - p.py), n = clamp(Math.ceil(L / 12), 1, 40); // なぞった線の上に玉があればつかむ。なければ指の下に小さな玉が生まれる
        for (let i = 1; i <= n; i++) {
          const x = lerp(p.px, p.x, i / n), y = lerp(p.py, p.y, i / n); dig += L / n; const b = nearest(x, y, 0.9); if (b) { grab(b, x, y); b.sv += 1; sfx.tone({ f: note(4), dur: 0.14, type: 'triangle', vol: 0.11 }); return; }
          if (y > 420 && y < 1000 && x > 30 && x < 1336) carve(x, y, 14 * scl(y), 0.3, 0.2);
          if (dig > 40 && x > X0 && x < X1 && y > Y0 && y < Y1 && !solid(x, y)) {
            const live = balls.filter(q => !q.melt); if (live.length >= 3) { let sm = live[0]; for (const q of live) if (q.r < sm.r) sm = q; sm.melt = 0.01; puff(sm.x, sm.y, 5, 0.9); }
            const nb = newBall(x, Math.min(Y1, y + 20), 26); nb.age = 0.1; grab(nb, x, y); nb.sv += 2; puff(x, y, 5, 0.8); sfx.tone({ f: note(5), to: note(8), dur: 0.15, type: 'triangle', vol: 0.13 }); return;
          }
        }
      }
      function up(p) { if (held) { const m = mass(held), k = p.cancelled ? 0 : 0.3, vm = lerp(1300, 700, m); held.vx = clamp(lerp(held.vx, p.vx, k), -vm, vm); held.vy = clamp(lerp(held.vy, p.vy, k), -vm, vm); } held = null; ptr = null; }

      /* ---- お手本: 小さいうちは新しい雪の上へ、大きくなったら目印へ ---- */
      function hint() {
        const nd = stage < 2 ? NEED[stage] : 1e9; let b = null; for (const q of balls) if (!q.melt && q.z < 60 && (!b || (q.r >= nd && b.r < nd) || (q.r > b.r && !(b.r >= nd)))) b = q;
        if (!b) return stage < 2 ? { path: [[330, 640], [480, 780], [660, 800]], ms: 900 } : null;
        const rd = rdOf(b), cy = b.y - rd * LIFT;
        if (b.r >= nd) { const k = scl(WY) * b.r * LIFT, d = Math.hypot(b.x - WX, b.y - WY); return { path: [[b.x, cy], [WX, WY - k]], ms: clamp(d / 0.42, 700, 2600) }; }
        let best = null, bs = -1;
        for (let a = 0; a < 16; a++) for (const bend of [-2.1, -1, 1, 2.1]) {
          let x = b.x, y = b.y, sc = 0, n = 0; const pts = [[b.x, cy]];
          for (; n < 15; n++) { const q = a * TAU / 16 + bend * (n / 14 - 0.5); x += Math.cos(q) * 52; y += Math.sin(q) * 52 * 0.7; if (x < 120 || x > 1246 || y < 486 || y > 930 || Math.hypot(x - 1170, (y - 930) / GY) < 150 + rd || (Math.hypot(x - WX, (y - WY) / GY) < 130 + rd * 0.6 && Math.hypot(b.x - WX, (b.y - WY) / GY) > 130 + rd * 0.6) || trees.some(o => Math.hypot(x - o.x, (y - o.y) / GY) < o.rr + rd * 0.8 + 20)) break; sc += Math.min(1, depth(x, y)); if (n % 3 === 2) pts.push([Math.round(x), Math.round(y - b.r * scl(y) * LIFT)]); }
          if (n >= 3 && pts.length > 1 && sc > bs) { bs = sc; best = { path: pts, ms: clamp(n * 52 / 0.46, 500, 2000) }; }
        }
        return best || { path: [[b.x, cy], [lerp(b.x, 640, 0.6), lerp(cy, 640, 0.6)]], ms: 900 };
      }

      return {
        update, draw, down, move, up, hint,
        state() { return { t: +t.toFixed(2), stage, balls: balls.map(b => ({ x: Math.round(b.x), y: Math.round(b.y), r: +b.r.toFixed(1), n: b.items.length })), men: men.map(m => m.st), lights: +lights.toFixed(2), trees: trees.map(o => +o.snow.toFixed(2)), rabbit: [rab.st, Math.round(rab.x), Math.round(rab.y)], items: items.length, held: !!held }; },
        dispose() { roll.stop(); },
      };
    },

    thumb(g, t) {
      const c = (t * 0.24) % 1, u = Math.min(1, c / 0.82), e = c > 0.82 ? (c - 0.82) / 0.18 : 0, r = 15 + u * 43, x = 26 + u * 176 + e * e * 190, y = 178, r0 = () => 0.5;
      g.fillStyle = lin(g, 0, 0, 0, 100, '#7fb7ec', '#fdf0e0'); g.fillRect(0, 0, 300, 110);
      g.fillStyle = '#f3f6fc'; g.beginPath(); g.moveTo(-10, 100); g.lineTo(58, 26); g.lineTo(118, 84); g.lineTo(196, 18); g.lineTo(276, 86); g.lineTo(310, 60); g.lineTo(310, 120); g.lineTo(-10, 120); g.fill();
      g.fillStyle = '#a5c2ea'; g.beginPath(); g.moveTo(196, 18); g.lineTo(276, 86); g.lineTo(208, 96); g.lineTo(188, 58); g.moveTo(58, 26); g.lineTo(118, 84); g.lineTo(74, 96); g.lineTo(52, 60); g.fill();
      g.fillStyle = lin(g, 0, 88, 0, 210, '#f3f8fe', '#c3d8f3', '#94b6e6'); g.beginPath(); g.moveTo(0, 104); g.quadraticCurveTo(150, 80, 300, 100); g.lineTo(300, 210); g.lineTo(0, 210); g.fill();
      tinyFir(g, 268, 128, 108, r0, 0);
      // 奥の雪だるま
      const sw = Math.sin(t * 3) * 0.09; g.save(); g.translate(74, 134); g.fillStyle = 'rgba(48,88,168,.35)'; ell(g, 9, 0, 27, 6); g.rotate(sw); g.fillStyle = rad(g, -8, -26, 3, 0, -17, 23, '#ffffff', '#f4f8fe', '#9dbbe8'); ell(g, 0, -17, 21, 20); g.fillStyle = rad(g, -6, -52, 2, 0, -45, 17, '#ffffff', '#f4f8fe', '#a9c4ec'); ell(g, 0, -45, 15, 14.5);
      g.strokeStyle = '#ffc83d'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, -33); g.quadraticCurveTo(0, -26, 12, -33); g.stroke(); g.fillStyle = '#37344d'; ell(g, -5, -48, 1.9, 2.5); ell(g, 5, -48, 1.9, 2.5); g.fillStyle = '#f5822e'; g.beginPath(); g.moveTo(0, -46); g.lineTo(12, -42); g.lineTo(0, -40); g.fill(); g.fillStyle = '#e8544a'; g.beginPath(); g.moveTo(-10, -56); g.lineTo(-7, -72); g.lineTo(7, -72); g.lineTo(10, -56); g.fill(); g.restore();
      // 草の道（最後にまた雪がかぶる）
      const fade = 1 - e; g.globalAlpha = fade;
      g.fillStyle = '#5f8fc4'; g.beginPath(); g.moveTo(8, y - 7); g.lineTo(x, y - 5 - r * 0.32); g.lineTo(x, y + 6); g.lineTo(8, y + 4); g.fill();
      g.fillStyle = '#7ec24c'; g.beginPath(); g.ellipse(12, y, 9, 6, 0, 0, TAU); g.moveTo(12, y - 5); g.lineTo(x, y - r * 0.26); g.lineTo(x, y + 4 + r * 0.26); g.lineTo(12, y + 6); g.fill();
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(48,88,168,.45)'; ell(g, x + r * 0.34, y + 6, r * 1.12, r * 0.3);
      const an = x / r * 0.5 + u * 5 + e * 3; g.save(); g.translate(x, y + 5 - r);
      g.fillStyle = rad(g, -r * 0.34, -r * 0.42, r * 0.2, -r * 0.05, -r * 0.05, r * 1.12, '#ffffff', '#fdfeff', '#cfe0f6', '#7ba1dc'); g.beginPath();
      for (let i = 0; i <= 11; i++) { const a = an + i / 11 * TAU, m = a - TAU / 22, d = i % 3 ? 0.99 : 0.95; if (i) g.quadraticCurveTo(Math.cos(m) * r * 1.13, Math.sin(m) * r * 1.13, Math.cos(a) * r * d, Math.sin(a) * r * d); else g.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); } g.fill();
      for (const [a, d, q] of [[0.4, 0.62, 0.2], [1.7, 0.36, 0.17], [2.5, 0.74, 0.17], [3.6, 0.5, 0.22], [4.6, 0.74, 0.15], [5.6, 0.3, 0.13]]) { const px = Math.cos(a + an) * r * d, py = Math.sin(a + an) * r * d; g.fillStyle = 'rgba(122,158,218,.42)'; ell(g, px, py, r * q * 0.9, r * q * 0.5, a + an + 1.57); g.fillStyle = 'rgba(255,255,255,.95)'; ell(g, px + r * 0.05, py + r * 0.07, r * q, r * q * 0.46, a + an + 1.57); }
      g.rotate(an); g.translate(r * 0.55, -r * 0.42); g.scale(r / 62, r / 62); trinket(g, 0); g.restore();
      // 次の小さな玉
      if (e > 0) { const q = 13 * smoothU(e); g.fillStyle = rad(g, 26 - q * 0.3, y + 5 - q * 1.4, 0.1, 26, y + 5 - q, q + 0.1, '#ffffff', '#f3f8ff', '#8fb0e2'); ell(g, 26, y + 5 - q, q, q); }
      g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) ell(g, (i * 67 + Math.sin(t + i) * 9) % 300, (i * 41 + t * 30) % 210, 2.8, 2.8);
    },
  });
})();
