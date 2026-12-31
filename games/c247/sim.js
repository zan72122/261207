/* c247 ハネスマ — board physics and game state (no rendering, no DOM).
   Board coordinates: x = left/right (u), y = up the slope (v). Units are board units. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HaneSim = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const K = {
    HW: 4.5,            // inner half width of the playfield
    ARC_CY: 8.5,        // centre of the top arc
    ARC_R: 4.5,
    BR: 0.26,           // ball radius
    G: 8.0,             // gravity along the slope
    DT: 1 / 240,
    LANE_X: 3.84,       // centre line of the lane divider
    DIV_T: 0.04,        // divider half thickness
    LANE_TOP: 8.0,
    FLAP_B: [4.5, 8.32],
    LANE_U: 4.19,       // ball centre inside the lane
    PLUNGER_Y: 0.56,    // ball centre when it rests on the plunger
    VMIN: 9.6,
    VMAX: 17.6,
    PULL_DEAD: 0.06,    // ratio below which a pull is cancelled
    OUT_Y: 0.42,
    BALLS: 30,
    WIND_TH: Math.PI * 2, // windmill turn needed to open the tulip
    CAPTURE_R: 0.18,
    DIP_R: 0.42,
    STUCK_T: 2.6,
    MAX_FLIGHT: 30,
  };

  const POCKETS = [
    { id: 0, x: -2.85, y: 6.9, stage: 1 },
    { id: 1, x: 1.75, y: 7.2, stage: 1 },
    { id: 2, x: -2.95, y: 3.2, stage: 1 },
    { id: 3, x: 2.35, y: 3.5, stage: 1 },
    { id: 4, x: 0.25, y: 1.95, stage: 3, tulip: true },
  ];
  const CUP_ANG = [195, 240, 300, 345].map((d) => (d * Math.PI) / 180);
  const CUP_R = 0.55;

  const FIELD_PINS = [
    [0, 10.7], [-1.15, 10.05], [1.15, 10.05],
    [-3.4, 8.6], [-1.6, 8.7], [0.05, 8.55], [3.0, 8.75],
    [-0.65, 7.55], [0.55, 7.0],
    [-3.85, 5.9], [-1.95, 6.15], [0.45, 5.95], [2.95, 6.1],
    [-3.6, 4.5], [0.95, 4.35], [3.1, 4.7],
    [-1.6, 2.6], [1.75, 2.55], [3.05, 2.3],
    [-3.7, 1.45], [-2.1, 1.35], [2.3, 1.4], [3.0, 1.2],
    [-4.43, 7.7], [-4.43, 4.1], [3.73, 6.6], [3.73, 3.6],
  ];
  const FIXED_BUMPERS = [
    { x: -2.25, y: 9.55 },
    { x: 1.6, y: 5.25 },
  ];
  const WINDMILL = { x: -0.95, y: 4.85, len: 0.84, hub: 0.15, I: 0.32 };
  const TULIP = { x: 0.25, y: 1.95, piv: 0.42, len: 0.62, closed: (55 * Math.PI) / 180, open: (118 * Math.PI) / 180 };
  const GEARS = (function () {
    const dx = TULIP.x - WINDMILL.x, dy = TULIP.y + 0.62 - WINDMILL.y;
    const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    return [1.08, 1.66, 2.24].map((d, i) => ({ x: WINDMILL.x + ux * d, y: WINDMILL.y + uy * d, r: 0.27, dir: i % 2 ? 1 : -1 }));
  })();

  const DEFS = {
    pin: { fp: 0.2, r: 0.07, e: 0.45 },
    bumper: { fp: 0.42, r: 0.34, e: 0.75, kick: 2.4 },
    guide: { fp: 0.14, len: 1.7, r: 0.07, e: 0.3, angles: [35, 60, -60, -35] },
    spring: { fp: 0.17, len: 0.95, r: 0.08, e: 0.4, vout: 7.6, angles: [25, 55, -55, -25] },
    wheel: { fp: 0.66, len: 0.6, hub: 0.1, r: 0.05, e: 0.4, I: 0.1 },
  };
  const INVENTORY = [
    ['pin', 1], ['pin', 1],
    ['bumper', 2], ['bumper', 2], ['guide', 2], ['guide', 2], ['spring', 2], ['pin', 2],
    ['wheel', 3], ['wheel', 3], ['guide', 3], ['spring', 3],
  ];
  const STAGE_GOAL = { 1: 3, 2: 4, 3: 2 }; // stage 1,2: pocket balls in the stage, stage 3: tulip balls
  const DECO_KINDS = ['star', 'flower', 'heart', 'bell', 'lantern', 'flag'];

  // ---------- geometry helpers ----------
  function segClosest(px, py, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay;
    const l2 = abx * abx + aby * aby;
    let t = l2 > 0 ? ((px - ax) * abx + (py - ay) * aby) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return [ax + abx * t, ay + aby * t, t];
  }
  function segSegDist(a, b) {
    // a,b = [ax,ay,bx,by]
    if (segIntersect(a, b)) return 0;
    let d = Infinity;
    const pts = [[a[0], a[1], b], [a[2], a[3], b], [b[0], b[1], a], [b[2], b[3], a]];
    for (const [px, py, s] of pts) {
      const q = segClosest(px, py, s[0], s[1], s[2], s[3]);
      d = Math.min(d, Math.hypot(px - q[0], py - q[1]));
    }
    return d;
  }
  function segIntersect(a, b) {
    const o = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    const d1 = o(a[0], a[1], a[2], a[3], b[0], b[1]);
    const d2 = o(a[0], a[1], a[2], a[3], b[2], b[3]);
    const d3 = o(b[0], b[1], b[2], b[3], a[0], a[1]);
    const d4 = o(b[0], b[1], b[2], b[3], a[2], a[3]);
    return d1 * d2 < 0 && d3 * d4 < 0;
  }
  function pieceSeg(p) {
    const d = DEFS[p.type];
    const a = (d.angles[p.ai] * Math.PI) / 180;
    const hx = Math.cos(a) * d.len * 0.5, hy = Math.sin(a) * d.len * 0.5;
    return [p.x - hx, p.y - hy, p.x + hx, p.y + hy];
  }

  function createSim() {
    const S = {};
    let acc = 0;
    let events = [];
    let lastHit = {};
    let clock = 0;

    function emit(ev) { events.push(ev); }

    S.K = K; S.POCKETS = POCKETS; S.CUP_ANG = CUP_ANG; S.CUP_R = CUP_R; S.FIELD_PINS = FIELD_PINS;
    S.FIXED_BUMPERS = FIXED_BUMPERS; S.WINDMILL = WINDMILL; S.TULIP = TULIP; S.GEARS = GEARS; S.DEFS = DEFS;
    S.STAGE_GOAL = STAGE_GOAL; S.DECO_KINDS = DECO_KINDS;
    S.pieceSeg = pieceSeg;

    S.reset = function () {
      acc = 0; events = []; lastHit = {}; clock = 0;
      S.stage = 1;
      S.phase = 'PLAY';          // PLAY | FINALE | EMPTY
      S.ballsLeft = K.BALLS - 1; // one ball is already on the plunger
      S.shots = 0;
      S.ball = { state: 'LOADED', x: K.LANE_U, y: K.PLUNGER_Y, vx: 0, vy: 0, t: 0, slowT: 0, wait: 0, path: [] };
      S.lastOutcome = null;
      S.outcomes = [];
      S.pocketCount = [0, 0, 0, 0, 0];
      S.stageCount = 0;
      S.tulipStage = 0;
      S.pieces = INVENTORY.map(([type, stage], i) => ({ id: i, type, stage, where: stage <= 1 ? 'tray' : 'locked', x: 0, y: 0, ai: 0, th: 0.3 * i, om: 0 }));
      S.windmill = { th: Math.PI / 4, om: 0, accum: 0, state: 'IDLE', active: false, lastQuarter: 0 };
      S.tulip = { state: 'CLOSED', ang: TULIP.closed, active: false };
      S.decoEarned = 0;
      S.decos = [];
      S.trace = [];
      return S;
    };

    // ---------- stage control ----------
    function setStage(n) {
      S.stage = n;
      S.stageCount = 0;
      for (const p of S.pieces) if (p.stage <= n && p.where === 'locked') p.where = 'tray';
      if (n >= 3) { S.windmill.active = true; S.tulip.active = true; }
      emit({ type: 'stage', stage: n });
    }
    S.debugStage = function (n) { for (let s = S.stage + 1; s <= n; s++) setStage(s); };

    // ---------- placement ----------
    function footprintOverlap(p, x, y, ai) {
      const d = DEFS[p.type];
      const isSeg = d.len && (p.type === 'guide' || p.type === 'spring');
      const seg = isSeg ? pieceSeg({ type: p.type, ai, x, y }) : null;
      const distTo = (cx, cy) => {
        if (seg) { const q = segClosest(cx, cy, seg[0], seg[1], seg[2], seg[3]); return Math.hypot(cx - q[0], cy - q[1]); }
        return Math.hypot(cx - x, cy - y);
      };
      const fp = d.fp;
      // field bounds: sample footprint extremes
      const samples = seg ? [[seg[0], seg[1]], [seg[2], seg[3]], [x, y]] : [[x, y]];
      for (const [sx, sy] of samples) {
        if (sx - fp < -K.HW + 0.05 || sx + fp > K.LANE_X - K.DIV_T - 0.05) return 'wall';
        if (sy - fp < 1.0) return 'wall';
        if (sy > K.ARC_CY && Math.hypot(sx, sy - K.ARC_CY) + fp > K.ARC_R - 0.05) return 'wall';
        if (sy > K.ARC_CY + K.ARC_R) return 'wall';
        if (sx + fp > K.LANE_X - 0.6 && sy > K.LANE_TOP - 0.7 && sy < K.ARC_CY + 1.0) return 'lane';
      }
      for (const [px, py] of FIELD_PINS) if (distTo(px, py) < fp + 0.06) return 'pin';
      for (const pk of POCKETS) {
        if (distTo(pk.x, pk.y) < fp + (pk.tulip ? 0.76 : 0.58)) return 'pocket';
      }
      for (const b of FIXED_BUMPERS) if (distTo(b.x, b.y) < fp + 0.4) return 'bumper';
      if (distTo(WINDMILL.x, WINDMILL.y) < fp + WINDMILL.len + 0.08) return 'windmill';
      for (const g of GEARS) if (distTo(g.x, g.y) < fp + g.r) return 'gear';
      for (const q of S.pieces) {
        if (q === p || q.where !== 'board') continue;
        const dq = DEFS[q.type];
        const qSeg = q.type === 'guide' || q.type === 'spring' ? pieceSeg(q) : null;
        let dist;
        if (seg && qSeg) dist = segSegDist(seg, qSeg);
        else if (seg) dist = distTo(q.x, q.y);
        else if (qSeg) { const c = segClosest(x, y, qSeg[0], qSeg[1], qSeg[2], qSeg[3]); dist = Math.hypot(x - c[0], y - c[1]); }
        else dist = Math.hypot(x - q.x, y - q.y);
        if (dist < fp + dq.fp) return 'piece';
      }
      return null;
    }
    // placement snaps to a 0.05 grid; if the exact spot is taken, the nearest free spot within 0.4 is used
    const q20 = (t) => Math.round(t * 20) / 20;
    S.findSpot = function (id, x, y, ai) {
      const p = S.pieces[id];
      const a = ai === undefined ? p.ai : ai;
      const x0 = q20(x), y0 = q20(y);
      if (footprintOverlap(p, x0, y0, a) === null) return { x: x0, y: y0, why: null };
      const why = footprintOverlap(p, x0, y0, a);
      for (const r of [0.1, 0.2, 0.3, 0.4]) {
        let best = null;
        for (let k = 0; k < 16; k++) {
          const t = (k / 16) * Math.PI * 2;
          const cx = q20(x0 + Math.cos(t) * r), cy = q20(y0 + Math.sin(t) * r);
          if (footprintOverlap(p, cx, cy, a) !== null) continue;
          const d = Math.hypot(cx - x0, cy - y0);
          if (!best || d < best.d) best = { x: cx, y: cy, d };
        }
        if (best) return { x: best.x, y: best.y, why: null, moved: true };
      }
      return { x: x0, y: y0, why };
    };
    S.placeCheck = function (id, x, y, ai) { return S.findSpot(id, x, y, ai).why; };
    S.place = function (id, x, y) {
      const p = S.pieces[id];
      const sp = S.findSpot(id, x, y);
      if (sp.why === null) {
        p.where = 'board'; p.x = sp.x; p.y = sp.y; p.om = 0;
        emit({ type: 'place', id });
        return { ok: true, x: sp.x, y: sp.y };
      }
      return { ok: false, why: sp.why };
    };
    S.toTray = function (id) {
      const p = S.pieces[id];
      if (p.where === 'board') { p.where = 'tray'; emit({ type: 'unplace', id }); }
    };
    S.rotate = function (id) {
      const p = S.pieces[id];
      const d = DEFS[p.type];
      if (!d.angles || p.where !== 'board') return false;
      // try next angles until one fits; keep the old angle if none does
      for (let k = 1; k < d.angles.length; k++) {
        const ai = (p.ai + k) % d.angles.length;
        if (footprintOverlap(p, p.x, p.y, ai) === null) { p.ai = ai; emit({ type: 'rotate', id }); return true; }
      }
      return false;
    };

    // ---------- decorations ----------
    S.placeDeco = function (id, x, y) {
      const d = S.decos[id];
      // frame band: sides |x| in [4.62,5.45] (y<=8.5), arc radius in [4.62,5.45], bottom band y in [-0.85,-0.15]
      let px = x, py = y, ok = false;
      const IN = 4.66, OUT = 5.4, MID = (IN + OUT) / 2;
      if (y > K.ARC_CY) {
        const r = Math.hypot(x, y - K.ARC_CY);
        if (r > IN - 1.0 && r < OUT + 0.9) { const s = Math.min(OUT - 0.12, Math.max(IN + 0.12, r)) / r; px = x * s; py = K.ARC_CY + (y - K.ARC_CY) * s; ok = true; }
      } else if (y > -0.2) {
        const ax = Math.abs(x);
        if (ax > IN - 1.0 && ax < OUT + 0.9 && !(x > 0 && y < 1.6)) { px = Math.sign(x) * Math.min(OUT - 0.12, Math.max(IN + 0.12, ax)); ok = true; }
      }
      if (!ok && y <= 0.8 && y > -1.6 && Math.abs(x) < 3.6) { py = -0.5; px = x; ok = true; }
      if (!ok) return { ok: false };
      for (const o of S.decos) if (o !== d && o.where === 'frame' && Math.hypot(o.x - px, o.y - py) < 0.42) return { ok: false, why: 'deco' };
      d.where = 'frame'; d.x = px; d.y = py;
      emit({ type: 'deco-place', id });
      return { ok: true, x: px, y: py, mid: MID };
    };
    S.decoToBasket = function (id) { const d = S.decos[id]; if (d.where === 'frame') d.where = 'basket'; };

    function earnDeco(n) {
      for (let i = 0; i < n; i++) {
        const kind = DECO_KINDS[S.decoEarned % DECO_KINDS.length];
        S.decos.push({ id: S.decos.length, kind, where: 'basket', x: 0, y: 0 });
        S.decoEarned++;
        emit({ type: 'deco', id: S.decos.length - 1, kind });
      }
    }

    // ---------- launching ----------
    S.launchSpeed = function (ratio) { return K.VMIN + (K.VMAX - K.VMIN) * ratio; };
    S.launch = function (ratio) {
      const b = S.ball;
      if (b.state !== 'LOADED') return { launched: false, why: 'no-ball' };
      if (!(ratio >= K.PULL_DEAD)) return { launched: false, why: 'dead' }; // pulled too little: cancelled, ball stays
      const r = Math.min(1, ratio);
      const v0 = S.launchSpeed(r);
      b.state = 'FLY'; b.x = K.LANE_U; b.y = K.PLUNGER_Y; b.vx = 0; b.vy = v0; b.t = 0; b.slowT = 0; b.inLane = true; b.path = [];
      b.ratio = r; b.v0 = v0; b.maxY = b.y; b.hitWind = false; b.trig = null;
      S.shots++;
      emit({ type: 'launch', ratio: r, v0 });
      return { launched: true, v0 };
    };

    // ---------- collision primitives ----------
    function hit(kind, key, imp, x, y) {
      if (imp < 0.4) return;
      if (lastHit[key] && clock - lastHit[key] < 0.06) return;
      lastHit[key] = clock;
      emit({ type: 'hit', kind, key, imp, x, y });
    }
    function contact(b, nx, ny, pen, e, cvx, cvy) {
      b.x += nx * pen; b.y += ny * pen;
      const rvx = b.vx - cvx, rvy = b.vy - cvy;
      const vn = rvx * nx + rvy * ny;
      if (vn >= 0) return 0;
      const tx = -ny, ty = nx;
      const vt = rvx * tx + rvy * ty;
      const j = -(1 + e) * vn;
      const f = j > 0.3 ? Math.sign(vt) * Math.min(Math.abs(vt) * 0.5, j * 0.12) : 0; // friction on impacts only (a resting ball rolls)
      b.vx += j * nx - f * tx;
      b.vy += j * ny - f * ty;
      return j;
    }
    function circle(b, cx, cy, cr, e) {
      const dx = b.x - cx, dy = b.y - cy;
      const rr = cr + K.BR;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr) return null;
      const d = Math.sqrt(d2) || 1e-6;
      const nx = dx / d, ny = dy / d;
      const j = contact(b, nx, ny, rr - d, e, 0, 0);
      return { j, nx, ny };
    }
    function capsule(b, ax, ay, bx, by, r, e) {
      const q = segClosest(b.x, b.y, ax, ay, bx, by);
      const dx = b.x - q[0], dy = b.y - q[1];
      const rr = r + K.BR;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr) return null;
      const d = Math.sqrt(d2) || 1e-6;
      const nx = dx / d, ny = dy / d;
      const j = contact(b, nx, ny, rr - d, e, 0, 0);
      return { j, nx, ny, t: q[2] };
    }
    function spinner(b, rot, cx, cy, len, hub, br, e, I, key, kind) {
      // rot = {th, om}; 4 blades rotating in the board plane
      let got = null;
      for (let k = 0; k < 4; k++) {
        const a = rot.th + (k * Math.PI) / 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const ax = cx + ca * hub, ay = cy + sa * hub, ex = cx + ca * len, ey = cy + sa * len;
        const q = segClosest(b.x, b.y, ax, ay, ex, ey);
        const dx = b.x - q[0], dy = b.y - q[1];
        const rr = br + K.BR;
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr) continue;
        const d = Math.sqrt(d2) || 1e-6;
        const nx = dx / d, ny = dy / d;
        b.x += nx * (rr - d); b.y += ny * (rr - d);
        const rcx = q[0] - cx, rcy = q[1] - cy;
        const vbx = -rot.om * rcy, vby = rot.om * rcx;
        const vn = (b.vx - vbx) * nx + (b.vy - vby) * ny;
        if (vn < 0) {
          const kx = rcx * ny - rcy * nx;
          const j = (-(1 + e) * vn) / (1 + (kx * kx) / I);
          b.vx += j * nx; b.vy += j * ny;
          rot.om -= (j * kx) / I;
          got = { j, k };
          hit(kind, key + ':' + k, j, q[0], q[1]);
        }
      }
      const h = circle(b, cx, cy, hub, e);
      if (h) hit(kind, key + ':hub', h.j, cx, cy);
      return got;
    }

    // ---------- ball step ----------
    function resolveOutcome(id, extra) {
      const b = S.ball;
      const o = Object.assign({ id, ratio: b.ratio, v0: b.v0, t: +b.t.toFixed(3), x: +b.x.toFixed(3), y: +b.y.toFixed(3), maxY: +b.maxY.toFixed(3), hitWind: b.hitWind, shot: S.shots }, extra || {});
      S.lastOutcome = o;
      S.outcomes.push(o);
      emit({ type: 'outcome', o });
      return o;
    }

    function ballStep(dt) {
      const b = S.ball;
      b.t += dt;
      b.vy -= K.G * dt;
      b.vx *= 1 - 0.08 * dt; b.vy *= 1 - 0.08 * dt;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 22) { b.vx *= 22 / sp; b.vy *= 22 / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > b.maxY) b.maxY = b.y;

      // outer walls
      if (b.y <= K.ARC_CY) {
        if (b.x < -K.HW + K.BR) { const j = contact(b, 1, 0, -K.HW + K.BR - b.x, 0.35, 0, 0); hit('wall', 'wl', j, b.x, b.y); }
        if (b.x > K.HW - K.BR) { const j = contact(b, -1, 0, b.x - (K.HW - K.BR), 0.35, 0, 0); hit('wall', 'wr', j, b.x, b.y); }
      } else {
        const dx = b.x, dy = b.y - K.ARC_CY;
        const d = Math.hypot(dx, dy);
        const lim = K.ARC_R - K.BR;
        if (d > lim) { const j = contact(b, -dx / d, -dy / d, d - lim, 0.15, 0, 0); hit('arc', 'arc', j * 0.5, b.x, b.y); }
      }
      // lane divider (two-sided) and one-way flap at the lane top
      const dv = capsule(b, K.LANE_X, -1, K.LANE_X, K.LANE_TOP, K.DIV_T, 0.3);
      if (dv) hit('wall', 'div', dv.j, b.x, b.y);
      {
        const ax = K.LANE_X, ay = K.LANE_TOP, bx = K.FLAP_B[0], by = K.FLAP_B[1];
        const ex = bx - ax, ey = by - ay, L = Math.hypot(ex, ey);
        const nx = -ey / L, ny = ex / L; // up-left normal
        const sd = (b.x - ax) * nx + (b.y - ay) * ny;
        const along = ((b.x - ax) * ex + (b.y - ay) * ey) / (L * L);
        if (sd > 0 && sd < K.BR + 0.03 && along > -0.1 && along < 1.1 && b.vx * nx + b.vy * ny < 0.5) {
          const j = contact(b, nx, ny, K.BR + 0.03 - sd, 0.3, 0, 0);
          hit('flap', 'flap', j, b.x, b.y);
        }
      }
      if (b.inLane && (b.x < K.LANE_X || b.y > K.LANE_TOP + K.BR)) b.inLane = false;

      // foul: the ball falls back to the plunger without leaving the lane
      if (b.x > K.LANE_X && b.y <= K.PLUNGER_Y && b.vy <= 0) {
        resolveOutcome('FOUL', { cond: 'maxY=' + b.maxY.toFixed(3) + ' < flap' });
        b.state = 'LOADED'; b.x = K.LANE_U; b.y = K.PLUNGER_Y; b.vx = 0; b.vy = 0;
        emit({ type: 'foul' });
        return;
      }

      // field pins
      for (let i = 0; i < FIELD_PINS.length; i++) {
        const [px, py] = FIELD_PINS[i];
        const h = circle(b, px, py, 0.07, 0.45);
        if (h) hit('pin', 'f' + i, h.j, px, py);
      }
      for (let i = 0; i < POCKETS.length; i++) {
        const pk = POCKETS[i];
        if (pk.tulip) continue;
        for (let k = 0; k < CUP_ANG.length; k++) {
          const cx = pk.x + Math.cos(CUP_ANG[k]) * CUP_R, cy = pk.y + Math.sin(CUP_ANG[k]) * CUP_R;
          const h = circle(b, cx, cy, 0.07, 0.35);
          if (h) hit('pin', 'c' + i + k, h.j, cx, cy);
        }
      }
      for (let i = 0; i < FIXED_BUMPERS.length; i++) {
        const fb = FIXED_BUMPERS[i];
        const h = circle(b, fb.x, fb.y, 0.34, 0.75);
        if (h && h.j > 0) { b.vx += h.nx * 2.4; b.vy += h.ny * 2.4; hit('bumper', 'b' + i, h.j + 2, fb.x, fb.y); }
      }
      // player pieces
      for (const p of S.pieces) {
        if (p.where !== 'board') continue;
        const d = DEFS[p.type];
        if (p.type === 'pin') {
          const h = circle(b, p.x, p.y, d.r, d.e);
          if (h) hit('pin', 'p' + p.id, h.j, p.x, p.y);
        } else if (p.type === 'bumper') {
          const h = circle(b, p.x, p.y, d.r, d.e);
          if (h && h.j > 0) { b.vx += h.nx * d.kick; b.vy += h.ny * d.kick; hit('bumper', 'p' + p.id, h.j + 2, p.x, p.y); }
        } else if (p.type === 'guide') {
          const s = pieceSeg(p);
          const h = capsule(b, s[0], s[1], s[2], s[3], d.r, d.e);
          if (h) hit('guide', 'p' + p.id, h.j, b.x, b.y);
        } else if (p.type === 'spring') {
          const s = pieceSeg(p);
          const h = capsule(b, s[0], s[1], s[2], s[3], d.r, d.e);
          if (h && h.j > 0) {
            const a = (d.angles[p.ai] * Math.PI) / 180;
            const fnx = -Math.sin(a), fny = Math.cos(a); // front (pad) normal
            if (h.nx * fnx + h.ny * fny > 0.5) {
              const vn = b.vx * fnx + b.vy * fny;
              if (vn < d.vout) { b.vx += fnx * (d.vout - vn); b.vy += fny * (d.vout - vn); }
              hit('spring', 'p' + p.id, h.j + 3, p.x, p.y);
            } else hit('guide', 'p' + p.id, h.j, b.x, b.y);
          }
        } else if (p.type === 'wheel') {
          spinner(b, p, p.x, p.y, d.len, d.hub, d.r, d.e, d.I, 'p' + p.id, 'wheel');
        }
      }
      // windmill (stage 3)
      if (S.windmill.active) {
        const g = spinner(b, S.windmill, WINDMILL.x, WINDMILL.y, WINDMILL.len, WINDMILL.hub, 0.07, 0.4, WINDMILL.I, 'w', 'windmill');
        if (g) { b.hitWind = true; if (!b.windAt) b.windAt = +b.t.toFixed(3); }
      }
      // tulip petals and the stop pin below its hole
      if (S.tulip.active) {
        for (const side of [-1, 1]) {
          const pvx = TULIP.x + side * TULIP.piv, pvy = TULIP.y;
          const a = side < 0 ? S.tulip.ang : Math.PI - S.tulip.ang;
          const ex = pvx + Math.cos(a) * TULIP.len, ey = pvy + Math.sin(a) * TULIP.len;
          const h = capsule(b, pvx, pvy, ex, ey, 0.06, 0.3);
          if (h) hit('petal', 't' + side, h.j, b.x, b.y);
        }
        const h = circle(b, TULIP.x, TULIP.y - 0.45, 0.07, 0.2);
        if (h) hit('pin', 'tstop', h.j, TULIP.x, TULIP.y - 0.45);
      }

      // pockets: dip toward the hole, capture when centred
      for (const pk of POCKETS) {
        if (pk.tulip && !S.tulip.active) continue;
        const dx = pk.x - b.x, dy = pk.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < K.DIP_R) {
          if (pk.tulip && S.tulip.state !== 'OPEN') continue; // closed petals: the hole is covered
          const f = 16 * (1 - d / K.DIP_R);
          b.vx += (dx / (d || 1)) * f * dt; b.vy += (dy / (d || 1)) * f * dt;
          b.vx *= 1 - 3 * dt; b.vy *= 1 - 3 * dt;
          if (d < K.CAPTURE_R) {
            capture(pk);
            return;
          }
        }
      }

      // out hole at the bottom of the field
      if (b.y < K.OUT_Y && b.x < K.LANE_X) {
        resolveOutcome('OUT', { cond: 'y=' + b.y.toFixed(3) + ' < ' + K.OUT_Y });
        b.state = 'GONE'; b.wait = 0.9;
        emit({ type: 'out' });
        return;
      }
      // stuck or endless
      if (Math.hypot(b.vx, b.vy) < 0.15 && !b.inLane) b.slowT += dt; else b.slowT = 0;
      if (b.slowT > K.STUCK_T || b.t > K.MAX_FLIGHT) {
        // jammed in the player's own construction: the ball is lost, nothing nudges it free
        resolveOutcome('JAM', { cond: b.slowT > K.STUCK_T ? 'speed<0.15 for ' + K.STUCK_T + 's' : 't>' + K.MAX_FLIGHT });
        b.state = 'GONE'; b.wait = 1.2;
        emit({ type: 'jam' });
      }
    }

    function capture(pk) {
      const b = S.ball;
      b.state = 'SINK'; b.wait = 0.9; b.sinkPocket = pk.id; b.sx = pk.x; b.sy = pk.y;
      S.pocketCount[pk.id]++;
      if (pk.tulip) {
        resolveOutcome('TULIP', { pocket: pk.id, cond: 'tulip=OPEN & d<' + K.CAPTURE_R });
        S.tulip.state = 'CLOSED';
        S.windmill.accum = 0;
        emit({ type: 'tulip-close' });
        S.tulipStage++;
        earnDeco(2);
      } else {
        resolveOutcome('POCKET', { pocket: pk.id, cond: 'd<' + K.CAPTURE_R });
        earnDeco(1);
      }
      S.stageCount++;
      emit({ type: 'pocket', id: pk.id, tulip: !!pk.tulip });
      if (S.phase === 'PLAY') {
        if (S.stage === 1 && S.stageCount >= STAGE_GOAL[1]) setStage(2);
        else if (S.stage === 2 && S.stageCount >= STAGE_GOAL[2]) setStage(3);
        else if (S.stage === 3 && S.tulipStage >= STAGE_GOAL[3]) { S.phase = 'FINALE'; emit({ type: 'finale' }); }
      }
    }

    function rotStep(rot, dt, visc, coul) {
      rot.th += rot.om * dt;
      rot.om *= 1 - visc * dt;
      const c = coul * dt;
      rot.om = Math.abs(rot.om) <= c ? 0 : rot.om - Math.sign(rot.om) * c;
    }

    function substep(dt) {
      clock += dt;
      // windmill: spin and wind the gear train toward the tulip
      const w = S.windmill;
      if (w.active) {
        const before = w.th;
        rotStep(w, dt, 0.4, 0.5);
        if (S.tulip.state === 'CLOSED') {
          w.accum += Math.abs(w.th - before);
          if (w.accum >= K.WIND_TH) {
            w.accum = K.WIND_TH;
            S.tulip.state = 'OPEN';
            const o = { t: clock, ballT: S.ball.state === 'FLY' ? +S.ball.t.toFixed(3) : null };
            if (S.ball.state === 'FLY') S.ball.trig = o.ballT;
            emit({ type: 'tulip-open' });
          }
        }
        const q = Math.floor(w.th / (Math.PI / 2));
        if (q !== w.lastQuarter) { w.lastQuarter = q; emit({ type: 'click' }); }
        w.state = Math.abs(w.om) > 0.2 ? 'SPINNING' : 'IDLE';
      }
      for (const p of S.pieces) if (p.type === 'wheel' && p.where === 'board') rotStep(p, dt, 0.6, 0.6);
      // tulip petals swing toward their target angle
      const tg = S.tulip.state === 'OPEN' ? TULIP.open : TULIP.closed;
      const da = tg - S.tulip.ang;
      S.tulip.ang += Math.sign(da) * Math.min(Math.abs(da), 7 * dt);

      const b = S.ball;
      if (b.state === 'FLY') ballStep(dt);
      else if (b.state === 'SINK' || b.state === 'GONE') {
        b.wait -= dt;
        if (b.wait <= 0) {
          b.state = 'NONE'; b.wait = 0.35;
        }
      } else if (b.state === 'NONE') {
        b.wait -= dt;
        if (b.wait <= 0) {
          if (S.ballsLeft > 0) {
            S.ballsLeft--;
            b.state = 'LOADED'; b.x = K.LANE_U; b.y = K.PLUNGER_Y; b.vx = 0; b.vy = 0;
            emit({ type: 'load' });
          } else if (S.phase !== 'EMPTY') {
            b.state = 'EMPTY';
            S.phase = S.phase === 'FINALE' ? 'FINALE' : 'EMPTY';
            emit({ type: 'empty' });
          }
        }
      }
    }

    S.step = function (dt) {
      events = [];
      acc += Math.min(dt, 0.1);
      while (acc >= K.DT) { substep(K.DT); acc -= K.DT; }
      return events;
    };
    // advance exactly n substeps (used by verification)
    S.steps = function (n) { events = []; for (let i = 0; i < n; i++) substep(K.DT); return events; };
    S.flushEvents = function () { const e = events; events = []; return e; };

    S.reset();
    return S;
  }

  return { createSim, K, POCKETS, DEFS, INVENTORY };
});

/* Input → reached-state correspondence (verified with CDP touch input in Chromium, 1194×834 CSS px; see TRACE.md)
   Fixed state F: stage 3, the 12 pieces placed as in TRACE.md, windmill accum = 2π (tulip OPEN), windmill at rest,
   ball on the plunger. Input = pull length dy in whole px, ratio = dy / 183, v0 = 9.6 + 8.0 × ratio.
   dy =  20 → ratio 0.1093, v0 10.474: ball never clears the lane (maxY 6.952 < 8.26) and comes back,
              x > LANE_X && y <= PLUNGER_Y && vy <= 0                      → FOUL  (ball back on the plunger, not spent)
   dy = 100 → ratio 0.5464, v0 13.972: lands in the open tulip at t 4.325,
              tulip.state === 'OPEN' && dist(ball, tulip) < 0.18           → TULIP (petals close, accum = 0, +2 decorations)
   dy = 183 → ratio 1.0000, v0 17.600: wedged between guide #4 and a field pin at (-1.992, 6.803),
              speed < 0.15 for 2.6 s                                        → JAM   (ball lost, tulip stays OPEN)
   dy = 120 → ratio 0.6557, v0 14.846: hits the windmill, falls to the trough, y < 0.42 → OUT (ball lost)
   Chain A→B→C (same dy = 98 from the stage-3 board with accum = 0, tulip CLOSED):
     guide #10 in the tray → POCKET 1, windmill untouched, tulip CLOSED
     guide #10 at (1.2, 7.7) → hits guide t 2.421 → windmill t 3.079 → accum ≥ 2π at t 3.954 → tulip OPEN */
