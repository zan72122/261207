'use strict';
/* ジャンプだい：指で引いた線が、ぴんと張ったトランポリンの台になる */
var Bands = (function () {
  var L = G.L;
  var list = [];
  var stroke = null;
  var COLORS = [
    { base: '#ff8fab', light: '#ffc6d3', dark: '#cf5a7b' },
    { base: '#5fc0f2', light: '#a9e1ff', dark: '#2f8fc4' },
    { base: '#ffcf45', light: '#ffeaa0', dark: '#d19d14' },
    { base: '#6dd4a4', light: '#b0f0d0', dark: '#36a173' },
    { base: '#b49cf4', light: '#dccfff', dark: '#8066cc' }
  ];
  var colorIdx = 0;
  var MAXB = 3;
  var LEG_MIN = 22;
  var TH = 17;
  var SPRING = 15;
  var idSeq = 1;

  function nextColor() { return COLORS[colorIdx % COLORS.length]; }

  // ---------- 線を引く ----------
  function begin(x, y) {
    stroke = { pts: [{ x: x, y: y }], len: 0, col: nextColor(), t0: G.t };
  }
  function move(x, y) {
    if (!stroke) return;
    var last = stroke.pts[stroke.pts.length - 1];
    var d = U.dist(last.x, last.y, x, y);
    if (d < 3) return;
    // 指が速いときは間を埋める
    var steps = Math.min(8, Math.floor(d / 14));
    for (var i = 1; i <= steps; i++) {
      stroke.pts.push({ x: U.lerp(last.x, x, i / (steps + 1)), y: U.lerp(last.y, y, i / (steps + 1)) });
    }
    stroke.pts.push({ x: x, y: y });
    stroke.len += d;
    if (stroke.pts.length > 400) stroke.pts.splice(1, 1);
    Sound.stretchUpdate(stroke.len);
  }
  function end() {
    if (!stroke) return null;
    var s = stroke; stroke = null;
    Sound.stretchStop();
    var span = 0;
    s.pts.forEach(function (p) { span = Math.max(span, U.dist(s.pts[0].x, s.pts[0].y, p.x, p.y)); });
    if (s.len < 28 || span < 22) return { type: 'tap', x: s.pts[0].x, y: s.pts[0].y };
    var b = create(s.pts, s.col);
    colorIdx++;
    return { type: 'band', band: b };
  }
  function cancel() { stroke = null; Sound.stretchStop(); }
  function createAuto(pts) {
    var b = create(pts, nextColor(), { auto: true });
    colorIdx++;
    return b;
  }
  function drawing() { return !!stroke; }
  function strokeLen() { return stroke ? stroke.len : 0; }

  // 主成分で直線にあてはめる
  function fitLine(pts) {
    var n = pts.length, cx = 0, cy = 0;
    pts.forEach(function (p) { cx += p.x; cy += p.y; });
    cx /= n; cy /= n;
    var sxx = 0, syy = 0, sxy = 0;
    pts.forEach(function (p) { var dx = p.x - cx, dy = p.y - cy; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; });
    var th = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    var dx = Math.cos(th), dy = Math.sin(th);
    if (dx < 0) { dx = -dx; dy = -dy; }
    var mn = 1e9, mx = -1e9;
    pts.forEach(function (p) { var u = (p.x - cx) * dx + (p.y - cy) * dy; if (u < mn) mn = u; if (u > mx) mx = u; });
    return { cx: cx + dx * (mn + mx) / 2, cy: cy + dy * (mn + mx) / 2, len: mx - mn, ang: Math.atan2(dy, dx) };
  }

  function create(pts, col, opts) {
    var f = fitLine(pts);
    var ang = U.clamp(f.ang, -0.95, 0.95);
    var len = U.clamp(f.len, 100, L.W * 0.42);
    var dir = { x: Math.cos(ang), y: Math.sin(ang) };
    var cx = f.cx, cy = f.cy;
    // 描いた位置（スナップ先）
    var d0 = { x: cx - dir.x * len / 2, y: cy - dir.y * len / 2 };
    var d1 = { x: cx + dir.x * len / 2, y: cy + dir.y * len / 2 };
    // 置き場所：柵と重ならない・画面からはみ出さない・低いほうの端が地面すれすれ
    var x0 = d0.x, x1 = d1.x;
    var FZ = 44;
    function fenceFix() {
      if (x0 < L.fenceX + FZ && x1 > L.fenceX - FZ) {
        var sh = ((x0 + x1) / 2 < L.fenceX) ? (L.fenceX - FZ) - x1 : (L.fenceX + FZ) - x0;
        x0 += sh; x1 += sh;
      }
    }
    fenceFix();
    if (x0 < 14) { x1 += 14 - x0; x0 = 14; }
    if (x1 > L.W - 14) { x0 -= x1 - (L.W - 14); x1 = L.W - 14; }
    if (x0 < L.fenceX + FZ && x1 > L.fenceX - FZ) {
      // それでも重なるときは短くする
      if ((x0 + x1) / 2 < L.fenceX) x1 = L.fenceX - FZ; else x0 = L.fenceX + FZ;
      var nl = (x1 - x0) / Math.max(0.3, dir.x);
      len = Math.max(70, nl);
      x1 = x0 + dir.x * len;
    }
    var shiftX = x0 - d0.x;
    var p0 = { x: x0, y: d0.y }, p1 = { x: x0 + dir.x * len, y: d0.y + dir.y * len };
    var low = Math.max(p0.y, p1.y);
    var targetLow = L.pathY - LEG_MIN;
    var shiftY = targetLow - low;
    p0.y += shiftY; p1.y += shiftY;

    // スナップのための元の線（描いた座標）
    var total = 0, acc = [0];
    for (var i = 1; i < pts.length; i++) { total += U.dist(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y); acc.push(total); }
    // 引いた向きにあわせる（右から左に引いたら逆）
    var reversed = (pts[pts.length - 1].x - pts[0].x) * dir.x + (pts[pts.length - 1].y - pts[0].y) * dir.y < 0;
    var sp = pts.map(function (p, j) { var u = total > 0 ? acc[j] / total : 0; return { x: p.x, y: p.y, u: reversed ? 1 - u : u }; });

    var b = {
      id: idSeq++, p0: p0, p1: p1, dir: dir, nrm: { x: dir.y, y: -dir.x }, len: len, ang: ang,
      k: U.clamp((len - 100) / (L.W * 0.42 - 100), 0, 1),
      col: col, state: 'snap', st: 0, pts: sp,
      off: { x: -shiftX, y: -shiftY }, vy: 0, bounced: 0,
      legT: 0, contact: null, wob: { amp: 0, t: 0, f: U.lerp(7, 4, U.clamp((len - 100) / 400, 0, 1)) },
      age: 0, uses: 0, leaveT: 0, auto: !!(opts && opts.auto), ripT: 0
    };
    b.leg0 = L.pathY + 3 - p0.y;
    b.leg1 = L.pathY + 3 - p1.y;
    list.push(b);
    // 多すぎたら古いものをしまう
    var active = list.filter(function (x) { return x.state !== 'leave'; });
    if (active.length > MAXB) {
      for (i = 0; i < active.length && active.length > MAXB; i++) {
        var o = active[i];
        if (o !== b && !o.contact && !o.reserved) { o.state = 'leave'; o.leaveT = 0; active.splice(i, 1); i--; }
      }
    }
    Sound.pluck(U.lerp(880, 520, b.k));
    return b;
  }

  // ---------- 更新 ----------
  function update(dt) {
    for (var i = list.length - 1; i >= 0; i--) {
      var b = list[i];
      b.st += dt; b.age += dt;
      if (b.state === 'snap') {
        if (b.st >= 0.2) { b.state = 'legs'; b.st = 0; Sound.toc(); Sound.toc(0.06); }
      } else if (b.state === 'legs') {
        b.legT = U.clamp(b.st / 0.16, 0, 1);
        if (b.st >= 0.16) { b.state = 'settle'; b.st = 0; b.legT = 1; }
      } else if (b.state === 'settle') {
        b.off.x *= Math.exp(-10 * dt);
        if (b.off.y < -0.5 || b.vy !== 0) {
          b.vy += 2600 * dt;
          b.off.y += b.vy * dt;
          if (b.off.y >= 0) {
            b.off.y = 0;
            if (b.vy > 160) {
              if (!b.bounced) { Sound.thud(0.6); landingFx(b); }
              b.bounced++; b.vy = -b.vy * 0.28;
              b.wob.amp = 6; b.wob.t = 0;
            } else b.vy = 0;
          }
        } else {
          b.off.y *= Math.exp(-12 * dt);
          if (Math.abs(b.off.y) < 0.5) b.off.y = 0;
        }
        if (b.vy === 0 && Math.abs(b.off.y) < 0.5 && Math.abs(b.off.x) < 0.5) {
          b.off.x = 0; b.off.y = 0; b.state = 'ready'; b.st = 0;
          if (!b.bounced) landingFx(b);
        }
      } else if (b.state === 'leave') {
        b.leaveT += dt / 0.45;
        if (b.leaveT >= 1) { list.splice(i, 1); continue; }
      }
      if (b.wob.amp > 0.05) {
        b.wob.t += dt;
        if (b.wob.t > 2.5) b.wob.amp = 0;
      }
      // 池の中の足には、ときどき小さな波紋
      if (b.state === 'ready') {
        b.ripT -= dt;
        if (b.ripT <= 0) {
          b.ripT = U.rand(1.6, 3);
          [b.p0, b.p1].forEach(function (p) { if (Scene.inPond(p.x, L.waterY, -0.02)) Scene.addRipple(p.x, L.waterY + 2, 12); });
        }
      }
    }
  }

  function landingFx(b) {
    [b.p0, b.p1].forEach(function (p) {
      if (Scene.inPond(p.x, L.waterY, -0.02)) { Scene.addRipple(p.x, L.waterY + 2, 30); Sound.plip(0.6); }
      else FX.dust(p.x, L.pathY + 2, 0.35);
    });
  }

  // ---------- 形 ----------
  function ends(b) {
    var ox = b.off.x, oy = b.off.y;
    var A = { x: b.p0.x + ox, y: b.p0.y + oy }, B = { x: b.p1.x + ox, y: b.p1.y + oy };
    if (b.state === 'leave') {
      var k = 1 - U.easeInCubic(b.leaveT);
      var mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      A = { x: mx + (A.x - mx) * k, y: my + (A.y - my) * k };
      B = { x: mx + (B.x - mx) * k, y: my + (B.y - my) * k };
    }
    return { A: A, B: B };
  }

  function pointAt(b, s) {
    return { x: U.lerp(b.p0.x, b.p1.x, s), y: U.lerp(b.p0.y, b.p1.y, s) };
  }
  function surfaceY(b, x) {
    var s = (x - b.p0.x) / (b.p1.x - b.p0.x);
    return U.lerp(b.p0.y, b.p1.y, s);
  }
  function paramAtX(b, x) { return U.clamp((x - b.p0.x) / (b.p1.x - b.p0.x), 0, 1); }

  // 接触点（沈みこみ込み）
  function contactPoint(b) {
    var c = b.contact;
    var p = pointAt(b, c.s);
    return { x: p.x - b.nrm.x * c.d, y: p.y - b.nrm.y * c.d };
  }

  function usable() { return list.filter(function (b) { return b.state === 'ready'; }); }

  function wobble(b, amp) { b.wob.amp = amp; b.wob.t = 0; }

  // ---------- 描く ----------
  function drawMat(c, pts, col, curveCtl) {
    // pts: [A, (…), B]  curveCtl: 2次曲線の制御点（ゆれ）
    var A = pts[0], B = pts[pts.length - 1];
    var dx = B.x - A.x, dy = B.y - A.y, dl = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = dy / dl, ny = -dx / dl;
    if (ny > 0) { nx = -nx; ny = -ny; }
    function path(off) {
      c.beginPath();
      c.moveTo(A.x + nx * off, A.y + ny * off);
      if (curveCtl) c.quadraticCurveTo(curveCtl.x + nx * off, curveCtl.y + ny * off, B.x + nx * off, B.y + ny * off);
      else for (var i = 1; i < pts.length; i++) c.lineTo(pts[i].x + nx * off, pts[i].y + ny * off);
    }
    c.lineCap = 'round'; c.lineJoin = 'round';
    path(-3); c.strokeStyle = 'rgba(30,30,40,0.28)'; c.lineWidth = TH * 0.9; c.stroke();
    path(0); c.strokeStyle = col.dark; c.lineWidth = TH; c.stroke();
    path(0.8); c.strokeStyle = col.base; c.lineWidth = TH * 0.74; c.stroke();
    path(TH * 0.2); c.strokeStyle = col.light; c.lineWidth = TH * 0.3; c.stroke();
    path(TH * 0.28); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.6; c.stroke();
    // ぬい目
    c.setLineDash([3, 5]);
    path(-TH * 0.2); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1; c.stroke();
    c.setLineDash([]);
  }

  function drawSpring(c, x0, y0, x1, y1) {
    var dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / l, ny = dx / l;
    var n = 9;
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (var pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? '#eef2f5' : '#6f7880'; c.lineWidth = pass ? 1.1 : 2.6;
      c.beginPath(); c.moveTo(x0, y0);
      for (var i = 1; i < n; i++) {
        var t = i / n, s = (i % 2 ? 1 : -1) * 4.2;
        c.lineTo(x0 + dx * t + nx * s, y0 + dy * t + ny * s);
      }
      c.lineTo(x1, y1); c.stroke();
    }
  }

  function legTube(c, x0, y0, x1, y1, w, dark) {
    var g = c.createLinearGradient(x0 - w, 0, x0 + w, 0);
    if (dark) { g.addColorStop(0, '#b9c1c7'); g.addColorStop(0.5, '#7b858c'); g.addColorStop(1, '#4b5359'); }
    else { g.addColorStop(0, '#f7f9fa'); g.addColorStop(0.4, '#b7c0c6'); g.addColorStop(1, '#5d666d'); }
    c.strokeStyle = g; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  }

  function drawLeg(c, x, y, len, side) {
    if (len <= 1) return;
    var water = Scene.inPond(x, L.waterY, -0.02);
    var bottom = y + len;
    var spread = Math.min(10, len * 0.18) * side;
    var bx = x + spread;
    if (water && bottom > L.waterY) {
      var wy = L.waterY;
      var k = (wy - y) / len;
      legTube(c, x + 4, y - 3, x + 4 + spread * k * 0.8, wy - 4, 4.5, true);
      legTube(c, x, y, x + spread * k, wy, 6.5, false);
      c.globalAlpha *= 0.35;
      legTube(c, x + spread * k, wy, bx, Math.min(bottom, wy + 18), 6.5, false);
      c.globalAlpha /= 0.35;
      c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.2;
      U.ellipse(c, x + spread * k, wy + 1, 8, 2.2); c.stroke();
    } else {
      // 奥の足（少し暗く）
      legTube(c, x + 4, y - 3, bx + 5, bottom - 5, 4.5, true);
      c.fillStyle = '#3e454a'; U.ellipse(c, bx + 5, bottom - 4, 4, 1.5); c.fill();
      // 手前の足
      legTube(c, x, y, bx, bottom, 6.5, false);
      c.fillStyle = '#353b40'; U.ellipse(c, bx, bottom + 0.5, 6, 2.2); c.fill();
    }
    // 上の金具
    c.fillStyle = '#7e878e'; U.ellipse(c, x, y, 4.6, 4); c.fill();
    c.fillStyle = '#f2f5f7'; U.ellipse(c, x - 1.3, y - 1.3, 1.6, 1.3); c.fill();
  }

  function drawShadow(c, b, e) {
    if (b.state === 'snap' || b.state === 'legs') return;
    var gy = L.pathY + 6;
    var lift = Math.min(1, Math.max(0, -b.off.y) / 300);
    var a = 0.16 * (1 - lift) * (b.state === 'leave' ? 1 - b.leaveT : 1);
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(50,45,20,' + a + ')'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(e.A.x + 12, gy); c.lineTo(e.B.x + 12, gy); c.stroke();
    c.strokeStyle = 'rgba(50,45,20,' + a * 0.6 + ')'; c.lineWidth = 22;
    c.stroke();
  }

  function drawBand(c, b) {
    if (b.state === 'snap') {
      // 描いた線が、ぴんと伸びる
      var e0 = ends(b);
      var k = U.easeOutBack(b.st / 0.2, 2.5);
      var pts = b.pts.map(function (p) {
        var tx = U.lerp(e0.A.x, e0.B.x, p.u), ty = U.lerp(e0.A.y, e0.B.y, p.u);
        return { x: U.lerp(p.x, tx, k), y: U.lerp(p.y, ty, k) };
      });
      drawMat(c, pts, b.col);
      return;
    }
    var e = ends(b);
    var A = e.A, B = e.B;
    var alpha = b.state === 'leave' ? 1 - b.leaveT : 1;
    if (alpha < 1) c.globalAlpha = alpha;
    var legK = b.state === 'leave' ? 1 - b.leaveT : b.legT;
    drawLeg(c, A.x, A.y, b.leg0 * legK, -1);
    drawLeg(c, B.x, B.y, b.leg1 * legK, 1);
    var dx = B.x - A.x, dy = B.y - A.y, l = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / l, uy = dy / l;
    var sl = Math.min(SPRING, l * 0.2);
    var A2 = { x: A.x + ux * sl, y: A.y + uy * sl }, B2 = { x: B.x - ux * sl, y: B.y - uy * sl };
    var pts = [A2, B2], ctl = null;
    if (b.contact) {
      var C = contactPoint(b);
      C.x += b.off.x; C.y += b.off.y;
      pts = [A2, C, B2];
      // まがり角を少しまるく
      var m1 = { x: U.lerp(A2.x, C.x, 0.82), y: U.lerp(A2.y, C.y, 0.82) };
      var m2 = { x: U.lerp(C.x, B2.x, 0.18), y: U.lerp(C.y, B2.y, 0.18) };
      pts = [A2, m1, { x: C.x, y: C.y + 1 }, m2, B2];
      drawSpring(c, A.x, A.y, A2.x + (C.x - A2.x) * 0.02, A2.y + (C.y - A2.y) * 0.02);
      drawSpring(c, B.x, B.y, B2.x, B2.y);
    } else {
      drawSpring(c, A.x, A.y, A2.x, A2.y);
      drawSpring(c, B.x, B.y, B2.x, B2.y);
      if (b.wob.amp > 0.05) {
        var w = b.wob.amp * Math.exp(-3.2 * b.wob.t) * Math.sin(Math.PI * 2 * b.wob.f * b.wob.t);
        ctl = { x: (A2.x + B2.x) / 2 - b.nrm.x * w * 2, y: (A2.y + B2.y) / 2 - b.nrm.y * w * 2 };
      }
    }
    drawMat(c, pts, b.col, ctl);
    if (alpha < 1) c.globalAlpha = 1;
  }

  function draw(c) {
    list.forEach(function (b) { if (b.state !== 'snap' && b.state !== 'legs') drawShadow(c, b, ends(b)); });
    list.forEach(function (b) { drawBand(c, b); });
  }

  // 水面へのうつりこみ（池の上の台）
  function drawReflection(c) {
    list.forEach(function (b) {
      if (b.state === 'snap') return;
      var e = ends(b);
      if (!Scene.inPond(e.A.x, L.waterY, 0.1) && !Scene.inPond(e.B.x, L.waterY, 0.1) && !Scene.inPond((e.A.x + e.B.x) / 2, L.waterY, 0.1)) return;
      c.save();
      c.translate(0, L.waterY * 2); c.scale(1, -1);
      c.globalAlpha = 0.28;
      drawBand(c, b);
      c.restore();
    });
  }

  function drawStroke(c) {
    if (!stroke || stroke.pts.length < 2) return;
    var pts = stroke.pts;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(40,50,30,0.13)'; c.lineWidth = TH + 4;
    c.beginPath(); c.moveTo(pts[0].x + 4, pts[0].y + 7);
    for (var i = 1; i < pts.length; i++) c.lineTo(pts[i].x + 4, pts[i].y + 7);
    c.stroke();
    drawMat(c, pts, stroke.col);
    var p = pts[pts.length - 1];
    var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 26);
    g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; U.ellipse(c, p.x, p.y, 26, 26); c.fill();
  }

  // タップでぷるん
  function tapAt(x, y) {
    var hit = null;
    list.forEach(function (b) {
      if (b.state !== 'ready' || b.contact) return;
      var s = U.clamp(((x - b.p0.x) * b.dir.x + (y - b.p0.y) * b.dir.y) / b.len, 0, 1);
      var p = pointAt(b, s);
      if (U.dist(p.x, p.y, x, y) < 30) hit = b;
    });
    if (hit) {
      wobble(hit, 10);
      Sound.boing(hit.k * 0.6 + 0.2);
      FX.drops(x, surfaceY(hit, x), 4, 10);
      return true;
    }
    return false;
  }

  function rescale(sx, dy) {
    list.forEach(function (b) {
      b.p0.x *= sx; b.p1.x *= sx; b.off.x *= sx; b.p0.y += dy; b.p1.y += dy;
      b.pts.forEach(function (p) { p.x *= sx; p.y += dy; });
    });
    if (stroke) stroke.pts.forEach(function (p) { p.x *= sx; p.y += dy; });
  }

  return {
    begin: begin, move: move, end: end, cancel: cancel, createAuto: createAuto, drawing: drawing, strokeLen: strokeLen, create: create,
    update: update, draw: draw, drawStroke: drawStroke, drawReflection: drawReflection,
    pointAt: pointAt, surfaceY: surfaceY, paramAtX: paramAtX, contactPoint: contactPoint, usable: usable, wobble: wobble,
    tapAt: tapAt, rescale: rescale, nextColor: nextColor, list: list, drawMat: drawMat, TH: TH
  };
})();
