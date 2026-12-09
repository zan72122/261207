'use strict';
// ボール：見た目（ころがる回転）と、部屋から部屋への移動
const BALL = (() => {
  const { DIR, OPP, DOORPT } = U;
  const MAP_B = { N: 'E', E: 'N', S: 'W', W: 'S' };   // ＼ の家具
  const MAP_F = { N: 'W', W: 'N', S: 'E', E: 'S' };   // ／ の家具
  const R = K.TURN;
  const V0 = 0.62;
  let W = null; // world インターフェース
  const b = {
    mode: 'rest', room: null, inSide: 'W', outSide: 'E', endKind: 'closed', s: 0, path: null,
    speed: 0, wx: 0, wy: 0, px: 0, py: 0, M: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    z: 0, scale: 1, alpha: 1, timer: 0, visited: new Set(), trail: [], bounces: 0,
    g: null, arcHit: false, hidden: false,
  };
  // ---- 部屋の中の道 ----
  const cache = {};
  function buildPath(inSide, outSide, endKind, room) {
    const key = inSide + outSide + endKind + (room ? room.def.id : '');
    if (cache[key]) return cache[key];
    const pts = [];
    const [ix, iy] = DOORPT[inSide];
    const di = DIR[inSide], dout = DIR[outSide];
    const straight = OPP[inSide] === outSide;
    pts.push([ix, iy]);
    let arcS0 = -1, arcS1 = -1;
    if (straight) {
      pts.push([0.5, 0.5]);
    } else {
      const ax = 0.5 + di[0] * R, ay = 0.5 + di[1] * R;
      const kx = 0.5 + (di[0] + dout[0]) * R, ky = 0.5 + (di[1] + dout[1]) * R;
      const bx = 0.5 + dout[0] * R, by = 0.5 + dout[1] * R;
      pts.push([ax, ay]);
      let a0 = Math.atan2(ay - ky, ax - kx), a1 = Math.atan2(by - ky, bx - kx);
      let da = a1 - a0; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      const n = 18;
      for (let i = 1; i <= n; i++) { const a = a0 + (da * i) / n; pts.push([kx + Math.cos(a) * R, ky + Math.sin(a) * R]); }
    }
    // 終点
    let ex, ey;
    const [ox, oy] = DOORPT[outSide];
    if (endKind === 'open') { ex = ox; ey = oy; }
    else if (endKind === 'closed') { const d = K.WALL + K.BR + 0.002; ex = ox - dout[0] * d; ey = oy - dout[1] * d; }
    else if (endKind === 'box') { ex = 0.5; ey = room.def.toybox.y + 0.097; }
    else { ex = room.def.home.x; ey = room.def.home.y; }
    pts.push([ex, ey]);
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    if (!straight) { arcS0 = cum[1]; arcS1 = cum[pts.length - 2]; }
    const p = { pts, cum, L: cum[cum.length - 1], sDec: 0.5 - R, straight, arcMid: (arcS0 + arcS1) / 2, inSide, outSide, endKind };
    cache[key] = p;
    return p;
  }
  function at(p, s) {
    s = U.clamp(s, 0, p.L);
    let i = 1;
    while (i < p.cum.length - 1 && p.cum[i] < s) i++;
    const s0 = p.cum[i - 1], s1 = p.cum[i];
    const t = s1 > s0 ? (s - s0) / (s1 - s0) : 0;
    const a = p.pts[i - 1], c = p.pts[i];
    return [U.lerp(a[0], c[0], t), U.lerp(a[1], c[1], t)];
  }
  function decide(room, inSide) {
    const st = room.centerState();
    if (!st) return OPP[inSide];
    return st === 'B' ? MAP_B[inSide] : MAP_F[inSide];
  }
  function endKindFor(room, outSide) {
    if (room.def.id === 'living') {
      if (outSide === 'N') return 'box';
      if (outSide === 'W') return 'home';
    }
    return W.neighbor(room, outSide) ? 'open' : 'closed';
  }
  function refreshPath(force) {
    const r = b.room;
    let out = b.outSide;
    if (b.s < b.path.sDec || force) out = decide(r, b.inSide);
    const ek = endKindFor(r, out);
    if (force || out !== b.outSide || ek !== b.endKind) {
      b.outSide = out; b.endKind = ek;
      b.path = buildPath(b.inSide, out, ek, r);
    }
  }
  function enterRoom(room, inSide, s) {
    b.room = room; b.inSide = inSide; b.s = s; b.arcHit = false;
    b.outSide = decide(room, inSide);
    b.endKind = endKindFor(room, b.outSide);
    b.path = buildPath(inSide, b.outSide, b.endKind, room);
  }
  // ---- 回転 ----
  function rotate(dx, dy) {
    const d = Math.hypot(dx, dy);
    if (d < 1e-7) return;
    const ang = d / K.BR;
    const ax = -dy / d, ay = dx / d; // 回転軸（床の面内）
    const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
    const Rm = [t * ax * ax + c, t * ax * ay, s * ay, t * ax * ay, t * ay * ay + c, -s * ax, -s * ay, s * ax, c];
    const M = b.M, o = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = Rm[i * 3] * M[j] + Rm[i * 3 + 1] * M[3 + j] + Rm[i * 3 + 2] * M[6 + j];
    // 正規直交化（誤差の蓄積をふせぐ）
    const n0 = Math.hypot(o[0], o[3], o[6]); o[0] /= n0; o[3] /= n0; o[6] /= n0;
    b.M = o;
  }
  function setWorldPos() {
    let x, y;
    if (b.mode === 'gutter') { const t = b.g.s / b.g.L; x = U.lerp(b.g.x0, b.g.x1, t); y = U.lerp(b.g.y0, b.g.y1, t); }
    else { const p = at(b.path, b.s); const o = W.origin(b.room); x = o.x + p[0]; y = o.y + p[1]; }
    b.wx = x; b.wy = y;
  }
  function launch() {
    if (b.mode !== 'rest') return false;
    const living = W.living();
    enterRoom(living, 'W', living.def.home.x);
    b.mode = 'roll'; b.speed = V0; b.bounces = 0; b.visited = new Set(); b.trail = [];
    return true;
  }
  function placeHome() {
    const living = W.living();
    enterRoom(living, 'W', living.def.home.x);
    b.outSide = 'W'; b.endKind = 'home'; b.path = buildPath('E', 'W', 'home', living);
    b.inSide = 'E'; b.s = b.path.L;
    b.mode = 'rest'; b.speed = 0; b.z = 0; b.scale = 1; b.alpha = 1;
    setWorldPos(); b.px = b.wx; b.py = b.wy;
  }
  function update(dt) {
    b.timer += dt;
    if (b.mode === 'roll' || b.mode === 'gutter') {
      // 持っている部屋が外されたら、ねこのところへもどる
      if (b.mode === 'roll' && !W.isPlaced(b.room)) { poof(); return; }
      let step = b.speed * dt;
      while (step > 0) {
        if (b.mode === 'gutter') {
          const rem = b.g.L - b.g.s;
          if (step < rem) { b.g.s += step; step = 0; break; }
          step -= rem;
          const nb = W.neighbor(b.g.from, b.g.side);
          if (nb === b.g.to) {
            enterRoom(nb, OPP[b.g.side], 0); b.mode = 'roll';
            if (nb.def.id !== 'living') b.visited.add(nb.def.id);
            W.event('enter', nb);
          } else { // つながりが切れた：もどる
            enterRoom(b.g.from, b.g.side, 0); b.mode = 'roll'; b.speed *= 0.8;
          }
          continue;
        }
        refreshPath(false);
        const p = b.path;
        if (!p.straight && !b.arcHit && b.s + step >= p.arcMid) {
          b.arcHit = true; W.event('deflect', { room: b.room, type: b.room.centerState() });
        }
        const rem = p.L - b.s;
        if (step < rem) { b.s += step; step = 0; break; }
        b.s = p.L; step -= rem;
        if (p.endKind === 'open') {
          const nb = W.neighbor(b.room, p.outSide);
          const o1 = W.origin(b.room), o2 = W.origin(nb);
          const [ax, ay] = DOORPT[p.outSide], [bx, by] = DOORPT[OPP[p.outSide]];
          b.g = { from: b.room, to: nb, side: p.outSide, x0: o1.x + ax, y0: o1.y + ay, x1: o2.x + bx, y1: o2.y + by, s: 0 };
          b.g.L = Math.hypot(b.g.x1 - b.g.x0, b.g.y1 - b.g.y0);
          b.mode = 'gutter';
        } else if (p.endKind === 'closed') {
          W.event('bounce', { room: b.room, side: p.outSide, speed: b.speed / V0 });
          if (b.mode === 'poof') { step = 0; break; }
          b.bounces++;
          b.speed *= 0.74;
          enterRoom(b.room, p.outSide, K.WALL + K.BR + 0.002);
          if (b.speed < V0 * 0.2 || b.bounces >= 3) { b.mode = 'stuck'; b.timer = 0; step = 0; }
        } else if (p.endKind === 'box') {
          b.mode = 'drop'; b.timer = 0; step = 0; W.event('box', { visited: new Set(b.visited) });
        } else {
          b.mode = 'rest'; b.timer = 0; b.speed = 0; step = 0; W.event('home');
        }
      }
      setWorldPos();
      if (b.trail.length === 0 || Math.hypot(b.wx - b.trail[b.trail.length - 1][0], b.wy - b.trail[b.trail.length - 1][1]) > 0.02) b.trail.push([b.wx, b.wy]);
      if (b.trail.length > 2000) b.trail.shift();
    } else if (b.mode === 'drop') {
      const t = U.clamp(b.timer / 0.42, 0, 1);
      const o = W.origin(W.living()), tb = W.living().def.toybox;
      b.wx = o.x + 0.5; b.wy = o.y + U.lerp(tb.y + 0.097, tb.y + 0.005, U.easeOut(t));
      b.z = Math.sin(t * Math.PI) * 0.02; b.scale = U.lerp(1, 0.8, t);
      if (t >= 1) { b.mode = 'inbox'; b.timer = 0; }
    } else if (b.mode === 'pop') {
      const t = U.clamp(b.timer / 0.6, 0, 1);
      const o = W.origin(W.living()), tb = W.living().def.toybox;
      b.wx = o.x + 0.5; b.wy = o.y + U.lerp(tb.y, tb.y + 0.16, t);
      b.z = Math.sin(t * Math.PI) * 0.09; b.scale = U.lerp(0.8, 1, t);
      if (t >= 1) {
        b.z = 0; b.scale = 1;
        const living = W.living();
        enterRoom(living, 'N', tb.y + 0.16); b.mode = 'roll'; b.speed = V0 * 0.8; b.bounces = 0; b.trail = [];
        b.visited = new Set();
        W.event('popdone');
      }
    } else if (b.mode === 'stuck') {
      if (b.timer > 1.2) poof();
    } else if (b.mode === 'poof') {
      const t = U.clamp(b.timer / 0.7, 0, 1);
      if (t < 0.5) b.alpha = 1 - t * 2;
      else { if (!b.poofed) { b.poofed = true; placeHome(); b.mode = 'poof'; b.timer = 0.35; } b.alpha = (t - 0.5) * 2; }
      if (t >= 1) { b.alpha = 1; b.mode = 'rest'; b.timer = 0; W.event('home'); }
    } else if (b.mode === 'rest') {
      // ねこのそばで止まる
    }
    rotate(b.wx - b.px, b.wy - b.py);
    b.px = b.wx; b.py = b.wy;
    SND.roll((b.mode === 'roll' || b.mode === 'gutter') ? b.speed / V0 * W.rollVol() : 0);
  }
  function poof() { b.mode = 'poof'; b.timer = 0; b.poofed = false; SND.pop(); }
  function popFromBox() { if (b.mode === 'inbox') { b.mode = 'pop'; b.timer = 0; SND.pop(); } }
  // ---- 描画 ----
  const SPOTS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  function draw(ctx, px) {
    if (b.mode === 'inbox' || b.alpha <= 0.01) return;
    const r = K.BR * b.scale * (1 + b.z * 2.2);
    const x = b.wx, y = b.wy - b.z * 0.6;
    ctx.save();
    ctx.globalAlpha = b.alpha;
    // 影
    TEX.softShadow(ctx, b.wx + r * 0.35 + b.z * 0.3, b.wy + r * 0.5 + b.z * 0.4, r * (1.05 + b.z * 2), r * (0.75 + b.z), 0.5 / (1 + b.z * 12));
    // 球
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ff7a63'); g.addColorStop(0.55, '#e2443a'); g.addColorStop(1, '#a5241d');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    const M = b.M, sa = 0.5;
    for (let i = 0; i < 6; i++) {
      const p = SPOTS[i];
      const vx = M[0] * p[0] + M[1] * p[1] + M[2] * p[2];
      const vy = M[3] * p[0] + M[4] * p[1] + M[5] * p[2];
      const vz = M[6] * p[0] + M[7] * p[1] + M[8] * p[2];
      if (vz <= 0.02) continue;
      const ang = Math.atan2(vy, vx);
      const lit = 0.55 + 0.45 * U.clamp((-vx * 0.5 - vy * 0.6 + vz * 0.7), 0, 1);
      ctx.fillStyle = `rgba(${Math.round(255 * lit)},${Math.round(246 * lit)},${Math.round(224 * lit)},0.95)`;
      ctx.beginPath();
      ctx.ellipse(x + vx * r * 0.93, y + vy * r * 0.93, Math.max(0.0001, r * Math.sin(sa) * vz), r * Math.sin(sa), ang, 0, Math.PI * 2);
      ctx.fill();
    }
    // 陰影
    const sh = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.2, x, y, r * 1.02);
    sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.7, 'rgba(60,0,0,0.08)'); sh.addColorStop(1, 'rgba(50,0,0,0.45)');
    ctx.fillStyle = sh; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
    // つや
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.13, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.35, y + r * 0.42, r * 0.18, r * 0.07, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // 今の配置で、ボールがどこへ行くかを調べる（ヒント用）
  function simulate() {
    const living = W.living();
    let room = living, inSide = 'W';
    const visited = new Set();
    for (let k = 0; k < 16; k++) {
      const out = decide(room, inSide);
      const ek = endKindFor(room, out);
      if (ek === 'box') return { end: 'box', visited };
      if (ek === 'home') return { end: 'home', visited };
      if (ek === 'closed') return { end: 'closed', room, side: out, inSide, visited };
      const nb = W.neighbor(room, out);
      if (nb.def.id !== 'living') visited.add(nb.def.id);
      room = nb; inSide = OPP[out];
    }
    return { end: 'loop', visited };
  }
  function stateFor(inSide, outSide) {
    if (OPP[inSide] === outSide) return null;
    return MAP_B[inSide] === outSide ? 'B' : 'F';
  }
  return {
    b, V0, init(world) { W = world; placeHome(); }, update, draw, launch, poof, popFromBox, placeHome, simulate, stateFor,
    get resting() { return b.mode === 'rest'; },
    get moving() { return b.mode === 'roll' || b.mode === 'gutter'; },
  };
})();
