'use strict';
/* =========================================================
   とりの リグ（からだ・あたま・はね・あし を パラメータで うごかす）
   座標：足もと(とまり木の上)が原点、右むき、yは下がプラス
   ========================================================= */
window.Bird = (function () {
  const PI = Math.PI;

  /* ---------- しゅるい ---------- */
  const SPECIES = {
    chick: {
      body: '#ffd23f', body2: '#fff3a6', belly: '#fff7d6', head: '#ffd23f', head2: '#fff3a6', face: null,
      wing: '#ffc21a', wing2: '#eea10f', tail: '#f5b21a',
      beak: '#ff9a3d', beak2: '#e2721f', leg: '#ff9a3d', line: '#a06c00', cheek: '#ff8fa8',
      bodyRx: 50, bodyRy: 44, headR: 34, headX: 24, headY: -38, legLen: 20, faceX: 9, eyeS: 1,
      crest: 'tuft', tailType: 'short', beakType: 'small', size: 1.0, wingL: 50, wingW: 30,
      perches: ['branch', 'fence', 'ground'], chirp: 1.25, weight: 1.2
    },
    sparrow: {
      body: '#c99260', body2: '#e8c299', belly: '#f7ead6', head: '#9c6436', head2: '#c08050', face: '#fbf2e4',
      wing: '#a8703f', wing2: '#734722', wingBar: '#fff3df', tail: '#8a5a32',
      beak: '#5c4636', beak2: '#3d2e24', leg: '#e3a979', line: '#5a3a1e', cheek: '#ffa595',
      bodyRx: 52, bodyRy: 42, headR: 34, headX: 26, headY: -36, legLen: 22, faceX: 9, eyeS: 1,
      crest: null, tailType: 'long', beakType: 'small', size: 0.97, wingL: 54, wingW: 30,
      perches: ['branch', 'fence', 'ground'], chirp: 1.1, weight: 1
    },
    blue: {
      body: '#4f9df0', body2: '#9cd0ff', belly: '#ffdcc0', head: '#4f9df0', head2: '#9cd0ff', face: null,
      wing: '#3a82d8', wing2: '#245fae', tail: '#3a82d8',
      beak: '#3a3a48', beak2: '#22222c', leg: '#7a6658', line: '#1d4a85', cheek: '#ff9fb8',
      bodyRx: 50, bodyRy: 42, headR: 33, headX: 25, headY: -37, legLen: 22, faceX: 9, eyeS: 1,
      crest: 'crest', tailType: 'long', beakType: 'small', size: 0.97, wingL: 54, wingW: 30,
      perches: ['branch', 'fence', 'ground'], chirp: 1.35, weight: 1
    },
    enaga: {
      body: '#ffffff', body2: '#ffffff', belly: '#ffffff', head: '#ffffff', head2: '#ffffff', face: null,
      wing: '#3d3a46', wing2: '#26242e', wingBar: '#e8b4b8', tail: '#2f2c38',
      beak: '#2b2830', beak2: '#16141a', leg: '#4a4450', line: '#8b8fa8', cheek: '#ffb3c4',
      bodyRx: 48, bodyRy: 44, headR: 32, headX: 20, headY: -32, legLen: 14, faceX: 7, eyeS: 0.78,
      crest: 'fluff', tailType: 'enaga', beakType: 'tiny', size: 0.95, wingL: 46, wingW: 28,
      perches: ['branch', 'fence', 'ground'], chirp: 1.5, weight: 1.1
    },
    parakeet: {
      body: '#6fd36a', body2: '#b5f5ac', belly: '#d4fab3', head: '#ffe14d', head2: '#fff3a3', face: null,
      wing: '#44b443', wing2: '#2a8a35', wingBar: '#e7ffd0', tail: '#3a86e0',
      beak: '#ffe6bd', beak2: '#d9b27f', leg: '#c9a3a3', line: '#2e7a2c', cheek: '#86a9ff',
      bodyRx: 48, bodyRy: 46, headR: 33, headX: 22, headY: -42, legLen: 18, faceX: 9, eyeS: 1,
      crest: null, tailType: 'parakeet', beakType: 'hook', size: 1.0, wingL: 52, wingW: 30,
      perches: ['branch', 'fence', 'ground'], chirp: 1.6, weight: 1
    },
    owl: {
      body: '#a8764a', body2: '#cf9f70', belly: '#f2dfc0', head: '#a8764a', head2: '#cf9f70', face: '#f7ead2',
      wing: '#8d5f37', wing2: '#6b4526', tail: '#7d5230',
      beak: '#e0a43a', beak2: '#b57a1e', leg: '#e7c48a', line: '#5a3a1e', cheek: '#ff9c9c',
      bodyRx: 54, bodyRy: 52, headR: 44, headX: 2, headY: -58, legLen: 10, faceX: 0, eyeS: 1,
      crest: 'ears', tailType: 'short', beakType: 'owl', size: 1.05, wingL: 56, wingW: 34, owl: true,
      perches: ['branch', 'fence', 'ground'], chirp: 0.55, weight: 0.8
    },
    duck: {
      body: '#ffffff', body2: '#ffffff', belly: '#f2f6fb', head: '#ffffff', head2: '#ffffff', face: null,
      wing: '#eef2f8', wing2: '#d6deea', tail: '#f3f6fa',
      beak: '#ffa62e', beak2: '#e7801a', leg: '#ffa62e', line: '#7d8aa3', cheek: '#ff9fb0',
      bodyRx: 60, bodyRy: 40, headR: 31, headX: 40, headY: -40, legLen: 16, faceX: 6, eyeS: 1,
      crest: 'curl', tailType: 'duck', beakType: 'duck', size: 1.0, wingL: 56, wingW: 30, webbed: true,
      perches: ['ground', 'water', 'fence'], chirp: 0.8, weight: 0.9
    },
    flamingo: {
      body: '#ff8fb3', body2: '#ffc4d8', belly: '#ffb3cc', head: '#ff8fb3', head2: '#ffc4d8', face: null,
      wing: '#ff6f9c', wing2: '#e84a7e', tail: '#ff7aa5',
      beak: '#fff0f4', beak2: '#2b2830', leg: '#ff8fb3', line: '#b23b66', cheek: '#ff5c8a',
      bodyRx: 52, bodyRy: 34, headR: 22, headX: 46, headY: -112, legLen: 96, faceX: 4, eyeS: 0.85,
      crest: null, tailType: 'short', beakType: 'flamingo', size: 0.95, wingL: 56, wingW: 28,
      neck: true, knee: true,
      perches: ['ground', 'water'], chirp: 0.9, weight: 0.8
    }
  };

  /* ---------- パラメータ ---------- */
  const NEUTRAL = {
    rot: 0, dx: 0, dy: 0, piv: 0, sqx: 1, sqy: 1, bsx: 1, bsy: 1,
    hRot: 0, hDX: 0, hDY: 0, hS: 1, hFlip: 0, hMerge: 0,
    eyes: 'open', lookX: 0, lookY: 0, beak: 0,
    wN: 0, wF: 0, wSpread: 0, wS: 1, wFront: 0, wFF: 0,
    tail: 0, tailSpread: 0,
    nA: 0, fA: 0, nT: 0, fT: 0, nL: 1, fL: 1,
    blush: 0, sweat: 0, prop: null, propT: 0, eyeK: 1
  };
  const DISCRETE = { eyes: 1, prop: 1 };
  function neutral(o) { return Object.assign({}, NEUTRAL, o || {}); }
  function lerpP(a, b, t) {
    const o = {};
    for (const key in NEUTRAL) {
      if (DISCRETE[key]) o[key] = t >= 0.5 ? b[key] : a[key];
      else o[key] = a[key] + (b[key] - a[key]) * t;
    }
    return o;
  }

  function bodyCY(sp) { return -(sp.legLen + sp.bodyRy); }

  /* ---------- へんな ポーズ ---------- */
  // target(sp, perch) -> params,  anim(P, t, sp) -> ゆらゆら
  const POSES = {
    handstand: {
      perches: ['branch', 'fence', 'ground', 'water'],
      target(sp, perch) {
        const bcy = bodyCY(sp);
        if (perch === 'water') { // さかさま もぐり（おしり だけ ぷかっ）
          return neutral({
            rot: 2.75, dy: -bcy - sp.bodyRy * 0.15, dx: -6, eyes: 'closed',
            nA: 0.5, fA: -0.4, nL: 1.1, fL: 1.1, tail: 0.6, tailSpread: 1, wN: 0.5, wF: 0.4, wSpread: 0.6
          });
        }
        const topY = sp.headY - sp.headR;
        return neutral({
          rot: PI, dx: sp.headX, dy: topY - bcy - 2, eyes: 'wide', beak: 0.35, blush: 0.4,
          nA: 0.45, fA: -0.45, nL: 1.15, fL: 1.15,
          wN: 0.55, wF: -2.45, wSpread: 1, tail: 0.3, tailSpread: 0.8
        });
      },
      anim(P, t) {
        P.rot += Math.sin(t * 7) * 0.05;
        P.nA += Math.sin(t * 13) * 0.3; P.fA -= Math.sin(t * 13 + 1) * 0.3;
        P.wN += Math.sin(t * 11) * 0.12; P.wF -= Math.sin(t * 11) * 0.12;
      }
    },
    tilt: {
      perches: ['branch', 'fence', 'ground', 'water'],
      target(sp) {
        return neutral({
          hRot: 2.25, hDX: 8, hDY: 8, piv: 1, rot: 0.2, eyes: 'wide', lookY: -0.6, lookX: 0.3,
          wN: 0.35, wF: 0.3, tail: 0.5, beak: 0.05
        });
      },
      anim(P, t) { P.hRot += Math.sin(t * 5) * 0.06; P.rot += Math.sin(t * 5) * 0.03; }
    },
    sleep: {
      perches: ['branch', 'fence', 'ground'],
      target(sp) {
        return neutral({
          piv: 1, rot: -0.42, fT: 1, nA: 0.02, eyes: 'closed', hDY: 9, hRot: 0.45, bsx: 1.14, bsy: 1.06,
          beak: 0.08, wN: -0.08, wF: -0.08, tail: -0.25, prop: 'bubble', propT: 1, sqy: 0.98
        });
      },
      anim(P, t) { P.rot += Math.sin(t * 2.6) * 0.11; P.hRot += Math.sin(t * 2.6 + 0.5) * 0.08; }
    },
    wings: {
      perches: ['branch', 'fence', 'ground', 'water'],
      target(sp) {
        // はねを おおきく ばさーっ、あしも ぴょこん
        return neutral({
          piv: 1, rot: -0.2, wN: 1.0, wF: -2.3, wFF: 1, wSpread: 1, wS: 1.5, tail: 0.7, tailSpread: 1,
          beak: 0.75, eyes: 'happy', fA: -1.3, fL: 1.2, hRot: -0.2, blush: 0.35
        });
      },
      anim(P, t) { P.wN += Math.sin(t * 10) * 0.14; P.wF += Math.sin(t * 10 + 2) * 0.12; P.fA += Math.sin(t * 6) * 0.14; }
    },
    ball: {
      perches: ['branch', 'fence', 'ground', 'water'],
      target(sp) {
        const bsx = 1.55, bsy = 1.5, bcy = bodyCY(sp);
        return neutral({
          bsx, bsy, nT: 1, fT: 1, dy: -bcy - sp.bodyRy * bsy - 2,
          hDX: -sp.headX * bsx + sp.bodyRx * 0.3, hDY: -sp.headY * bsy - sp.bodyRy * 0.2, hS: 0.92, hMerge: 1,
          eyes: 'dot', blush: 1, wS: 0.55, wN: 0.3, wF: 0.2, tail: -0.4
        });
      },
      anim(P, t) { const s = Math.sin(t * 13) * 0.035; P.bsx += s; P.bsy -= s; }
    },
    tall: {
      perches: ['branch', 'fence', 'ground', 'water'],
      target(sp) {
        const L0 = sp.legLen + sp.bodyRy * 0.45;
        const bsx = 0.66, bsy = 1.7, nL = sp.legLen > 50 ? 1.25 : 1.9;
        return neutral({
          bsx, bsy, nL, fL: nL, dy: -(L0 * (nL - 1)) - sp.bodyRy * (bsy - 1) * 0.5,
          eyes: 'wide', beak: 0.3, wN: -0.45, wF: -0.45, tail: -0.7, hS: 1.04, hDY: -4
        });
      },
      anim(P, t) { P.bsy += Math.sin(t * 16) * 0.03; P.hRot += Math.sin(t * 8) * 0.05; }
    },
    yawn: {
      perches: ['branch', 'fence', 'ground', 'water'],
      target(sp) {
        // おおあくび ＋ のびーっ
        const L0 = sp.legLen + sp.bodyRy * 0.45, nL = 1.25, bsy = 1.12;
        return neutral({
          beak: 1, eyes: 'squeeze', hRot: -0.32, hDY: -2, wN: 1.45, wF: 2.2, wSpread: 1, wS: 1.45,
          bsy, bsx: 0.95, tail: -0.35, nL, fL: nL, dy: -L0 * (nL - 1) - sp.bodyRy * (bsy - 1) * 0.55
        });
      },
      anim(P, t) { P.beak += Math.sin(t * 6) * 0.05; P.wN += Math.sin(t * 4) * 0.06; }
    },
    cross: {
      perches: ['branch', 'fence', 'ground', 'water'],
      target(sp) {
        const L0 = sp.legLen + sp.bodyRy * 0.45;
        return neutral({ eyes: 'cross', eyeK: 1.4, prop: 'butterfly', propT: 1, hRot: 0.12, hS: 1.08, blush: 0.6, wN: 1.5, wF: 1.3, wSpread: 0.8, piv: 1, rot: -0.12, tail: 0.5, nL: 1.08, fL: 1.08, dy: -L0 * 0.08 });
      },
      anim(P, t) { P.hRot += Math.sin(t * 3) * 0.03; }
    },
    split: {
      perches: ['branch', 'fence', 'ground'],
      target(sp) {
        const bcy = bodyCY(sp);
        const nL = sp.legLen > 50 ? 1.0 : 1.9;
        const L = (sp.legLen + sp.bodyRy * 0.45) * nL;
        const drop = Math.max(0, -bcy - sp.bodyRy * 0.55 - L * Math.cos(1.5) - 2);
        return neutral({
          nA: -1.5, fA: 1.5, nL, fL: nL, dy: Math.min(drop, -bcy - sp.bodyRy - 2),
          wN: 1.3, wF: 1.7, wSpread: 1, eyes: 'happy', beak: 0.3, tail: 0.6, tailSpread: 0.6, blush: 0.35, hRot: -0.1
        });
      },
      anim(P, t) { P.wN += Math.sin(t * 9) * 0.08; P.wF -= Math.sin(t * 9) * 0.08; P.hRot += Math.sin(t * 4.5) * 0.06; }
    },
    onback: {
      perches: ['branch', 'fence', 'ground'],
      target(sp) {
        const bcy = bodyCY(sp);
        const ry = sp.bodyRy, rx = sp.bodyRx, hr = sp.headR;
        // からだを ひっくりかえして、あたまは よこに ごろん
        const wantX = rx * 0.78 + hr * 0.55, wantY = -(ry - hr * 0.95);
        return neutral({
          rot: PI, dy: -(ry + 1) - bcy, dx: -6,
          hDX: wantX - sp.headX, hDY: wantY - sp.headY, hRot: -PI - 0.75,
          nA: 0.32, fA: -0.32, nL: 1.1, fL: 1.1,
          eyes: 'happy', blush: 0.7, beak: 0.3, wN: 0.75, wF: -2.3, wSpread: 0.5, tail: -0.5
        });
      },
      anim(P, t) { P.nA += Math.sin(t * 7) * 0.25; P.fA += Math.sin(t * 7 + 1.4) * 0.25; P.rot += Math.sin(t * 3.5) * 0.025; }
    }
  };
  const POSE_KEYS = Object.keys(POSES);

  /* ---------- ちいさな ヘルパー ---------- */
  function mark(ctx, bb, x, y, r) {
    if (!bb || !ctx.getTransform) return;
    const m = ctx.getTransform();
    const px = m.a * x + m.c * y + m.e, py = m.b * x + m.d * y + m.f;
    const s = Math.hypot(m.a, m.b) * (r || 0);
    if (px - s < bb.x0) bb.x0 = px - s; if (px + s > bb.x1) bb.x1 = px + s;
    if (py - s < bb.y0) bb.y0 = py - s; if (py + s > bb.y1) bb.y1 = py + s;
  }
  function ell(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, PI * 2); }
  function fillStroke(ctx, fill, line, lw) {
    ctx.fillStyle = fill; ctx.fill();
    if (line) { ctx.lineWidth = lw || 3.2; ctx.strokeStyle = line; ctx.stroke(); }
  }

  /* ---------- はね ---------- */
  function wingPath(ctx, L, W, spread) {
    const tipL = L * (1 + spread * 0.14);
    ctx.beginPath();
    ctx.moveTo(-2, -W * 0.38);
    ctx.bezierCurveTo(L * 0.35, -W * 0.78, L * 0.82, -W * 0.55, tipL, -W * 0.04);
    // した がわ（はねの ゆび）
    const pts = [
      [L * 0.80, W * 0.30], [L * 0.56, W * 0.46], [L * 0.30, W * 0.46], [0, W * 0.34]
    ];
    let px = tipL, py = -W * 0.04;
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const mx = (px + x) / 2, my = (py + y) / 2;
      const dx = x - px, dy = y - py, len = Math.hypot(dx, dy) || 1;
      const nx = dy / len, ny = -dx / len; // 外がわ
      const bulge = (i < 3 ? spread * W * 0.3 : 0) + W * 0.06;
      ctx.quadraticCurveTo(mx - nx * bulge, my - ny * bulge, x, y);
      px = x; py = y;
    }
    ctx.closePath();
  }
  function drawWing(ctx, sp, ax, ay, w, P, far, bb) {
    const a = PI - 0.32 + w;
    const L = sp.wingL * P.wS, W = sp.wingW * P.wS;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(a);
    wingPath(ctx, L, W, P.wSpread);
    const g = ctx.createLinearGradient(0, -W * 0.5, 0, W * 0.5);
    g.addColorStop(0, far ? sp.wing2 : sp.wing);
    g.addColorStop(1, sp.wing2);
    fillStroke(ctx, g, sp.line, 3);
    // もよう
    ctx.save();
    wingPath(ctx, L, W, P.wSpread); ctx.clip();
    if (sp.wingBar) {
      ctx.strokeStyle = sp.wingBar; ctx.lineWidth = 4; ctx.globalAlpha = far ? 0.5 : 0.9;
      ctx.beginPath(); ctx.moveTo(L * 0.25, -W * 0.5); ctx.quadraticCurveTo(L * 0.32, 0, L * 0.22, W * 0.5); ctx.stroke();
      if (sp === SPECIES.parakeet) {
        ctx.strokeStyle = sp.wing2; ctx.lineWidth = 2.5;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(L * (0.45 + i * 0.16), -W * 0.1, W * 0.22, 0.2, PI - 0.2); ctx.stroke(); }
      }
    }
    ctx.globalAlpha = 0.35; ctx.strokeStyle = sp.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(L * 0.45, W * 0.1); ctx.quadraticCurveTo(L * 0.7, W * 0.12, L * 0.92, -W * 0.02); ctx.stroke();
    ctx.restore();
    mark(ctx, bb, L, 0, 6); mark(ctx, bb, L * 0.5, -W * 0.5, 4); mark(ctx, bb, L * 0.5, W * 0.5, 4);
    ctx.restore();
  }

  /* ---------- しっぽ ---------- */
  function drawTail(ctx, sp, ax, ay, P, bb) {
    ctx.save();
    ctx.translate(ax, ay);
    const base = PI + 0.42 + P.tail;
    ctx.rotate(base);
    const t = sp.tailType;
    let L = 30, W = 13, n = 3;
    if (t === 'long') { L = 46; W = 12; }
    if (t === 'parakeet') { L = 66; W = 10; n = 2; }
    if (t === 'enaga') { L = 80; W = 10; n = 2; }
    if (t === 'duck') { L = 26; W = 16; n = 1; }
    const spreadA = 0.2 + P.tailSpread * 0.28;
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * spreadA;
      ctx.save();
      ctx.rotate(off);
      ctx.beginPath();
      if (t === 'duck') {
        ctx.moveTo(-4, -W * 0.6); ctx.quadraticCurveTo(L * 0.7, -W * 0.7, L, -W * 0.9);
        ctx.quadraticCurveTo(L * 0.6, W * 0.2, -4, W * 0.6);
      } else {
        ctx.moveTo(-4, -W * 0.5);
        ctx.quadraticCurveTo(L * 0.5, -W * 0.75, L, -W * 0.15);
        ctx.quadraticCurveTo(L + W * 0.45, W * 0.15, L * 0.92, W * 0.45);
        ctx.quadraticCurveTo(L * 0.5, W * 0.7, -4, W * 0.5);
      }
      ctx.closePath();
      fillStroke(ctx, sp.tail, sp.line, 2.8);
      if (t === 'enaga') { // しろい ふち
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(L * 0.2, W * 0.32); ctx.quadraticCurveTo(L * 0.6, W * 0.4, L * 0.9, W * 0.25); ctx.stroke();
      }
      mark(ctx, bb, L, 0, 6);
      ctx.restore();
    }
    ctx.restore();
  }

  /* ---------- あし ---------- */
  function drawLeg(ctx, sp, hx, hy, ang, tuck, lenMul, L0, bb, far) {
    if (tuck >= 0.98) return;
    const L = L0 * lenMul * (1 - tuck);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const col = far ? shade(sp.leg, -0.12) : sp.leg;
    const lw = sp.knee ? 5.5 : 5;
    const kx = sp.knee ? -7 : 0;
    // ふちどり
    ctx.strokeStyle = sp.line; ctx.lineWidth = lw + 3;
    ctx.beginPath(); ctx.moveTo(0, 0); if (sp.knee) ctx.lineTo(kx, L * 0.52); ctx.lineTo(0, L); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(0, 0); if (sp.knee) ctx.lineTo(kx, L * 0.52); ctx.lineTo(0, L); ctx.stroke();
    if (sp.knee) { ctx.beginPath(); ctx.arc(kx, L * 0.52, 4.2, 0, PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = sp.line; ctx.stroke(); }
    // ゆび
    ctx.translate(0, L);
    if (sp.webbed) {
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(15, -2); ctx.quadraticCurveTo(17, 3, 14, 5); ctx.lineTo(-4, 3); ctx.closePath();
      fillStroke(ctx, col, sp.line, 2.2);
    } else {
      const toes = [[-0.35, 10], [0.02, 12], [0.42, 10]];
      for (const [a, l] of toes) {
        const ex = Math.cos(a) * l, ey = Math.sin(a) * l * 0.55;
        ctx.strokeStyle = sp.line; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ex, ey); ctx.stroke();
      }
      ctx.strokeStyle = sp.line; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-7, 1); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-7, 1); ctx.stroke();
    }
    mark(ctx, bb, 0, 0, 10);
    ctx.restore();
  }

  /* ---------- いろ ---------- */
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }

  /* ---------- め ---------- */
  function drawEye(ctx, sp, x, y, s, kind, P, side, time) {
    const lx = P.lookX, ly = P.lookY;
    ctx.save();
    ctx.lineCap = 'round';
    const dark = '#2a2228';
    if (sp.owl && (kind === 'open' || kind === 'wide' || kind === 'cross')) {
      const R = 11.5 * s * (kind === 'wide' ? 1.12 : 1);
      ell(ctx, x, y, R, R); fillStroke(ctx, '#ffd23a', sp.line, 2.4);
      let px = lx * R * 0.35, py = ly * R * 0.35;
      if (kind === 'cross') px = side * -R * 0.42;
      const pr = R * (kind === 'wide' ? 0.42 : 0.55);
      ell(ctx, x + px, y + py, pr, pr); ctx.fillStyle = dark; ctx.fill();
      ell(ctx, x + px - pr * 0.35, y + py - pr * 0.4, pr * 0.32, pr * 0.32); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.restore(); return;
    }
    if (kind === 'open') {
      const ox = lx * 2 * s, oy = ly * 2 * s;
      ell(ctx, x + ox, y + oy, 5.3 * s, 6.9 * s); ctx.fillStyle = dark; ctx.fill();
      ell(ctx, x + ox - 1.6 * s, y + oy - 2.5 * s, 2.2 * s, 2.2 * s); ctx.fillStyle = '#fff'; ctx.fill();
      ell(ctx, x + ox + 1.8 * s, y + oy + 2.4 * s, 1 * s, 1 * s); ctx.fill();
    } else if (kind === 'wide' || kind === 'cross') {
      const R = 8.2 * s;
      ell(ctx, x, y, R, R * 1.08); fillStroke(ctx, '#fff', dark, 2.2);
      let px = lx * R * 0.4, py = ly * R * 0.4;
      if (kind === 'cross') { px = side * -R * 0.45; py = R * 0.12; }
      ell(ctx, x + px, y + py, R * 0.46, R * 0.5); ctx.fillStyle = dark; ctx.fill();
      ell(ctx, x + px - R * 0.15, y + py - R * 0.2, R * 0.15, R * 0.15); ctx.fillStyle = '#fff'; ctx.fill();
    } else if (kind === 'closed') {
      ctx.strokeStyle = dark; ctx.lineWidth = 2.6 * Math.max(1, s);
      ctx.beginPath(); ctx.arc(x, y - 2 * s, 5.5 * s, 0.15 * PI, 0.85 * PI); ctx.stroke();
    } else if (kind === 'happy') {
      ctx.strokeStyle = dark; ctx.lineWidth = 2.8 * Math.max(1, s);
      ctx.beginPath(); ctx.arc(x, y + 3 * s, 5.8 * s, 1.15 * PI, 1.85 * PI); ctx.stroke();
    } else if (kind === 'squeeze') {
      ctx.strokeStyle = dark; ctx.lineWidth = 3.2 * Math.max(1, s);
      const d = -side; // 左め：＞  右め：＜
      ctx.beginPath();
      ctx.moveTo(x - 5 * s * d, y - 5 * s); ctx.lineTo(x + 4 * s * d, y); ctx.lineTo(x - 5 * s * d, y + 5 * s);
      ctx.stroke();
    } else if (kind === 'dot') {
      ell(ctx, x, y + 2, 2.9 * s, 3.2 * s); ctx.fillStyle = dark; ctx.fill();
      ell(ctx, x - 0.9 * s, y + 0.8, 0.9 * s, 0.9 * s); ctx.fillStyle = '#fff'; ctx.fill();
    } else if (kind === 'shy') {
      ctx.strokeStyle = dark; ctx.lineWidth = 2.6 * Math.max(1, s);
      ctx.beginPath(); ctx.moveTo(x - 5 * s, y); ctx.lineTo(x + 5 * s, y); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- くちばし ---------- */
  function drawBeak(ctx, sp, fx, o) {
    const t = sp.beakType;
    ctx.save();
    ctx.lineJoin = 'round';
    if (t === 'small' || t === 'tiny') {
      const k = t === 'tiny' ? 0.6 : 1;
      const hx = fx - 2 * k, hy = 7.5 * k + 1;
      const L = 18 * k, H = 6.5 * k;
      if (o > 0.02) { // くちの なか
        ctx.save(); ctx.translate(hx, hy);
        ctx.beginPath(); ctx.moveTo(0, -1);
        ctx.lineTo(Math.cos(-o * 0.3) * L * 0.9, Math.sin(-o * 0.3) * L * 0.9 - 1);
        ctx.lineTo(Math.cos(o * 1.0) * L * 0.8, Math.sin(o * 1.0) * L * 0.8 + 1);
        ctx.closePath(); ctx.fillStyle = '#d9466b'; ctx.fill();
        ctx.restore();
      }
      // した
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(o * 1.0);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.85, 1.5 * k); ctx.quadraticCurveTo(L * 0.3, H * 0.9, 0, H * 0.7); ctx.closePath();
      fillStroke(ctx, sp.beak2, sp.line, 2.2); ctx.restore();
      // うえ
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-o * 0.3);
      ctx.beginPath(); ctx.moveTo(0, -H * 0.85); ctx.quadraticCurveTo(L * 0.55, -H * 0.7, L, 0.5); ctx.quadraticCurveTo(L * 0.5, 1.8, 0, 1.2); ctx.closePath();
      fillStroke(ctx, sp.beak, sp.line, 2.2); ctx.restore();
    } else if (t === 'hook' || t === 'owl') {
      const k = t === 'owl' ? 0.9 : 1;
      const hx = t === 'owl' ? fx : fx + 1, hy = t === 'owl' ? 6 : 5;
      if (o > 0.02) {
        ctx.save(); ctx.translate(hx, hy + 4);
        ell(ctx, 0, 6 * o, 6 * k, 7 * o + 1); ctx.fillStyle = '#d9466b'; ctx.fill();
        ctx.restore();
      }
      ctx.save(); ctx.translate(hx, hy + 8 * o);
      ctx.beginPath(); ctx.moveTo(-5 * k, 2); ctx.quadraticCurveTo(0, 7 * k, 5 * k, 2); ctx.lineTo(4 * k, 5); ctx.quadraticCurveTo(0, 9 * k, -4 * k, 5); ctx.closePath();
      fillStroke(ctx, sp.beak2, sp.line, 2); ctx.restore();
      ctx.save(); ctx.translate(hx, hy - 3 * o);
      ctx.beginPath(); ctx.moveTo(-7 * k, -3); ctx.quadraticCurveTo(0, -8 * k, 8 * k, -2); ctx.quadraticCurveTo(9 * k, 7 * k, 2 * k, 12 * k); ctx.quadraticCurveTo(0, 4, -7 * k, 2); ctx.closePath();
      fillStroke(ctx, sp.beak, sp.line, 2.2); ctx.restore();
    } else if (t === 'duck') {
      const hx = fx - 2, hy = 5;
      if (o > 0.02) {
        ctx.save(); ctx.translate(hx, hy);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-o * 0.5) * 24, Math.sin(-o * 0.5) * 24); ctx.lineTo(Math.cos(o * 0.55) * 22, Math.sin(o * 0.55) * 22 + 4); ctx.closePath();
        ctx.fillStyle = '#d9466b'; ctx.fill(); ctx.restore();
      }
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(o * 0.55);
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(24, 3); ctx.quadraticCurveTo(28, 6, 24, 9); ctx.lineTo(1, 8); ctx.closePath();
      fillStroke(ctx, sp.beak2, sp.line, 2.2); ctx.restore();
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-o * 0.5);
      ctx.beginPath(); ctx.moveTo(-1, -6); ctx.quadraticCurveTo(14, -9, 27, -3); ctx.quadraticCurveTo(32, 1, 27, 4); ctx.quadraticCurveTo(12, 5, 0, 4); ctx.closePath();
      fillStroke(ctx, sp.beak, sp.line, 2.4);
      ell(ctx, 8, -3, 1.6, 1); ctx.fillStyle = sp.beak2; ctx.fill();
      ctx.restore();
    } else if (t === 'flamingo') {
      const hx = fx - 1, hy = 3;
      if (o > 0.02) {
        ctx.save(); ctx.translate(hx, hy);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-o * 0.5) * 18, Math.sin(-o * 0.5) * 18); ctx.lineTo(Math.cos(o * 0.5) * 16, Math.sin(o * 0.5) * 16 + 4); ctx.closePath();
        ctx.fillStyle = '#d9466b'; ctx.fill(); ctx.restore();
      }
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-o * 0.5);
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.quadraticCurveTo(12, -7, 17, 0); ctx.quadraticCurveTo(22, 8, 17, 18); ctx.quadraticCurveTo(13, 10, 8, 7); ctx.lineTo(0, 5); ctx.closePath();
      fillStroke(ctx, sp.beak, sp.line, 2.2);
      ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(30, -8); ctx.lineTo(30, 25); ctx.lineTo(10, 25); ctx.lineTo(14, 4); ctx.closePath(); ctx.fillStyle = sp.beak2; ctx.fill(); ctx.restore();
      ctx.restore();
    }
    ctx.restore();
  }

  /* ---------- かざり ---------- */
  function drawCrest(ctx, sp, r, behind) {
    const c = sp.crest;
    if (!c) return;
    ctx.save();
    ctx.lineJoin = 'round';
    if (c === 'tuft' && behind) {
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(-4 + i * 6, -r + 3); ctx.rotate(-0.5 + i * 0.25);
        ctx.beginPath(); ctx.moveTo(-3, 2); ctx.quadraticCurveTo(-4, -12, 3, -14); ctx.quadraticCurveTo(1, -5, 4, 2); ctx.closePath();
        fillStroke(ctx, sp.head, sp.line, 2.2); ctx.restore();
      }
    } else if (c === 'crest' && behind) {
      ctx.beginPath(); ctx.moveTo(-6, -r + 6); ctx.quadraticCurveTo(-14, -r - 14, -30, -r - 8); ctx.quadraticCurveTo(-18, -r - 2, -20, -r + 6);
      ctx.quadraticCurveTo(-12, -r + 2, -10, -r + 12); ctx.closePath(); fillStroke(ctx, sp.head, sp.line, 2.4);
    } else if (c === 'ears' && behind) {
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(s * r * 0.35, -r * 0.82); ctx.quadraticCurveTo(s * r * 0.75, -r * 1.35, s * r * 0.92, -r * 1.25);
        ctx.quadraticCurveTo(s * r * 0.9, -r * 0.8, s * r * 0.72, -r * 0.55); ctx.closePath();
        fillStroke(ctx, sp.head, sp.line, 2.6);
      }
    } else if (c === 'curl' && !behind) {
      ctx.strokeStyle = sp.line; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-2, -r + 1); ctx.quadraticCurveTo(-4, -r - 10, 4, -r - 11); ctx.quadraticCurveTo(10, -r - 9, 6, -r - 4); ctx.stroke();
    } else if (c === 'fluff' && behind) {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 5; i++) { const a = -PI * 0.85 + i * 0.32; ell(ctx, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 7, 6); ctx.fill(); }
    }
    ctx.restore();
  }

  /* ---------- こもの（あわ・ちょうちょ） ---------- */
  function drawProp(ctx, sp, P, fx, time) {
    if (P.prop === 'bubble') {
      const k = P.propT;
      const r = (9 + 9 * (0.5 + 0.5 * Math.sin(time * 2.6))) * k;
      const bx = fx + 18 + r * 0.6, by = 12 + r * 0.3;
      ell(ctx, bx, by, r, r); ctx.fillStyle = 'rgba(205,238,255,0.45)'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(110,165,220,0.9)'; ctx.stroke();
      ell(ctx, bx - r * 0.35, by - r * 0.35, r * 0.22, r * 0.16, -0.6); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    } else if (P.prop === 'butterfly') {
      const k = P.propT;
      const tx = fx + 30, ty = 3;
      const fly = 1 - k;
      const x = tx + fly * 70 + Math.sin(time * 5) * 10 * fly, y = ty - fly * 60 + Math.cos(time * 6) * 8 * fly;
      drawButterfly(ctx, x, y, time, 1.25);
    }
  }
  function drawButterfly(ctx, x, y, time, s, c1, c2) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.25);
    const f = 0.35 + 0.65 * Math.abs(Math.sin(time * 9));
    c1 = c1 || '#ff8fc8'; c2 = c2 || '#b98cff';
    for (const side of [-1, 1]) {
      ctx.save(); ctx.scale(side * f, 1);
      ell(ctx, 7, -6, 8, 7, -0.5); fillStroke(ctx, c1, '#7a3a6a', 1.6);
      ell(ctx, 6, 5, 6, 5, 0.4); fillStroke(ctx, c2, '#7a3a6a', 1.6);
      ell(ctx, 8, -7, 2.4, 2.4); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#4a2a40'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(-3, -14, -6, -15); ctx.moveTo(0, -8); ctx.quadraticCurveTo(3, -14, 6, -15); ctx.stroke();
    ctx.restore();
  }

  /* ---------- あたま ---------- */
  function drawHead(ctx, sp, P, time, bb) {
    const r = sp.headR;
    const fx = sp.faceX;
    drawCrest(ctx, sp, r, true);
    // あたま
    ell(ctx, 0, 0, r, r);
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.05);
    g.addColorStop(0, sp.head2); g.addColorStop(1, sp.head);
    ctx.fillStyle = g; ctx.fill();
    if (P.hMerge < 0.5) { ctx.lineWidth = 3.2; ctx.strokeStyle = sp.line; ctx.globalAlpha = 1 - P.hMerge * 2; ctx.stroke(); ctx.globalAlpha = 1; }
    if (sp.face) {
      ctx.save(); ell(ctx, 0, 0, r - 1.5, r - 1.5); ctx.clip();
      if (sp.owl) {
        ell(ctx, -15, -4, 17, 17); ctx.fillStyle = sp.face; ctx.fill();
        ell(ctx, 15, -4, 17, 17); ctx.fill();
        ell(ctx, 0, 12, 22, 16); ctx.fill();
      } else {
        ell(ctx, fx + 6, r * 0.32, r * 0.78, r * 0.62); ctx.fillStyle = sp.face; ctx.fill();
      }
      ctx.restore();
    }
    if (sp === SPECIES.parakeet) { // おでこの もよう
      ctx.save(); ell(ctx, 0, 0, r - 1.5, r - 1.5); ctx.clip();
      ctx.strokeStyle = '#d8b62a'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-r * 0.55, -r * 0.2 + i * 7, 6, -0.3, PI * 0.8); ctx.stroke(); }
      ctx.restore();
    }
    if (sp === SPECIES.enaga) { // まゆ
      ctx.save(); ell(ctx, 0, 0, r - 1.5, r - 1.5); ctx.clip();
      ctx.restore();
    }
    // ほっぺ
    const cheekA = 0.45 + P.blush * 0.5;
    const e1x = sp.owl ? -15 : fx - 11, e2x = sp.owl ? 15 : fx + 11, ey = sp.owl ? -5 : -4;
    ctx.globalAlpha = cheekA;
    ctx.fillStyle = sp.cheek;
    const cy = sp.owl ? 13 : 9;
    ell(ctx, e1x - 4, ey + cy, 6.5 + P.blush * 2, 4.2 + P.blush); ctx.fill();
    ell(ctx, e2x + 5, ey + cy - 1, 5.5 + P.blush * 2, 3.8 + P.blush); ctx.fill();
    ctx.globalAlpha = 1;
    if (P.blush > 0.55) {
      ctx.strokeStyle = 'rgba(230,70,110,' + ((P.blush - 0.55) * 2) + ')'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(e1x - 9 + i * 4, ey + cy + 3); ctx.lineTo(e1x - 6 + i * 4, ey + cy - 3); ctx.stroke();
      }
    }
    // め
    const es = sp.eyeS * P.eyeK;
    drawEye(ctx, sp, e1x, ey, es, P.eyes, P, -1, time);
    drawEye(ctx, sp, e2x, ey - 1, es * 0.94, P.eyes, P, 1, time);
    // くちばし
    drawBeak(ctx, sp, sp.owl ? 0 : fx + (sp.beakType === 'tiny' ? 4 : 2), P.beak);
    drawCrest(ctx, sp, r, false);
    // あせ
    if (P.sweat > 0.05) {
      ctx.save(); ctx.translate(r * 0.85, -r * 0.55); ctx.scale(P.sweat, P.sweat);
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(7, 2, 0, 6); ctx.quadraticCurveTo(-7, 2, 0, -9); ctx.closePath();
      fillStroke(ctx, '#8fd3ff', '#3f8fd0', 1.8);
      ell(ctx, -1.5, 0, 1.4, 2.2); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.restore();
    }
    drawProp(ctx, sp, P, fx, time);
    mark(ctx, bb, 0, 0, r + 4);
  }

  /* ---------- ぜんたい ---------- */
  function draw(ctx, sp, P, time, bb) {
    const bcx = 0, bcy = bodyCY(sp);
    const pvy = bcy * (1 - P.piv);
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.scale(P.sqx, P.sqy);
    ctx.translate(P.dx, P.dy);
    ctx.translate(0, pvy); ctx.rotate(P.rot); ctx.translate(0, -pvy);
    const rx = sp.bodyRx * P.bsx, ry = sp.bodyRy * P.bsy;
    const hipY = bcy + ry * 0.55;
    const L0 = sp.legLen + sp.bodyRy * 0.45;
    // あし
    drawLeg(ctx, sp, bcx - 7 * P.bsx, hipY, P.fA, P.fT, P.fL, L0, bb, true);
    drawLeg(ctx, sp, bcx + 7 * P.bsx, hipY, P.nA, P.nT, P.nL, L0, bb, false);
    // とおい はね
    const farWing = () => drawWing(ctx, sp, bcx + rx * 0.12, bcy - ry * 0.32, P.wF, P, true, bb);
    if (P.wFF < 0.5) farWing();
    // しっぽ
    drawTail(ctx, sp, bcx - rx * 0.8, bcy + ry * 0.05, P, bb);
    // くび（フラミンゴ）
    const hx = bcx + sp.headX * P.bsx + P.hDX, hy = bcy + sp.headY * P.bsy + P.hDY;
    if (sp.neck) {
      const sx = bcx + rx * 0.62, sy = bcy - ry * 0.35;
      const ex = hx - 4, ey = hy + sp.headR * 0.6;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(sx + 38, sy - 30, ex - 40, ey + 40, ex, ey);
      ctx.strokeStyle = sp.line; ctx.lineWidth = 17; ctx.stroke();
      ctx.strokeStyle = sp.body; ctx.lineWidth = 11.5; ctx.stroke();
      mark(ctx, bb, (sx + ex) / 2, (sy + ey) / 2, 10);
    }
    // からだ
    ell(ctx, bcx, bcy, rx, ry);
    const g = ctx.createRadialGradient(bcx - rx * 0.3, bcy - ry * 0.45, Math.min(rx, ry) * 0.1, bcx, bcy, Math.max(rx, ry) * 1.05);
    g.addColorStop(0, sp.body2); g.addColorStop(1, sp.body);
    fillStroke(ctx, g, sp.line, 3.4);
    // おなか
    ctx.save(); ell(ctx, bcx, bcy, rx - 1.6, ry - 1.6); ctx.clip();
    ell(ctx, bcx + rx * 0.22, bcy + ry * 0.3, rx * 0.68, ry * 0.66); ctx.fillStyle = sp.belly; ctx.fill();
    if (sp.owl) {
      ctx.strokeStyle = 'rgba(140,95,55,0.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const x = bcx + rx * (0.0 + j * 0.25), y = bcy + ry * (0.05 + i * 0.25);
        ctx.beginPath(); ctx.moveTo(x - 4, y - 2); ctx.lineTo(x, y + 2); ctx.lineTo(x + 4, y - 2); ctx.stroke();
      }
    }
    if (sp === SPECIES.sparrow) {
      ell(ctx, bcx + rx * 0.55, bcy - ry * 0.75, rx * 0.2, ry * 0.18); ctx.fillStyle = '#3a2a22'; ctx.globalAlpha = 0.0; ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.restore();
    mark(ctx, bb, bcx - rx, bcy, 0); mark(ctx, bb, bcx + rx, bcy, 0); mark(ctx, bb, bcx, bcy - ry, 0); mark(ctx, bb, bcx, bcy + ry, 0);
    if (P.wFF >= 0.5) farWing();
    // ちかい はね
    const nearWing = () => drawWing(ctx, sp, bcx - rx * 0.06, bcy - ry * 0.12, P.wN, P, false, bb);
    if (P.wFront < 0.5) nearWing();
    // あたま
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(P.hRot);
    ctx.scale(P.hS * (P.hFlip > 0.5 ? -1 : 1), P.hS);
    drawHead(ctx, sp, P, time, bb);
    ctx.restore();
    if (P.wFront >= 0.5) nearWing();
    ctx.restore();
  }

  /* ---------- アイコン（アルバムの メダル） ---------- */
  function renderIcon(canvas, poseKey, spKey, silhouette, time) {
    const sp = SPECIES[spKey || 'chick'];
    const tmp = document.createElement('canvas');
    tmp.width = 520; tmp.height = 520;
    const c = tmp.getContext('2d');
    const P = poseKey ? POSES[poseKey].target(sp, 'ground') : neutral();
    if (poseKey) POSES[poseKey].anim(P, time || 0.3, sp);
    const bb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    c.save(); c.translate(260, 360); draw(c, sp, P, time || 0.3, bb); c.restore();
    const out = canvas.getContext('2d');
    out.clearRect(0, 0, canvas.width, canvas.height);
    const bw = bb.x1 - bb.x0, bh = bb.y1 - bb.y0;
    const pad = canvas.width * 0.1;
    const s = Math.min((canvas.width - pad * 2) / bw, (canvas.height - pad * 2) / bh);
    const dw = bw * s, dh = bh * s;
    if (silhouette) {
      const t2 = document.createElement('canvas'); t2.width = tmp.width; t2.height = tmp.height;
      const c2 = t2.getContext('2d'); c2.drawImage(tmp, 0, 0);
      c2.globalCompositeOperation = 'source-in'; c2.fillStyle = silhouette; c2.fillRect(0, 0, t2.width, t2.height);
      out.drawImage(t2, bb.x0, bb.y0, bw, bh, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
    } else {
      out.drawImage(tmp, bb.x0, bb.y0, bw, bh, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
    }
  }

  return { SPECIES, POSES, POSE_KEYS, neutral, lerpP, draw, bodyCY, renderIcon, drawButterfly, shade };
})();
