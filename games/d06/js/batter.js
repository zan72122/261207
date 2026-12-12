// d06 — ボウルの中身：まぜると流れて色がまざり、泡がこまかくなる（小さな格子で流れを計算）
(function () {
  'use strict';
  const D6 = window.D6;
  const N = 72;
  const Bt = (D6.batter = {});
  const R = new Float32Array(N * N), G = new Float32Array(N * N), B = new Float32Array(N * N), A = new Float32Array(N * N);
  const F = new Float32Array(N * N); // 泡（白っぽさ）
  const R2 = new Float32Array(N * N), G2 = new Float32Array(N * N), B2 = new Float32Array(N * N), A2 = new Float32Array(N * N), F2 = new Float32Array(N * N);
  const VX = new Float32Array(N * N), VY = new Float32Array(N * N);
  const IN = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1;
    IN[j * N + i] = u * u + v * v < 1.06 ? 1 : 0;
  }
  const cv = D6.canvas(N, N);
  const img = cv.g.createImageData(N, N);
  Bt.canvas = cv.c;
  // こまかい泡のきめ
  Bt.makeFoam = function () {
    const W = 220, H = 110;
    const fc = D6.canvas(W, H);
    const g = fc.g;
    for (let i = 0; i < 1500; i++) {
      const x = Math.random() * W, y = Math.random() * H, r = Math.random() < 0.85 ? D6.mr(0.5, 1.3) : D6.mr(1.4, 2.4);
      g.fillStyle = 'rgba(255,253,240,0.8)';
      g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(190,150,70,0.35)'; g.lineWidth = 0.4;
      g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0.3, Math.PI - 0.3); g.stroke();
    }
    Bt.foamTex = fc.c;
  };
  Bt.bubbles = [];
  Bt.prog = 0;      // まぜた量 0..1
  Bt.stir = 0;      // 今の勢い

  Bt.reset = function () {
    R.fill(0); G.fill(0); B.fill(0); A.fill(0); F.fill(0); VX.fill(0); VY.fill(0);
    Bt.bubbles.length = 0; Bt.prog = 0; Bt.stir = 0; Bt.dirty = true;
  };
  Bt.reset();

  // u,v: 単位円の座標（-1..1）。col: [r,g,b] 0..255。rad: 半径（単位円）。a: 不透明度
  Bt.stamp = function (u, v, rad, col, a = 1, soft = 0.35, foam = 0, alpha = 1) {
    const c = D6.hex(col);
    const ci = (u + 1) / 2 * N - 0.5, cj = (v + 1) / 2 * N - 0.5, rr = rad * N / 2;
    const i0 = Math.max(0, Math.floor(ci - rr - 1)), i1 = Math.min(N - 1, Math.ceil(ci + rr + 1));
    const j0 = Math.max(0, Math.floor(cj - rr - 1)), j1 = Math.min(N - 1, Math.ceil(cj + rr + 1));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * N + i;
      if (!IN[k]) continue;
      const d = Math.hypot(i - ci, j - cj) / rr;
      if (d > 1) continue;
      const w = a * D6.ss(1, 1 - soft, d);
      R[k] += (c[0] - R[k]) * w; G[k] += (c[1] - G[k]) * w; B[k] += (c[2] - B[k]) * w;
      A[k] += (alpha - A[k]) * w;
      F[k] += (foam - F[k]) * w * 0.5;
    }
    Bt.dirty = true;
  };
  // 中身をぜんぶ一色に
  Bt.fillAll = function (col, a = 1) {
    const c = D6.hex(col);
    for (let k = 0; k < N * N; k++) if (IN[k]) { R[k] = c[0]; G[k] = c[1]; B[k] = c[2]; A[k] = a; }
    Bt.dirty = true;
  };
  Bt.mean = function () {
    let r = 0, g = 0, b = 0, n = 0;
    for (let k = 0; k < N * N; k++) if (IN[k] && A[k] > 0.5) { r += R[k]; g += G[k]; b += B[k]; n++; }
    return n ? [r / n, g / n, b / n] : [240, 220, 150];
  };

  function sample(arr, x, y) {
    x = D6.clamp(x, 0, N - 1.001); y = D6.clamp(y, 0, N - 1.001);
    const i = x | 0, j = y | 0, fx = x - i, fy = y - j;
    const k = j * N + i;
    return arr[k] * (1 - fx) * (1 - fy) + arr[k + 1] * fx * (1 - fy) + arr[k + N] * (1 - fx) * fy + arr[k + N + 1] * fx * fy;
  }

  // 1 ステップ。spoon: {u,v,du,dv(単位円/秒), on}
  const TARGET_MID = D6.hex('#efb735'), TARGET_END = D6.hex('#f6dd98');
  Bt.step = function (dt, spoon) {
    dt = Math.min(dt, 1 / 30);
    let speed = 0;
    if (spoon && spoon.on) {
      speed = Math.hypot(spoon.du, spoon.dv);
      const ci = (spoon.u + 1) / 2 * N - 0.5, cj = (spoon.v + 1) / 2 * N - 0.5;
      const rr = 0.2 * N / 2;
      const vx = spoon.du * N / 2, vy = spoon.dv * N / 2;
      const i0 = Math.max(0, Math.floor(ci - rr)), i1 = Math.min(N - 1, Math.ceil(ci + rr));
      const j0 = Math.max(0, Math.floor(cj - rr)), j1 = Math.min(N - 1, Math.ceil(cj + rr));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * N + i;
        if (!IN[k]) continue;
        const d = Math.hypot(i - ci, j - cj) / rr;
        if (d > 1) continue;
        const w = (1 - d) * Math.min(1, dt * 14);
        VX[k] += (vx - VX[k]) * w; VY[k] += (vy - VY[k]) * w;
      }
    }
    Bt.stir = D6.damp(Bt.stir, speed, 4, dt);
    // 速度：なめらかに減衰・広がる
    const damp = Math.exp(-dt * 1.4);
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const k = j * N + i;
      if (!IN[k]) { VX[k] = 0; VY[k] = 0; continue; }
      const ax = (VX[k - 1] + VX[k + 1] + VX[k - N] + VX[k + N]) * 0.25;
      const ay = (VY[k - 1] + VY[k + 1] + VY[k - N] + VY[k + N]) * 0.25;
      VX[k] = (VX[k] * 0.7 + ax * 0.3) * damp; VY[k] = (VY[k] * 0.7 + ay * 0.3) * damp;
      // ふちでは外向きの成分を消す
      const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1;
      const rr = u * u + v * v;
      if (rr > 0.8) {
        const l = Math.sqrt(rr), nx = u / l, ny = v / l;
        const dn = VX[k] * nx + VY[k] * ny;
        if (dn > 0) { VX[k] -= dn * nx; VY[k] -= dn * ny; }
      }
    }
    // 色を流す（セミラグランジュ）
    let moving = false;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i;
      if (!IN[k]) continue;
      const vx = VX[k], vy = VY[k];
      if (Math.abs(vx) + Math.abs(vy) < 0.02) { R2[k] = R[k]; G2[k] = G[k]; B2[k] = B[k]; A2[k] = A[k]; F2[k] = F[k]; continue; }
      moving = true;
      let x = i - vx * dt, y = j - vy * dt;
      const sk = (Math.round(D6.clamp(y, 0, N - 1)) * N + Math.round(D6.clamp(x, 0, N - 1)));
      if (!IN[sk]) { x = i; y = j; }
      R2[k] = sample(R, x, y); G2[k] = sample(G, x, y); B2[k] = sample(B, x, y); A2[k] = sample(A, x, y); F2[k] = sample(F, x, y);
    }
    R.set(R2); G.set(G2); B.set(B2); A.set(A2); F.set(F2);
    // まぜたところは少しずつなじむ
    if (moving) {
      for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
        const k = j * N + i;
        if (!IN[k]) continue;
        const sp = Math.min(1, (Math.abs(VX[k]) + Math.abs(VY[k])) * 0.06);
        if (sp < 0.01) continue;
        const w = sp * dt * 3.5;
        let nr = 0, ng = 0, nb = 0, na = 0, nf = 0, n = 0;
        const nb4 = [k - 1, k + 1, k - N, k + N];
        for (const q of nb4) { if (!IN[q]) continue; nr += R[q]; ng += G[q]; nb += B[q]; na += A[q]; nf += F[q]; n++; }
        if (!n) continue;
        R[k] += (nr / n - R[k]) * w; G[k] += (ng / n - G[k]) * w; B[k] += (nb / n - B[k]) * w; A[k] += (na / n - A[k]) * w; F[k] += (nf / n - F[k]) * w;
        // 泡がたつ
        F[k] = Math.min(1, F[k] + sp * dt * (0.15 + Bt.prog * 0.7));
      }
    }
    // まぜた量
    Bt.prog = Math.min(1, Bt.prog + speed * dt / 46);
    // 全体が目標の色へ（まぜるほど黄色→ふんわり淡い黄色へ）
    const p = Bt.prog;
    const tgt = D6.mix(TARGET_MID, TARGET_END, D6.ss(0.55, 0.95, p));
    const pull = (D6.ss(0.04, 0.4, p) * 0.9 + (speed > 0.05 ? 0.12 : 0)) * dt * (0.4 + p);
    if (pull > 0) {
      for (let k = 0; k < N * N; k++) {
        if (!IN[k]) continue;
        R[k] += (tgt[0] - R[k]) * pull; G[k] += (tgt[1] - G[k]) * pull; B[k] += (tgt[2] - B[k]) * pull;
        A[k] += (1 - A[k]) * pull;
        F[k] += (p - F[k]) * pull * 0.5;
      }
    }
    Bt.dirty = true;
    // 泡のつぶ
    const rate = speed * (p < 0.5 ? 34 : 20 + 160 * p);
    let nnew = rate * dt;
    while (nnew > 0 && spoon && spoon.on) {
      if (Math.random() < nnew) {
        const a = Math.random() * 6.283, d = Math.random() * 0.22;
        const big = p < 0.5;
        Bt.bubbles.push({ u: spoon.u + Math.cos(a) * d * 1.6, v: spoon.v + Math.sin(a) * d * 1.6, r: big ? D6.mr(3, 8) : D6.mr(0.8, 2.4), life: 0, max: big ? D6.mr(1, 2.6) : D6.mr(2, 6) });
      }
      nnew -= 1;
    }
    for (const b of Bt.bubbles) {
      b.life += dt;
      const x = (b.u + 1) / 2 * N - 0.5, y = (b.v + 1) / 2 * N - 0.5;
      b.u += sample(VX, x, y) * dt * 2 / N; b.v += sample(VY, x, y) * dt * 2 / N;
      const rr = b.u * b.u + b.v * b.v;
      if (rr > 0.86) { const l = Math.sqrt(rr / 0.86); b.u /= l; b.v /= l; }
    }
    Bt.bubbles = Bt.bubbles.filter((b) => b.life < b.max);
    if (Bt.bubbles.length > 420) Bt.bubbles.splice(0, Bt.bubbles.length - 420);
  };

  Bt.upload = function () {
    if (!Bt.dirty) return;
    const d = img.data;
    for (let k = 0; k < N * N; k++) {
      const f = F[k] * 0.35;
      d[k * 4] = R[k] + (255 - R[k]) * f * 0.6;
      d[k * 4 + 1] = G[k] + (250 - G[k]) * f * 0.5;
      d[k * 4 + 2] = B[k] + (225 - B[k]) * f * 0.45;
      d[k * 4 + 3] = IN[k] ? A[k] * 255 : 0;
    }
    cv.g.putImageData(img, 0, 0);
    Bt.dirty = false;
  };

  // 表面 s={x,y,rx,ry} に描く
  Bt.draw = function (g, s, gloss = 1, t = 0) {
    Bt.upload();
    g.save();
    g.beginPath(); g.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, Math.PI * 2); g.clip();
    g.imageSmoothingEnabled = true;
    g.drawImage(cv.c, s.x - s.rx * 1.03, s.y - s.ry * 1.03, s.rx * 2.06, s.ry * 2.06);
    // 奥のかべとのさかい（影）
    const gr = g.createRadialGradient(s.x, s.y + s.ry * 0.3, s.rx * 0.5, s.x, s.y + s.ry * 0.2, s.rx * 1.05);
    gr.addColorStop(0, 'rgba(120,80,20,0)'); gr.addColorStop(1, 'rgba(120,80,20,0.22)');
    g.fillStyle = gr; g.fillRect(s.x - s.rx, s.y - s.ry, s.rx * 2, s.ry * 2);
    // 空のうつりこみ
    if (gloss > 0.01) {
      const gs = g.createRadialGradient(s.x - s.rx * 0.35, s.y - s.ry * 0.45, 0, s.x - s.rx * 0.35, s.y - s.ry * 0.45, s.rx * 0.45);
      gs.addColorStop(0, 'rgba(255,255,255,' + (0.5 * gloss).toFixed(3) + ')'); gs.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gs;
      g.beginPath(); g.ellipse(s.x - s.rx * 0.35, s.y - s.ry * 0.45, s.rx * 0.42, s.ry * 0.2, -0.05, 0, Math.PI * 2); g.fill();
    }
    // 泡のきめ（まぜるほど細かい泡がふえる）
    const fa = D6.ss(0.35, 1, Bt.prog);
    if (fa > 0.01) {
      if (!Bt.foamTex) Bt.makeFoam();
      Bt.foamRot = (Bt.foamRot || 0) + Bt.stir * 0.004;
      g.globalAlpha = fa * 0.75;
      const ox = Math.cos(Bt.foamRot) * 20, oy = Math.sin(Bt.foamRot) * 8;
      g.drawImage(Bt.foamTex, s.x - s.rx - 20 + ox, s.y - s.ry - 8 + oy, s.rx * 2 + 40, s.ry * 2 + 16);
      g.globalAlpha = 1;
    }
    // 泡
    for (const b of Bt.bubbles) {
      const x = s.x + b.u * s.rx, y = s.y + b.v * s.ry;
      const life = b.life / b.max;
      const rr = b.r * (life > 0.85 ? (1 - life) / 0.15 : 1) * (life < 0.1 ? life / 0.1 : 1);
      if (rr < 0.3) continue;
      g.fillStyle = 'rgba(255,252,235,0.55)';
      g.beginPath(); g.ellipse(x, y, rr, rr * 0.75, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(170,130,50,0.35)'; g.lineWidth = Math.max(0.5, rr * 0.18);
      g.beginPath(); g.ellipse(x, y, rr, rr * 0.75, 0, 0.3, Math.PI - 0.3); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.95)';
      g.beginPath(); g.arc(x - rr * 0.35, y - rr * 0.3, Math.max(0.4, rr * 0.28), 0, Math.PI * 2); g.fill();
    }
    g.restore();
  };
})();
