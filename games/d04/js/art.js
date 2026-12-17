'use strict';
// ============================================================
//  ART : Canvas 2D で全部手描き（画像ファイルなし）
//  座標はすべて「舞台フレーム」1200 x 840 の単位
// ============================================================
const TAU = Math.PI * 2;
const OL = '#3b2433';           // りんかく線
const W = 1200, H = 840;
const BALL_HOME = { x: 600, y: 178 };

const ART = (() => {
  const A = {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  A.clamp = clamp; A.lerp = lerp;

  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); }
  function rrect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  function fs(g, fill, stroke, lw) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = lw || 2; g.strokeStyle = stroke; g.stroke(); }
  }
  A.circ = circ; A.ell = ell; A.rrect = rrect; A.fs = fs;

  function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(h1, h2, t) {
    const a = hex2rgb(h1), b = hex2rgb(h2);
    return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')';
  }
  function shade(h, k) { return k < 0 ? mix(h, '#000000', -k) : mix(h, '#ffffff', k); }
  A.mix = mix; A.shade = shade;

  // 太い線（腕など）：りんかく＋中身
  function limb(g, x1, y1, cx, cy, x2, y2, w, col) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2);
    g.lineWidth = w + 4; g.strokeStyle = OL; g.stroke();
    g.lineWidth = w; g.strokeStyle = col; g.stroke();
  }
  A.limb = limb;
  function arm(g, sx, sy, hx, hy, w, col, bend, skin) {
    const mx = (sx + hx) / 2, my = (sy + hy) / 2;
    const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
    const cx = mx + (-dy / L) * bend, cy = my + (dx / L) * bend;
    limb(g, sx, sy, cx, cy, hx, hy, w, col);
    if (skin) { circ(g, hx, hy, w * 0.62); fs(g, skin, OL, 2); }
  }
  A.arm = arm;

  // ---------------- 顔（正面） ----------------
  // E: {lx,ly, eyes, brow, mouth, puff, red, blush, sweat, glasses}
  function eyes(g, x, y, r, E) {
    const ex = r * 0.36, ey = y + r * 0.02;
    const lx = clamp(E.lx || 0, -1, 1), ly = clamp(E.ly || 0, -1, 1);
    const mode = E.eyes || 'open';
    g.lineCap = 'round';
    for (const s of [-1, 1]) {
      const cx = x + s * ex;
      if (mode === 'open' || mode === 'wide' || mode === 'half') {
        const wide = mode === 'wide' ? 1.25 : 1;
        ell(g, cx, ey, r * 0.17 * wide, r * 0.21 * wide); fs(g, '#ffffff', OL, 1.6);
        const pr = r * (mode === 'wide' ? 0.08 : 0.105);
        const px = cx + lx * r * 0.075, py = ey + ly * r * 0.09;
        circ(g, px, py, pr); fs(g, '#2a1a24');
        circ(g, px + pr * 0.35, py - pr * 0.4, pr * 0.38); fs(g, '#ffffff');
        if (mode === 'half') {
          g.save(); ell(g, cx, ey, r * 0.18, r * 0.22); g.clip();
          g.fillStyle = E.skin || '#f6c8a0'; g.fillRect(cx - r * 0.2, ey - r * 0.25, r * 0.4, r * 0.24);
          g.restore();
          g.beginPath(); g.moveTo(cx - r * 0.17, ey - r * 0.01); g.lineTo(cx + r * 0.17, ey - r * 0.01);
          g.lineWidth = 1.8; g.strokeStyle = OL; g.stroke();
        }
      } else if (mode === 'closed') {
        g.beginPath(); g.arc(cx, ey - r * 0.04, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI);
        g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
      } else if (mode === 'happy') {
        g.beginPath(); g.arc(cx, ey + r * 0.07, r * 0.14, 1.15 * Math.PI, 1.85 * Math.PI);
        g.lineWidth = 2.4; g.strokeStyle = OL; g.stroke();
      } else if (mode === 'squeeze') {
        g.beginPath();
        g.moveTo(cx - s * r * 0.15, ey - r * 0.12); g.lineTo(cx + s * r * 0.08, ey); g.lineTo(cx - s * r * 0.15, ey + r * 0.12);
        g.lineWidth = 2.4; g.strokeStyle = OL; g.lineJoin = 'round'; g.stroke();
      } else if (mode === 'swirl') {
        g.beginPath();
        for (let i = 0; i <= 24; i++) {
          const a = i * 0.55 + (E.spin || 0), rr = r * 0.17 * (i / 24);
          const px = cx + Math.cos(a) * rr, py = ey + Math.sin(a) * rr;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        circ(g, cx, ey, r * 0.18); fs(g, '#ffffff', OL, 1.4);
        g.beginPath();
        for (let i = 0; i <= 24; i++) {
          const a = i * 0.55 + (E.spin || 0), rr = r * 0.16 * (i / 24);
          const px = cx + Math.cos(a) * rr, py = ey + Math.sin(a) * rr;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.lineWidth = 1.6; g.strokeStyle = OL; g.stroke();
      }
    }
    // まゆ
    const b = E.brow || 0;
    if (b !== 0 || E.browAlways) {
      for (const s of [-1, 1]) {
        const cx = x + s * ex, by = ey - r * 0.36 - (mode === 'wide' ? r * 0.08 : 0);
        g.beginPath();
        g.moveTo(cx - s * r * 0.16, by + b * r * 0.07);   // 内側(中央寄り)は s で反転
        g.lineTo(cx + s * r * 0.14, by - b * r * 0.05);
        // 内側を中央側にする
        g.lineWidth = 2.4; g.strokeStyle = OL; g.stroke();
      }
    }
  }
  function mouth(g, x, y, r, E) {
    const my = y + r * 0.47;
    const m = E.mouth || 'smile';
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 2.2; g.strokeStyle = OL;
    if (m === 'smile') {
      g.beginPath(); g.arc(x, my - r * 0.1, r * 0.16, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    } else if (m === 'big') {
      g.beginPath(); g.moveTo(x - r * 0.24, my - r * 0.06); g.quadraticCurveTo(x, my + r * 0.4, x + r * 0.24, my - r * 0.06); g.closePath();
      fs(g, '#9a2b3c', OL, 2);
      g.save(); g.clip(); circ(g, x, my + r * 0.22, r * 0.12); fs(g, '#ff8a9a'); g.restore();
    } else if (m === 'o') {
      ell(g, x, my, r * 0.09, r * 0.12); fs(g, '#9a2b3c', OL, 1.8);
    } else if (m === 'O') {
      ell(g, x, my + r * 0.03, r * 0.15, r * 0.2); fs(g, '#9a2b3c', OL, 2);
    } else if (m === 'line') {
      g.beginPath(); g.moveTo(x - r * 0.14, my); g.lineTo(x + r * 0.14, my); g.stroke();
    } else if (m === 'wavy') {
      g.beginPath(); g.moveTo(x - r * 0.2, my);
      for (let i = 1; i <= 4; i++) g.lineTo(x - r * 0.2 + i * r * 0.1, my + (i % 2 ? -1 : 1) * r * 0.06);
      g.stroke();
    } else if (m === 'frown') {
      g.beginPath(); g.arc(x, my + r * 0.12, r * 0.14, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke();
    } else if (m === 'puff') {
      g.beginPath(); g.moveTo(x - r * 0.08, my); g.quadraticCurveTo(x, my - r * 0.05, x + r * 0.08, my); g.stroke();
    } else if (m === 'kiss') {
      g.beginPath(); g.arc(x - r * 0.02, my - r * 0.04, r * 0.05, -0.5 * Math.PI, 0.5 * Math.PI);
      g.arc(x - r * 0.02, my + r * 0.06, r * 0.05, -0.5 * Math.PI, 0.5 * Math.PI); g.stroke();
    } else if (m === 'yawn') {
      ell(g, x, my + r * 0.06, r * 0.13, r * 0.22); fs(g, '#9a2b3c', OL, 2);
    } else if (m === 'teeth') {
      rrect(g, x - r * 0.2, my - r * 0.09, r * 0.4, r * 0.18, r * 0.06); fs(g, '#ffffff', OL, 2);
      g.beginPath(); g.moveTo(x - r * 0.2, my); g.lineTo(x + r * 0.2, my); g.lineWidth = 1.2; g.stroke();
    }
  }
  function sweatDrop(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.beginPath(); g.moveTo(0, -s * 1.4);
    g.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.9, s * 0.9, 0, s * 0.9);
    g.bezierCurveTo(-s * 0.9, s * 0.9, -s * 0.9, -s * 0.2, 0, -s * 1.4);
    fs(g, '#9fdcff', '#3a7fb0', 1.4);
    ell(g, -s * 0.25, s * 0.15, s * 0.18, s * 0.3, 0.3); fs(g, '#ffffff');
    g.restore();
  }
  A.sweatDrop = sweatDrop;

  // ---------------- 髪 ----------------
  function hairBack(g, x, y, r, st, col) {
    g.fillStyle = col;
    switch (st) {
      case 'bob':
        g.beginPath(); g.moveTo(x - r * 1.12, y + r * 0.75);
        g.bezierCurveTo(x - r * 1.35, y - r * 1.2, x + r * 1.35, y - r * 1.2, x + r * 1.12, y + r * 0.75);
        g.quadraticCurveTo(x, y + r * 0.95, x - r * 1.12, y + r * 0.75); fs(g, col, OL, 2); break;
      case 'long':
        g.beginPath(); g.moveTo(x - r * 1.05, y + r * 1.6);
        g.bezierCurveTo(x - r * 1.4, y - r * 1.25, x + r * 1.4, y - r * 1.25, x + r * 1.05, y + r * 1.6);
        g.closePath(); fs(g, col, OL, 2); break;
      case 'bun':
        circ(g, x, y - r * 1.05, r * 0.45); fs(g, col, OL, 2); break;
      case 'pony':
        g.beginPath(); g.moveTo(x + r * 0.7, y - r * 0.6);
        g.bezierCurveTo(x + r * 1.8, y - r * 0.6, x + r * 1.7, y + r * 0.8, x + r * 1.25, y + r * 1.3);
        g.bezierCurveTo(x + r * 1.3, y + r * 0.6, x + r * 1.1, y, x + r * 0.7, y - r * 0.2); fs(g, col, OL, 2); break;
      case 'pigtails':
        for (const s of [-1, 1]) { ell(g, x + s * r * 1.12, y + r * 0.2, r * 0.32, r * 0.55, s * 0.3); fs(g, col, OL, 2); }
        break;
      case 'curly':
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (0.95 + i * 0.137);
          circ(g, x + Math.cos(a) * r * 1.0, y + Math.sin(a) * r * 0.95 + r * 0.05, r * 0.34); fs(g, col, OL, 1.8);
        }
        break;
      case 'grandma':
        circ(g, x, y - r * 0.95, r * 0.4); fs(g, col, OL, 2); break;
    }
  }
  function hairFront(g, x, y, r, st, col) {
    switch (st) {
      case 'short':
        g.beginPath(); g.moveTo(x - r * 1.0, y - r * 0.05);
        g.bezierCurveTo(x - r * 1.1, y - r * 1.25, x + r * 1.1, y - r * 1.25, x + r * 1.0, y - r * 0.05);
        g.quadraticCurveTo(x + r * 0.8, y - r * 0.6, x + r * 0.1, y - r * 0.55);
        g.quadraticCurveTo(x - r * 0.4, y - r * 0.5, x - r * 0.75, y - r * 0.35);
        g.quadraticCurveTo(x - r * 0.9, y - r * 0.2, x - r * 1.0, y - r * 0.05); fs(g, col, OL, 2); break;
      case 'spiky':
        g.beginPath(); g.moveTo(x - r * 1.0, y - r * 0.1);
        for (let i = 0; i <= 6; i++) {
          const a = Math.PI * (1.05 + i * 0.15);
          const R1 = r * (i % 2 ? 1.45 : 1.05);
          g.lineTo(x + Math.cos(a) * R1, y + Math.sin(a) * R1);
        }
        g.lineTo(x + r * 1.0, y - r * 0.1);
        g.quadraticCurveTo(x, y - r * 0.55, x - r * 1.0, y - r * 0.1); fs(g, col, OL, 2); break;
      case 'bob': case 'long': case 'pony': case 'pigtails': case 'bun': case 'grandma':
        g.beginPath(); g.moveTo(x - r * 1.02, y + r * 0.05);
        g.bezierCurveTo(x - r * 1.1, y - r * 1.3, x + r * 1.1, y - r * 1.3, x + r * 1.02, y + r * 0.05);
        g.quadraticCurveTo(x + r * 0.85, y - r * 0.45, x + r * 0.35, y - r * 0.5);
        g.quadraticCurveTo(x, y - r * 0.38, x - r * 0.3, y - r * 0.52);
        g.quadraticCurveTo(x - r * 0.85, y - r * 0.45, x - r * 1.02, y + r * 0.05); fs(g, col, OL, 2); break;
      case 'curly':
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (1.1 + i * 0.13);
          circ(g, x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, r * 0.32); fs(g, col, OL, 1.8);
        }
        break;
      case 'bald':
        for (const s of [-1, 1]) { ell(g, x + s * r * 0.95, y - r * 0.1, r * 0.2, r * 0.32); fs(g, col, OL, 1.6); }
        g.beginPath(); g.arc(x - r * 0.35, y - r * 0.55, r * 0.2, 1.1 * Math.PI, 1.6 * Math.PI);
        g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.stroke();
        break;
      case 'wig':
        for (let i = 0; i < 11; i++) {
          const a = Math.PI * (0.85 + i * 0.13);
          circ(g, x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.95, r * 0.38); fs(g, col, OL, 1.8);
        }
        break;
    }
  }
  A.hairFront = hairFront; A.hairBack = hairBack;

  function hat(g, x, y, r, type, col) {
    switch (type) {
      case 'top':
        rrect(g, x - r * 1.2, y - r * 0.85, r * 2.4, r * 0.25, r * 0.1); fs(g, '#2a2433', OL, 2);
        rrect(g, x - r * 0.72, y - r * 2.0, r * 1.44, r * 1.25, r * 0.08); fs(g, '#2a2433', OL, 2);
        g.fillStyle = '#c0395a'; g.fillRect(x - r * 0.72, y - r * 1.05, r * 1.44, r * 0.2);
        break;
      case 'bowler':
        ell(g, x, y - r * 0.78, r * 1.25, r * 0.22); fs(g, '#3a3040', OL, 2);
        g.beginPath(); g.arc(x, y - r * 0.82, r * 0.78, Math.PI, 0); g.closePath(); fs(g, '#3a3040', OL, 2);
        break;
      case 'feather':
        g.save(); g.translate(x + r * 0.6, y - r * 1.2); g.rotate(-0.5);
        ell(g, 0, -r * 0.6, r * 0.25, r * 0.9); fs(g, col || '#ffd2e6', OL, 1.6);
        g.beginPath(); g.moveTo(0, r * 0.2); g.lineTo(0, -r * 1.4); g.lineWidth = 1.4; g.strokeStyle = OL; g.stroke();
        g.restore();
        ell(g, x, y - r * 0.8, r * 1.5, r * 0.3, -0.08); fs(g, '#7a4bb5', OL, 2);
        g.beginPath(); g.arc(x, y - r * 0.85, r * 0.75, Math.PI, 0); g.closePath(); fs(g, '#7a4bb5', OL, 2);
        g.fillStyle = '#f7c948'; g.fillRect(x - r * 0.74, y - r * 1.02, r * 1.48, r * 0.16);
        break;
      case 'ribbon':
        g.save(); g.translate(x + r * 0.35, y - r * 0.95);
        for (const s of [-1, 1]) {
          g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * r * 0.7, -r * 0.6, s * r * 0.75, 0); g.quadraticCurveTo(s * r * 0.7, r * 0.5, 0, 0);
          fs(g, col || '#ff6fa8', OL, 1.8);
        }
        circ(g, 0, 0, r * 0.16); fs(g, col || '#ff6fa8', OL, 1.8);
        g.restore();
        break;
      case 'beret':
        ell(g, x - r * 0.1, y - r * 0.85, r * 1.05, r * 0.4, -0.15); fs(g, col || '#d94a5f', OL, 2);
        circ(g, x - r * 0.1, y - r * 1.25, r * 0.1); fs(g, col || '#d94a5f', OL, 1.5);
        break;
      case 'tiara':
        g.beginPath(); g.moveTo(x - r * 0.55, y - r * 0.85);
        g.lineTo(x - r * 0.35, y - r * 1.15); g.lineTo(x - r * 0.15, y - r * 0.95); g.lineTo(x, y - r * 1.3);
        g.lineTo(x + r * 0.15, y - r * 0.95); g.lineTo(x + r * 0.35, y - r * 1.15); g.lineTo(x + r * 0.55, y - r * 0.85);
        g.closePath(); fs(g, '#ffe27a', OL, 1.6);
        circ(g, x, y - r * 1.05, r * 0.07); fs(g, '#ff6fa8');
        break;
    }
  }
  A.hat = hat;

  // 正面の頭
  A.headFront = (g, x, y, r, P, E) => {
    const wind = E.wind || 0;
    g.save();
    if (wind) { g.translate(x, y); g.transform(1, 0, wind * 0.25, 1, 0, 0); g.translate(-x, -y); }
    hairBack(g, x, y, r, P.hair, P.hairCol);
    g.restore();
    const puff = E.puff || 0;
    const rx = r * (1 + 0.2 * puff), ry = r * (1 + 0.03 * puff);
    // 耳
    for (const s of [-1, 1]) { circ(g, x + s * rx * 0.97, y + r * 0.1, r * 0.2); fs(g, P.skin, OL, 1.8); }
    ell(g, x, y + r * 0.03 * puff, rx, ry); fs(g, P.skin, OL, 2.2);
    if (E.red > 0.01) { ell(g, x, y + r * 0.03 * puff, rx - 1, ry - 1); g.fillStyle = 'rgba(255,70,80,' + (0.5 * E.red).toFixed(3) + ')'; g.fill(); }
    // ほっぺ
    const bl = 0.35 + (E.blush || 0) * 0.5 + puff * 0.2;
    for (const s of [-1, 1]) {
      ell(g, x + s * r * (0.58 + 0.15 * puff), y + r * 0.32, r * (0.17 + 0.12 * puff), r * (0.11 + 0.08 * puff));
      g.fillStyle = 'rgba(255,120,150,' + bl.toFixed(3) + ')'; g.fill();
    }
    E.skin = P.skin;
    eyes(g, x, y, r, E);
    mouth(g, x, y, r, E);
    if (P.mustache) {
      g.beginPath(); g.moveTo(x, y + r * 0.32);
      g.bezierCurveTo(x - r * 0.2, y + r * 0.2, x - r * 0.45, y + r * 0.35, x - r * 0.5, y + r * 0.25);
      g.bezierCurveTo(x - r * 0.4, y + r * 0.5, x - r * 0.1, y + r * 0.45, x, y + r * 0.38);
      g.bezierCurveTo(x + r * 0.1, y + r * 0.45, x + r * 0.4, y + r * 0.5, x + r * 0.5, y + r * 0.25);
      g.bezierCurveTo(x + r * 0.45, y + r * 0.35, x + r * 0.2, y + r * 0.2, x, y + r * 0.32);
      fs(g, P.mustacheCol || '#6b4a30', OL, 1.4);
    }
    if (P.glasses) {
      for (const s of [-1, 1]) { circ(g, x + s * r * 0.36, y + r * 0.02, r * 0.25); g.lineWidth = 2; g.strokeStyle = '#5a4a8a'; g.stroke(); }
      g.beginPath(); g.moveTo(x - r * 0.11, y); g.lineTo(x + r * 0.11, y); g.stroke();
    }
    g.save();
    if (wind) { g.translate(x, y); g.transform(1, 0, wind * 0.35, 1, 0, 0); g.translate(-x, -y); }
    if (!E.noHair) hairFront(g, x, y, r, P.hair, P.hairCol);
    if (E.hairUp) {   // びっくりで髪が逆立つ
      g.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        g.beginPath(); g.moveTo(x + i * r * 0.18, y - r * 0.9);
        g.lineTo(x + i * r * 0.3, y - r * (1.5 + 0.5 * E.hairUp) - Math.abs(i) * -r * 0.05);
        g.lineWidth = r * 0.16; g.strokeStyle = P.hairCol; g.stroke();
      }
    }
    g.restore();
    // 汗
    const sw = E.sweat || 0;
    if (sw > 0) sweatDrop(g, x + rx * 0.95, y - r * 0.45, r * 0.16, 0.2);
    if (sw > 1) sweatDrop(g, x - rx * 0.92, y - r * 0.15, r * 0.13, -0.2);
    if (sw > 2) sweatDrop(g, x + rx * 0.55, y - r * 0.9, r * 0.12, 0.5);
  };

  // 後ろ向きの頭（客席の人・指揮者） turn: -1..1 （横を向く量）
  A.headBack = (g, x, y, r, P, turn, E) => {
    E = E || {};
    const at = Math.abs(turn), s = Math.sign(turn) || 1;
    const wind = E.wind || 0;
    if (at < 0.35) {
      for (const k of [-1, 1]) { circ(g, x + k * r * 0.96, y + r * 0.12, r * 0.2); fs(g, P.skin, OL, 1.8); }
    }
    // 髪の後ろ側（お団子など）
    g.save();
    if (wind) { g.translate(x, y); g.transform(1, 0, wind * 0.3, 1, 0, 0); g.translate(-x, -y); }
    if (P.hair === 'bun' || P.hair === 'grandma') { circ(g, x - turn * r * 0.4, y - r * 0.55, r * 0.45); fs(g, P.hairCol, OL, 2); }
    if (P.hair === 'pigtails') for (const k of [-1, 1]) { ell(g, x + k * r * 1.05, y + r * 0.35, r * 0.3, r * 0.5, k * 0.3); fs(g, P.hairCol, OL, 2); }
    if (P.hair === 'pony') { ell(g, x - turn * r * 0.3, y + r * 0.9, r * 0.25, r * 0.6); fs(g, P.hairCol, OL, 2); }
    if (P.hair === 'long') { rrect(g, x - r * 0.95, y - r * 0.2, r * 1.9, r * 1.55, r * 0.6); fs(g, P.hairCol, OL, 2); }
    g.restore();
    circ(g, x, y, r); fs(g, P.skin, OL, 2.2);
    // 顔（横向き時）
    if (at >= 0.35) {
      const fx = x + s * r * 0.62;
      circ(g, x + s * r * 0.98, y + r * 0.12, r * 0.14); fs(g, P.skin, OL, 1.6); // 鼻
      ell(g, x + s * r * 0.5, y + r * 0.36, r * 0.17, r * 0.1); g.fillStyle = 'rgba(255,120,150,0.5)'; g.fill();
      if (E.red > 0.01) { circ(g, x, y, r - 1); g.fillStyle = 'rgba(255,70,80,' + (0.45 * E.red).toFixed(3) + ')'; g.fill(); }
      const em = E.eyes || 'open';
      const ey = y - r * 0.02;
      if (em === 'squeeze') {
        g.beginPath(); g.moveTo(fx - s * r * 0.12, ey - r * 0.1); g.lineTo(fx + s * r * 0.06, ey); g.lineTo(fx - s * r * 0.12, ey + r * 0.1);
        g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
      } else if (em === 'closed' || em === 'happy') {
        g.beginPath(); g.arc(fx, ey + (em === 'happy' ? r * 0.06 : -r * 0.03), r * 0.11, em === 'happy' ? 1.15 * Math.PI : 0.15 * Math.PI, em === 'happy' ? 1.85 * Math.PI : 0.85 * Math.PI);
        g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
      } else {
        ell(g, fx, ey, r * 0.1, r * 0.15); fs(g, '#2a1a24');
        circ(g, fx + r * 0.03, ey - r * 0.05, r * 0.04); fs(g, '#fff');
      }
      if (E.brow) {
        g.beginPath(); g.moveTo(fx - s * r * 0.15, ey - r * 0.28 + E.brow * r * 0.06); g.lineTo(fx + s * r * 0.12, ey - r * 0.3 - E.brow * r * 0.05);
        g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
      }
      // 口
      const mx = x + s * r * 0.72, my = y + r * 0.5;
      const m = E.mouth || 'line';
      if (m === 'O' || m === 'o' || m === 'yawn') { ell(g, mx, my, r * 0.09, r * 0.13); fs(g, '#9a2b3c', OL, 1.6); }
      else if (m === 'smile' || m === 'big') { g.beginPath(); g.arc(mx - s * r * 0.05, my - r * 0.08, r * 0.12, 0.2 * Math.PI, 0.8 * Math.PI); g.lineWidth = 2; g.strokeStyle = OL; g.stroke(); }
      else { g.beginPath(); g.moveTo(mx - s * r * 0.12, my); g.lineTo(mx + s * r * 0.05, my - r * 0.01); g.lineWidth = 2; g.strokeStyle = OL; g.stroke(); }
      // 耳
      circ(g, x - s * r * 0.15, y + r * 0.1, r * 0.17); fs(g, P.skin, OL, 1.6);
    }
    // 髪
    g.save();
    if (wind) { g.translate(x, y); g.transform(1, 0, wind * 0.35, 1, 0, 0); g.translate(-x, -y); }
    if (P.hair === 'bald') {
      g.save(); circ(g, x, y, r); g.clip();
      g.fillStyle = P.hairCol; g.fillRect(x - r, y + r * 0.15, r * 2, r);
      g.restore();
      circ(g, x, y, r); g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
      g.beginPath(); g.arc(x - r * 0.3 - turn * r * 0.2, y - r * 0.45, r * 0.25, 1.1 * Math.PI, 1.6 * Math.PI);
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.65)'; g.stroke();
    } else if (!E.noHair) {
      const side = at >= 0.35;
      const hx = side ? x - s * r * (0.3 + 0.35 * at) : x - turn * r * 0.42;
      const hr = r * (side ? 0.98 : 1.04);
      const okA = (a) => !side || Math.cos(a) * s < 0.1 || Math.sin(a) < -0.75;
      g.save(); circ(g, x, y, r + 1.5); g.clip();
      if (P.hair === 'wig') {
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * TAU; if (!okA(a)) continue;
          circ(g, hx + Math.cos(a) * r * 0.6, y - r * 0.05 + Math.sin(a) * r * 0.55, r * 0.5); g.fillStyle = P.hairCol; g.fill();
        }
      }
      circ(g, hx, y - r * 0.08, hr); g.fillStyle = P.hairCol; g.fill();
      g.restore();
      // 髪のりんかくと つや
      g.beginPath(); g.arc(hx, y - r * 0.08, hr, 0, TAU);
      g.save(); circ(g, x, y, r + 1.5); g.clip(); g.lineWidth = 2; g.strokeStyle = OL; g.stroke(); g.restore();
      circ(g, x, y, r); g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
      if (P.hair === 'wig') {
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU; if (!okA(a)) continue;
          circ(g, hx + Math.cos(a) * r * 0.95, y - r * 0.1 + Math.sin(a) * r * 0.9, r * 0.32); fs(g, P.hairCol, OL, 1.8);
        }
        g.save(); circ(g, x, y, r - 1); g.clip(); circ(g, hx, y - r * 0.08, r * 0.85); fs(g, P.hairCol); g.restore();
      }
      g.beginPath(); g.arc(hx - r * 0.25, y - r * 0.4, r * 0.4, 1.15 * Math.PI, 1.55 * Math.PI);
      g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.stroke();
    }
    g.restore();
    if ((E.sweat || 0) > 0) sweatDrop(g, x + r * 0.95, y - r * 0.4, r * 0.16, 0.2);
    if ((E.sweat || 0) > 1) sweatDrop(g, x - r * 0.95, y - r * 0.2, r * 0.14, -0.2);
  };

  // 胴（正面）
  A.torso = (g, x, sy, r, h, P, lean) => {
    lean = lean || 0;
    const wTop = r * 1.55, wBot = r * 1.95;
    g.beginPath();
    g.moveTo(x - wTop + lean, sy + r * 0.25);
    g.quadraticCurveTo(x - wTop + lean, sy, x - wTop * 0.6 + lean, sy - r * 0.05);
    g.lineTo(x + wTop * 0.6 + lean, sy - r * 0.05);
    g.quadraticCurveTo(x + wTop + lean, sy, x + wTop + lean, sy + r * 0.25);
    g.lineTo(x + wBot, sy + h); g.lineTo(x - wBot, sy + h); g.closePath();
    if (P.body === 'suit') {
      fs(g, P.suit || '#2d2a3e', OL, 2.2);
      g.beginPath(); g.moveTo(x - r * 0.45 + lean, sy - r * 0.04); g.lineTo(x + r * 0.45 + lean, sy - r * 0.04);
      g.lineTo(x + lean * 0.5, sy + h * 0.6); g.closePath(); fs(g, '#ffffff', OL, 1.6);
      // 蝶ネクタイ
      const bx = x + lean, by = sy + r * 0.12;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - r * 0.32, by - r * 0.17); g.lineTo(bx - r * 0.32, by + r * 0.17); g.closePath();
      g.moveTo(bx, by); g.lineTo(bx + r * 0.32, by - r * 0.17); g.lineTo(bx + r * 0.32, by + r * 0.17); g.closePath();
      fs(g, P.tie || '#1d1a28', OL, 1.4);
      circ(g, bx, by, r * 0.08); fs(g, P.tie || '#1d1a28');
      // ボタン
      circ(g, x + lean * 0.3, sy + h * 0.72, r * 0.06); fs(g, '#c9a24a');
    } else {
      fs(g, P.dress || '#f49ac1', OL, 2.2);
      g.beginPath(); g.arc(x + lean, sy - r * 0.02, r * 0.42, 0.05 * Math.PI, 0.95 * Math.PI);
      g.lineWidth = 3; g.strokeStyle = '#ffffff'; g.stroke();
      if (P.necklace) for (let i = -3; i <= 3; i++) { circ(g, x + lean + i * r * 0.11, sy + r * 0.35 - Math.abs(i) * r * 0.05, r * 0.06); fs(g, '#fffaf0', '#c8b8a0', 0.8); }
    }
  };
  // 座った下半身
  A.lap = (g, x, hy, r, P) => {
    const col = P.body === 'suit' ? (P.suit || '#2d2a3e') : P.dress;
    rrect(g, x - r * 1.9, hy - r * 0.2, r * 3.8, r * 0.75, r * 0.35); fs(g, col, OL, 2);
    for (const s of [-1, 1]) {
      rrect(g, x + s * r * 0.95 - r * 0.42, hy + r * 0.4, r * 0.84, r * 1.4, r * 0.25);
      fs(g, P.body === 'suit' ? (P.suit || '#2d2a3e') : P.skin, OL, 2);
      ell(g, x + s * r * 0.95, hy + r * 1.85, r * 0.55, r * 0.25); fs(g, '#2a2028', OL, 1.6);
    }
  };
  A.legs = (g, x, hy, fy, r, P, spread, wob) => {
    spread = spread || 0; wob = wob || 0;
    const col = P.body === 'suit' ? (P.suit || '#2d2a3e') : P.dress;
    for (const s of [-1, 1]) {
      const kx = x + s * r * (0.55 + spread) + s * wob;
      limb(g, x + s * r * 0.55, hy, kx, (hy + fy) / 2, x + s * r * (0.6 + spread * 1.4), fy - r * 0.15, r * 0.62, P.body === 'suit' ? col : P.skin);
      ell(g, x + s * r * (0.7 + spread * 1.4), fy - r * 0.05, r * 0.5, r * 0.22); fs(g, '#2a2028', OL, 1.6);
    }
    if (P.body !== 'suit') {
      g.beginPath(); g.moveTo(x - r * 1.9, hy - r * 0.3); g.lineTo(x + r * 1.9, hy - r * 0.3);
      g.lineTo(x + r * 1.5, hy + r * 0.85); g.quadraticCurveTo(x, hy + r * 1.05, x - r * 1.5, hy + r * 0.85); g.closePath();
      fs(g, P.dress, OL, 2);
    }
  };

  // ---------------- 音符（♪） ----------------
  A.note = (g, x, y, s, col, rot, dbl) => {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    ell(g, 0, 0, s * 0.55, s * 0.4, -0.4); fs(g, col, OL, 1.5);
    g.beginPath(); g.moveTo(s * 0.48, -s * 0.1); g.lineTo(s * 0.48, -s * 1.5);
    g.quadraticCurveTo(s * 0.9, -s * 1.2, s * 1.05, -s * 0.75);
    g.lineWidth = s * 0.22; g.lineCap = 'round'; g.strokeStyle = OL; g.stroke();
    g.lineWidth = s * 0.12; g.strokeStyle = col; g.stroke();
    if (dbl) {
      ell(g, s * 1.4, s * 0.1, s * 0.55, s * 0.4, -0.4); fs(g, col, OL, 1.5);
      g.beginPath(); g.moveTo(s * 1.88, s * 0.0); g.lineTo(s * 1.88, -s * 1.4); g.lineTo(s * 0.48, -s * 1.5);
      g.lineWidth = s * 0.22; g.strokeStyle = OL; g.stroke(); g.lineWidth = s * 0.12; g.strokeStyle = col; g.stroke();
    }
    g.restore();
  };
  A.star = (g, x, y, s, col, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s;
      if (i === 0) g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.closePath(); fs(g, col, OL, 1.3);
    g.restore();
  };
  A.heart = (g, x, y, s, col, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.beginPath(); g.moveTo(0, s * 0.35);
    g.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.45);
    g.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
    fs(g, col, OL, 1.3); g.restore();
  };

  // ---------------- 「さいごの一音」ボール ----------------
  const BALLCOLS = ['#ffe45c', '#ffb43c', '#ff7fae', '#ff4f9a'];
  A.ballColor = (I) => {
    const k = clamp(I, 0, 1) * 3;
    const i = Math.min(2, Math.floor(k));
    return mix(BALLCOLS[i], BALLCOLS[i + 1], k - i);
  };
  // b: {x,y,r,sqx,sqy,I,held,t,face,look}
  A.ball = (g, b) => {
    const col = A.ballColor(b.I);
    const r = b.r;
    // 光
    const gr = g.createRadialGradient(b.x, b.y, r * 0.5, b.x, b.y, r * (1.9 + b.I * 0.8));
    gr.addColorStop(0, 'rgba(255,245,200,0.55)');
    gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; circ(g, b.x, b.y, r * (1.9 + b.I * 0.8)); g.fill();
    // 虹のふち（待たせるほど）
    if (b.I > 0.55) {
      const k = (b.I - 0.55) / 0.45;
      const cols = ['#ff6b6b', '#ffb84d', '#ffe66d', '#7be08a', '#6cc6ff', '#b18cff'];
      for (let i = 0; i < cols.length; i++) {
        g.beginPath(); g.arc(b.x, b.y, r * (1.08 + i * 0.07) + Math.sin(b.t * 6 + i) * 2, 0, TAU);
        g.lineWidth = r * 0.07; g.strokeStyle = cols[(i + Math.floor(b.t * 8)) % 6]; g.globalAlpha = 0.6 * k; g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.save();
    g.translate(b.x, b.y); g.scale(b.sqx, b.sqy);
    // おんぷのアンテナ
    const wig = Math.sin(b.t * 7) * 0.25 + (b.held ? Math.sin(b.t * 40) * 0.12 : 0);
    g.save(); g.translate(0, -r * 0.92); g.rotate(wig * 0.4);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(r * 0.02, -r * 0.55); g.quadraticCurveTo(r * 0.38, -r * 0.42, r * 0.42, -r * 0.12);
    g.lineCap = 'round'; g.lineWidth = r * 0.14; g.strokeStyle = OL; g.stroke(); g.lineWidth = r * 0.08; g.strokeStyle = col; g.stroke();
    g.restore();
    circ(g, 0, 0, r);
    const bg = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    bg.addColorStop(0, shade(col.startsWith('#') ? col : '#ffe45c', 0.6));
    bg.addColorStop(0, 'rgba(255,255,255,0.9)');
    bg.addColorStop(0.35, col);
    bg.addColorStop(1, col);
    g.fillStyle = bg; g.fill();
    g.lineWidth = Math.max(2.5, r * 0.06); g.strokeStyle = OL; g.stroke();
    // つや
    ell(g, -r * 0.42, -r * 0.48, r * 0.2, r * 0.12, -0.6); fs(g, 'rgba(255,255,255,0.85)');
    // 顔
    const fr = r * 0.62;
    const E = b.face;
    const lx = b.look ? b.look.x : 0, ly = b.look ? b.look.y : 0;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const s of [-1, 1]) {
      const ex = s * fr * 0.45, ey = -fr * 0.05;
      if (E === 'strain') {
        g.beginPath(); g.moveTo(ex - s * fr * 0.18, ey - fr * 0.14); g.lineTo(ex + s * fr * 0.08, ey); g.lineTo(ex - s * fr * 0.18, ey + fr * 0.14);
        g.lineWidth = Math.max(2.5, r * 0.06); g.strokeStyle = OL; g.stroke();
      } else if (E === 'happy') {
        g.beginPath(); g.arc(ex, ey + fr * 0.08, fr * 0.16, 1.15 * Math.PI, 1.85 * Math.PI);
        g.lineWidth = Math.max(2.5, r * 0.06); g.strokeStyle = OL; g.stroke();
      } else {
        ell(g, ex, ey, fr * 0.14, fr * 0.19); fs(g, '#2a1a24');
        circ(g, ex + fr * 0.05 + lx * fr * 0.03, ey - fr * 0.07 + ly * fr * 0.03, fr * 0.055); fs(g, '#fff');
      }
      ell(g, s * fr * 0.78, fr * 0.3, fr * 0.2, fr * 0.12); g.fillStyle = 'rgba(255,90,140,0.55)'; g.fill();
    }
    if (E === 'strain') {
      // ぷくっとした口
      ell(g, 0, fr * 0.42, fr * 0.2, fr * 0.13); fs(g, '#ff8fb0', OL, 2);
      // ぷるぷる線
      const k = 0.4 + b.I;
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          g.beginPath(); g.arc(s * r * 1.15, -r * 0.2 + i * r * 0.28, r * 0.2, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6);
          g.lineWidth = 2.5; g.strokeStyle = 'rgba(59,36,51,' + (0.35 * k).toFixed(2) + ')'; g.stroke();
        }
      }
    } else if (E === 'happy') {
      g.beginPath(); g.arc(0, fr * 0.22, fr * 0.24, 0.15 * Math.PI, 0.85 * Math.PI); g.closePath(); fs(g, '#c43a5a', OL, 2);
    } else {
      g.beginPath(); g.arc(0, fr * 0.25, fr * 0.16, 0.2 * Math.PI, 0.8 * Math.PI); g.lineWidth = Math.max(2.2, r * 0.05); g.strokeStyle = OL; g.stroke();
    }
    g.restore();
  };

  // ---------------- ヒントの手 ----------------
  A.hand = (g, x, y, s, alpha, press) => {
    g.save(); g.globalAlpha = alpha;
    g.translate(x, y); g.rotate(-0.35); g.scale(s, s);
    // 指先が (0,0)
    const sk = '#ffe0c8';
    g.beginPath();
    g.moveTo(-9, 4);
    g.lineTo(-9, 52); // 人さし指
    g.bezierCurveTo(-30, 50, -34, 66, -30, 80);
    g.bezierCurveTo(-26, 104, -8, 122, 18, 122);
    g.bezierCurveTo(42, 122, 52, 104, 52, 84);
    g.lineTo(52, 62);
    g.bezierCurveTo(52, 52, 40, 50, 38, 58);
    g.bezierCurveTo(38, 46, 26, 44, 24, 54);
    g.bezierCurveTo(24, 44, 10, 42, 10, 52);
    g.lineTo(10, 4);
    g.bezierCurveTo(10, -10, -9, -10, -9, 4);
    g.closePath();
    fs(g, sk, OL, 3);
    // 指の線
    g.beginPath(); g.moveTo(24, 54); g.lineTo(24, 70); g.moveTo(38, 58); g.lineTo(38, 72);
    g.lineWidth = 2.5; g.strokeStyle = 'rgba(59,36,51,0.5)'; g.stroke();
    ell(g, 0.5, 6, 5, 6); fs(g, 'rgba(255,255,255,0.7)');
    g.restore();
    if (press > 0) {
      g.save(); g.globalAlpha = alpha * press;
      for (let i = 0; i < 2; i++) {
        circ(g, x, y, 16 + i * 14 + press * 6); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke();
      }
      g.restore();
    }
  };

  // ---------------- 吹き出し ----------------
  A.bubble = (g, x, y, s, kind, alpha) => {
    g.save(); g.globalAlpha = alpha === undefined ? 1 : alpha;
    g.translate(x, y);
    ell(g, 0, 0, s * 1.25, s * 0.85); fs(g, '#ffffff', OL, 2);
    circ(g, -s * 0.7, s * 1.0, s * 0.18); fs(g, '#ffffff', OL, 1.5);
    circ(g, -s * 0.95, s * 1.35, s * 0.1); fs(g, '#ffffff', OL, 1.2);
    g.lineCap = 'round';
    if (kind === 'q') {
      g.beginPath(); g.arc(0, -s * 0.2, s * 0.28, 1.05 * Math.PI, 0.45 * Math.PI);
      g.lineTo(0, s * 0.25);
      g.lineWidth = s * 0.17; g.strokeStyle = '#6a4ab0'; g.stroke();
      circ(g, 0, s * 0.52, s * 0.09); fs(g, '#6a4ab0');
    } else if (kind === 'dots') {
      for (let i = -1; i <= 1; i++) { circ(g, i * s * 0.42, 0, s * 0.13); fs(g, '#6a4ab0'); }
    } else if (kind === 'ex') {
      g.beginPath(); g.moveTo(0, -s * 0.5); g.lineTo(0, s * 0.18); g.lineWidth = s * 0.2; g.strokeStyle = '#e0405a'; g.stroke();
      circ(g, 0, s * 0.48, s * 0.1); fs(g, '#e0405a');
    } else if (kind === 'sleep') {
      g.beginPath(); g.arc(-s * 0.1, 0, s * 0.45, 0.35 * Math.PI, 1.65 * Math.PI);
      g.arc(s * 0.12, -s * 0.08, s * 0.36, 1.45 * Math.PI, 0.55 * Math.PI, true); g.closePath(); fs(g, '#ffd84d', OL, 1.4);
      A.star(g, s * 0.62, -s * 0.38, s * 0.2, '#ffd84d', 0);
    } else if (kind === 'heart') {
      A.heart(g, 0, s * 0.1, s * 0.6, '#ff6fa8', 0);
    } else if (kind === 'clock') {
      circ(g, 0, 0, s * 0.5); fs(g, '#fff8e0', OL, 1.6);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.36); g.moveTo(0, 0); g.lineTo(s * 0.26, s * 0.1); g.lineWidth = 2; g.strokeStyle = OL; g.stroke();
    } else if (kind === 'note') {
      A.note(g, -s * 0.15, s * 0.25, s * 0.5, '#ff6fa8', 0);
    }
    g.restore();
  };

  // ふるえ線
  A.shakeLines = (g, x, y, s, alpha) => {
    g.save(); g.globalAlpha = alpha; g.lineCap = 'round';
    for (const k of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        g.beginPath(); g.arc(x + k * s * (1 + i * 0.35), y, s * (0.4 + i * 0.15), k > 0 ? -0.7 : Math.PI - 0.7, k > 0 ? 0.7 : Math.PI + 0.7);
        g.lineWidth = 2.5; g.strokeStyle = OL; g.stroke();
      }
    }
    g.restore();
  };

  return A;
})();
