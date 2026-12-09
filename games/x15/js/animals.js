'use strict';
// Shiba dog, tabby cat and rabbit: drawn from parts, posed by a few parameters.
(function () {
  const X = window.X;
  const A = (X.Animals = {});

  // ---------- helpers ----------
  function smoothClosed(ctx, P) {
    const n = P.length;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n],
        p1 = P[i],
        p2 = P[(i + 1) % n],
        p3 = P[(i + 2) % n];
      if (i === 0) ctx.moveTo(p1[0], p1[1]);
      const c1x = p1[0] + (p2[0] - p0[0]) / 6,
        c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6,
        c2y = p2[1] - (p3[1] - p1[1]) / 6;
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
    }
    ctx.closePath();
  }
  const add = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s];
  function frame(H, Sh) {
    const dx = Sh[0] - H[0],
      dy = Sh[1] - H[1];
    const l = Math.hypot(dx, dy) || 1;
    const u = [dx / l, dy / l];
    const n = [u[1], -u[0]]; // "up" side of the body
    return { u, n, l, m: [(H[0] + Sh[0]) / 2, (H[1] + Sh[1]) / 2] };
  }
  function leg(ctx, hip, foot, l1, l2, bend, w0, w1, col0, col1, paw) {
    const k = X.ik(hip[0], hip[1], foot[0], foot[1], l1, l2, bend);
    const g = ctx.createLinearGradient(hip[0], hip[1], foot[0], foot[1]);
    g.addColorStop(0, col0);
    g.addColorStop(1, col1);
    ctx.fillStyle = g;
    X.limb(ctx, [hip, k, foot], [w0, (w0 + w1) * 0.55, w1]);
    ctx.fill();
    ctx.fillStyle = paw || col1;
    X.ell(ctx, foot[0] + 2, foot[1] - w1 * 0.35, w1 * 0.75, w1 * 0.5);
    ctx.fill();
    return k;
  }
  function eye(ctx, x, y, r, iris, blink, slit) {
    ctx.save();
    ctx.translate(x, y);
    const o = 1 - blink;
    if (o < 0.15) {
      ctx.strokeStyle = 'rgba(30,20,12,0.9)';
      ctx.lineWidth = r * 0.4;
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.quadraticCurveTo(0, r * 0.5, r, 0);
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.scale(1, o);
    ctx.fillStyle = '#1b120c';
    X.ell(ctx, 0, 0, r * 1.12, r * 0.95);
    ctx.fill();
    if (iris) {
      ctx.fillStyle = iris;
      X.ell(ctx, 0.2, 0, r * 0.88, r * 0.8);
      ctx.fill();
      ctx.fillStyle = '#120a06';
      if (slit) X.ell(ctx, 0.3, 0, r * 0.22, r * 0.7);
      else X.ell(ctx, 0.3, 0, r * 0.45, r * 0.45);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    X.ell(ctx, r * 0.32, -r * 0.35, r * 0.3, r * 0.26);
    ctx.fill();
    ctx.restore();
  }
  function shadow(ctx, a, w) {
    const z = a.z || 0;
    X.blob(ctx, a.x + w * 0.14 + z * 0.66, a.y + 2 + z * 0.09, w * (1 - Math.min(0.4, z * 0.003)), w * 0.2, 0.38);
  }

  // ---------- base object ----------
  function base(kind, x, y) {
    return {
      kind,
      x,
      y,
      z: 0,
      vz: 0,
      face: -1,
      lean: 0,
      sit: 0,
      fall: 0,
      crouch: 0,
      head: 0,
      mouth: 0,
      tongue: 0,
      wag: 0.3,
      tailPh: Math.random() * 6,
      breath: Math.random() * 6,
      blink: 0,
      blinkT: 1 + Math.random() * 3,
      walk: 0,
      walking: 0,
      spin: 0,
      t: 0,
      hold: true,
      lap: 0,
      groom: 0,
      ear: 0,
      nose: 0,
    };
  }
  A.make = function (kind, x, y) {
    const a = base(kind, x, y);
    a.sc = kind === 'dog' ? 1.55 : kind === 'cat' ? 1.45 : 1.5;
    return a;
  };

  A.tick = function (a, dt) {
    a.t += dt;
    a.breath += dt * (a.kind === 'rabbit' ? 5 : a.tongue > 0.5 ? 9 : 2.4);
    a.tailPh += dt * (3 + a.wag * 14);
    a.blinkT -= dt;
    if (a.blinkT <= 0) {
      a.blink = 1;
      a.blinkT = 2 + Math.random() * 4;
    }
    a.blink = Math.max(0, a.blink - dt * 7);
    if (a.kind === 'rabbit') a.nose += dt * 14;
    if (a.vz !== 0 || a.z > 0) {
      a.vz -= 1400 * dt;
      a.z += a.vz * dt;
      if (a.z <= 0) {
        a.z = 0;
        a.vz = 0;
      }
    }
  };

  // the point where the rope is held (local -> world)
  A.mouthWorld = function (a) {
    const m = a._mouth || [40, -40];
    return [a.x + m[0] * a.face * a.sc, a.y, -m[1] * a.sc + a.z];
  };

  // ================= SHIBA =================
  function drawDog(ctx, a) {
    const L = a.lean,
      S = Math.max(a.sit, a.fall),
      F = a.fall;
    const br = Math.sin(a.breath) * (a.tongue > 0.5 ? 1.4 : 0.8);
    const wk = a.walking,
      wp = a.walk;
    const dxb = -12 * L;
    let H = [-38 + dxb - 4 * L + S * 6, -46 + 14 * L + S * 26];
    let Sh = [30 + dxb - S * 4, -50 + 4 * L - S * 6 + br * 0.3];
    if (F > 0) {
      Sh = [Sh[0] - F * 6, Sh[1] - F * 8];
      H = [H[0] + F * 4, H[1] + F * 2];
    }
    const fr = frame(H, Sh);
    // feet
    const sw = (p) => Math.sin(wp + p) * 12 * wk;
    const lift = (p) => -Math.max(0, Math.cos(wp + p)) * 7 * wk;
    const fFoot = [
      [36 + 8 * L - S * 6 + sw(0) + F * 10, lift(0) - F * 18],
      [27 + 4 * L - S * 4 + sw(Math.PI) + F * 6, lift(Math.PI) - F * 10],
    ];
    const hFoot = [
      [-30 + 8 * L + S * 22 + sw(Math.PI), lift(Math.PI)],
      [-22 + 8 * L + S * 20 + sw(0), lift(0)],
    ];
    if (a.lap > 0) {
      // drinking: head low, front legs a bit apart
      fFoot[0][0] += 6;
    }
    const RED0 = '#b65f2a',
      RED1 = '#d58a48',
      CREAM = '#f3e3c8';

    // far legs
    leg(ctx, add(Sh, fr.u, -2), fFoot[1], 26, 26, -1, 12, 8, '#9e5426', '#e6cfa8', '#eadbc0');
    leg(ctx, add(H, fr.u, 4), hFoot[1], 24, 26, 1, 13, 8, '#9e5426', '#d9b994', '#e2cfb0');
    // tail (behind body)
    const tw = Math.sin(a.tailPh) * 0.18 * a.wag;
    {
      const tb = add(add(H, fr.n, 16), fr.u, -6);
      ctx.save();
      ctx.translate(tb[0], tb[1]);
      ctx.rotate(Math.atan2(fr.u[1], fr.u[0]) + tw);
      ctx.lineCap = 'round';
      ctx.strokeStyle = RED0;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.bezierCurveTo(-14, -12, -6, -30, 8, -24);
      ctx.bezierCurveTo(18, -20, 14, -8, 6, -10);
      ctx.stroke();
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.bezierCurveTo(-12, -14, -4, -24, 6, -20);
      ctx.stroke();
      ctx.restore();
    }
    // torso
    const rT = 19,
      rS = 21,
      rB = 16 + br * 0.3;
    const P = [
      add(add(H, fr.n, rT), fr.u, -4),
      add(fr.m, fr.n, rT + 3),
      add(Sh, fr.n, rS),
      add(add(Sh, fr.u, rS * 0.95), fr.n, -rS * 0.25),
      add(add(Sh, fr.n, -rS * 0.95), fr.u, 3),
      add(fr.m, fr.n, -rB),
      add(add(H, fr.u, 10), fr.n, -rT * 0.7),
      add(add(H, fr.u, -rT * 1.0), fr.n, -rT * 0.2),
    ];
    const gtop = add(fr.m, fr.n, rT + 4),
      gbot = add(fr.m, fr.n, -rB - 4);
    const g = ctx.createLinearGradient(gtop[0], gtop[1], gbot[0], gbot[1]);
    g.addColorStop(0, '#a9561f');
    g.addColorStop(0.35, RED1);
    g.addColorStop(0.72, '#dca06a');
    g.addColorStop(1, CREAM);
    ctx.fillStyle = g;
    smoothClosed(ctx, P);
    ctx.fill();
    // fur strokes on the back
    ctx.strokeStyle = 'rgba(140,70,30,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const p = add(add(H, fr.u, 6 + i * (fr.l / 10)), fr.n, rT - 2);
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(p[0] - fr.u[0] * 5 - fr.n[0] * 3, p[1] - fr.u[1] * 5 - fr.n[1] * 3);
    }
    ctx.stroke();
    // haunch (near)
    {
      const c = add(add(H, fr.u, 4), fr.n, -2);
      const hg = ctx.createRadialGradient(c[0] - 4, c[1] - 6, 2, c[0], c[1], 20);
      hg.addColorStop(0, '#d98f4d');
      hg.addColorStop(1, '#b4622c');
      ctx.fillStyle = hg;
      X.ell(ctx, c[0], c[1], 18, 16, Math.atan2(fr.u[1], fr.u[0]) - 0.4);
      ctx.fill();
    }
    // near legs
    leg(ctx, add(H, fr.u, 6), hFoot[0], 24, 27, 1, 15, 9, '#c06e34', '#e7d3b2', '#efe1c8');
    // neck + head
    const hp = -0.25 * L + a.head + (S > 0.5 ? -0.15 : 0) + (a.lap > 0 ? 0.9 : 0) + F * -0.3;
    let hc = [Sh[0] + 26 - L * 2, Sh[1] - 20 + L * 16];
    if (a.lap > 0) hc = [Sh[0] + 30, Sh[1] + 22 + Math.sin(a.t * 14) * 2];
    hc[1] += br * 0.4;
    // neck
    ctx.fillStyle = RED1;
    X.limb(ctx, [add(add(Sh, fr.n, 4), fr.u, -6), [(Sh[0] + hc[0]) / 2 + 2, (Sh[1] + hc[1]) / 2], hc], [30, 24, 20]);
    ctx.fill();
    ctx.fillStyle = CREAM;
    X.ell(ctx, Sh[0] + 14, Sh[1] - 2 + L * 4, 11, 14, -0.5);
    ctx.fill();
    // near front leg (over the chest)
    leg(ctx, add(add(Sh, fr.u, 2), fr.n, -4), fFoot[0], 26, 27, -1, 14, 9, '#c47236', '#f0e0c4', '#f4e8d2');
    drawDogHead(ctx, a, hc, hp);
  }

  function drawDogHead(ctx, a, hc, hp) {
    ctx.save();
    ctx.translate(hc[0], hc[1]);
    ctx.rotate(hp);
    const RED = '#c87a3c';
    // far ear
    ctx.fillStyle = '#9a4d1e';
    ctx.beginPath();
    ctx.moveTo(-10, -9);
    ctx.lineTo(-11 + a.ear, -27);
    ctx.lineTo(-1, -12);
    ctx.fill();
    // skull
    const g = ctx.createRadialGradient(-4, -8, 3, 0, 0, 18);
    g.addColorStop(0, '#dc944f');
    g.addColorStop(1, '#b8662e');
    ctx.fillStyle = g;
    X.ell(ctx, 0, 0, 15.5, 14);
    ctx.fill();
    // near ear
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.lineTo(-2 + a.ear, -29);
    ctx.lineTo(7, -11);
    ctx.fill();
    ctx.fillStyle = '#f0d6b4';
    ctx.beginPath();
    ctx.moveTo(-3, -12);
    ctx.lineTo(-1.5 + a.ear * 0.8, -24);
    ctx.lineTo(4, -12);
    ctx.fill();
    // muzzle
    const open = Math.max(a.mouth, a.tongue * 0.7, a.hold ? 0.35 : 0);
    ctx.fillStyle = '#f1dfc2';
    ctx.beginPath();
    ctx.moveTo(4, -6);
    ctx.quadraticCurveTo(14, -6, 24, -1);
    ctx.quadraticCurveTo(28, 2, 26, 5);
    ctx.lineTo(14, 8 + open * 2);
    ctx.quadraticCurveTo(4, 12, 0, 8);
    ctx.closePath();
    ctx.fill();
    // lower jaw
    ctx.fillStyle = '#ead4b2';
    ctx.beginPath();
    ctx.moveTo(4, 8);
    ctx.quadraticCurveTo(14, 9 + open * 7, 22, 6 + open * 6);
    ctx.quadraticCurveTo(16, 13 + open * 6, 4, 12);
    ctx.fill();
    if (open > 0.2) {
      ctx.fillStyle = '#6b2b24';
      ctx.beginPath();
      ctx.moveTo(10, 7);
      ctx.quadraticCurveTo(18, 8 + open * 4, 23, 5 + open * 3);
      ctx.lineTo(23, 5);
      ctx.quadraticCurveTo(16, 6, 10, 7);
      ctx.fill();
    }
    if (a.tongue > 0.1 || a.lap > 0) {
      ctx.fillStyle = '#e97a86';
      const tl = 6 + a.tongue * 6 + (a.lap > 0 ? Math.abs(Math.sin(a.t * 14)) * 5 : 0);
      X.ell(ctx, 18, 9 + open * 4 + tl * 0.5, 4.5, tl * 0.6, 0.2);
      ctx.fill();
    }
    // cheek
    ctx.fillStyle = 'rgba(245,230,206,0.95)';
    X.ell(ctx, 4, 5, 8, 6, 0.2);
    ctx.fill();
    // nose
    ctx.fillStyle = '#1d1512';
    X.ell(ctx, 25.5, -0.5, 3.6, 2.8, 0.3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    X.ell(ctx, 25, -1.6, 1.2, 0.8);
    ctx.fill();
    // brow dot (shiba)
    ctx.fillStyle = 'rgba(246,230,204,0.95)';
    X.ell(ctx, 3, -9, 3, 2, 0.2);
    ctx.fill();
    eye(ctx, 6.5, -3.5, 3, '#5a3416', a.blink, false);
    // whisker dots
    ctx.fillStyle = 'rgba(120,80,50,0.5)';
    for (let i = 0; i < 3; i++) X.ell(ctx, 15 + i * 3, 2, 0.6, 0.6), ctx.fill();
    ctx.restore();
    // mouth point (for the rope) in local coords
    const c = Math.cos(hp),
      s = Math.sin(hp);
    a._mouth = [hc[0] + 16 * c - 7 * s, hc[1] + 16 * s + 7 * c];
  }

  // ================= TABBY CAT =================
  function drawCat(ctx, a) {
    const L = a.lean,
      S = Math.max(a.sit, a.fall),
      F = a.fall;
    const br = Math.sin(a.breath) * 0.6;
    const wk = a.walking,
      wp = a.walk;
    const crouch = Math.max(L * 0.8, a.crouch);
    const dxb = -8 * L;
    let H = [-30 + dxb + S * 6, -34 + crouch * 10 + S * 22];
    let Sh = [24 + dxb - S * 6, -34 + crouch * 8 - S * 12 + br * 0.2];
    if (F > 0) {
      Sh = [Sh[0] - F * 4, Sh[1] - F * 6];
    }
    const fr = frame(H, Sh);
    const sw = (p) => Math.sin(wp + p) * 10 * wk;
    const lift = (p) => -Math.max(0, Math.cos(wp + p)) * 6 * wk;
    const fFoot = [
      [34 + 10 * L - S * 8 + sw(0) + F * 8, lift(0) - F * 14],
      [26 + 6 * L - S * 6 + sw(Math.PI) + F * 4, lift(Math.PI) - F * 8],
    ];
    const hFoot = [
      [-26 + 6 * L + S * 20 + sw(Math.PI), lift(Math.PI)],
      [-19 + 6 * L + S * 18 + sw(0), lift(0)],
    ];
    const OR0 = '#c0732e',
      OR1 = '#e6a25a',
      WH = '#f7efe2';
    leg(ctx, add(Sh, fr.u, -2), fFoot[1], 18, 18, -1, 9, 6, '#b46a2c', '#f2e8d8', '#f6efe4');
    leg(ctx, add(H, fr.u, 3), hFoot[1], 17, 19, 1, 10, 6, '#b46a2c', '#e8c79a', '#f2e8d8');
    // tail
    {
      const tb = add(add(H, fr.u, -14), fr.n, 8);
      const sway = Math.sin(a.tailPh * 0.5) * 0.5;
      const pts = [tb];
      let ang = -2.0 + sway * 0.4 + crouch * 0.3,
        p = tb;
      for (let i = 0; i < 7; i++) {
        ang += 0.22 + Math.sin(a.tailPh * 0.5 - i * 0.6) * 0.12 * (1 + a.wag);
        p = [p[0] + Math.cos(ang) * 7.5, p[1] + Math.sin(ang) * 7.5];
        pts.push(p);
      }
      const ws = pts.map((_, i) => 8 - i * 0.6);
      ctx.fillStyle = OR1;
      X.limb(ctx, pts, ws);
      ctx.fill();
      ctx.strokeStyle = '#a95c22';
      ctx.lineWidth = 2.6;
      for (let i = 1; i < pts.length; i += 2) {
        const q = pts[i],
          q0 = pts[i - 1];
        const dx = q[0] - q0[0],
          dy = q[1] - q0[1],
          l = Math.hypot(dx, dy) || 1;
        ctx.beginPath();
        ctx.moveTo(q[0] - (dy / l) * ws[i] * 0.5, q[1] + (dx / l) * ws[i] * 0.5);
        ctx.lineTo(q[0] + (dy / l) * ws[i] * 0.5, q[1] - (dx / l) * ws[i] * 0.5);
        ctx.stroke();
      }
    }
    const rT = 14,
      rS = 14,
      rB = 11 + br * 0.3;
    const P = [
      add(add(H, fr.n, rT), fr.u, -2),
      add(fr.m, fr.n, rT + 1),
      add(Sh, fr.n, rS),
      add(add(Sh, fr.u, rS * 0.95), fr.n, -rS * 0.2),
      add(add(Sh, fr.n, -rS * 0.9), fr.u, 2),
      add(fr.m, fr.n, -rB),
      add(add(H, fr.u, 8), fr.n, -rT * 0.75),
      add(add(H, fr.u, -rT * 1.05), fr.n, -rT * 0.1),
    ];
    const gtop = add(fr.m, fr.n, rT + 2),
      gbot = add(fr.m, fr.n, -rB - 2);
    const g = ctx.createLinearGradient(gtop[0], gtop[1], gbot[0], gbot[1]);
    g.addColorStop(0, '#b6692a');
    g.addColorStop(0.4, OR1);
    g.addColorStop(0.85, '#f0c995');
    g.addColorStop(1, WH);
    ctx.fillStyle = g;
    smoothClosed(ctx, P);
    ctx.fill();
    // stripes
    ctx.save();
    smoothClosed(ctx, P);
    ctx.clip();
    ctx.strokeStyle = 'rgba(160,82,30,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const p = add(add(H, fr.u, -6 + i * (fr.l / 5.5)), fr.n, rT + 2);
      const q = add(p, fr.n, -rT * 1.2);
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.quadraticCurveTo(p[0] - fr.u[0] * 6 + (q[0] - p[0]) * 0.5, p[1] - fr.u[1] * 6 + (q[1] - p[1]) * 0.5, q[0] + fr.u[0] * 3, q[1] + fr.u[1] * 3);
      ctx.stroke();
    }
    ctx.restore();
    // haunch
    {
      const c = add(add(H, fr.u, 3), fr.n, -1);
      ctx.fillStyle = '#d7883e';
      X.ell(ctx, c[0], c[1], 13, 12, -0.3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,82,30,0.6)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(c[0], c[1], 7, -2.2, 0.4);
      ctx.stroke();
    }
    leg(ctx, add(H, fr.u, 5), hFoot[0], 17, 20, 1, 11, 6.5, '#cf7f38', '#f3e7d4', '#f8f1e6');
    // head
    let hc = [Sh[0] + 18 - L * 2, Sh[1] - 12 + crouch * 10];
    if (a.groom > 0) hc = [Sh[0] + 12, Sh[1] - 4];
    hc[1] += br * 0.3;
    ctx.fillStyle = OR1;
    X.limb(ctx, [add(add(Sh, fr.n, 4), fr.u, -4), hc], [20, 16]);
    ctx.fill();
    ctx.fillStyle = WH;
    X.ell(ctx, Sh[0] + 10, Sh[1] + 1, 8, 10, -0.4);
    ctx.fill();
    // near front leg (raised while grooming)
    if (a.groom > 0) {
      const lick = Math.sin(a.t * 9) * 3;
      leg(ctx, add(add(Sh, fr.u, 2), fr.n, -3), [hc[0] + 10, hc[1] + 6 + lick], 16, 16, -1, 9.5, 6.5, '#cf7f38', '#f6eee2', '#faf4ea');
    } else leg(ctx, add(add(Sh, fr.u, 2), fr.n, -3), fFoot[0], 18, 19, -1, 9.5, 6.5, '#cf7f38', '#f6eee2', '#faf4ea');
    drawCatHead(ctx, a, hc, -0.15 * L + a.head + (a.groom > 0 ? 0.5 : 0) - F * 0.2);
  }
  function drawCatHead(ctx, a, hc, hp) {
    ctx.save();
    ctx.translate(hc[0], hc[1]);
    ctx.rotate(hp);
    // far ear
    ctx.fillStyle = '#b0652a';
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(-9, -21);
    ctx.lineTo(-1, -10);
    ctx.fill();
    const g = ctx.createRadialGradient(-3, -5, 2, 0, 0, 15);
    g.addColorStop(0, '#f0b26a');
    g.addColorStop(1, '#cd8038');
    ctx.fillStyle = g;
    X.ell(ctx, 0, 0, 13, 11.5);
    ctx.fill();
    // stripes on forehead
    ctx.strokeStyle = 'rgba(160,82,30,0.7)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-4 + i * 3, -11);
      ctx.lineTo(-3 + i * 3, -5);
      ctx.stroke();
    }
    // near ear
    ctx.fillStyle = '#d68a40';
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(1 + a.ear, -23);
    ctx.lineTo(8, -8);
    ctx.fill();
    ctx.fillStyle = '#f1b7a6';
    ctx.beginPath();
    ctx.moveTo(-1.5, -9);
    ctx.lineTo(1.5 + a.ear * 0.8, -19);
    ctx.lineTo(5, -9);
    ctx.fill();
    // muzzle
    ctx.fillStyle = '#f8efe2';
    X.ell(ctx, 10, 4, 6.5, 5);
    ctx.fill();
    const open = Math.max(a.mouth, a.hold ? 0.3 : 0);
    if (open > 0.15) {
      ctx.fillStyle = '#7a2e2a';
      X.ell(ctx, 11, 8, 4, 1.5 + open * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e48a8a';
    ctx.beginPath();
    ctx.moveTo(13.5, 0.5);
    ctx.lineTo(16, 0);
    ctx.lineTo(14.6, 2.4);
    ctx.fill();
    eye(ctx, 6, -2.5, 3.2, '#a9c246', a.blink, true);
    // whiskers
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 0.6;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(12, 4 + i);
      ctx.lineTo(26, 2 + i * 4);
      ctx.stroke();
    }
    ctx.restore();
    const c = Math.cos(hp),
      s = Math.sin(hp);
    a._mouth = [hc[0] + 11 * c - 7 * s, hc[1] + 11 * s + 7 * c];
  }

  // ================= RABBIT =================
  function drawRabbit(ctx, a) {
    const L = a.lean,
      F = a.fall;
    const br = Math.sin(a.breath) * 0.5;
    const hopT = a.z > 0 ? 1 : 0;
    const rot = -0.22 * L - F * 0.5 + (hopT ? -0.15 : 0) + a.spin * 0.0;
    const C0 = '#b8936c',
      C1 = '#d4b28c',
      BEL = '#efe3d0';
    ctx.save();
    ctx.translate(-4, -2);
    ctx.rotate(rot);
    ctx.translate(4, 2);
    // far hind foot
    ctx.fillStyle = '#a7835e';
    X.ell(ctx, -6 + L * 6, -3, 15, 4.5, 0);
    ctx.fill();
    // tail
    ctx.fillStyle = '#fbf8f2';
    X.ell(ctx, -30, -22, 7, 6.5);
    ctx.fill();
    // body
    const g = ctx.createLinearGradient(0, -48, 0, 0);
    g.addColorStop(0, '#a98460');
    g.addColorStop(0.45, C1);
    g.addColorStop(1, BEL);
    ctx.fillStyle = g;
    smoothClosed(ctx, [
      [-28, -14],
      [-26, -34],
      [-10, -44 - br],
      [10, -40],
      [20, -26],
      [18, -8],
      [4, -2],
      [-18, -2],
    ]);
    ctx.fill();
    // haunch + near hind foot
    const hg = ctx.createRadialGradient(-14, -24, 2, -12, -18, 18);
    hg.addColorStop(0, '#d0ab83');
    hg.addColorStop(1, '#a8845f');
    ctx.fillStyle = hg;
    X.ell(ctx, -12, -17, 16, 14, -0.2);
    ctx.fill();
    ctx.fillStyle = '#c9a77f';
    X.ell(ctx, -3 + L * 6, -3, 16, 4.8, 0);
    ctx.fill();
    // front paw
    ctx.fillStyle = '#d8bc98';
    const fp = F > 0.2 ? [22, -16] : [18 + L * 4, -3];
    X.limb(ctx, [[12, -16], fp], [7, 5.5]);
    ctx.fill();
    // head
    const hc = [20 + L * 2, -38 + L * 8 + br * 0.3];
    const hp = 0.15 * L + a.head;
    ctx.save();
    ctx.translate(hc[0], hc[1]);
    ctx.rotate(hp);
    // ears
    const ew = Math.sin(a.t * 1.3) * 0.05 + a.ear * 0.3;
    for (const [ex, er, col] of [
      [-5, -0.35 + ew, '#a7835e'],
      [1, -0.15 - ew, C0],
    ]) {
      ctx.save();
      ctx.translate(ex, -9);
      ctx.rotate(er - L * 0.4 - F * 0.4);
      ctx.fillStyle = col;
      X.ell(ctx, 0, -16, 5.5, 17);
      ctx.fill();
      ctx.fillStyle = '#e8b8a8';
      X.ell(ctx, 0.8, -15, 2.6, 13);
      ctx.fill();
      ctx.restore();
    }
    const hgr = ctx.createRadialGradient(-2, -4, 2, 0, 0, 15);
    hgr.addColorStop(0, '#d9b893');
    hgr.addColorStop(1, '#b08b64');
    ctx.fillStyle = hgr;
    X.ell(ctx, 0, 0, 13, 11.5, 0.15);
    ctx.fill();
    ctx.fillStyle = '#e6d2b8';
    X.ell(ctx, 9, 4, 6.5, 5.5);
    ctx.fill();
    const tw = Math.sin(a.nose) > 0.6 ? 0.6 : 0;
    ctx.fillStyle = '#c98f86';
    X.ell(ctx, 14.5, 1 - tw * 0.4, 2, 1.6);
    ctx.fill();
    if (a.hold || a.mouth > 0.2) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(12, 6, 2.5, 2.4);
    }
    eye(ctx, 4, -2, 3.4, '#3a2416', a.blink, false);
    ctx.strokeStyle = 'rgba(80,60,40,0.4)';
    ctx.lineWidth = 0.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(13, 3 + i);
      ctx.lineTo(24, 1 + i * 3);
      ctx.stroke();
    }
    ctx.restore();
    const c = Math.cos(hp),
      s = Math.sin(hp);
    const mx = hc[0] + 12 * c - 6 * s,
      my = hc[1] + 12 * s + 6 * c;
    // rotate mouth by body rotation about (-4,-2)
    const cr = Math.cos(rot),
      sr = Math.sin(rot);
    a._mouth = [-4 + (mx + 4) * cr - (my + 2) * sr, -2 + (mx + 4) * sr + (my + 2) * cr];
    ctx.restore();
  }

  A.drawShadow = function (ctx, a) {
    shadow(ctx, a, (a.kind === 'dog' ? 70 : a.kind === 'cat' ? 52 : 42) * a.sc);
  };
  A.draw = function (ctx, a) {
    ctx.save();
    ctx.translate(a.x, a.y - a.z);
    ctx.scale(a.face * a.sc, a.sc);
    if (a.spin) ctx.rotate(a.spin);
    if (a.kind === 'dog') drawDog(ctx, a);
    else if (a.kind === 'cat') drawCat(ctx, a);
    else drawRabbit(ctx, a);
    ctx.restore();
  };
})();
