/* せかいのたてもの — SVG の形データから、キャンバス用の絵（スプライト）と背景を作る */
window.LM = window.LM || {};
(function (LM) {
  'use strict';
  var D = window.LM_DATA;

  // ゲーム世界の大きさ（横画面）。地図は横 2400 をそのまま使い、上に帯、下にトレイ
  LM.W = 2400;
  LM.H = 1680;
  LM.BAND_H = 120;          // 上の帯（ひらがな表示の場所）
  LM.MAP_Y = 120;           // 地図の上端
  LM.TRAY_Y = LM.MAP_Y + D.map.H + 8; // トレイの上端
  LM.BASELINE = 1630;       // トレイのピースの下端
  LM.PAD = 44;              // スプライトの余白（光・輪郭のため）

  LM.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  LM.lerp = function (a, b, t) { return a + (b - a) * t; };
  LM.rand = function (a, b) { return a + Math.random() * (b - a); };
  LM.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  function hex(c) {
    var n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  LM.mix = function (c1, c2, t) {
    var a = hex(c1), b = hex(c2);
    t = LM.clamp(t, 0, 1);
    var h = function (v) { var s = Math.round(v).toString(16); return s.length < 2 ? '0' + s : s; };
    return '#' + h(a[0] + (b[0] - a[0]) * t) + h(a[1] + (b[1] - a[1]) * t) + h(a[2] + (b[2] - a[2]) * t);
  };
  LM.rgba = function (c, a) {
    var v = hex(c);
    return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + a + ')';
  };

  // ---- 形（モックアップと同じ描き方：輪郭色で一回り太く描いてから本体） ----
  function outer(prims, color, ow) {
    var s = '';
    for (var i = 0; i < prims.length; i++) {
      var p = prims[i];
      if (p.t === 't') s += '<path d="' + p.d + '" fill="none" stroke="' + color + '" stroke-width="' + (p.w + 2 * ow) + '" stroke-linecap="round" stroke-linejoin="round"/>';
      else s += '<path d="' + p.d + '"' + (p.rule ? ' fill-rule="' + p.rule + '"' : '') + ' fill="' + color + '" stroke="' + color + '" stroke-width="' + (2 * ow) + '" stroke-linejoin="round"/>';
    }
    return s;
  }
  function body(prims, color, mono) {
    var s = '';
    for (var i = 0; i < prims.length; i++) {
      var p = prims[i];
      var c = p.color && !mono ? p.color : color;
      if (p.t === 't') s += '<path d="' + p.d + '" fill="none" stroke="' + c + '" stroke-width="' + p.w + '" stroke-linecap="round" stroke-linejoin="round"/>';
      else s += '<path d="' + p.d + '"' + (p.rule ? ' fill-rule="' + p.rule + '"' : '') + ' fill="' + c + '"/>';
    }
    return s;
  }
  LM.svgOuter = outer;
  LM.svgBody = body;

  // スロット（くぼみ）の絵。opt = { rim, fill, ow }
  LM.slotSvg = function (pc, opt) {
    return outer(pc.prims, opt.rim, opt.ow) + body(pc.prims, opt.fill, true);
  };

  // SVG 文字列 → キャンバス（画素数 pw x ph）
  function raster(svg, pw, ph) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas');
        c.width = pw; c.height = ph;
        c.getContext('2d').drawImage(img, 0, 0, pw, ph);
        img.src = '';
        resolve(c);
      };
      img.onerror = function () { resolve(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  LM.raster = raster;

  // ピース1つ分のスプライト一式（k = ワールド1単位あたりの画素数）
  LM.buildPieceSprites = function (pc, k) {
    var b = pc.bbox, P = LM.PAD;
    var vx = b[0] - P, vy = b[1] - P, vw = b[2] + 2 * P, vh = b[3] + 2 * P;
    var pw = Math.max(1, Math.ceil(vw * k)), ph = Math.max(1, Math.ceil(vh * k));
    var head = '<svg xmlns="http://www.w3.org/2000/svg" width="' + pw + '" height="' + ph + '" viewBox="' + vx + ' ' + vy + ' ' + vw + ' ' + vh + '">';
    var color = head + outer(pc.prims, pc.line, 4) + body(pc.prims, pc.color) + pc.detail + '</svg>';
    var white = head + outer(pc.prims, '#ffffff', 4) + '</svg>';
    // 光の輪（形の外側だけが光る。中はくりぬき）
    var halo = function (c) {
      return head + '<defs><filter id="g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>' +
        '<mask id="m" maskUnits="userSpaceOnUse" x="' + vx + '" y="' + vy + '" width="' + vw + '" height="' + vh + '">' +
        '<rect x="' + vx + '" y="' + vy + '" width="' + vw + '" height="' + vh + '" fill="#fff"/>' + outer(pc.prims, '#000', 2) + '</mask></defs>' +
        '<g mask="url(#m)"><g filter="url(#g)">' + outer(pc.prims, c, 15) + '</g>' + outer(pc.prims, c, 7) + '</g></svg>';
    };
    var shadow = head + outer(pc.prims, '#1e3a52', 5) + '</svg>';
    return Promise.all([raster(color, pw, ph), raster(white, pw, ph), raster(halo('#ffffff'), pw, ph), raster(shadow, pw, ph), raster(halo('#ffc531'), pw, ph)]).then(function (r) {
      return { color: r[0], white: r[1], glow: r[2], shadow: r[3], glowY: r[4], x: vx, y: vy, w: vw, h: vh };
    });
  };

  // 背景（海・陸・国の目印・本当の場所の点・スロット・トレイ）を1枚の SVG にする
  // look = { slot(pc) → {rim, fill, ow}, country(pc) → 透明度 0..1, dots → 0..1 }
  LM.backgroundSvg = function (look, pw, ph) {
    var W = LM.W, H = LM.H, MY = LM.MAP_Y;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + pw + '" height="' + ph + '" viewBox="0 0 ' + W + ' ' + H + '">';
    s += '<defs><linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf6fd"/><stop offset="1" stop-color="#cfe8f7"/></linearGradient>' +
      '<linearGradient id="tray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6eedf"/><stop offset="1" stop-color="#eadcc3"/></linearGradient></defs>';
    s += '<rect width="' + W + '" height="' + H + '" fill="#cfe8f7"/>';
    s += '<rect width="' + W + '" height="' + LM.BAND_H + '" fill="url(#band)"/>';
    s += '<g transform="translate(0 ' + MY + ')">';
    s += '<path d="' + D.map.land + '" fill="#d4eabf" stroke="#93be7c" stroke-width="3" stroke-linejoin="round"/>';
    var i, pc;
    // 国の目印（BRIEF3 の軸。MVP では使わない＝透明度 0）
    for (i = 0; i < D.pieces.length; i++) {
      pc = D.pieces[i];
      var ca = look.country ? look.country(pc) : 0;
      if (ca > 0 && pc.country) s += '<path d="' + pc.country + '" fill="' + pc.color + '" fill-opacity="' + (0.55 * ca).toFixed(3) + '" stroke="' + pc.line + '" stroke-opacity="' + (0.5 * ca).toFixed(3) + '" stroke-width="3" stroke-linejoin="round"/>';
    }
    for (i = 0; i < D.map.islands.length; i++) {
      var isl = D.map.islands[i];
      s += '<circle cx="' + isl[0] + '" cy="' + isl[1] + '" r="7" fill="#d4eabf" stroke="#93be7c" stroke-width="3"/>';
    }
    for (i = 0; i < D.pieces.length; i++) {
      pc = D.pieces[i];
      var ia = look.country ? look.country(pc) : 0;
      if (ia > 0 && pc.island) s += '<circle cx="' + pc.island[0] + '" cy="' + pc.island[1] + '" r="16" fill="' + pc.color + '" fill-opacity="' + (0.7 * ia).toFixed(3) + '" stroke="' + pc.line + '" stroke-opacity="' + (0.6 * ia).toFixed(3) + '" stroke-width="3"/>';
    }
    var da = look.dots == null ? 1 : look.dots;
    // 本当の場所とスロットをつなぐ点線（スロットの下に）
    if (da > 0) {
      for (i = 0; i < D.pieces.length; i++) {
        pc = D.pieces[i];
        var r = pc.real, a = pc.anchor;
        if (Math.hypot(r[0] - a[0], r[1] - a[1]) > 24) s += '<line x1="' + r[0] + '" y1="' + r[1] + '" x2="' + a[0] + '" y2="' + a[1] + '" stroke="#7d8b99" stroke-opacity="' + da + '" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>';
      }
    }
    for (i = 0; i < D.pieces.length; i++) {
      pc = D.pieces[i];
      s += LM.slotSvg(pc, look.slot(pc));
    }
    if (da > 0) {
      for (i = 0; i < D.pieces.length; i++) {
        pc = D.pieces[i];
        s += '<circle cx="' + pc.real[0] + '" cy="' + pc.real[1] + '" r="9" fill="#e2533f" fill-opacity="' + da + '" stroke="#ffffff" stroke-opacity="' + da + '" stroke-width="3"/>';
      }
    }
    s += '</g>';
    // トレイ
    var ty = LM.TRAY_Y;
    s += '<rect x="0" y="' + ty + '" width="' + W + '" height="' + (H - ty) + '" fill="url(#tray)"/>';
    s += '<rect x="0" y="' + ty + '" width="' + W + '" height="10" fill="#e2d2b4"/>';
    for (i = 0; i < 4; i++) {
      var cx = LM.padX(i);
      s += '<ellipse cx="' + cx + '" cy="' + (LM.BASELINE + 6) + '" rx="210" ry="22" fill="#dccaa8" fill-opacity="0.55"/>';
    }
    s += '</svg>';
    return s;
  };

  // トレイの台の中心 x（4つ）
  LM.padX = function (i) { return 300 + i * 600; };
})(window.LM);
