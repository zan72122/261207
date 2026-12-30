/* 文字を使わない絵記号（刺激・ボタン・結末） */
(function () {
  'use strict';
  var I = {};
  function star(g, x, y, r1, r2, n) {
    g.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r2 : r1;
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    g.closePath();
  }
  I.stim = function (g, type, x, y, s) {
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineCap = 'round';
    if (type === 'hit') {
      star(g, 0, 0, s * 0.48, s * 0.22, 8); g.fillStyle = '#ff8a3d'; g.fill(); g.lineWidth = s * 0.06; g.strokeStyle = '#fff'; g.stroke();
    } else if (type === 'roll') {
      g.fillStyle = '#e8423f'; g.beginPath(); g.arc(s * 0.12, 0, s * 0.3, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 0.12, 0, s * 0.3, -0.6, 0.6); g.lineTo(s * 0.12, 0); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = s * 0.07;
      [-0.18, 0, 0.18].forEach(function (yy, i) { g.beginPath(); g.moveTo(-s * 0.48, yy * s); g.lineTo(-s * (0.26 - i * 0.02), yy * s); g.stroke(); });
    } else if (type === 'splash') {
      g.fillStyle = '#3d9be0'; g.beginPath(); g.moveTo(0, -s * 0.46);
      g.bezierCurveTo(s * 0.12, -s * 0.2, s * 0.34, 0, s * 0.34, s * 0.14);
      g.arc(0, s * 0.14, s * 0.34, 0, Math.PI); g.bezierCurveTo(-s * 0.34, 0, -s * 0.12, -s * 0.2, 0, -s * 0.46); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(-s * 0.12, s * 0.12, s * 0.08, 0, 7); g.fill();
    } else if (type === 'gust') {
      g.strokeStyle = '#5fb0cf'; g.lineWidth = s * 0.1;
      g.beginPath(); g.moveTo(-s * 0.45, -s * 0.18); g.lineTo(s * 0.2, -s * 0.18); g.arc(s * 0.2, -s * 0.3, s * 0.12, Math.PI / 2, -Math.PI * 0.9, true); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.45, s * 0.02); g.lineTo(s * 0.35, s * 0.02); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.45, s * 0.22); g.lineTo(s * 0.1, s * 0.22); g.arc(s * 0.1, s * 0.34, s * 0.12, -Math.PI / 2, Math.PI * 0.9); g.stroke();
    } else if (type === 'noise') {
      g.fillStyle = '#f2b632';
      g.beginPath(); g.moveTo(-s * 0.32, s * 0.2); g.quadraticCurveTo(-s * 0.26, -s * 0.36, 0, -s * 0.36); g.quadraticCurveTo(s * 0.26, -s * 0.36, s * 0.32, s * 0.2); g.lineTo(s * 0.4, s * 0.28); g.lineTo(-s * 0.4, s * 0.28); g.closePath(); g.fill();
      g.beginPath(); g.arc(0, s * 0.34, s * 0.08, 0, 7); g.fill();
      g.strokeStyle = '#f2b632'; g.lineWidth = s * 0.06;
      g.beginPath(); g.arc(0, -s * 0.05, s * 0.5, -0.5, 0.2); g.stroke();
      g.beginPath(); g.arc(0, -s * 0.05, s * 0.5, Math.PI - 0.2, Math.PI + 0.5); g.stroke();
    }
    g.restore();
  };
  I.badge = function (types) {
    var c = document.createElement('canvas'), n = types.length, s = 64;
    c.width = 24 + n * s; c.height = s + 34;
    var g = c.getContext('2d');
    var w = c.width - 8, h = s + 10;
    g.fillStyle = 'rgba(255,255,255,0.94)';
    g.beginPath(); g.roundRect ? g.roundRect(4, 4, w, h, 30) : g.rect(4, 4, w, h); g.fill();
    g.beginPath(); g.moveTo(c.width / 2 - 12, h + 3); g.lineTo(c.width / 2, h + 24); g.lineTo(c.width / 2 + 12, h + 3); g.fill();
    g.strokeStyle = 'rgba(60,70,60,0.25)'; g.lineWidth = 3; g.beginPath(); g.roundRect ? g.roundRect(4, 4, w, h, 30) : g.rect(4, 4, w, h); g.stroke();
    types.forEach(function (t, i) { I.stim(g, t, 12 + s / 2 + i * s, 9 + s / 2, s * 0.86); });
    return c;
  };
  I.stimURL = function (type, size) {
    var c = document.createElement('canvas'); c.width = c.height = size || 40;
    var g = c.getContext('2d'); I.stim(g, type, c.width / 2, c.height / 2, c.width * 0.95);
    return c.toDataURL();
  };

  var svg = function (body, vb) { return '<svg viewBox="' + (vb || '0 0 100 100') + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; };
  I.svg = {
    play: svg('<circle cx="50" cy="50" r="46" fill="#2fa36b"/><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="5"/><path d="M40 28 L74 50 L40 72 Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>'),
    reset: svg('<circle cx="50" cy="50" r="46" fill="#f2b632"/><path d="M70 50a20 20 0 1 1-6-14" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M68 22 L70 42 L52 38 Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>'),
    next: svg('<circle cx="50" cy="50" r="46" fill="#2f7fd6"/><path d="M30 50 H66" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M56 32 L74 50 L56 68" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'),
    home: svg('<circle cx="50" cy="50" r="44" fill="rgba(255,255,255,0.92)"/><path d="M22 66 Q50 30 78 66" fill="none" stroke="#3c4a3c" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="58" r="10" fill="#3c4a3c"/><path d="M50 18 v10 M30 26 l6 8 M70 26 l-6 8" stroke="#3c4a3c" stroke-width="6" stroke-linecap="round"/>'),
    sound: svg('<circle cx="50" cy="50" r="44" fill="rgba(255,255,255,0.92)"/><path d="M26 40 h12 l16-14 v48 l-16-14 h-12 z" fill="#3c4a3c"/><path d="M64 36 q10 14 0 28 M72 28 q18 22 0 44" fill="none" stroke="#3c4a3c" stroke-width="6" stroke-linecap="round"/>'),
    mute: svg('<circle cx="50" cy="50" r="44" fill="rgba(255,255,255,0.92)"/><path d="M26 40 h12 l16-14 v48 l-16-14 h-12 z" fill="#3c4a3c"/><path d="M64 38 l18 24 M82 38 l-18 24" stroke="#c94a3a" stroke-width="7" stroke-linecap="round"/>'),
    restart: svg('<circle cx="50" cy="50" r="46" fill="#7a5ea8"/><path d="M30 64 V36 M30 50 L62 30 V70 Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'),
    heap: svg('<path d="M10 86 Q50 6 90 86 Z" fill="#b88a55"/><rect x="30" y="52" width="16" height="14" rx="2" fill="#e8d9a8" transform="rotate(-18 38 59)"/><circle cx="60" cy="66" r="8" fill="#e8423f"/><rect x="44" y="34" width="6" height="22" rx="2" fill="#f4efe4" transform="rotate(28 47 45)"/><path d="M5 88 H95" stroke="#7a5233" stroke-width="5" stroke-linecap="round"/>'),
    photo: svg('<rect x="14" y="10" width="72" height="82" rx="4" fill="#fff" stroke="#c8b9a0" stroke-width="3"/><rect x="22" y="18" width="56" height="52" fill="#8fc1e3"/><circle cx="40" cy="44" r="10" fill="#f1c9a5"/><path d="M30 30 h20 l-4 8 h-12 z" fill="#2f6a4f"/><path d="M22 70 L44 52 L60 62 L78 48 V70 Z" fill="#6fab4b"/>')
  };
  // 結末の絵（キャンバスに描く）
  I.outcome = function (id, size) {
    var c = document.createElement('canvas'); c.width = c.height = size || 220;
    var g = c.getContext('2d'), s = c.width, cx = s / 2;
    var ring = { HAT_ON: '#2fa36b', HAT_SHORT: '#f2a33a', WRONG_HEAD: '#d8433a', MISS: '#d8433a', FIZZLE: '#7d8a8f', FOUL: '#c0392b' }[id] || '#888';
    g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(cx, cx, s * 0.46, 0, 7); g.fill();
    g.lineWidth = s * 0.05; g.strokeStyle = ring; g.stroke();
    function head(x, y, r, skin) { g.fillStyle = skin || '#efc39b'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.05, r * 0.1, 0, 7); g.arc(x + r * 0.35, y - r * 0.05, r * 0.1, 0, 7); g.fill(); }
    function body(x, y, w, h, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, w, h, 0, Math.PI, 0); g.fill(); }
    function can(x, y, w, h, flip) {
      g.fillStyle = '#2f6a4f'; g.beginPath();
      if (flip) { g.moveTo(x - w * 0.42, y); g.lineTo(x + w * 0.42, y); g.lineTo(x + w * 0.5, y + h); g.lineTo(x - w * 0.5, y + h); }
      else { g.moveTo(x - w * 0.5, y); g.lineTo(x + w * 0.5, y); g.lineTo(x + w * 0.42, y + h); g.lineTo(x - w * 0.42, y + h); }
      g.closePath(); g.fill();
      g.strokeStyle = '#c9b263'; g.lineWidth = s * 0.015;
      for (var i = 1; i < 3; i++) { g.beginPath(); g.moveTo(x - w * 0.46, y + h * i / 3); g.lineTo(x + w * 0.46, y + h * i / 3); g.stroke(); }
    }
    if (id === 'HAT_ON' || id === 'HAT_SHORT') {
      body(cx, s * 0.84, s * 0.2, s * 0.16, '#cf9a36');
      head(cx, s * 0.6, s * 0.12);
      can(cx, s * 0.26, s * 0.3, s * 0.34, true);
      if (id === 'HAT_ON') { g.fillStyle = '#ffcf3d'; star(g, s * 0.24, s * 0.3, s * 0.07, s * 0.03, 5); g.fill(); star(g, s * 0.77, s * 0.36, s * 0.06, s * 0.025, 5); g.fill(); star(g, s * 0.72, s * 0.18, s * 0.04, s * 0.018, 5); g.fill(); }
      else {
        for (var i = 0; i < 5; i++) { g.beginPath(); g.arc(s * 0.27 + i * s * 0.115, s * 0.16, s * 0.04, 0, 7); g.fillStyle = i < 2 ? '#ffcf3d' : '#fff'; g.fill(); g.lineWidth = s * 0.012; g.strokeStyle = i < 2 ? '#d49b1c' : '#f2a33a'; g.stroke(); }
      }
    } else if (id === 'WRONG_HEAD') {
      body(s * 0.33, s * 0.86, s * 0.14, s * 0.12, '#cf9a36'); head(s * 0.33, s * 0.68, s * 0.09);
      g.fillStyle = '#7d5a3a'; g.beginPath(); g.ellipse(s * 0.33, s * 0.6, s * 0.1, s * 0.04, 0, 0, 7); g.fill();
      body(s * 0.68, s * 0.84, s * 0.16, s * 0.14, '#f1ede3'); head(s * 0.68, s * 0.62, s * 0.1, '#d9a77f');
      can(s * 0.68, s * 0.3, s * 0.26, s * 0.3, true);
      g.strokeStyle = '#d8433a'; g.lineWidth = s * 0.03; g.beginPath(); g.moveTo(s * 0.4, s * 0.42); g.quadraticCurveTo(s * 0.5, s * 0.3, s * 0.56, s * 0.38); g.stroke();
    } else if (id === 'MISS') {
      body(s * 0.3, s * 0.82, s * 0.13, s * 0.11, '#cf9a36'); head(s * 0.3, s * 0.64, s * 0.09);
      g.save(); g.translate(s * 0.66, s * 0.72); g.rotate(Math.PI / 2); can(0, -s * 0.13, s * 0.22, s * 0.26, false); g.restore();
      g.fillStyle = '#c8b9a0'; [0, 1, 2].forEach(function (i) { g.beginPath(); g.arc(s * (0.55 + i * 0.1), s * 0.84, s * 0.04, 0, 7); g.fill(); });
    } else if (id === 'FIZZLE') {
      g.strokeStyle = '#7d8a8f'; g.lineWidth = s * 0.06;
      g.beginPath(); g.ellipse(s * 0.34, s * 0.5, s * 0.15, s * 0.09, -0.5, 0, 7); g.stroke();
      g.beginPath(); g.ellipse(s * 0.66, s * 0.5, s * 0.15, s * 0.09, -0.5, 0.6, 5.2); g.stroke();
      g.fillStyle = '#7d8a8f'; [[0.5, 0.3], [0.56, 0.7], [0.44, 0.72]].forEach(function (p) { star(g, s * p[0], s * p[1], s * 0.04, s * 0.015, 4); g.fill(); });
    } else if (id === 'FOUL') {
      body(s * 0.35, s * 0.86, s * 0.15, s * 0.12, '#cf9a36'); head(s * 0.35, s * 0.66, s * 0.1);
      g.fillStyle = '#efc39b'; g.beginPath(); g.ellipse(s * 0.68, s * 0.46, s * 0.12, s * 0.15, 0, 0, 7); g.fill();
      for (var f = 0; f < 4; f++) { g.beginPath(); g.ellipse(s * (0.6 + f * 0.055), s * 0.28, s * 0.025, s * 0.07, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#c0392b'; g.lineWidth = s * 0.04; g.beginPath(); g.arc(s * 0.68, s * 0.42, s * 0.22, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(s * 0.53, s * 0.27); g.lineTo(s * 0.83, s * 0.57); g.stroke();
    }
    return c;
  };
  window.ICONS = I;
})();
