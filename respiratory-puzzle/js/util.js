/* いきのたび — 共通ユーティリティ（数学・曲線・描画の小道具） */
window.RP = window.RP || {};
(function (RP) {
  'use strict';

  RP.W = 1200; // ワールド座標（横画面 3:2 を基準に、画面へ等倍率でフィットさせる）
  RP.H = 800;

  RP.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  RP.lerp = function (a, b, t) { return a + (b - a) * t; };
  RP.rand = function (a, b) { return a + Math.random() * (b - a); };
  RP.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  RP.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  /** 0..1 に正規化した区間進行度 */
  RP.span = function (u, a, b) { return RP.clamp((u - a) / (b - a), 0, 1); };

  RP.ease = {
    linear: function (t) { return t; },
    inQuad: function (t) { return t * t; },
    outQuad: function (t) { return 1 - (1 - t) * (1 - t); },
    inOutQuad: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    inCubic: function (t) { return t * t * t; },
    inOutCubic: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    inOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    outBack: function (t) {
      var c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    outElastic: function (t) {
      if (t === 0 || t === 1) return t;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
    },
    outBounce: function (t) {
      var n1 = 7.5625, d1 = 2.75;
      if (t < 1 / d1) return n1 * t * t;
      if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
      if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    }
  };

  // ---- 色 ----
  function hex(c) {
    var n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  RP.mix = function (c1, c2, t) {
    var a = hex(c1), b = hex(c2);
    t = RP.clamp(t, 0, 1);
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' +
      Math.round(a[1] + (b[1] - a[1]) * t) + ',' +
      Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  };
  RP.rgba = function (c, a) {
    var v = hex(c);
    return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + a + ')';
  };

  // ---- 曲線 ----
  /** Catmull-Rom で通過点をなめらかにつないだ点列を返す */
  RP.spline = function (pts, step) {
    step = step || 3;
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || pts[i + 1];
      var d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      var n = Math.max(1, Math.ceil(d / step));
      for (var k = 0; k < n; k++) {
        var t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  };

  /** 円弧上の点列（角度は度、時計回りが正＝canvas と同じ向き） */
  RP.arcPts = function (cx, cy, r, a0, a1, n) {
    var out = [];
    n = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) / 12));
    for (var i = 0; i <= n; i++) {
      var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return out;
  };

  /** 弧長パラメータつき折れ線 */
  function Poly(points) {
    this.pts = points;
    this.cum = [0];
    for (var i = 1; i < points.length; i++) {
      this.cum.push(this.cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    }
    this.length = this.cum[this.cum.length - 1];
    this._p2d = null;
  }
  Poly.prototype.at = function (s) {
    var pts = this.pts, cum = this.cum;
    s = RP.clamp(s, 0, this.length);
    var lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (cum[mid] <= s) lo = mid; else hi = mid;
    }
    var seg = cum[hi] - cum[lo] || 1;
    var f = (s - cum[lo]) / seg;
    var a = pts[lo], b = pts[hi];
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  /** u = 0..1 */
  Poly.prototype.atU = function (u) { return this.at(u * this.length); };
  Poly.prototype.nearestS = function (x, y) {
    var best = 0, bd = Infinity;
    for (var i = 0; i < this.pts.length; i++) {
      var d = Math.hypot(this.pts[i][0] - x, this.pts[i][1] - y);
      if (d < bd) { bd = d; best = this.cum[i]; }
    }
    return best;
  };
  Poly.prototype.path2d = function () {
    if (!this._p2d) {
      var p = new Path2D();
      p.moveTo(this.pts[0][0], this.pts[0][1]);
      for (var i = 1; i < this.pts.length; i++) p.lineTo(this.pts[i][0], this.pts[i][1]);
      this._p2d = p;
    }
    return this._p2d;
  };
  RP.Poly = Poly;

  // ---- 描画の小道具 ----
  /** 線（カプセル・管）をふち付きで描く */
  RP.strokeTube = function (g, p2d, w, fill, line, lw) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = w + lw * 2;
      g.stroke(p2d);
    }
    g.strokeStyle = fill;
    g.lineWidth = w;
    g.stroke(p2d);
  };
  /** 閉じた形をふち付きで描く（ふちは外側に lw） */
  RP.fillShape = function (g, p2d, fill, line, lw) {
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = lw * 2;
      g.stroke(p2d);
    }
    g.fillStyle = fill;
    g.fill(p2d);
  };
  RP.circlePath = function (cx, cy, r) {
    var p = new Path2D();
    p.arc(cx, cy, r, 0, Math.PI * 2);
    return p;
  };
  RP.ellipsePath = function (cx, cy, rx, ry, rot) {
    var p = new Path2D();
    p.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2);
    return p;
  };
  RP.linePath = function (x0, y0, x1, y1) {
    var p = new Path2D();
    p.moveTo(x0, y0);
    p.lineTo(x1, y1);
    return p;
  };
  RP.roundRectPath = function (x, y, w, h, r) {
    var p = new Path2D();
    r = Math.min(r, w / 2, h / 2);
    p.moveTo(x + r, y);
    p.lineTo(x + w - r, y);
    p.quadraticCurveTo(x + w, y, x + w, y + r);
    p.lineTo(x + w, y + h - r);
    p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    p.lineTo(x + r, y + h);
    p.quadraticCurveTo(x, y + h, x, y + h - r);
    p.lineTo(x, y + r);
    p.quadraticCurveTo(x, y, x + r, y);
    p.closePath();
    return p;
  };
  /** 小さなかお（助っ人・食べ物用）。s は大きさの倍率 */
  RP.face = function (g, cx, cy, s, opt) {
    opt = opt || {};
    var eye = opt.eye || '#4a3328';
    g.save();
    g.fillStyle = eye;
    if (opt.happy) {
      g.strokeStyle = eye;
      g.lineWidth = 1.5 * s;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(cx - 4.6 * s, cy + 0.8 * s, 2.1 * s, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      g.beginPath();
      g.arc(cx + 4.6 * s, cy + 0.8 * s, 2.1 * s, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    } else {
      g.beginPath();
      g.arc(cx - 4.6 * s, cy, 1.9 * s, 0, Math.PI * 2);
      g.arc(cx + 4.6 * s, cy, 1.9 * s, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(cx - 5.2 * s, cy - 0.7 * s, 0.65 * s, 0, Math.PI * 2);
      g.arc(cx + 4.0 * s, cy - 0.7 * s, 0.65 * s, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = eye;
    g.lineWidth = 1.4 * s;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(cx, cy + 1.6 * s, 2.6 * s, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke();
    if (opt.cheek !== false) {
      g.fillStyle = opt.cheekColor || 'rgba(255,120,130,0.45)';
      g.beginPath();
      g.ellipse(cx - 8.4 * s, cy + 2.6 * s, 2.3 * s, 1.5 * s, 0, 0, Math.PI * 2);
      g.ellipse(cx + 8.4 * s, cy + 2.6 * s, 2.3 * s, 1.5 * s, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  };
})(window.RP);
