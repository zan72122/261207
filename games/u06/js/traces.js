'use strict';
// ---- 物の下にのこるあと と、その「再生」 ----
// 乾いた地面のパッチ（物の形）をつくる
function buildPatch(o) {
  const f = FP[o.kind], x = o.hx, y = o.hy;
  const bx = Math.floor(x - f.hw - 8), by = Math.floor(y - f.hd * K - 8), bw = Math.ceil(f.hw * 2 + 16), bh = Math.ceil(f.hd * K * 2 + 16);
  const cv = mkCanvas(bw * PR, bh * PR), c = cv.getContext('2d');
  c.setTransform(PR, 0, 0, PR, -bx * PR, -by * PR);
  const src = (cvs) => c.drawImage(cvs, bx * PR, (by - GY0) * PR, bw * PR, bh * PR, bx, by, bw, bh);
  const tr = TR[o.trace.type];
  c.save(); fpPath(c, o.kind, x, y); c.clip();
  src(Scene.cvDry);
  if (tr.before) tr.inner(c, o);
  // 雨がとおったところ（すきま・穴）はぬれている
  if (o.kind === 'crate') {
    const n = 5, gap = 8, sl = (150 - gap * 4) / n;
    for (let i = 0; i < 4; i++) {
      const d0 = -75 + i * (sl + gap) + sl;
      c.save(); c.beginPath(); c.rect(x - 100, y + d0 * K, 200, gap * K);
      if (o.trace.type === 'cat') { const S = o.trace.S; c.ellipse(S.x, S.y - 6, 34, 18, 0, 0, TAU); c.clip('evenodd'); } else c.clip();
      src(Scene.cvWet);
      c.restore();
    }
  }
  if (o.kind === 'mat') {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const hx = x - 115 + (i + 0.5) * 230 / 6, hy = y + (-80 + (j + 0.5) * 40) * K;
      c.save(); ell(c, hx, hy, 8.5, 8.5 * K); c.clip(); src(Scene.cvWet); c.restore();
      c.strokeStyle = 'rgba(110,90,72,0.2)'; c.lineWidth = 2; ell(c, hx, hy, 8.5, 8.5 * K); c.stroke();
    }
  }
  if (!tr.before) tr.inner(c, o);
  [[16, 0.08], [9, 0.12], [4, 0.2]].forEach(([lw, a]) => { c.lineWidth = lw; c.strokeStyle = 'rgba(118,98,80,' + a + ')'; fpPath(c, o.kind, x, y); c.stroke(); });
  c.restore();
  o.patch = { cv, x: bx, y: by, w: bw, h: bh };
}
function insideHome(o, px, py, m) { return fpInside(o.kind, px - o.hx, (py - o.hy) / K, m || 0); }
function blockedMud(px, py) {
  if (Scene.inPuddle(px, py)) return true;
  return OBJS.some(o => fpInside(o.kind, px - o.hx, (py - o.hy) / K, -6));
}
// 足あと列：点列に沿って左右交互に置く
function stepPrints(o, pts, from, to, step, side) {
  const out = []; let k = 0;
  for (let s = from; s <= to; s += step, k++) {
    const p = walkAt(pts, s), sd = (k % 2 ? 1 : -1) * side;
    const px = p.x + Math.cos(p.a + Math.PI / 2) * sd, py = p.y + Math.sin(p.a + Math.PI / 2) * sd * K;
    out.push({ x: px, y: py, a: p.a, s, inside: insideHome(o, px, py, 4) });
  }
  return out;
}
const TR = {};
// ===== ねこ =====
TR.cat = {
  build(o) {
    const D = CAT_SPOTS.reduce((b, s) => gdist(o.hx, o.hy, s.x, s.y) < gdist(o.hx, o.hy, b.x, b.y) ? s : b);
    const th = gang(o.hx, o.hy, D.x, D.y);
    const S = { x: o.hx - Math.cos(th) * 16, y: o.hy - Math.sin(th) * 16 * K + 6 };
    const mid = { x: (S.x + D.x) / 2, y: (S.y + D.y) / 2 }, nx = -Math.sin(th), ny = Math.cos(th) * K;
    const C = { x: mid.x + nx * 40, y: mid.y + ny * 40 };
    const pts = bezierWalk(S, C, { x: D.x, y: D.y }, 4);
    const len = pts[pts.length - 1].s;
    o.trace = { type: 'cat', S, D, pts, len, prints: stepPrints(o, pts, 30, len - 34, 17, 4.5) };
  },
  inner(c, o) {
    const S = o.trace.S;
    c.save(); c.translate(S.x, S.y - 6); c.scale(1, K);
    const g = c.createRadialGradient(0, 0, 4, 0, 0, 34);
    g.addColorStop(0, 'rgba(150,120,88,0.3)'); g.addColorStop(0.8, 'rgba(150,120,88,0.18)'); g.addColorStop(1, 'rgba(150,120,88,0)');
    c.fillStyle = g; ell(c, 0, 0, 36, 28); c.fill();
    const R = seeded(o.hx | 0);
    c.lineWidth = 0.7; c.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const a = R() * TAU, r = R() * 26, l = 3 + R() * 3, d = R() * 3;
      c.strokeStyle = R() < 0.6 ? 'rgba(225,140,70,0.85)' : 'rgba(250,240,225,0.9)';
      c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * r + Math.cos(d) * l, Math.sin(a) * r + Math.sin(d) * l); c.stroke();
    }
    c.restore();
    o.trace.prints.forEach(p => { if (p.inside) printCat(c, p.x, p.y, p.a, false); });
  },
  mud(c, o) { o.trace.prints.forEach(p => { if (!p.inside && !blockedMud(p.x, p.y)) printCat(c, p.x, p.y, p.a, true); }); },
  focus(o) { const t = o.trace; return { x: (t.S.x + t.D.x) / 2, y: (t.S.y + t.D.y) / 2 - 20, r: gdist(t.S.x, t.S.y, t.D.x, t.D.y) * 0.5 + 120 }; },
  start(r) { const t = r.o.trace; r.walkDur = (t.len - 12) / 85; r.tA = 3.2 + r.walkDur; r.dur = r.tA + 1.9; r.lit = -1; },
  update(r) {
    const t = r.t, tr = r.o.trace;
    if (r.ev(0.25)) Snd.purr(2.2);
    if (t > 3.2 && t < r.tA) {
      const s = (t - 3.2) * 85;
      while (r.lit + 1 < tr.prints.length && tr.prints[r.lit + 1].s <= s) { r.lit++; Snd.step(); }
    }
    if (r.ev(r.tA + 0.1)) spawnResident('cat', tr.D);
    if (r.ev(r.tA + 0.45)) Snd.meow();
  },
  draw(c, r) {
    const t = r.t, tr = r.o.trace, S = tr.S;
    const fadeOut = 1 - clamp((t - r.tA) / 0.7, 0, 1);
    tr.prints.forEach((p, i) => { if (i <= r.lit) { const gl = fadeOut * 0.9; printCat(c, p.x, p.y, p.a, !p.inside, gl); } });
    const fin = clamp(t / 0.6, 0, 1);
    const dirS = tr.D.x > S.x ? 1 : -1;
    if (t < 2.9) {
      const a = fin * (1 - clamp((t - 2.4) / 0.5, 0, 1));
      ghost(c, S.x, S.y - 12, 60, a, () => drawCat(c, S.x, S.y, dirS, 'curl', t * 2.2, 0, 1.05));
    }
    if (t > 2.4 && t < 3.3) {
      const a = clamp((t - 2.4) / 0.5, 0, 1) * (1 - clamp((t - 3.1) / 0.2, 0, 1));
      ghost(c, S.x, S.y - 30, 60, a, () => drawCat(c, S.x, S.y, dirS, 'sit', t * 2, 1, 1.05));
    }
    if (t >= 3.1 && fadeOut > 0) {
      const s = clamp((t - 3.2) * 85, 0, tr.len - 12), p = walkAt(tr.pts, s);
      const d = Math.cos(p.a) >= 0 ? 1 : -1;
      const a = clamp((t - 3.1) / 0.2, 0, 1) * fadeOut;
      ghost(c, p.x, p.y - 28, 62, a, () => drawCat(c, p.x, p.y, d, 'walk', s * 0.22, 1, 1.05));
    }
  }
};
// ===== すずめ =====
TR.sparrow = {
  build(o) {
    const R = Math.random, f = FP[o.kind];
    const birds = [];
    for (let b = 0; b < 2; b++) {
      let lx = (R() - 0.5) * f.hw * 0.6, ly = (R() - 0.5) * f.hd * 0.6 + (b ? 18 : -18);
      const hops = [{ x: o.hx + lx, y: o.hy + ly * K, a: 0 }];
      for (let k = 0; k < 6; k++) {
        let ok = false;
        for (let tries = 0; tries < 14 && !ok; tries++) {
          const a = R() * TAU, d = 20 + R() * 9, nx = lx + Math.cos(a) * d, ny = ly + Math.sin(a) * d;
          if (fpInside(o.kind, nx, ny, 16)) { lx = nx; ly = ny; hops.push({ x: o.hx + lx, y: o.hy + ly * K, a }); ok = true; }
        }
        if (!ok) hops.push({ x: o.hx + lx, y: o.hy + ly * K, a: hops[hops.length - 1].a });
      }
      hops[0].a = hops[1].a;
      birds.push(hops);
    }
    const extras = [];
    for (let i = 0; i < 4; i++) extras.push({ x: o.hx + (R() - 0.5) * f.hw, y: o.hy + (R() - 0.5) * f.hd * K, a: R() * 3 });
    o.trace = { type: 'sparrow', birds, extras, feather: { x: o.hx + (R() - 0.5) * f.hw * 0.8, y: o.hy + (R() - 0.5) * f.hd * K * 0.7, a: R() * 3 } };
  },
  pairs(h) { const px = Math.cos(h.a + Math.PI / 2) * 3.5, py = Math.sin(h.a + Math.PI / 2) * 3.5 * K; return [[h.x + px, h.y + py], [h.x - px, h.y - py]]; },
  inner(c, o) {
    const t = o.trace;
    t.birds.forEach(hops => hops.forEach(h => this.pairs(h).forEach(([x, y]) => printBird(c, x, y, h.a, false))));
    t.extras.forEach(e => { c.fillStyle = 'rgba(205,178,120,0.95)'; ell(c, e.x, e.y, 2.6, 1.2, e.a); c.fill(); c.strokeStyle = 'rgba(120,90,50,0.6)'; c.lineWidth = 0.5; c.stroke(); });
    const fe = t.feather;
    c.save(); c.translate(fe.x, fe.y); c.rotate(fe.a); c.scale(1, 0.7);
    c.fillStyle = 'rgba(165,130,95,0.85)'; c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -6, 9, -1); c.quadraticCurveTo(0, 4, -9, 0); c.fill();
    c.strokeStyle = 'rgba(240,230,215,0.9)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-11, 0.5); c.quadraticCurveTo(0, -1, 9, -1); c.stroke();
    c.restore();
  },
  focus(o) { return { x: (o.hx + 930) / 2, y: (o.hy + 300) / 2, r: gdist(o.hx, o.hy, 930, 300) * 0.5 + 150 }; },
  hopT(i, k) { return 0.5 + i * 0.3 + k * 0.72; },
  start(r) { r.tFly = this.hopT(1, 6) + 0.5; r.dur = r.tFly + 2.7; },
  bird(r, i) {
    const t = r.t, hops = r.o.trace.birds[i];
    if (t < r.tFly + i * 0.15) {
      let k = 0; while (k < 6 && t >= this.hopT(i, k + 1)) k++;
      const t0 = this.hopT(i, k + 1), u = clamp((t - t0 + 0.26) / 0.26, 0, 1);
      if (k < 6 && u > 0 && u < 1) {
        const a = hops[k], b = hops[k + 1];
        return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - Math.sin(Math.PI * u) * 9, dir: b.x >= a.x ? 1 : -1, peck: 0, fly: false, k };
      }
      const h = hops[k], nb = hops[Math.min(6, k + 1)], ph = t - this.hopT(i, k);
      const peck = (k % 2 === i % 2) ? clamp(Math.sin(clamp((ph - 0.05) / 0.35, 0, 1) * Math.PI) * 1.2, 0, 1) : 0;
      return { x: h.x, y: h.y, dir: nb.x >= h.x ? 1 : -1, peck, fly: false, k };
    }
    const u = clamp((t - r.tFly - i * 0.15) / 1.4, 0, 1), a = hops[6], d = BENCH_SPOTS[i];
    const cx = (a.x + d.x) / 2, cy = Math.min(a.y, d.y) - 120, v = easeOut(u), w = 1 - v;
    return { x: w * w * a.x + 2 * w * v * cx + v * v * d.x, y: w * w * a.y + 2 * w * v * cy + v * v * d.y, dir: d.x >= a.x ? 1 : -1, peck: 0, fly: u < 0.97, wing: t * 26, u, k: 6 };
  },
  update(r) {
    [[1, 0], [3, 1], [5, 0]].forEach(([k, i]) => { if (r.ev(this.hopT(i, k) + 0.1)) Snd.chirp(2); });
    for (let i = 0; i < 2; i++) for (let k = 1; k <= 6; k++) if (r.ev(this.hopT(i, k), 'h' + i + k)) Snd.step();
    if (r.ev(r.tFly)) Snd.whoosh();
    if (r.ev(r.tFly + 1.4)) spawnResident('sparrow');
    if (r.ev(r.tFly + 1.6)) Snd.chirp(3);
  },
  draw(c, r) {
    const t = r.t, tr = r.o.trace;
    const fade = 1 - clamp((t - r.tFly - 1.2) / 0.5, 0, 1);
    tr.birds.forEach((hops, i) => {
      const b = this.bird(r, i);
      for (let k = 0; k <= Math.min(b.k, 6); k++) { if (t >= this.hopT(i, k) || k === 0) this.pairs(hops[k]).forEach(([x, y]) => printBird(c, x, y, hops[k].a, false, 0.9 * fade)); }
      const a = clamp(t / 0.5, 0, 1) * fade;
      ghost(c, b.x, b.y - 14, 42, a, () => drawSparrow(c, b.x, b.y, b.dir, b.peck, b.fly, b.wing || 0, 1.6));
    });
  }
};
// ===== かえる =====
TR.frog = {
  build(o) {
    let best = null;
    PUDDLES.forEach(p => {
      const a = Math.atan2((o.hy - p.y) / p.ry, (o.hx - p.x) / p.rx);
      const ex = p.x + Math.cos(a) * (p.rx * 1.08 + 12), ey = p.y + Math.sin(a) * (p.ry * 1.08 + 10);
      const d = gdist(o.hx, o.hy, ex, ey);
      if (!best || d < best.d) best = { x: ex, y: ey, d, p };
    });
    const th = gang(o.hx, o.hy, best.x, best.y);
    const S = { x: o.hx - Math.cos(th) * 14, y: o.hy - Math.sin(th) * 14 * K + 4 };
    const len = gdist(S.x, S.y, best.x, best.y), n = Math.max(2, Math.round(len / 58));
    const lands = [];
    for (let k = 1; k <= n; k++) { const x = lerp(S.x, best.x, k / n), y = lerp(S.y, best.y, k / n); lands.push({ x, y, a: th, inside: insideHome(o, x, y, 6) }); }
    o.trace = { type: 'frog', S, D: { x: best.x, y: best.y }, th, lands, dir: best.x >= S.x ? 1 : -1 };
  },
  inner(c, o) {
    const t = o.trace, S = t.S;
    c.save(); c.translate(S.x, S.y - 3); c.scale(1, K); c.rotate(t.th);
    c.fillStyle = 'rgba(112,90,70,0.32)';
    ell(c, 0, 0, 15, 11); c.fill(); ell(c, 12, 0, 8, 7); c.fill();
    [-1, 1].forEach(s => { ell(c, -8, s * 12, 9, 4, s * 0.5); c.fill(); ell(c, 8, s * 9, 4, 2.4, s * 0.3); c.fill(); });
    c.fillStyle = 'rgba(112,90,70,0.18)'; ell(c, 0, 0, 22, 17); c.fill();
    c.restore();
    t.lands.forEach(l => { if (l.inside) printFrog(c, l.x, l.y, l.a, false); });
  },
  mud(c, o) { o.trace.lands.forEach((l, i) => { if (!l.inside && i < o.trace.lands.length - 1 && !blockedMud(l.x, l.y)) printFrog(c, l.x, l.y, l.a, true); }); },
  focus(o) { const t = o.trace; return { x: (t.S.x + t.D.x) / 2, y: (t.S.y + t.D.y) / 2, r: gdist(t.S.x, t.S.y, t.D.x, t.D.y) * 0.5 + 120 }; },
  start(r) { r.n = r.o.trace.lands.length; r.tA = 3.0 + r.n * 0.68; r.dur = r.tA + 1.9; },
  update(r) {
    if (r.ev(0.7)) Snd.kero(3);
    if (r.ev(1.9)) Snd.kero(2);
    for (let k = 0; k < r.n; k++) if (r.ev(3.0 + k * 0.68 + 0.45, 'l' + k)) { Snd.step(); }
    if (r.ev(r.tA)) spawnResident('frog', r.o.trace.D, r.o.trace.dir);
    if (r.ev(r.tA + 0.5)) Snd.kero(2);
  },
  pos(r) {
    const t = r.t, tr = r.o.trace;
    if (t < 3.0) return { x: tr.S.x, y: tr.S.y, hop: 0, puff: (t > 0.7 && t < 1.35) || (t > 1.9 && t < 2.35) ? Math.abs(Math.sin((t - 0.7) * Math.PI / 0.2)) : 0 };
    const k = Math.min(r.n - 1, Math.floor((t - 3.0) / 0.68)), u = clamp((t - 3.0 - k * 0.68) / 0.45, 0, 1);
    const a = k === 0 ? tr.S : tr.lands[k - 1], b = tr.lands[k];
    return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - Math.sin(Math.PI * u) * 24, hop: u < 1 ? u : 0, puff: 0 };
  },
  draw(c, r) {
    const t = r.t, tr = r.o.trace, fade = 1 - clamp((t - r.tA) / 0.6, 0, 1);
    tr.lands.forEach((l, k) => { if (t > 3.0 + k * 0.68 + 0.45 && k < tr.lands.length - 1) printFrog(c, l.x, l.y, l.a, !l.inside, 0.9 * fade); });
    const p = this.pos(r), a = clamp(t / 0.5, 0, 1) * fade;
    ghost(c, p.x, p.y - 14, 50, a, () => drawFrog(c, p.x, p.y, tr.dir, p.puff, p.hop, 1.75));
  }
};
// ===== かたつむり =====
TR.snail = {
  build(o) {
    const R = Math.random, f = FP[o.kind];
    const side = R() < 0.5 ? 1 : -1;
    const al = side > 0 ? rnd(0.45, 1.1) : Math.PI - rnd(0.45, 1.1);
    const ed = fpEdge(o.kind, al) - 2;
    const E = { x: o.hx + Math.cos(al) * ed, y: o.hy + Math.sin(al) * ed * K };
    let lx = rnd(-0.35, 0.35) * f.hw, ly = rnd(-0.35, 0.35) * f.hd, hd = rnd(0, TAU), turn = 0;
    const raw = [];
    for (let i = 0; i < 62; i++) {
      turn = clamp(turn + rnd(-0.12, 0.12), -0.2, 0.2); hd += turn;
      let nx = lx + Math.cos(hd) * 6, ny = ly + Math.sin(hd) * 6;
      if (!fpInside(o.kind, nx, ny, 20)) { hd = Math.atan2(-ly, -lx) + rnd(-0.6, 0.6); turn = 0; nx = lx + Math.cos(hd) * 6; ny = ly + Math.sin(hd) * 6; }
      lx = nx; ly = ny; raw.push({ x: o.hx + lx, y: o.hy + ly * K });
    }
    const last = raw[raw.length - 1], mid = { x: o.hx + Math.cos(al) * ed * 0.7, y: o.hy + Math.sin(al) * ed * 0.7 * K };
    catmull([last, { x: (last.x + mid.x) / 2 + rnd(-10, 10), y: (last.y + mid.y) / 2 }, mid, E], 10).slice(1).forEach(p => raw.push(p));
    const sm = raw.map((p, i) => { if (i < 3 || i > raw.length - 4) return p; let x = 0, y = 0; for (let k = -3; k <= 3; k++) { x += raw[i + k].x; y += raw[i + k].y; } return { x: x / 7, y: y / 7 }; });
    const pts = resample(sm, 3);
    const dirS = Math.cos(al) >= 0 ? 1 : -1;
    let at;
    if (o.kind === 'bucket') at = { dx: Math.cos(al) * 60, dy: Math.sin(al) * 60 * K - 36, rot: -dirS * 1.15, dir: dirS };
    else if (o.kind === 'crate') at = { dx: clamp(Math.cos(al) * 100, -66, 66), dy: 75 * K - 44, rot: -dirS * 1.05, dir: dirS };
    else if (o.kind === 'umbrella') at = { dx: Math.cos(al) * 84, dy: Math.sin(al) * 84 * K - 26, rot: -dirS * 0.55, dir: dirS };
    else at = { dx: Math.cos(al) * 80, dy: Math.sin(al) * 50 * K - 8, rot: 0, dir: dirS };
    at.ext = 0.35;
    o.snail = at;
    o.trace = { type: 'snail', pts, len: pts[pts.length - 1].s, E };
  },
  trail(c, pts, upto, glow) {
    const path = () => { c.beginPath(); let first = true; for (const p of pts) { if (p.s > upto) break; if (first) { c.moveTo(p.x, p.y); first = false; } else c.lineTo(p.x, p.y); } };
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (glow) { path(); c.strokeStyle = 'rgba(255,252,225,' + (0.55 * glow) + ')'; c.lineWidth = 12; c.stroke(); }
    path(); c.strokeStyle = 'rgba(196,208,222,0.34)'; c.lineWidth = 5; c.stroke();
    path(); c.strokeStyle = 'rgba(232,240,250,0.45)'; c.lineWidth = 2.2; c.stroke();
    c.save(); c.translate(-0.5, -0.7); path(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.8; c.stroke(); c.restore();
  },
  inner(c, o) { this.trail(c, o.trace.pts, 1e9, 0); },
  focus(o) { return { x: (o.hx + o.x) / 2, y: (o.hy + o.y) / 2 - 20, r: gdist(o.hx, o.hy, o.x, o.y) * 0.5 + 140 }; },
  start(r) { r.dur = 7.4; },
  update(r) {
    for (let i = 0; i < 10; i++) if (r.ev(0.4 + i * 0.5, 's' + i)) Snd.sparkle(i);
    if (r.ev(5.4)) { Snd.poyon(); const o = r.o, s = o.snail; burst(o.x + s.dx, o.y + s.dy - o.lift - 10, 10); }
    const s = r.o.snail; if (s && r.t > 5.4) s.ext = lerp(0.35, 1, ease((r.t - 5.4) / 1.4));
  },
  draw(c, r) {
    const t = r.t, tr = r.o.trace, u = clamp((t - 0.4) / 4.8, 0, 1), sp = tr.len * u;
    const fade = 1 - clamp((t - 5.4) / 1.2, 0, 1);
    c.save(); fpPath(c, r.o.kind, r.o.hx, r.o.hy); c.clip();
    this.trail(c, tr.pts, sp, fade);
    c.restore();
    const p = walkAt(tr.pts, sp), d = Math.cos(p.a) >= 0 ? 1 : -1;
    const a = clamp(t / 0.5, 0, 1) * (1 - clamp((t - 5.2) / 0.5, 0, 1));
    ghost(c, p.x, p.y - 12, 40, a, () => drawSnail(c, p.x, p.y, d, 0.8, 0, 1.6));
  }
};
// ===== チョークの絵 =====
function circlePts(cx, cy, r, n, a0, a1) { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0 == null ? 0 : a0, a1 == null ? TAU : a1, i / n); o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
const DRAWINGS = [
  () => {
    const s = [], cx = -38, cy = -6;
    s.push({ col: '#f8d84c', w: 5, p: circlePts(cx, cy, 30, 28) });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.3; s.push({ col: '#f6a944', w: 4.5, p: [[cx + Math.cos(a) * 39, cy + Math.sin(a) * 39], [cx + Math.cos(a) * 54, cy + Math.sin(a) * 54]] }); }
    s.push({ col: '#ee8572', w: 4, p: [[cx - 11, cy - 10], [cx - 10, cy - 3]] });
    s.push({ col: '#ee8572', w: 4, p: [[cx + 10, cy - 10], [cx + 11, cy - 3]] });
    s.push({ col: '#ee8572', w: 4, p: circlePts(cx, cy + 2, 15, 10, 0.4, Math.PI - 0.4) });
    s.push({ col: '#8fd17a', w: 4.5, p: [[62, 62], [60, 30], [58, 8]] });
    s.push({ col: '#8fd17a', w: 4, p: [[60, 44], [76, 34], [64, 50]] });
    s.push({ col: '#f59ac0', w: 4.5, p: circlePts(58, -4, 9, 12) });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; s.push({ col: '#f59ac0', w: 4, p: circlePts(58 + Math.cos(a) * 16, -4 + Math.sin(a) * 16, 7, 10) }); }
    return s;
  },
  () => {
    const s = [], cx = -30;
    s.push({ col: '#8fd17a', w: 5, p: [[cx, 66], [cx + 2, 30], [cx, 4]] });
    s.push({ col: '#8fd17a', w: 4.5, p: [[cx + 1, 50], [cx - 24, 30], [cx - 6, 44], [cx + 1, 50]] });
    s.push({ col: '#8fd17a', w: 4.5, p: [[cx + 2, 40], [cx + 26, 22], [cx + 10, 38], [cx + 2, 40]] });
    s.push({ col: '#f47aa4', w: 5, p: [[cx - 22, -36], [cx - 20, -2], [cx, 6], [cx + 20, -2], [cx + 22, -36], [cx + 11, -20], [cx, -40], [cx - 11, -20], [cx - 22, -36]] });
    s.push({ col: '#f8d84c', w: 4.5, p: circlePts(62, -38, 16, 18) });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; s.push({ col: '#f6a944', w: 4, p: [[62 + Math.cos(a) * 22, -38 + Math.sin(a) * 22], [62 + Math.cos(a) * 31, -38 + Math.sin(a) * 31]] }); }
    s.push({ col: '#8cc8f2', w: 4.5, p: [[40, 30], [52, 22], [64, 30], [76, 22], [88, 30]] });
    return s;
  }
];
function strokeLen(st) { let L = 0; for (let i = 1; i < st.p.length; i++) L += Math.hypot(st.p[i][0] - st.p[i - 1][0], st.p[i][1] - st.p[i - 1][1]); return L; }
function chalkStroke(c, st, upto, bright) {
  c.beginPath(); let L = 0, tip = null;
  c.moveTo(st.p[0][0], st.p[0][1]); tip = st.p[0];
  for (let i = 1; i < st.p.length; i++) {
    const a = st.p[i - 1], b = st.p[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L + d >= upto) { const f = (upto - L) / d; tip = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; c.lineTo(tip[0], tip[1]); return tip; }
    L += d; c.lineTo(b[0], b[1]); tip = b;
  }
  return tip;
}
TR.chalk = {
  before: true,
  build(o) {
    const strokes = DRAWINGS[CYCLE % 2]();
    strokes.forEach(st => st.L = strokeLen(st));
    o.trace = { type: 'chalk', strokes, total: strokes.reduce((a, s) => a + s.L, 0), stub: { lx: 84, ly: 54, roll: 0, col: CYCLE % 2 ? '#f6a0c4' : '#f8d84c' } };
  },
  paint(c, o, upto, bright) {
    c.save(); c.translate(o.hx, o.hy); c.scale(1.12, K * 1.12);
    c.lineCap = 'round'; c.lineJoin = 'round';
    let left = upto, tip = null;
    for (const st of o.trace.strokes) {
      if (left <= 0) break;
      const t = chalkStroke(c, st, Math.min(left, st.L));
      if (bright) { c.strokeStyle = 'rgba(255,255,240,' + (0.55 * bright) + ')'; c.lineWidth = st.w * 1.7 + 7; c.stroke(); }
      c.strokeStyle = st.col; c.globalAlpha = 0.92; c.lineWidth = st.w * 1.7; c.stroke();
      c.globalAlpha = 0.4; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = st.w * 0.6; c.setLineDash([1.5, 3.5]); c.stroke(); c.setLineDash([]);
      c.globalAlpha = 1;
      if (left < st.L) tip = t;
      left -= st.L;
    }
    c.restore();
    return tip ? { x: o.hx + tip[0] * 1.12, y: o.hy + tip[1] * K * 1.12 } : null;
  },
  inner(c, o) { this.paint(c, o, 1e9, 0); },
  extra(c, o) { const s = o.trace.stub; chalkStub(c, o.hx + s.lx + s.roll, o.hy + s.ly * K, 0.35 + s.roll * 0.4, s.col); },
  focus(o) { return { x: o.hx, y: o.hy - 10, r: 260 }; },
  start(r) { r.te = 0.5 + r.o.trace.total / 230; r.dur = r.te + 2.6; r.nx = 0.5; },
  update(r) {
    const t = r.t;
    if (t > 0.5 && t < r.te && t >= r.nx) { Snd.scratch(); r.nx = t + rnd(0.1, 0.16); }
    if (r.ev(r.te + 0.5)) Snd.roll();
    const s = r.o.trace.stub, u = t - r.te - 0.5;
    s.roll = u > 0 && u < 1.6 ? Math.sin(u * 9) * 7 * (1 - u / 1.6) : 0;
  },
  draw(c, r) {
    const t = r.t, o = r.o;
    const up = clamp((t - 0.5) * 230, 0, o.trace.total), fade = 1 - clamp((t - r.te - 0.4) / 1.0, 0, 1);
    if (fade <= 0) return;
    c.save(); c.globalAlpha = fade;
    const tip = this.paint(c, o, up, 1);
    c.restore();
    if (tip && t < r.te) {
      ghost(c, tip.x, tip.y - 8, 30, fade, () => {
        c.save(); c.translate(tip.x, tip.y); c.rotate(-0.9);
        c.fillStyle = o.trace.stub.col; c.fillRect(-2, -4, 30, 8);
        c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-2, -4, 30, 2.5);
        c.restore();
      });
    }
  }
};
function burst(x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(30, 80); SPARK.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0, life: rnd(0.6, 1.0) }); } }
