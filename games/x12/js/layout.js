// 庭の水遊び場：レイアウトと地形
(function (G) {
  'use strict';

  const PI = Math.PI;

  // ---- 2つのレイアウト（横長・縦長） ----
  const LAYOUTS = {
    land: {
      W: 1600, H: 1000, fenceY: 118,
      safe: [10, 20, 1590, 995],
      faucet: { x: 92, y: 150 },
      nozzle: { x: 142, y: 252, ang: 0.2 },
      source: { x: 222, y: 270 },
      river: [[196, 268], [300, 288], [420, 304], [560, 314], [760, 313], [960, 318], [1120, 342],
              [1228, 396], [1270, 482], [1276, 590], [1254, 684], [1184, 760], [1040, 806],
              [860, 820], [680, 821], [500, 816], [330, 820], [200, 834], [96, 846]],
      riverZ: [-4, -4.6, -5.4, -6.2, -7.2, -8.2, -9.0, -13, -13.8, -14.7, -15.6, -16.5, -20.5, -21.2, -22.0, -22.8, -23.5, -24.2, -25.2],
      drain: { x: 92, y: 846, s: 92 },
      bed: { x0: 470, y0: 124, x1: 1010, y1: 246, gaps: [[502, 548], [930, 978]] },
      flowerLoop: [[525, 300], [525, 268], [526, 232], [560, 204], [740, 199], [918, 204], [952, 232], [954, 270], [962, 306]],
      pondIn: [[1266, 458], [1206, 486], [1140, 512], [1100, 534]],
      pondOut: [[1090, 600], [1112, 634], [1176, 672], [1246, 694]],
      wheelLoop: [[904, 812], [900, 862], [866, 900], [720, 908], [578, 902], [546, 864], [540, 812]],
      pond: { x: 1060, y: 562, r: 84 },
      wheel: { x: 720, y: 908 },
      box: { x: 630, y: 566 },
      hints: {
        flower: { x: 660, y: 314, a: PI / 2 },
        pond: { x: 1277, y: 574, a: 0.06 },
        wheel: { x: 812, y: 818, a: PI / 2 }
      },
      decor: {
        bucket: { x: 330, y: 470 }, shovel: { x: 370, y: 505 },
        can: { x: 128, y: 640 }, sandals: { x: 1420, y: 930 },
        ball: { x: 1460, y: 560 }
      },
      tree: { x: 1520, y: -40, r: 520 },
      tree2: { x: -60, y: -60, r: 300 }
    },
    port: {
      W: 1000, H: 1500, fenceY: 118,
      safe: [10, 20, 990, 1490],
      faucet: { x: 88, y: 150 },
      nozzle: { x: 136, y: 252, ang: 0.2 },
      source: { x: 216, y: 270 },
      river: [[192, 268], [300, 292], [440, 308], [600, 312], [720, 330], [800, 392], [832, 500],
              [838, 640], [838, 800], [832, 960], [806, 1080], [736, 1168], [600, 1214], [440, 1224],
              [300, 1226], [190, 1236], [94, 1246]],
      riverZ: [-4, -4.6, -5.5, -6.6, -7.6, -11.6, -12.2, -13.0, -13.8, -14.6, -15.4, -19.4, -20.2, -21.0, -21.8, -22.6, -24],
      drain: { x: 92, y: 1246, s: 92 },
      bed: { x0: 290, y0: 124, x1: 712, y1: 246, gaps: [[318, 364], [632, 680]] },
      flowerLoop: [[341, 300], [341, 268], [342, 232], [376, 204], [500, 199], [620, 204], [654, 232], [656, 270], [664, 306]],
      pondIn: [[838, 632], [772, 664], [704, 690], [662, 712]],
      pondOut: [[652, 780], [690, 806], [764, 846], [836, 868]],
      wheelLoop: [[604, 1212], [598, 1270], [562, 1306], [420, 1314], [290, 1308], [256, 1270], [248, 1226]],
      pond: { x: 620, y: 742, r: 84 },
      wheel: { x: 420, y: 1314 },
      box: { x: 380, y: 760 },
      hints: {
        flower: { x: 470, y: 310, a: PI / 2 },
        pond: { x: 838, y: 742, a: 0 },
        wheel: { x: 514, y: 1220, a: PI / 2 }
      },
      decor: {
        bucket: { x: 300, y: 470 }, shovel: { x: 340, y: 505 },
        can: { x: 120, y: 760 }, sandals: { x: 860, y: 1420 },
        ball: { x: 200, y: 1000 }
      },
      tree: { x: 960, y: -40, r: 460 },
      tree2: { x: -60, y: -60, r: 300 }
    }
  };

  // ---- 幾何ユーティリティ ----
  function catmull(pts, sub) {
    const out = [];
    const n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      for (let k = 0; k < sub; k++) {
        const t = k / sub, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, y]);
      }
    }
    out.push(pts[n - 1].slice());
    return out;
  }

  function Poly(ctrl, sub) {
    const pts = catmull(ctrl, sub || 10);
    const cum = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    return { pts, cum, len: cum[cum.length - 1], bbox: [x0, y0, x1, y1] };
  }

  // 最も近い点：距離・弧長・接線
  function nearest(poly, x, y) {
    const pts = poly.pts, cum = poly.cum;
    let best = 1e18, bs = 0, btx = 1, bty = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
      const dx = bx - ax, dy = by - ay;
      const L2 = dx * dx + dy * dy || 1e-9;
      let t = ((x - ax) * dx + (y - ay) * dy) / L2;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      const px = ax + dx * t - x, py = ay + dy * t - y;
      const d2 = px * px + py * py;
      if (d2 < best) {
        best = d2; bs = cum[i] + Math.sqrt(L2) * t;
        const L = Math.sqrt(L2); btx = dx / L; bty = dy / L;
      }
    }
    return { d: Math.sqrt(best), s: bs, tx: btx, ty: bty };
  }

  function pointAt(poly, s) {
    const cum = poly.cum, pts = poly.pts;
    if (s <= 0) return { x: pts[0][0], y: pts[0][1] };
    for (let i = 1; i < cum.length; i++) {
      if (cum[i] >= s) {
        const t = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
        return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t };
      }
    }
    const p = pts[pts.length - 1];
    return { x: p[0], y: p[1] };
  }

  function smooth(a, b, x) {
    let t = (x - a) / (b - a);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // 値ノイズ（決定的）
  function hash2(x, y, seed) {
    let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  }
  function vnoise(x, y, seed) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed), c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct, seed) {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f, seed + i * 17); n += a; a *= 0.5; f *= 2.03; }
    return s / n;
  }

  // ---- 世界を作る ----
  function makeWorld(kind) {
    const L = LAYOUTS[kind];
    const W = L.W, H = L.H;
    const cell = 8;
    const nx = Math.ceil(W / cell), ny = Math.ceil(H / cell);
    const N = nx * ny;

    const river = Poly(L.river, 10);
    const flowerLoop = Poly(L.flowerLoop, 8);
    const pondIn = Poly(L.pondIn, 8);
    const pondOut = Poly(L.pondOut, 8);
    const wheelLoop = Poly(L.wheelLoop, 8);

    // 川底の高さ：区間ごとにほぼ平ら、曲がり角で一段下がる（小さな早瀬）
    const zS = L.river.map((p) => nearest(river, p[0], p[1]).s);
    zS[0] = 0; zS[zS.length - 1] = river.len;
    const RB1 = L.riverZ[L.riverZ.length - 1];
    const riverBed = (s) => {
      const Z = L.riverZ;
      if (s <= zS[0]) return Z[0];
      for (let i = 1; i < zS.length; i++) {
        if (s <= zS[i]) {
          const t = (s - zS[i - 1]) / ((zS[i] - zS[i - 1]) || 1);
          return Z[i - 1] + (Z[i] - Z[i - 1]) * smooth(0, 1, t);
        }
      }
      return Z[Z.length - 1];
    };
    const LIP = 4.6;                      // 脇道の入口の段差

    const sOf = (x, y) => nearest(river, x, y).s;

    // 脇道の川底プロファイル
    const flowerIn = riverBed(sOf(L.flowerLoop[0][0], L.flowerLoop[0][1])) + LIP;
    const flowerOutB = riverBed(sOf(L.flowerLoop[L.flowerLoop.length - 1][0], L.flowerLoop[L.flowerLoop.length - 1][1])) + 2.0;
    const pondInLip = riverBed(sOf(L.pondIn[0][0], L.pondIn[0][1])) + LIP;
    const pondOutEnd = riverBed(sOf(L.pondOut[L.pondOut.length - 1][0], L.pondOut[L.pondOut.length - 1][1])) + 2.0;
    const pondSill = pondOutEnd + 2.4;
    const pondBed = pondSill - 7.5;
    const wheelIn = riverBed(sOf(L.wheelLoop[0][0], L.wheelLoop[0][1])) + LIP;
    const wheelOutB = riverBed(sOf(L.wheelLoop[L.wheelLoop.length - 1][0], L.wheelLoop[L.wheelLoop.length - 1][1])) + 1.2;

    const channels = [
      { poly: river, w0: 15, bw: 19, berm: 2.4, bed: (s) => riverBed(s) },
      { poly: flowerLoop, w0: 10, bw: 13, berm: 1.6, bed: (s) => flowerIn + (flowerOutB - flowerIn) * (s / flowerLoop.len) },
      { poly: pondIn, w0: 10, bw: 13, berm: 1.6, bed: (s) => pondInLip + ((pondBed + 4) - pondInLip) * smooth(0, 1, s / pondIn.len) * 0.5 },
      { poly: pondOut, w0: 10, bw: 13, berm: 1.6, bed: (s) => pondSill + (pondOutEnd - pondSill) * (s / pondOut.len) },
      { poly: wheelLoop, w0: 11, bw: 13, berm: 1.6, bed: (s) => wheelIn + (wheelOutB - wheelIn) * (s / wheelLoop.len) }
    ];
    // 池への入口は、池の縁まではゆるやかに、そこから下る
    channels[2].bed = (s) => {
      const t = s / pondIn.len;
      return pondInLip + (pondBed + 3 - pondInLip) * Math.pow(t, 1.4);
    };

    const T = new Float32Array(N);
    const solid = new Uint8Array(N);
    const infil = new Float32Array(N);
    const sink = new Float32Array(N);
    const region = new Uint8Array(N);   // 0 地面, 1 川, 2 花壇, 3 池, 4 水車, 5 排水, 6 草
    const distRiver = new Float32Array(N);
    const sRiver = new Float32Array(N);

    const fenceY = L.fenceY;
    const bed = L.bed;
    const pond = L.pond;

    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
        const nr = nearest(river, x, y);
        distRiver[k] = nr.d; sRiver[k] = nr.s;
        // 台地：川から離れるほど少し高い
        let h = 6 - 9 * (y - L.fenceY) / (H * 0.82 - L.fenceY) + 0.03 * Math.min(nr.d, 260) + (fbm(x / 90, y / 90, 3, 7) - 0.5) * 2.4;
        // 端は少し高い（庭の外へ水が逃げない）
        const edge = Math.min(x, W - x, H - y);
        h += 6 * (1 - smooth(0, 70, edge));
        T[k] = h;
      }
    }

    // 土手（盛り土）
    for (const ch of channels) {
      const [bx0, by0, bx1, by1] = ch.poly.bbox;
      const R = ch.w0 + ch.bw + 18;
      for (let j = 0; j < ny; j++) {
        const y = (j + 0.5) * cell;
        if (y < by0 - R || y > by1 + R) continue;
        for (let i = 0; i < nx; i++) {
          const x = (i + 0.5) * cell;
          if (x < bx0 - R || x > bx1 + R) continue;
          const n = nearest(ch.poly, x, y);
          const e = ch.w0 + ch.bw + 4;
          if (n.d > ch.w0 + ch.bw - 4 && n.d < e + 16) {
            const z = (n.d - e) / 6;
            T[j * nx + i] += ch.berm * Math.exp(-z * z);
          }
        }
      }
    }

    // 掘る
    const chanMask = new Uint8Array(N);
    for (let ci = 0; ci < channels.length; ci++) {
      const ch = channels[ci];
      const [bx0, by0, bx1, by1] = ch.poly.bbox;
      const R = ch.w0 + ch.bw + 2;
      for (let j = 0; j < ny; j++) {
        const y = (j + 0.5) * cell;
        if (y < by0 - R || y > by1 + R) continue;
        for (let i = 0; i < nx; i++) {
          const x = (i + 0.5) * cell;
          if (x < bx0 - R || x > bx1 + R) continue;
          const k = j * nx + i;
          const n = nearest(ch.poly, x, y);
          if (n.d < ch.w0 + ch.bw) {
            const b = ch.bed(n.s);
            const t = smooth(ch.w0 * 0.55, ch.w0 + ch.bw, n.d);
            const hc = b + (T[k] - b) * t;
            if (hc < T[k]) T[k] = hc;
            if (n.d < ch.w0 + 2) chanMask[k] = ci + 1;
          }
        }
      }
    }

    // 池（くぼみ）
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
        const dx = (x - pond.x) / 1.15, dy = y - pond.y;
        const d = Math.hypot(dx, dy);
        if (d < pond.r + 14) {
          const t = smooth(pond.r * 0.5, pond.r + 8, d);
          const hc = pondBed + (T[k] - pondBed) * t;
          if (hc < T[k]) T[k] = hc;
          if (d < pond.r) region[k] = 3;
        }
      }
    }

    // 花壇：レンガで囲い、中は柔らかい土
    const bx0 = bed.x0, by0 = bed.y0, bx1 = bed.x1, by1 = bed.y1;
    const brick = 14;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
        const inOuter = x > bx0 - brick && x < bx1 + brick && y > fenceY - 4 && y < by1 + brick;
        const inInner = x > bx0 && x < bx1 && y > by0 && y < by1;
        if (inOuter && !inInner) {
          let gap = false;
          if (y > by1 - 4) for (const g of bed.gaps) if (x > g[0] && x < g[1]) gap = true;
          if (!gap) solid[k] = 1;
        }
        if (inInner) {
          region[k] = 2;
          // 花壇の土の表面
          const soil = -0.8 + (fbm(x / 40, y / 40, 2, 3) - 0.5) * 1.2;
          const n = nearest(flowerLoop, x, y);
          const b = channels[1].bed(n.s);
          const t = smooth(6, 22, n.d);
          T[k] = Math.min(soil, b + (soil - b) * t);
        }
      }
    }

    // フェンス
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const y = (j + 0.5) * cell;
        if (y < fenceY + 6) solid[j * nx + i] = 1;
      }
    }

    // 立水栓・木箱の足元
    const solidRect = (cx, cy, hw, hh) => {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
        if (Math.abs(x - cx) < hw && Math.abs(y - cy) < hh) solid[j * nx + i] = 1;
      }
    };
    solidRect(L.faucet.x, L.faucet.y + 6, 18, 14);
    solidRect(L.box.x, L.box.y, 88, 52);

    // 排水桝
    const dr = L.drain;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
        if (Math.abs(x - dr.x) < dr.s / 2 && Math.abs(y - dr.y) < dr.s / 2) {
          sink[k] = 6.0;
          region[k] = 5;
          T[k] = Math.min(T[k], RB1 - 1.5);
        }
      }
    }

    // しみこみ
    for (let k = 0; k < N; k++) {
      let r = 0.05;
      if (chanMask[k]) r = 0.015;
      if (region[k] === 2) r = 0.08;
      if (region[k] === 3) r = 0.0;
      infil[k] = r;
      if (chanMask[k] === 1 && region[k] === 0) region[k] = 1;
      if (chanMask[k] === 5 && region[k] === 0) region[k] = 4;
    }

    // 目標の判定用のセル
    const cellsNear = (cx, cy, r) => {
      const out = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
        if (Math.hypot(x - cx, y - cy) < r && !solid[j * nx + i]) out.push(j * nx + i);
      }
      return out;
    };
    const bedCells = [];
    for (let k = 0; k < N; k++) if (region[k] === 2) bedCells.push(k);
    const pondCells = [];
    for (let k = 0; k < N; k++) if (region[k] === 3) pondCells.push(k);
    const wheelCells = cellsNear(L.wheel.x, L.wheel.y, 22);

    return {
      kind, L, W, H, cell, nx, ny, N,
      T, solid, infil, sink, region, distRiver, sRiver,
      river, flowerLoop, pondIn, pondOut, wheelLoop, channels,
      riverBed, pondBed, pondSill,
      bedCells, pondCells, wheelCells,
      hgt(x, y) { // 地面の高さ（双線形）
        const fx = x / cell - 0.5, fy = y / cell - 0.5;
        let i = Math.floor(fx), j = Math.floor(fy);
        const tx = fx - i, ty = fy - j;
        i = Math.max(0, Math.min(nx - 2, i)); j = Math.max(0, Math.min(ny - 2, j));
        const k = j * nx + i;
        const a = T[k], b = T[k + 1], c = T[k + nx], d = T[k + nx + 1];
        return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
      }
    };
  }

  G.Layout = { LAYOUTS, makeWorld, Poly, nearest, pointAt, smooth, vnoise, fbm, hash2 };
})(typeof window !== 'undefined' ? window : globalThis);
