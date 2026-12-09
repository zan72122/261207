// 浅水（バーチャルパイプ）シミュレーション
(function (G) {
  'use strict';

  function WaterSim(world) {
    const N = world.N;
    this.w = world;
    this.nx = world.nx; this.ny = world.ny; this.cell = world.cell;
    this.T = world.T;
    this.solid = world.solid;
    this.infil = world.infil;
    this.sink = world.sink;
    this.B = new Float32Array(N);      // 積み木の高さ
    this.D = new Float32Array(N);      // 水深
    this.Hs = new Float32Array(N);
    this.fl = new Float32Array(N); this.fr = new Float32Array(N);
    this.ft = new Float32Array(N); this.fb = new Float32Array(N);
    this.vx = new Float32Array(N); this.vy = new Float32Array(N);
    this.wet = new Float32Array(N);
    this.foam = new Float32Array(N);
    this.g = 12000;
    this.damp = 0.995;
    this.sources = [];  // {x,y,r,q}
    this.foamSpots = [];
    this.time = 0;
  }

  WaterSim.prototype.addSource = function (x, y, r, q) {
    const s = { x, y, r, q, cells: [], w: [] };
    const { nx, ny, cell } = this;
    let tot = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const cx = (i + 0.5) * cell, cy = (j + 0.5) * cell;
      const d = Math.hypot(cx - x, cy - y);
      if (d < r && !this.solid[j * nx + i]) {
        const w = Math.exp(-(d * d) / (r * r * 0.4));
        s.cells.push(j * nx + i); s.w.push(w); tot += w;
      }
    }
    for (let k = 0; k < s.w.length; k++) s.w[k] /= tot;
    this.sources.push(s);
    return s;
  };

  WaterSim.prototype.step = function (dt) {
    const nx = this.nx, ny = this.ny, cell = this.cell;
    const D = this.D, T = this.T, B = this.B, Hs = this.Hs, solid = this.solid;
    const fl = this.fl, fr = this.fr, ft = this.ft, fb = this.fb;
    const N = nx * ny;
    const area = cell * cell;
    const C = dt * this.g * cell;
    const damp = this.damp;

    // 水源
    for (const s of this.sources) {
      if (s.q <= 0) continue;
      const vol = s.q * dt / area;
      for (let k = 0; k < s.cells.length; k++) {
        const c = s.cells[k];
        if (B[c] > 0) continue;
        D[c] += vol * s.w[k];
      }
    }

    for (let k = 0; k < N; k++) Hs[k] = (solid[k] || B[k] > 0) ? 1e7 : T[k] + D[k];

    for (let j = 0; j < ny; j++) {
      const row = j * nx;
      for (let i = 0; i < nx; i++) {
        const k = row + i;
        const d = D[k];
        if (Hs[k] > 1e6 || d <= 1e-5) { fl[k] = fr[k] = ft[k] = fb[k] = 0; continue; }
        const h = Hs[k];
        let a = 0, b = 0, c = 0, e = 0;
        if (i > 0) { a = fl[k] * damp + C * (h - Hs[k - 1]); if (a < 0) a = 0; }
        if (i < nx - 1) { b = fr[k] * damp + C * (h - Hs[k + 1]); if (b < 0) b = 0; }
        if (j > 0) { c = ft[k] * damp + C * (h - Hs[k - nx]); if (c < 0) c = 0; }
        if (j < ny - 1) { e = fb[k] * damp + C * (h - Hs[k + nx]); if (e < 0) e = 0; }
        const sum = a + b + c + e;
        if (sum > 0) {
          const K = d * area / (sum * dt);
          if (K < 1) { a *= K; b *= K; c *= K; e *= K; }
        }
        fl[k] = a; fr[k] = b; ft[k] = c; fb[k] = e;
      }
    }

    const infil = this.infil, sink = this.sink;
    for (let j = 0; j < ny; j++) {
      const row = j * nx;
      for (let i = 0; i < nx; i++) {
        const k = row + i;
        if (Hs[k] > 1e6) { D[k] = 0; continue; }
        let inflow = 0;
        if (i > 0) inflow += fr[k - 1];
        if (i < nx - 1) inflow += fl[k + 1];
        if (j > 0) inflow += fb[k - nx];
        if (j < ny - 1) inflow += ft[k + nx];
        const out = fl[k] + fr[k] + ft[k] + fb[k];
        let d = D[k] + dt * (inflow - out) / area;
        d -= infil[k] * dt;
        if (sink[k] > 0) d *= Math.exp(-sink[k] * dt);
        D[k] = d > 0 ? d : 0;
      }
    }
    this.time += dt;
  };

  // 描画・判定用の量（フレームごとに1回）
  WaterSim.prototype.post = function (dt) {
    const nx = this.nx, ny = this.ny, cell = this.cell;
    const D = this.D, fl = this.fl, fr = this.fr, ft = this.ft, fb = this.fb;
    const vx = this.vx, vy = this.vy, wet = this.wet, foam = this.foam, B = this.B, solid = this.solid;
    const region = this.w.region;
    for (let j = 0; j < ny; j++) {
      const row = j * nx;
      for (let i = 0; i < nx; i++) {
        const k = row + i;
        const d = D[k];
        const dd = Math.max(d, 0.6);
        const qx = ((i > 0 ? fr[k - 1] : 0) - fl[k] + fr[k] - (i < nx - 1 ? fl[k + 1] : 0)) * 0.5;
        const qy = ((j > 0 ? fb[k - nx] : 0) - ft[k] + fb[k] - (j < ny - 1 ? ft[k + nx] : 0)) * 0.5;
        let ux = qx / (cell * dd), uy = qy / (cell * dd);
        const sp = Math.hypot(ux, uy);
        if (sp > 260) { ux *= 260 / sp; uy *= 260 / sp; }
        vx[k] += (ux - vx[k]) * 0.25;
        vy[k] += (uy - vy[k]) * 0.25;
        // ぬれ具合：水が来ると濃く、ゆっくり乾く
        if (d > 0.25) wet[k] = Math.min(1, wet[k] + dt * 2.5);
        else wet[k] = Math.max(0, wet[k] - dt / (region[k] === 2 ? 400 : 140));
        // 泡：障害物のそばの速い流れ
        let near = 0;
        if (d > 0.2) {
          if (i > 0 && (B[k - 1] > 0 || solid[k - 1])) near = 1;
          else if (i < nx - 1 && (B[k + 1] > 0 || solid[k + 1])) near = 1;
          else if (j > 0 && (B[k - nx] > 0 || solid[k - nx])) near = 1;
          else if (j < ny - 1 && (B[k + nx] > 0 || solid[k + nx])) near = 1;
        }
        let target = 0;
        if (d > 0.2) {
          target = near ? Math.min(1, sp / 120) * 0.8 : Math.max(0, Math.min(1, (sp - 225) / 60)) * 0.22;
          for (const f of this.foamSpots) { const dx = (i + 0.5) * cell - f.x, dy = (j + 0.5) * cell - f.y; if (dx * dx + dy * dy < f.r * f.r) target = Math.max(target, f.a * (1 - Math.sqrt(dx * dx + dy * dy) / f.r)); }
        }
        foam[k] += (target - foam[k]) * Math.min(1, dt * 3);
      }
    }
  };

  // 積み木の足あとを地形に反映
  WaterSim.prototype.setBlocks = function (blocks) {
    const nx = this.nx, ny = this.ny, cell = this.cell, B = this.B, D = this.D;
    const old = this.Bold || (this.Bold = new Float32Array(B.length));
    old.set(B);
    B.fill(0);
    for (const b of blocks) {
      if (!b.placed) continue;
      const c = Math.cos(b.a), s = Math.sin(b.a);
      const hl = b.l / 2 + 2, hw = b.w / 2 + 2;
      const R = Math.max(hl, hw) + cell;
      const i0 = Math.max(0, Math.floor((b.x - R) / cell)), i1 = Math.min(nx - 1, Math.ceil((b.x + R) / cell));
      const j0 = Math.max(0, Math.floor((b.y - R) / cell)), j1 = Math.min(ny - 1, Math.ceil((b.y + R) / cell));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5) * cell - b.x, y = (j + 0.5) * cell - b.y;
        let inside;
        if (b.shape === 'cyl') inside = (x * x + y * y) < (b.l / 2 + 2) * (b.l / 2 + 2);
        else {
          const u = x * c + y * s, v = -x * s + y * c;
          inside = Math.abs(u) < hl && Math.abs(v) < hw;
        }
        if (inside) B[j * nx + i] = Math.max(B[j * nx + i], b.h);
      }
    }
    // 新しく埋まったセルの水は、まわりへ押し出す
    let displaced = 0;
    for (let k = 0; k < B.length; k++) {
      if (B[k] > 0 && old[k] === 0 && D[k] > 0) {
        const i = k % nx, j = (k / nx) | 0;
        const nb = [];
        if (i > 0 && B[k - 1] === 0 && !this.solid[k - 1]) nb.push(k - 1);
        if (i < nx - 1 && B[k + 1] === 0 && !this.solid[k + 1]) nb.push(k + 1);
        if (j > 0 && B[k - nx] === 0 && !this.solid[k - nx]) nb.push(k - nx);
        if (j < ny - 1 && B[k + nx] === 0 && !this.solid[k + nx]) nb.push(k + nx);
        if (nb.length) for (const n of nb) D[n] += D[k] / nb.length;
        displaced += D[k];
        D[k] = 0;
        this.fl[k] = this.fr[k] = this.ft[k] = this.fb[k] = 0;
      }
    }
    return displaced;
  };

  WaterSim.prototype.depthAt = function (x, y) {
    const i = Math.floor(x / this.cell), j = Math.floor(y / this.cell);
    if (i < 0 || j < 0 || i >= this.nx || j >= this.ny) return 0;
    return this.D[j * this.nx + i];
  };
  // なめらかな水深
  WaterSim.prototype.depthSmooth = function (x, y) {
    const cell = this.cell, nx = this.nx, ny = this.ny, D = this.D;
    const fx = x / cell - 0.5, fy = y / cell - 0.5;
    let i = Math.floor(fx), j = Math.floor(fy);
    const tx = fx - i, ty = fy - j;
    i = Math.max(0, Math.min(nx - 2, i)); j = Math.max(0, Math.min(ny - 2, j));
    const k = j * nx + i;
    return (D[k] * (1 - tx) + D[k + 1] * tx) * (1 - ty) + (D[k + nx] * (1 - tx) + D[k + nx + 1] * tx) * ty;
  };
  WaterSim.prototype.velAt = function (x, y) {
    const i = Math.floor(x / this.cell), j = Math.floor(y / this.cell);
    if (i < 0 || j < 0 || i >= this.nx || j >= this.ny) return [0, 0];
    const k = j * this.nx + i;
    return [this.vx[k], this.vy[k]];
  };
  WaterSim.prototype.surfAt = function (x, y) {
    const i = Math.floor(x / this.cell), j = Math.floor(y / this.cell);
    if (i < 0 || j < 0 || i >= this.nx || j >= this.ny) return 0;
    const k = j * this.nx + i;
    return this.T[k] + this.D[k];
  };
  // 指でつついた波紋
  WaterSim.prototype.poke = function (x, y, amt) {
    const cell = this.cell, nx = this.nx, ny = this.ny;
    const ci = Math.floor(x / cell), cj = Math.floor(y / cell);
    for (let j = cj - 3; j <= cj + 3; j++) for (let i = ci - 3; i <= ci + 3; i++) {
      if (i < 1 || j < 1 || i >= nx - 1 || j >= ny - 1) continue;
      const k = j * nx + i;
      if (this.D[k] < 0.3) continue;
      const r = Math.hypot(i - ci, j - cj);
      if (r <= 1.2) this.D[k] = Math.max(0, this.D[k] - amt);
      else if (r <= 3.2) this.D[k] += amt * 0.25;
    }
  };

  G.WaterSim = WaterSim;
})(typeof window !== 'undefined' ? window : globalThis);
