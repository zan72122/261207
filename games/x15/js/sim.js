'use strict';
// Shallow-water "virtual pipe" simulation on a grid laid over the garden.
(function () {
  const X = window.X,
    W = X.W;
  const C = W.sim;
  const nx = C.nx,
    ny = C.ny,
    N = nx * ny;
  const LX = 1,
    LY = C.ch / C.cw / 0.62; // ground length of a cell row (view is foreshortened)
  const AREA = LX * LY;
  const g = 9.8;

  const S = (X.S = {
    nx,
    ny,
    N,
    b: new Float32Array(N),
    b0: new Float32Array(N),
    d: new Float32Array(N),
    fW: new Float32Array(N),
    fE: new Float32Array(N),
    fN: new Float32Array(N),
    fS: new Float32Array(N),
    u: new Float32Array(N),
    v: new Float32Array(N),
    wet: new Float32Array(N),
    foam: new Float32Array(N),
    soil: new Float32Array(N),
    lower: new Uint8Array(N),
    hs: new Float32Array(N),
    hs2: new Float32Array(N),
    texH: new Uint8Array(N * 4),
    texN: new Uint8Array(N * 4),
    texV: new Uint8Array(N * 4),
    boardCells: [],
    boardOn: true,
    boardTop: 11.2,
    leak: 0,
    released: false,
    simTime: 0,
    speed: 6,
    acc: 0,
    vPool: 0,
    vPool0: 0,
    vLower: 0,
    vTarget: 0,
    hoseRate: 0.7,
    hoseBoost: 0,
  });

  S.idx = (x, y) => {
    let i = Math.floor((x - C.x0) / C.cw),
      j = Math.floor((y - C.y0) / C.ch);
    if (i < 0 || j < 0 || i >= nx || j >= ny) return -1;
    return j * nx + i;
  };
  S.cx = (i) => C.x0 + ((i % nx) + 0.5) * C.cw;
  S.cy = (i) => C.y0 + (((i / nx) | 0) + 0.5) * C.ch;

  S.init = function () {
    const P = W.pool;
    let vt = 0;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = C.x0 + (i + 0.5) * C.cw,
          y = C.y0 + (j + 0.5) * C.ch;
        // average a few samples so the coarse terrain matches the fine one
        let h = 0;
        h += X.heightAt(x - 1.7, y - 1.4, true);
        h += X.heightAt(x + 1.7, y - 1.4, true);
        h += X.heightAt(x - 1.7, y + 1.4, true);
        h += X.heightAt(x + 1.7, y + 1.4, true);
        h *= 0.25;
        S.b[k] = h;
        S.b0[k] = h;
        const m = X.material(x, y);
        S.soil[k] = X.clamp(1 - m.grass, 0, 1);
        S.lower[k] = y > W.bankBot + 6 ? 1 : 0;
        if (y < 409 && X.poolD(x, y) < 1.35) {
          S.d[k] = Math.max(0, P.level - h);
        }
        if (S.d[k] > 0) S.wet[k] = 1;
        else if (X.poolD(x, y) < 1.15 && y < 420) S.wet[k] = 0.55;
        if (S.lower[k]) vt += Math.max(0, W.pondLevel - h);
        // board footprint
        if (Math.abs(y - W.board.y) <= 6 && Math.abs(x - W.board.x) <= W.board.w / 2) S.boardCells.push(k);
      }
    }
    S.vTarget = vt;
    S.applyBoard(S.boardTop);
    S.measure();
    S.vPool0 = S.vPool;
  };

  S.applyBoard = function (top) {
    for (const k of S.boardCells) {
      S.b[k] = Math.max(S.b0[k], top);
      if (top > S.b0[k]) S.d[k] = 0;
    }
  };

  S.measure = function () {
    let vp = 0,
      vl = 0;
    const d = S.d,
      lower = S.lower;
    for (let k = 0; k < N; k++) {
      if (lower[k]) vl += d[k];
      else vp += d[k];
    }
    S.vPool = vp;
    S.vLower = vl;
  };

  S.add = function (x, y, amount) {
    // amount in volume units, spread on 3x3
    const k = S.idx(x, y);
    if (k < 0) return;
    const share = amount / AREA / 5;
    S.d[k] += share;
    if (k - 1 >= 0) S.d[k - 1] += share;
    if (k + 1 < N) S.d[k + 1] += share;
    if (k - nx >= 0) S.d[k - nx] += share;
    if (k + nx < N) S.d[k + nx] += share;
  };
  // a bump of water (for ripples / splashes) that conserves volume locally
  S.bump = function (x, y, amp) {
    const k = S.idx(x, y);
    if (k < 0 || S.d[k] < 0.05) return;
    const take = Math.min(amp, S.d[k] * 0.5);
    S.d[k] -= take;
    const ring = [k - 1, k + 1, k - nx, k + nx];
    for (const r of ring) if (r >= 0 && r < N) S.d[r] += take / 4;
  };

  S.depthAt = function (x, y) {
    const fx = (x - C.x0) / C.cw - 0.5,
      fy = (y - C.y0) / C.ch - 0.5;
    let i = Math.floor(fx),
      j = Math.floor(fy);
    if (i < 0 || j < 0 || i >= nx - 1 || j >= ny - 1) return 0;
    const tx = fx - i,
      ty = fy - j;
    const k = j * nx + i;
    const d = S.d;
    return (d[k] * (1 - tx) + d[k + 1] * tx) * (1 - ty) + (d[k + nx] * (1 - tx) + d[k + nx + 1] * tx) * ty;
  };
  // world px per real second
  S.velAt = function (x, y, out) {
    const k = S.idx(x, y);
    if (k < 0) {
      out[0] = out[1] = 0;
      return out;
    }
    out[0] = S.u[k] * C.cw * S.speed;
    out[1] = S.v[k] * C.ch * S.speed;
    return out;
  };

  function step(dt) {
    const b = S.b,
      d = S.d,
      fW = S.fW,
      fE = S.fE,
      fN = S.fN,
      fS = S.fS;
    const kx = (dt * g * LY) / LX,
      ky = (dt * g * LX) / LY;
    for (let j = 0; j < ny; j++) {
      const row = j * nx;
      for (let i = 0; i < nx; i++) {
        const k = row + i;
        const dk = d[k];
        if (dk <= 0) {
          fW[k] = fE[k] = fN[k] = fS[k] = 0;
          continue;
        }
        const h = b[k] + dk;
        let w = 0,
          e = 0,
          nn = 0,
          s = 0,
          dav,
          damp;
        if (i > 0) {
          dav = (dk + d[k - 1]) * 0.5;
          damp = 1 - dt * (0.04 + 0.09 / (dav + 0.12));
          w = fW[k] * damp + kx * (h - b[k - 1] - d[k - 1]);
          if (w < 0) w = 0;
        }
        if (i < nx - 1) {
          dav = (dk + d[k + 1]) * 0.5;
          damp = 1 - dt * (0.04 + 0.09 / (dav + 0.12));
          e = fE[k] * damp + kx * (h - b[k + 1] - d[k + 1]);
          if (e < 0) e = 0;
        }
        if (j > 0) {
          dav = (dk + d[k - nx]) * 0.5;
          damp = 1 - dt * (0.04 + 0.09 / (dav + 0.12));
          nn = fN[k] * damp + ky * (h - b[k - nx] - d[k - nx]);
          if (nn < 0) nn = 0;
        }
        if (j < ny - 1) {
          dav = (dk + d[k + nx]) * 0.5;
          damp = 1 - dt * (0.04 + 0.09 / (dav + 0.12));
          s = fS[k] * damp + ky * (h - b[k + nx] - d[k + nx]);
          if (s < 0) s = 0;
        }
        const sum = (w + e + nn + s) * dt;
        const vol = dk * AREA;
        if (sum > vol && sum > 0) {
          const K = vol / sum;
          w *= K;
          e *= K;
          nn *= K;
          s *= K;
        }
        fW[k] = w;
        fE[k] = e;
        fN[k] = nn;
        fS[k] = s;
      }
    }
    const u = S.u,
      v = S.v;
    for (let j = 0; j < ny; j++) {
      const row = j * nx;
      for (let i = 0; i < nx; i++) {
        const k = row + i;
        const inW = i > 0 ? fE[k - 1] : 0;
        const inE = i < nx - 1 ? fW[k + 1] : 0;
        const inN = j > 0 ? fS[k - nx] : 0;
        const inS = j < ny - 1 ? fN[k + nx] : 0;
        const out = fW[k] + fE[k] + fN[k] + fS[k];
        const d0 = d[k];
        let d1 = d0 + (dt * (inW + inE + inN + inS - out)) / AREA;
        if (d1 < 0) d1 = 0;
        // very thin films slowly vanish (soak in / evaporate)
        if (d1 < 0.012) d1 = Math.max(0, d1 - dt * 0.004);
        d[k] = d1;
        const dav = (d0 + d1) * 0.5;
        if (dav > 0.004) {
          u[k] = (inW - fW[k] + fE[k] - inE) / (2 * LY * dav);
          v[k] = (inN - fN[k] + fS[k] - inS) / (2 * LX * dav);
        } else {
          u[k] = v[k] = 0;
        }
      }
    }
  }

  // per-frame external terms, dt in sim seconds
  function sources(dt) {
    const d = S.d;
    // hose: fills the upper pool
    let rate = S.hoseRate;
    if (!S.released) {
      rate = X.clamp(0.6 + (S.vPool0 - S.vPool) * 0.08, 0, 14);
    } else {
      rate = 1.3 + S.hoseBoost;
    }
    S.add(W.hoseHit.x, W.hoseHit.y, rate * dt);

    // leaks through the board gap (before release)
    if (!S.released && S.leak > 0) {
      const kb = S.idx(W.board.x, W.board.y - 15),
        kf = S.idx(W.board.x, W.board.y + 14);
      for (let o = -2; o <= 2; o++) {
        const a = kb + o,
          f = kf + o;
        const avail = d[a];
        if (avail <= 0) continue;
        const q = Math.min(avail * 0.5, S.leak * Math.sqrt(avail) * dt * (o === 0 ? 1 : 0.6));
        d[a] -= q;
        d[f] += q;
      }
    }
    // dry soil soaks up small leaks before the release
    if (!S.released) {
      const lower = S.lower;
      for (let k = 0; k < N; k++) if (lower[k] && d[k] > 0) d[k] = Math.max(0, d[k] - dt * 0.05);
    } else if (S.vLower > S.vTarget) {
      // gentle seepage keeps the pond at its level
      const excess = S.vLower - S.vTarget;
      const f = 1 - Math.min(0.02, (excess / S.vTarget) * 0.6 * dt);
      const lower = S.lower;
      for (let k = 0; k < N; k++) if (lower[k] && d[k] > 0) d[k] *= f;
    }
  }

  function post(realDt) {
    const d = S.d,
      b = S.b,
      wet = S.wet,
      foam = S.foam,
      u = S.u,
      v = S.v;
    const dry = realDt * 0.004;
    for (let k = 0; k < N; k++) {
      const dk = d[k];
      if (dk > 0.015) wet[k] = Math.min(1, wet[k] + realDt * 3);
      else if (wet[k] > 0) wet[k] = Math.max(0, wet[k] - dry);
      const sp = Math.sqrt(u[k] * u[k] + v[k] * v[k]);
      let ft = (sp - 2.2) / 9;
      ft = ft < 0 ? 0 : ft > 1 ? 1 : ft;
      ft *= dk * 6 > 1 ? 1 : dk * 6;
      foam[k] = Math.max(foam[k] * (1 - realDt * 1.6), ft);
    }
  }

  S.update = function (realDt) {
    S.acc += realDt * S.speed;
    const dt = 0.02;
    let steps = 0;
    while (S.acc >= dt && steps < 10) {
      sources(dt);
      step(dt);
      S.acc -= dt;
      S.simTime += dt;
      steps++;
    }
    if (steps >= 10) S.acc = 0;
    S.measure();
    post(realDt);
  };

  // ---- pack textures for the renderer ----
  S.pack = function () {
    const d = S.d,
      b = S.b,
      hs = S.hs,
      hs2 = S.hs2;
    for (let k = 0; k < N; k++) hs[k] = d[k] > 0.004 ? b[k] + d[k] : -1;
    // extrapolate the surface one ring outward (shoreline is then decided by the fine terrain)
    for (let pass = 0; pass < 2; pass++) {
      hs2.set(hs);
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i;
          if (hs2[k] >= 0) continue;
          let s = 0,
            c = 0;
          if (i > 0 && hs2[k - 1] >= 0) (s += hs2[k - 1]), c++;
          if (i < nx - 1 && hs2[k + 1] >= 0) (s += hs2[k + 1]), c++;
          if (j > 0 && hs2[k - nx] >= 0) (s += hs2[k - nx]), c++;
          if (j < ny - 1 && hs2[k + nx] >= 0) (s += hs2[k + nx]), c++;
          if (c) hs[k] = pass === 0 ? Math.min(s / c, b[k] - 0.02) : Math.min(s / c, b[k] - 0.25);
        }
      }
    }
    const tH = S.texH,
      tN = S.texN,
      tV = S.texV,
      u = S.u,
      v = S.v;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i,
          o = k * 4;
        let h = hs[k];
        if (h < 0) h = 0;
        let q = Math.round((h / 16) * 65535);
        q = q < 0 ? 0 : q > 65535 ? 65535 : q;
        tH[o] = q >> 8;
        tH[o + 1] = q & 255;
        tH[o + 2] = 0;
        tH[o + 3] = 255;
        // normals from surface where wet
        let gx = 0,
          gy = 0;
        if (d[k] > 0.004) {
          const hl = i > 0 && d[k - 1] > 0.004 ? hs[k - 1] : hs[k];
          const hr = i < nx - 1 && d[k + 1] > 0.004 ? hs[k + 1] : hs[k];
          const hu = j > 0 && d[k - nx] > 0.004 ? hs[k - nx] : hs[k];
          const hd = j < ny - 1 && d[k + nx] > 0.004 ? hs[k + nx] : hs[k];
          gx = ((hr - hl) / (2 * LX)) * 1.25;
          gy = ((hd - hu) / (2 * LY)) * 1.25;
        }
        tN[o] = X.clamp(128 - gx * 127, 0, 255);
        tN[o + 1] = X.clamp(128 - gy * 127, 0, 255);
        tN[o + 2] = X.clamp(S.foam[k] * 255, 0, 255);
        tN[o + 3] = S.soil[k] * 255;
        tV[o] = X.clamp(128 + u[k] * 4, 0, 255);
        tV[o + 1] = X.clamp(128 + v[k] * 4, 0, 255);
        tV[o + 2] = S.wet[k] * 255;
        tV[o + 3] = X.clamp(d[k] * 120, 0, 255);
      }
    }
  };
})();
