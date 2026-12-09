/* 布の物理（3D Verlet）と風の場 */
(function () {
  'use strict';
  const G = window.G;

  const MAXN = 5000, MAXC = 40000;
  const X = new Float32Array(MAXN), Y = new Float32Array(MAXN), Z = new Float32Array(MAXN);
  const PX = new Float32Array(MAXN), PY = new Float32Array(MAXN), PZ = new Float32Array(MAXN);
  const IM = new Float32Array(MAXN), BIM = new Float32Array(MAXN);
  const FX = new Float32Array(MAXN), FY = new Float32Array(MAXN), FZ = new Float32Array(MAXN);
  const WX = new Float32Array(MAXN), WY = new Float32Array(MAXN), WZ = new Float32Array(MAXN);
  const OWN = new Int16Array(MAXN);
  let N = 0;

  const CI = new Int32Array(MAXC), CJ = new Int32Array(MAXC);
  const CR = new Float32Array(MAXC), CK = new Float32Array(MAXC);
  const CT = new Uint8Array(MAXC);
  let NC = 0;

  const LI = new Int32Array(MAXN), LA = new Int32Array(MAXN), LM = new Float32Array(MAXN);
  let NL = 0;

  let attaches = [];
  let hooks = [];
  let frameFix = [];
  let items = [];
  let frames = [];
  let TA, TB, TC, TN = 0;

  const GRAV = 3000;
  const CN = 0.011, CTAN = 0.0055;
  const ITER = 4;

  function reset() {
    N = 0; NC = 0; NL = 0; attaches = []; hooks = []; frameFix = []; items = []; frames = []; TN = 0;
  }

  function addNode(x, y, z, im, owner) {
    X[N] = PX[N] = x; Y[N] = PY[N] = y; Z[N] = PZ[N] = z;
    IM[N] = BIM[N] = im; OWN[N] = owner;
    return N++;
  }

  function addCon(i, j, k, type) {
    const dx = X[j] - X[i], dy = Y[j] - Y[i], dz = Z[j] - Z[i];
    CI[NC] = i; CJ[NC] = j; CR[NC] = Math.sqrt(dx * dx + dy * dy + dz * dz);
    CK[NC] = k; CT[NC] = type;
    return NC++;
  }

  // 布を1枚つくる
  function buildCloth(def) {
    const tex = def.tex;
    const k = def.k;
    const w = tex.w * k, h = tex.h * k;
    const nx = def.nx, ny = def.ny;
    const dx = w / (nx - 1), dy = h / (ny - 1);
    const owner = items.length;
    const cov = new Uint8Array((nx - 1) * (ny - 1));
    for (let cj = 0; cj < ny - 1; cj++) {
      for (let ci = 0; ci < nx - 1; ci++) {
        let hit = 0;
        for (let a = 0; a < 5 && !hit; a++) for (let b = 0; b < 5 && !hit; b++) {
          const tx = Math.min(tex.tw - 1, Math.floor(((ci + (a + 0.5) / 5) / (nx - 1)) * tex.tw));
          const ty = Math.min(tex.th - 1, Math.floor(((cj + (b + 0.5) / 5) / (ny - 1)) * tex.th));
          if (tex.alpha[ty * tex.tw + tx] > 24) hit = 1;
        }
        cov[cj * (nx - 1) + ci] = hit;
      }
    }
    const covered = (ci, cj) => ci >= 0 && cj >= 0 && ci < nx - 1 && cj < ny - 1 && cov[cj * (nx - 1) + ci] === 1;
    const map = new Int32Array(nx * ny).fill(-1);
    const nodes = [], uvs = [];
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        if (covered(i - 1, j - 1) || covered(i, j - 1) || covered(i - 1, j) || covered(i, j)) {
          const loc = nodes.length;
          const g = addNode(def.ox + i * dx, def.oy + j * dy, def.oz + (def.zfn ? def.zfn(i / (nx - 1), j / (ny - 1)) : 0), 1, owner);
          map[j * nx + i] = loc;
          nodes.push(g);
          uvs.push(i / (nx - 1), j / (ny - 1));
        }
      }
    }
    const L = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? -1 : map[j * nx + i]);
    const Gn = (i, j) => nodes[L(i, j)];
    const tris = [];
    for (let cj = 0; cj < ny - 1; cj++) {
      for (let ci = 0; ci < nx - 1; ci++) {
        if (!covered(ci, cj)) continue;
        const a = L(ci, cj), b = L(ci + 1, cj), c = L(ci, cj + 1), d = L(ci + 1, cj + 1);
        if ((ci + cj) & 1) tris.push(a, b, d, a, d, c);
        else tris.push(a, b, c, b, d, c);
      }
    }
    const c0 = NC;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        if (L(i, j) < 0) continue;
        if (L(i + 1, j) >= 0 && (covered(i, j - 1) || covered(i, j))) addCon(Gn(i, j), Gn(i + 1, j), 1, 0);
        if (L(i, j + 1) >= 0 && (covered(i - 1, j) || covered(i, j))) addCon(Gn(i, j), Gn(i, j + 1), 1, 0);
        if (covered(i, j)) {
          addCon(Gn(i, j), Gn(i + 1, j + 1), 0.85, 1);
          addCon(Gn(i + 1, j), Gn(i, j + 1), 0.85, 1);
        }
      }
    }
    const cb0 = NC;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        if (L(i, j) < 0) continue;
        if (L(i + 2, j) >= 0 && covered(i, j) && covered(i + 1, j)) addCon(Gn(i, j), Gn(i + 2, j), 0.2, 2);
        else if (L(i + 2, j) >= 0 && covered(i, j - 1) && covered(i + 1, j - 1)) addCon(Gn(i, j), Gn(i + 2, j), 0.2, 2);
        if (L(i, j + 2) >= 0 && covered(i, j) && covered(i, j + 1)) addCon(Gn(i, j), Gn(i, j + 2), 0.2, 2);
        else if (L(i, j + 2) >= 0 && covered(i - 1, j) && covered(i - 1, j + 1)) addCon(Gn(i, j), Gn(i, j + 2), 0.2, 2);
      }
    }
    const cb1 = NC;
    // 下端（しずくが落ちる場所）
    const bottom = [];
    for (let i = 0; i < nx; i++) {
      for (let j = ny - 1; j >= 0; j--) {
        if (L(i, j) >= 0) { if (j > ny * 0.5) bottom.push(Gn(i, j)); break; }
      }
    }
    const item = {
      name: def.name, kind: def.kind, tex, nx, ny, map, nodes: Int32Array.from(nodes),
      uv: Float32Array.from(uvs), idx: Uint16Array.from(tris), owner,
      pos: new Float32Array(nodes.length * 3), nor: new Float32Array(nodes.length * 3),
      c0, cb0, cb1, bottom, anchors: [], restCx: def.ox + w / 2, restCy: def.oy + h / 2, w, h,
      wet: 1, progress: 0, flash: 0, popT: -1, dry: false, glow: 0, color: def.color || [200, 200, 200],
      drip: Math.random(), depth: def.oz, hook: null, pins: [], energy: 0, puddle: 0,
      L, Gn,
    };
    items.push(item);
    return item;
  }

  function setAnchor(item, g) {
    if (item.anchors.indexOf(g) < 0) item.anchors.push(g);
  }

  // ハンガー：フックを支点にした剛体として肩の節点をつなぐ
  function hangOnHanger(item, hx, hy, u0, u1) {
    const H = addNode(hx, hy, 0, 0, -1);
    const top = [];
    for (let i = 0; i < item.nx; i++) {
      const u = i / (item.nx - 1);
      if (u < u0 - 1e-6 || u > u1 + 1e-6) continue;
      const loc = item.L(i, 0);
      if (loc < 0) continue;
      const g = item.nodes[loc];
      BIM[g] = IM[g] = 0.35;
      top.push(g);
      setAnchor(item, g);
    }
    for (let a = 0; a < top.length; a++) {
      addCon(H, top[a], 1, 3);
      if (a + 1 < top.length) addCon(top[a], top[a + 1], 1, 3);
      if (a > 0 && a < top.length - 1) { addCon(top[0], top[a], 1, 3); addCon(top[top.length - 1], top[a], 1, 3); }
    }
    if (top.length > 1) addCon(top[0], top[top.length - 1], 1, 3);
    item.hook = { H, top };
    hooks.push(top);
  }

  // 洗濯ばさみで竿に固定
  function pinToPole(item, us, py) {
    for (const u of us) {
      const i = Math.round(u * (item.nx - 1));
      const loc = item.L(i, 0);
      if (loc < 0) continue;
      const g = item.nodes[loc];
      Y[g] = PY[g] = py;
      IM[g] = BIM[g] = 0;
      setAnchor(item, g);
      item.pins.push({ node: g, kind: 'pole' });
    }
  }

  // ピンチハンガー
  function buildFrame(cx, hy, fw, fd, stem) {
    const H = addNode(cx, hy, 0, 0, -1);
    const fy = hy + stem;
    const S = addNode(cx, fy - 6, 0, 0.6, -1);
    const FL = addNode(cx - fw / 2, fy, fd / 2, 0.6, -1);
    const FR = addNode(cx + fw / 2, fy, fd / 2, 0.6, -1);
    const BL = addNode(cx - fw / 2, fy, -fd / 2, 0.6, -1);
    const BR = addNode(cx + fw / 2, fy, -fd / 2, 0.6, -1);
    const all = [H, S, FL, FR, BL, BR];
    for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) addCon(all[a], all[b], 1, 3);
    const f = { H, S, FL, FR, BL, BR, fw, fd, fy, cx, clips: [] };
    hooks.push([FL, FR, BL, BR]);
    f.yawFix = true;
    frameFix.push(f);
    frames.push(f);
    return f;
  }

  function clipToFrame(item, frame, edge, tcenters, drop) {
    // edge: 'front' | 'back'; tcenters: 各はさみの位置 [t, u]
    const A = edge === 'front' ? frame.FL : frame.BL;
    const B = edge === 'front' ? frame.FR : frame.BR;
    for (const [t, u] of tcenters) {
      const i = Math.round(u * (item.nx - 1));
      const loc = item.L(i, 0);
      if (loc < 0) continue;
      const g = item.nodes[loc];
      BIM[g] = IM[g] = 0.6;
      attaches.push({ a: g, A, B, t, oy: drop });
      setAnchor(item, g);
      item.pins.push({ node: g, kind: 'frame', A, B, t, drop });
      frame.clips.push({ A, B, t, drop, node: g });
    }
  }

  function finalizeLRA() {
    NL = 0;
    for (const it of items) {
      if (!it.anchors.length) continue;
      for (let n = 0; n < it.nodes.length; n++) {
        const g = it.nodes[n];
        if (it.anchors.indexOf(g) >= 0) continue;
        let best = -1, bd = 1e9;
        for (const a of it.anchors) {
          const dx = X[g] - X[a], dy = Y[g] - Y[a], dz = Z[g] - Z[a];
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d < bd) { bd = d; best = a; }
        }
        LI[NL] = g; LA[NL] = best; LM[NL] = bd * 1.03; NL++;
      }
    }
    // 三角形の一覧（空力計算用）
    let total = 0;
    for (const it of items) total += it.idx.length / 3;
    TA = new Int32Array(total); TB = new Int32Array(total); TC = new Int32Array(total);
    TN = 0;
    for (const it of items) {
      for (let t = 0; t < it.idx.length; t += 3) {
        TA[TN] = it.nodes[it.idx[t]]; TB[TN] = it.nodes[it.idx[t + 1]]; TC[TN] = it.nodes[it.idx[t + 2]]; TN++;
      }
    }
  }

  // ---------------- 風 ----------------
  const Wind = {
    gusts: [],
    amb: { bx: 20, bz: 110, amp: 150 },
    unison: 0,
    unisonPhase: 0,
    suck: { level: 0, x: 0, y: 0, z: 0 },
    gid: 0,
    add(o) {
      const g = Object.assign({
        speed: 1500, t0: 0, S: 0.5, U: 2000, reach: 800, L: 600, id: ++this.gid, hit: new Set(), final: false,
      }, o);
      this.gusts.push(g);
      return g;
    },
    at(x, y, z, t, out) {
      const a = this.amb;
      const n1 = G.noise3(x * 0.0022 - t * 0.32, y * 0.002, t * 0.13);
      const n2 = G.noise3(x * 0.003 + 10.3, y * 0.003, t * 0.17 + 5.1);
      let ox = a.bx + a.amp * n1 * 0.9;
      let oy = a.amp * 0.12 * n2;
      let oz = a.bz + a.amp * n2;
      if (this.unison > 0) {
        const ph = this.unisonPhase;
        const s = Math.sin(ph);
        ox += this.unison * 400 * s;
        oz += this.unison * (380 + 420 * Math.sin(ph + 0.9));
        oy -= this.unison * 50 * (0.5 + 0.5 * s);
      }
      for (let i = 0; i < this.gusts.length; i++) {
        const g = this.gusts[i];
        const rx = x - g.ox, ry = y - g.oy, rz = z - g.oz;
        const r = Math.sqrt(rx * rx + ry * ry + rz * rz) + 1e-3;
        const front = g.speed * (t - g.t0);
        const d = front - r;
        if (d < 0 || d > g.L) continue;
        const cosT = (rx * g.dx + ry * g.dy + rz * g.dz) / r;
        const wAng = G.clamp(0.3 + 0.7 * cosT, 0, 1);
        if (wAng <= 0) continue;
        const env = G.smoothstep(0, 70, d) * (1 - G.smoothstep(g.L * 0.3, g.L, d));
        const mag = g.U * env * wAng * Math.exp(-r / g.reach);
        const tz = G.noise3(x * 0.011, y * 0.011, t * 7 + g.id * 3.7) * 1.1;
        const ty = G.noise3(x * 0.009 + 4.4, y * 0.009, t * 6 + g.id) * 0.5;
        const ix = rx / r, iy = ry / r, iz = rz / r;
        ox += (ix * 0.6 + g.dx * 0.4) * mag;
        oy += (iy * 0.6 + g.dy * 0.4 + ty) * mag;
        oz += (iz * 0.6 + g.dz * 0.4 + tz) * mag;
      }
      const s = this.suck;
      if (s.level > 0.001) {
        const rx = s.x - x, ry = s.y - y, rz = s.z - z;
        const r = Math.sqrt(rx * rx + ry * ry + rz * rz) + 1;
        const m = s.level * 420 * Math.exp(-r / 650);
        ox += (rx / r) * m; oy += (ry / r) * m; oz += (rz / r) * m;
      }
      out.x = ox; out.y = oy; out.z = oz;
      return out;
    },
    // 突風の先端が通過したか
    update(t, onHit) {
      for (let i = this.gusts.length - 1; i >= 0; i--) {
        const g = this.gusts[i];
        const front = g.speed * (t - g.t0);
        for (const it of items) {
          if (g.hit.has(it)) continue;
          const rx = it.restCx - g.ox, ry = it.restCy - g.oy, rz = it.depth - g.oz;
          const r = Math.sqrt(rx * rx + ry * ry + rz * rz);
          if (front >= r) {
            g.hit.add(it);
            const cosT = Math.max(0, (rx * g.dx + ry * g.dy + rz * g.dz) / r);
            onHit(g, it, r, cosT);
          }
        }
        if (front - g.L > 3200) this.gusts.splice(i, 1);
      }
    },
    level(t) {
      let m = 0;
      for (const g of this.gusts) {
        const age = t - g.t0;
        const dur = 2400 / g.speed;
        if (age < dur) m = Math.max(m, g.S * (1 - age / dur));
      }
      return m;
    },
  };

  // ---------------- シミュレーション ----------------
  const tmp = { x: 0, y: 0, z: 0 };
  let grab = null;

  function updateMaterial() {
    for (const it of items) {
      const w = it.wet;
      const massK = 1 / (1 + 1.5 * w);
      for (let n = 0; n < it.nodes.length; n++) {
        const g = it.nodes[n];
        IM[g] = BIM[g] * massK;
      }
      const kb = G.lerp(0.34, 0.05, w);
      for (let c = it.cb0; c < it.cb1; c++) CK[c] = kb;
      it.damp = 0.7 + 1.8 * w;
    }
  }

  function substep(dt, t) {
    // 節点ごとの風
    for (let n = 0; n < N; n++) {
      if (OWN[n] < 0) continue;
      Wind.at(X[n], Y[n], Z[n], t, tmp);
      WX[n] = tmp.x; WY[n] = tmp.y; WZ[n] = tmp.z;
      FX[n] = 0; FY[n] = 0; FZ[n] = 0;
    }
    for (let n = 0; n < N; n++) if (OWN[n] < 0) { FX[n] = FY[n] = FZ[n] = 0; }
    const idt = 1 / dt;
    for (let i = 0; i < TN; i++) {
      const a = TA[i], b = TB[i], c = TC[i];
      const e1x = X[b] - X[a], e1y = Y[b] - Y[a], e1z = Z[b] - Z[a];
      const e2x = X[c] - X[a], e2y = Y[c] - Y[a], e2z = Z[c] - Z[a];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (len < 1e-6) continue;
      const area = len * 0.5;
      nx /= len; ny /= len; nz /= len;
      const vx = ((X[a] - PX[a]) + (X[b] - PX[b]) + (X[c] - PX[c])) * idt / 3;
      const vy = ((Y[a] - PY[a]) + (Y[b] - PY[b]) + (Y[c] - PY[c])) * idt / 3;
      const vz = ((Z[a] - PZ[a]) + (Z[b] - PZ[b]) + (Z[c] - PZ[c])) * idt / 3;
      const ux = (WX[a] + WX[b] + WX[c]) / 3 - vx;
      const uy = (WY[a] + WY[b] + WY[c]) / 3 - vy;
      const uz = (WZ[a] + WZ[b] + WZ[c]) / 3 - vz;
      const un = ux * nx + uy * ny + uz * nz;
      const fn = CN * un * area;
      const ft = CTAN * area;
      const fx = (nx * fn + (ux - un * nx) * ft) / 3;
      const fy = (ny * fn + (uy - un * ny) * ft) / 3;
      const fz = (nz * fn + (uz - un * nz) * ft) / 3;
      FX[a] += fx; FY[a] += fy; FZ[a] += fz;
      FX[b] += fx; FY[b] += fy; FZ[b] += fz;
      FX[c] += fx; FY[c] += fy; FZ[c] += fz;
    }
    const dt2 = dt * dt;
    const MAXD = 28;
    for (let n = 0; n < N; n++) {
      const im = IM[n];
      if (im === 0) continue;
      const own = OWN[n];
      const damp = own >= 0 ? items[own].damp : 1.6;
      const keep = 1 - damp * dt;
      let vx = (X[n] - PX[n]) * keep, vy = (Y[n] - PY[n]) * keep, vz = (Z[n] - PZ[n]) * keep;
      vx += FX[n] * im * dt2;
      vy += (GRAV + FY[n] * im) * dt2;
      vz += FZ[n] * im * dt2;
      const sp = Math.sqrt(vx * vx + vy * vy + vz * vz);
      if (sp > MAXD) { const s = MAXD / sp; vx *= s; vy *= s; vz *= s; }
      PX[n] = X[n]; PY[n] = Y[n]; PZ[n] = Z[n];
      X[n] += vx; Y[n] += vy; Z[n] += vz;
    }
    if (grab) {
      const g = grab.node;
      const k = 0.25;
      X[g] += (grab.tx - X[g]) * k;
      Y[g] += (grab.ty - Y[g]) * k;
    }
    for (let it = 0; it < ITER; it++) {
      for (let c = 0; c < NC; c++) {
        const i = CI[c], j = CJ[c];
        const wi = IM[i], wj = IM[j];
        const ws = wi + wj;
        if (ws === 0) continue;
        const dx = X[j] - X[i], dy = Y[j] - Y[i], dz = Z[j] - Z[i];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < 1e-6) continue;
        const r = CR[c];
        let diff = (d - r) / (d * ws) * CK[c];
        if (CT[c] === 2 && d > r) diff *= 0.3;
        X[i] += dx * diff * wi; Y[i] += dy * diff * wi; Z[i] += dz * diff * wi;
        X[j] -= dx * diff * wj; Y[j] -= dy * diff * wj; Z[j] -= dz * diff * wj;
      }
      // ハンガーは竿の上で横に傾きにくい
      for (let h = 0; h < hooks.length; h++) {
        const top = hooks[h];
        let my = 0;
        for (let q = 0; q < top.length; q++) my += Y[top[q]];
        my /= top.length;
        for (let q = 0; q < top.length; q++) Y[top[q]] += (my - Y[top[q]]) * 0.5;
      }
      // ピンチハンガーはくるっと横を向きすぎない
      for (let q = 0; q < frameFix.length; q++) {
        const f = frameFix[q];
        const mz = (Z[f.FL] + Z[f.FR] + Z[f.BL] + Z[f.BR]) / 4;
        const front = (Z[f.FL] + Z[f.FR]) / 2 - mz;
        const want = f.fd / 2;
        const c = (want - front) * 0.08;
        Z[f.FL] += c; Z[f.FR] += c; Z[f.BL] -= c; Z[f.BR] -= c;
      }
      for (let k = 0; k < attaches.length; k++) {
        const at = attaches[k];
        const a = at.a, A = at.A, B = at.B, t1 = at.t, t0 = 1 - at.t;
        const tx = X[A] * t0 + X[B] * t1, ty = Y[A] * t0 + Y[B] * t1 + at.oy, tz = Z[A] * t0 + Z[B] * t1;
        const cx = tx - X[a], cy = ty - Y[a], cz = tz - Z[a];
        const wa = IM[a], wA = IM[A], wB = IM[B];
        const den = wa + t0 * t0 * wA + t1 * t1 * wB;
        if (den === 0) continue;
        const l = 1 / den;
        X[a] += wa * cx * l; Y[a] += wa * cy * l; Z[a] += wa * cz * l;
        X[A] -= wA * t0 * cx * l; Y[A] -= wA * t0 * cy * l; Z[A] -= wA * t0 * cz * l;
        X[B] -= wB * t1 * cx * l; Y[B] -= wB * t1 * cy * l; Z[B] -= wB * t1 * cz * l;
      }
    }
    // 伸びすぎ防止（LRA）
    for (let k = 0; k < NL; k++) {
      const g = LI[k], a = LA[k];
      const dx = X[g] - X[a], dy = Y[g] - Y[a], dz = Z[g] - Z[a];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d > LM[k]) {
        const s = LM[k] / d;
        X[g] = X[a] + dx * s; Y[g] = Y[a] + dy * s; Z[g] = Z[a] + dz * s;
      }
    }
  }

  let acc = 0;
  function step(dt, t) {
    updateMaterial();
    acc += dt;
    const h = 1 / 120;
    let n = 0;
    while (acc >= h && n < 4) {
      substep(h, t - acc + h);
      acc -= h; n++;
    }
    if (n === 4) acc = 0;
    // 描画用データとエネルギー
    for (const it of items) {
      const pos = it.pos, nodes = it.nodes;
      let e = 0;
      for (let i = 0; i < nodes.length; i++) {
        const g = nodes[i];
        pos[i * 3] = X[g]; pos[i * 3 + 1] = Y[g]; pos[i * 3 + 2] = Z[g];
        const vx = X[g] - PX[g], vy = Y[g] - PY[g], vz = Z[g] - PZ[g];
        e += vx * vx + vy * vy + vz * vz;
      }
      it.energy = e / nodes.length;
      computeNormals(it);
    }
  }

  function computeNormals(it) {
    const p = it.pos, nr = it.nor, idx = it.idx;
    nr.fill(0);
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2];
      const e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
      const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
      nr[a] += nx; nr[a + 1] += ny; nr[a + 2] += nz;
      nr[b] += nx; nr[b + 1] += ny; nr[b + 2] += nz;
      nr[c] += nx; nr[c + 1] += ny; nr[c + 2] += nz;
    }
    for (let i = 0; i < nr.length; i += 3) {
      const l = Math.sqrt(nr[i] * nr[i] + nr[i + 1] * nr[i + 1] + nr[i + 2] * nr[i + 2]) || 1;
      nr[i] /= l; nr[i + 1] /= l; nr[i + 2] /= l;
    }
  }

  // つつく・ひっぱる
  const pp = { x: 0, y: 0 };
  function nearest(sx, sy, R) {
    let best = -1, bd = R * R, bi = null;
    for (const it of items) {
      for (let i = 0; i < it.nodes.length; i++) {
        const g = it.nodes[i];
        G.project(X[g], Y[g], Z[g], pp);
        const dx = pp.x - sx, dy = pp.y - sy;
        const d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = g; bi = it; }
      }
    }
    return best >= 0 ? { node: best, item: bi } : null;
  }

  function poke(sx, sy, vx, vy, R, push) {
    let hit = null, hitAmt = 0;
    for (const it of items) {
      for (let i = 0; i < it.nodes.length; i++) {
        const g = it.nodes[i];
        if (IM[g] === 0) continue;
        G.project(X[g], Y[g], Z[g], pp);
        const dx = pp.x - sx, dy = pp.y - sy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > R) continue;
        const f = 1 - d / R;
        const s = f * f;
        PX[g] -= vx * s; PY[g] -= vy * s; PZ[g] += push * s;
        if (s > hitAmt) { hitAmt = s; hit = it; }
      }
    }
    return hit;
  }

  function grabStart(sx, sy) {
    const n = nearest(sx, sy, 55);
    if (!n || IM[n.node] === 0) { grab = null; return null; }
    grab = { node: n.node, item: n.item, tx: X[n.node], ty: Y[n.node] };
    return n.item;
  }
  function grabMove(sx, sy) {
    if (!grab) return;
    // 逆投影（z は節点の値を使う）
    const z = Z[grab.node];
    const k = G.proj.f / (G.proj.f - z);
    grab.tx = G.proj.cx + (sx - G.proj.cx) / k;
    grab.ty = G.proj.cy + (sy - G.proj.cy) / k;
  }
  function grabEnd() { grab = null; }

  // 衝撃（パリッ）
  function shake(it, amt) {
    for (let i = 0; i < it.nodes.length; i++) {
      const g = it.nodes[i];
      if (IM[g] === 0) continue;
      const v = it.uv[i * 2 + 1];
      PZ[g] -= (Math.random() * 0.6 + 0.7) * amt * v;
      PX[g] -= (Math.random() - 0.5) * amt * 0.6 * v;
      PY[g] += amt * 0.25 * v;
    }
  }

  G.Cloth = {
    X, Y, Z, PX, PY, PZ, IM,
    reset, buildCloth, hangOnHanger, pinToPole, buildFrame, clipToFrame, finalizeLRA,
    step, poke, grabStart, grabMove, grabEnd, shake, nearest,
    get items() { return items; },
    get frames() { return frames; },
    node(g, out) { out.x = X[g]; out.y = Y[g]; out.z = Z[g]; return out; },
  };
  G.Wind = Wind;
})();
