'use strict';
// Pre-rendered pictures of the park (built once, drawn many times).
(function () {
  const TAU = Math.PI * 2;
  const Sp = {};

  // sprite holder: units -> canvas pixels via R; anchor (ax, ay) in units
  function mk(wu, hu, R, ax, ay) {
    const c = U.canvas(wu * R, hu * R);
    const g = c.getContext('2d');
    g.scale(R, R);
    g.lineCap = 'round'; g.lineJoin = 'round';
    return { c, g, w: wu, h: hu, ax, ay };
  }
  function fin(s) { delete s.g; return s; }

  function radial(g, x, y, r, stops) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach((s) => gr.addColorStop(s[0], s[1]));
    return gr;
  }

  function makePuff() {
    const c = U.canvas(96, 96), g = c.getContext('2d');
    g.fillStyle = radial(g, 48, 48, 48, [[0, 'rgba(255,255,255,0.95)'], [0.35, 'rgba(255,255,255,0.62)'], [0.7, 'rgba(255,255,255,0.16)'], [1, 'rgba(255,255,255,0)']]);
    g.fillRect(0, 0, 96, 96);
    return c;
  }
  function makeShadow() {
    const c = U.canvas(96, 96), g = c.getContext('2d');
    g.fillStyle = radial(g, 48, 48, 48, [[0, 'rgba(40,56,86,0.62)'], [0.45, 'rgba(40,56,86,0.36)'], [0.8, 'rgba(40,56,86,0.08)'], [1, 'rgba(40,56,86,0)']]);
    g.fillRect(0, 0, 96, 96);
    return c;
  }
  function makeGlint() {
    const c = U.canvas(64, 64), g = c.getContext('2d');
    g.fillStyle = radial(g, 32, 32, 12, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,250,0.7)'], [1, 'rgba(255,255,250,0)']]);
    g.fillRect(0, 0, 64, 64);
    const lg = g.createLinearGradient(0, 32, 64, 32);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.9)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg; g.fillRect(0, 31, 64, 2);
    const lv = g.createLinearGradient(32, 0, 32, 64);
    lv.addColorStop(0, 'rgba(255,255,255,0)'); lv.addColorStop(0.5, 'rgba(255,255,255,0.9)'); lv.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lv; g.fillRect(31, 8, 2, 48);
    return c;
  }
  function makeFur() {
    const S = 80;
    const c = U.canvas(S, S), g = c.getContext('2d');
    const r = U.rng(7);
    for (let i = 0; i < 650; i++) {
      const x = r() * S, y = r() * S, l = 2 + r() * 4.5, a = Math.PI / 2 + (r() - 0.5) * 1.1;
      const light = r() < 0.5;
      g.strokeStyle = light ? 'rgba(255,255,255,' + (0.1 + r() * 0.14).toFixed(3) + ')' : 'rgba(0,0,0,' + (0.06 + r() * 0.1).toFixed(3) + ')';
      g.lineWidth = 0.6 + r() * 0.6;
      for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
        g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke();
      }
    }
    return c;
  }

  // ----- sky -----
  function makeCloudMass(seed) {
    const w = 760, h = 330;
    const c = U.canvas(w, h), g = c.getContext('2d');
    const r = U.rng(seed * 97 + 3);
    for (let i = 0; i < 80; i++) {
      const x = w * 0.08 + r() * w * 0.84;
      const yy = h * 0.22 + r() * h * 0.56;
      const rad = 45 + r() * 95;
      const shade = U.clamp((yy - h * 0.2) / (h * 0.65), 0, 1);
      const col = U.mix([214, 218, 224], [140, 148, 160], shade * (0.6 + r() * 0.4));
      g.fillStyle = radial(g, x, yy, rad, [[0, U.css(col, 0.5)], [0.55, U.css(col, 0.28)], [1, U.css(col, 0)]]);
      g.fillRect(x - rad, yy - rad, rad * 2, rad * 2);
    }
    // soft elliptical mask
    g.globalCompositeOperation = 'destination-in';
    g.save(); g.translate(w / 2, h / 2); g.scale(1, h / w);
    g.fillStyle = radial(g, 0, 0, w / 2, [[0, 'rgba(0,0,0,1)'], [0.6, 'rgba(0,0,0,0.9)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-w / 2, -w / 2, w, w);
    g.restore();
    return c;
  }
  function makeCumulus(seed) {
    const w = 640, h = 300;
    const c = U.canvas(w, h), g = c.getContext('2d');
    const r = U.rng(seed * 31 + 11);
    const base = h * 0.8;
    const blobs = [];
    for (let i = 0; i < 34; i++) {
      const u = 0.1 + r() * 0.8;
      const dome = Math.sin(u * Math.PI);
      const rad = 14 + dome * 52 + r() * 14;
      const yy = base - rad * 0.5 - dome * (25 + r() * 75);
      blobs.push([u * w, yy, rad]);
    }
    blobs.sort((a, b) => b[1] - a[1]);
    blobs.forEach((b) => {
      const gr = g.createLinearGradient(0, b[1] - b[2], 0, b[1] + b[2]);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#f2f6fa'); gr.addColorStop(1, '#c6d3e4');
      g.fillStyle = gr;
      g.beginPath(); g.arc(b[0], b[1], b[2], 0, TAU); g.fill();
      g.fillStyle = radial(g, b[0] - b[2] * 0.3, b[1] - b[2] * 0.45, b[2] * 0.9, [[0, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]);
      g.beginPath(); g.arc(b[0], b[1], b[2], 0, TAU); g.fill();
    });
    g.globalCompositeOperation = 'destination-out';
    const fg = g.createLinearGradient(0, base - 34, 0, base + 6);
    fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = fg; g.fillRect(0, base - 34, w, h - base + 34);
    return c;
  }

  // ----- far strips (screen-ish scale) -----
  function makeMountains(px) {
    const wu = 2600, hu = 170;
    const s = mk(wu, hu, px, 0, hu);
    const g = s.g;
    const ridge = (base, amp, fq, seed, top, bot) => {
      g.beginPath(); g.moveTo(0, hu);
      for (let x = 0; x <= wu; x += 8) {
        const y = hu - base - amp * Math.pow(U.fbm(x * fq + seed), 1.6);
        g.lineTo(x, y);
      }
      g.lineTo(wu, hu); g.closePath();
      const lg = g.createLinearGradient(0, hu - base - amp, 0, hu);
      lg.addColorStop(0, top); lg.addColorStop(1, bot);
      g.fillStyle = lg; g.fill();
    };
    g.beginPath(); g.moveTo(0, hu);
    for (let x = 0; x <= wu; x += 6) {
      const n = U.fbm(x * 0.0021 + 3);
      g.lineTo(x, hu - 18 - 150 * Math.pow(n, 2.2) - 8 * U.n1(x * 0.05));
    }
    g.lineTo(wu, hu); g.closePath();
    { const lg = g.createLinearGradient(0, 0, 0, hu); lg.addColorStop(0, '#f7f9fc'); lg.addColorStop(0.5, '#dfe7f1'); lg.addColorStop(1, '#bccadb'); g.fillStyle = lg; g.fill(); }
    // faint ridge shading streaks
    const r = U.rng(9);
    g.save();
    g.globalAlpha = 0.16;
    for (let i = 0; i < 140; i++) {
      const x = r() * wu;
      const y0 = hu - 18 - 150 * Math.pow(U.fbm(x * 0.0021 + 3), 2.2) + 4;
      g.strokeStyle = '#7f93b0'; g.lineWidth = 1 + r() * 2;
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (r() - 0.3) * 18, y0 + 20 + r() * 40); g.stroke();
    }
    g.restore();
    ridge(10, 70, 0.0045, 21, '#e2e9f1', '#b9c6d6');
    g.save(); g.globalAlpha = 0.25;
    for (let i = 0; i < 400; i++) {
      const x = r() * wu;
      const yTop = hu - 10 - 70 * Math.pow(U.fbm(x * 0.0045 + 21), 1.6);
      const y = yTop + 8 + r() * (hu - yTop);
      g.fillStyle = r() < 0.5 ? '#6f8098' : '#8796ab';
      g.fillRect(x, y, 2 + r() * 3, 3 + r() * 5);
    }
    g.restore();
    return fin(s);
  }

  function makeCity(px) {
    const wu = 2600, hu = 200;
    const s = mk(wu, hu, px, 0, hu);
    const g = s.g;
    const r = U.rng(77);
    let x = 10;
    const palettes = [[228, 224, 214], [216, 218, 222], [232, 226, 216], [222, 214, 204], [210, 214, 220]];
    while (x < wu) {
      const bw = 110 + r() * 170, bh = 55 + r() * 120;
      const col = palettes[(r() * palettes.length) | 0];
      const y0 = hu - bh;
      const sw = bw * 0.18;
      // side face (shade)
      g.fillStyle = U.css(U.dark(col, 0.22));
      g.beginPath(); g.moveTo(x + bw, y0); g.lineTo(x + bw + sw, y0 + 6); g.lineTo(x + bw + sw, hu); g.lineTo(x + bw, hu); g.closePath(); g.fill();
      // front
      const lg = g.createLinearGradient(0, y0, 0, hu);
      lg.addColorStop(0, U.css(U.light(col, 0.15))); lg.addColorStop(1, U.css(U.dark(col, 0.06)));
      g.fillStyle = lg; g.fillRect(x, y0, bw, bh);
      // floors: balconies + windows
      for (let fy = y0 + 9; fy < hu - 6; fy += 11) {
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 2, fy + 7, bw - 4, 1.6);
        for (let fx = x + 6; fx < x + bw - 8; fx += 13) {
          g.fillStyle = r() < 0.12 ? 'rgba(250,236,190,0.55)' : 'rgba(70,86,110,0.42)';
          g.fillRect(fx, fy, 7, 5.5);
        }
      }
      // stairwell column
      if (bw > 160) { g.fillStyle = U.css(U.dark(col, 0.1)); g.fillRect(x + bw * 0.5 - 5, y0 + 4, 10, bh - 4); }
      // roof snow
      g.fillStyle = '#fbfdff';
      g.beginPath(); g.moveTo(x - 2, y0 + 1); g.lineTo(x + bw + 2, y0 + 1); g.lineTo(x + bw + sw + 1, y0 + 6); g.lineTo(x + bw + sw + 1, y0 + 2); g.lineTo(x + bw, y0 - 3); g.lineTo(x - 2, y0 - 3); g.closePath(); g.fill();
      x += bw + sw + 20 + r() * 140;
    }
    // bare trees along the base
    g.strokeStyle = 'rgba(92,86,82,0.55)'; g.lineWidth = 1;
    for (let i = 0; i < 160; i++) {
      const tx = r() * wu, th = 18 + r() * 30;
      g.beginPath();
      for (let k = 0; k < 6; k++) { g.moveTo(tx, hu); g.lineTo(tx + (r() - 0.5) * th * 0.9, hu - th * (0.5 + r() * 0.5)); }
      g.stroke();
    }
    // haze (only over what was drawn)
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(216,224,234,0.42)';
    g.fillRect(0, 0, wu, hu);
    g.globalCompositeOperation = 'source-over';
    return fin(s);
  }

  // ----- trees -----
  function makeEvergreen(seed, R) {
    const wu = 330, hu = 790;
    const s = mk(wu, hu, R, wu / 2, hu - 12);
    const g = s.g, r = U.rng(seed * 13 + 5);
    const cx = wu / 2, base = hu - 12;
    g.fillStyle = '#4a3b30'; g.fillRect(cx - 9, base - 120, 18, 120);
    const tiers = 12;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1);
      const yb = base - 70 - t * 610;
      const hw = 152 * Math.pow(1 - t, 0.85) + 16 + (r() - 0.5) * 10;
      const th = 112 - t * 42;
      const top = (x) => { const u = 1 - Math.abs(x - cx) / hw; return yb - th * Math.pow(U.clamp(u, 0, 1), 1.25); };
      // foliage
      g.beginPath();
      g.moveTo(cx - hw, yb);
      const n = Math.max(4, Math.round(hw / 13));
      for (let j = 1; j <= n; j++) {
        const x = cx - hw + (2 * hw) * j / n;
        g.lineTo(x - hw / n, yb + 7 + r() * 12);
        g.lineTo(x, yb - r() * 4);
      }
      for (let j = 0; j <= 20; j++) { const x = cx + hw - (2 * hw) * j / 20; g.lineTo(x, top(x)); }
      g.closePath();
      const lg = g.createLinearGradient(cx - hw, 0, cx + hw, 0);
      lg.addColorStop(0, '#46664b'); lg.addColorStop(0.5, '#2e4a35'); lg.addColorStop(1, '#1c2e22');
      g.fillStyle = lg; g.fill();
      // snow on the tier
      g.beginPath();
      const pts = [];
      for (let j = 0; j <= 24; j++) { const x = cx - hw * 0.97 + (1.94 * hw) * j / 24; pts.push(x); }
      pts.forEach((x, j) => { const y = top(x) - 4 - r() * 7 - 6 * (1 - Math.abs(x - cx) / hw); if (j === 0) g.moveTo(x, y + 6); else g.lineTo(x, y); });
      for (let j = pts.length - 1; j >= 0; j--) { const x = pts[j]; g.lineTo(x, top(x) + 6 + r() * 7); }
      g.closePath();
      const sg = g.createLinearGradient(cx - hw, 0, cx + hw, 0);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.55, '#f1f5fa'); sg.addColorStop(1, '#c3d0e0');
      g.fillStyle = sg; g.fill();
      // snowy tips
      for (let j = 0; j < n; j++) {
        if (r() < 0.45) continue;
        const x = cx - hw + (2 * hw) * (j + 0.5) / n;
        g.fillStyle = x < cx ? 'rgba(252,253,255,0.95)' : 'rgba(210,222,236,0.95)';
        g.beginPath(); g.ellipse(x, yb + 4, 8 + r() * 6, 4 + r() * 3, 0, 0, TAU); g.fill();
      }
    }
    // base snow
    g.fillStyle = '#f4f7fb';
    g.beginPath(); g.ellipse(cx, base, 60, 12, 0, Math.PI, TAU); g.fill();
    return fin(s);
  }

  function makeBareTree(seed, R, sc) {
    const r = U.rng(seed * 71 + 9);
    const segs = [];
    function br(x, y, ang, len, wid, depth) {
      const bend = (r() - 0.5) * 0.55;
      const a1 = ang + bend * 0.5, a2 = ang + bend;
      const mx = x + Math.cos(a1) * len * 0.5, my = y + Math.sin(a1) * len * 0.5;
      const ex = x + Math.cos(a2) * len, ey = y + Math.sin(a2) * len;
      segs.push([x, y, mx, my, ex, ey, wid, a1]);
      if (depth <= 0 || wid < 0.8) return;
      const n = depth > 5 ? 2 : (r() < 0.55 ? 2 : 3);
      for (let i = 0; i < n; i++) {
        const spread = (i - (n - 1) / 2) * (0.5 + r() * 0.3) + (r() - 0.5) * 0.25;
        let na = a2 + spread;
        na = na * 0.86 + (-Math.PI / 2) * 0.14;
        br(ex, ey, na, len * (0.7 + r() * 0.1), wid * (0.6 + r() * 0.08), depth - 1);
      }
    }
    // grow in local units with the trunk base at (0,0)
    const trunkH = 260 * sc;
    segs.push([0, 10, -6 * sc, -trunkH / 2, 4 * sc, -trunkH, 40 * sc, -Math.PI / 2]);
    const limbs = 5;
    for (let i = 0; i < limbs; i++) {
      const a = -Math.PI / 2 + (i - (limbs - 1) / 2) * 0.34 + (r() - 0.5) * 0.16;
      br((r() - 0.5) * 16 * sc, -trunkH + 8 * sc, a, 190 * sc * (0.85 + r() * 0.3), 22 * sc, 8);
    }
    let minX = -120 * sc, maxX = 120 * sc, minY = 0;
    for (const sg of segs) {
      minX = Math.min(minX, sg[4] - sg[6], sg[0] - sg[6]); maxX = Math.max(maxX, sg[4] + sg[6], sg[0] + sg[6]);
      minY = Math.min(minY, sg[5] - sg[6] - 4);
    }
    const pad = 6;
    const wu = (maxX - minX) + pad * 2, hu = (-minY) + pad + 30 * sc;
    const ox = -minX + pad, oy = -minY + pad;
    const s = mk(wu, hu, R, ox, oy);
    const g = s.g;
    g.translate(ox, oy);
    segs.sort((a, b) => b[6] - a[6]);
    const path = (sg, dy) => { g.beginPath(); g.moveTo(sg[0], sg[1] + dy); g.quadraticCurveTo(sg[2], sg[3] + dy, sg[4], sg[5] + dy); };
    for (const sg of segs) {
      g.strokeStyle = sg[6] > 6 ? '#4a423c' : '#5a514a';
      g.lineWidth = sg[6];
      path(sg, 0); g.stroke();
      if (sg[6] > 5) {
        g.strokeStyle = 'rgba(140,130,120,0.45)'; g.lineWidth = sg[6] * 0.35;
        g.save(); g.translate(-sg[6] * 0.22, 0); path(sg, 0); g.stroke(); g.restore();
      }
    }
    for (const sg of segs) {
      const horiz = Math.abs(Math.cos(sg[7]));
      if (sg[6] < 1.1 || horiz < 0.22) continue;
      g.strokeStyle = 'rgba(252,253,255,0.96)';
      g.lineWidth = Math.max(0.9, sg[6] * 0.55 * horiz + 0.6);
      path(sg, -sg[6] * 0.42); g.stroke();
    }
    g.fillStyle = radial(g, 0, 0, 110 * sc, [[0, 'rgba(250,252,255,1)'], [0.7, 'rgba(240,245,250,0.9)'], [1, 'rgba(240,245,250,0)']]);
    g.beginPath(); g.ellipse(0, 0, 110 * sc, 26 * sc, 0, 0, TAU); g.fill();
    return fin(s);
  }

  // ----- park furniture -----
  function snowCap(g, x0, x1, y, th, r) {
    g.beginPath();
    g.moveTo(x0 - 2, y + 2);
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const bump = Math.sin(i / n * Math.PI);
      g.lineTo(x, y - th * (0.55 + 0.45 * bump) - r() * th * 0.25);
    }
    g.lineTo(x1 + 2, y + 2);
    g.quadraticCurveTo((x0 + x1) / 2, y + th * 0.5, x0 - 2, y + 2);
    g.closePath();
    const lg = g.createLinearGradient(x0, y - th, x1, y + th);
    lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.6, '#f3f6fa'); lg.addColorStop(1, '#c8d4e3');
    g.fillStyle = lg; g.fill();
  }

  function makeBench(R) {
    const s = mk(300, 170, R, 150, 166);
    const g = s.g, r = U.rng(41);
    const L = 30, Rr = 270;
    // legs (cast iron)
    g.fillStyle = '#2f3133';
    [[L + 14, 0], [Rr - 14, 0]].forEach(([x]) => {
      g.fillRect(x - 5, 96, 10, 70);
      g.fillRect(x - 4, 40, 8, 60);
    });
    // back slats
    for (let i = 0; i < 3; i++) {
      const y = 46 + i * 16;
      const lg = g.createLinearGradient(0, y, 0, y + 11);
      lg.addColorStop(0, '#9a6a44'); lg.addColorStop(1, '#6c4529');
      g.fillStyle = lg; g.fillRect(L, y, Rr - L, 11);
    }
    // seat
    const sg = g.createLinearGradient(0, 100, 0, 116);
    sg.addColorStop(0, '#a87650'); sg.addColorStop(1, '#5f3c24');
    g.fillStyle = sg;
    g.beginPath(); g.moveTo(L - 6, 104); g.lineTo(Rr + 6, 104); g.lineTo(Rr + 2, 116); g.lineTo(L - 2, 116); g.closePath(); g.fill();
    // snow
    snowCap(g, L - 8, Rr + 8, 104, 16, r);
    snowCap(g, L - 2, Rr + 2, 46, 9, r);
    // base snow
    g.fillStyle = 'rgba(246,249,252,0.95)';
    g.beginPath(); g.ellipse(L + 14, 164, 18, 5, 0, 0, TAU); g.ellipse(Rr - 14, 164, 18, 5, 0, 0, TAU); g.fill();
    return fin(s);
  }

  function makeLamp(R) {
    const s = mk(90, 620, R, 45, 614);
    const g = s.g, r = U.rng(5);
    const cx = 45;
    const lg = g.createLinearGradient(cx - 6, 0, cx + 6, 0);
    lg.addColorStop(0, '#5b6b64'); lg.addColorStop(0.4, '#3b4943'); lg.addColorStop(1, '#202a26');
    g.fillStyle = lg;
    g.fillRect(cx - 5, 90, 10, 520);
    g.fillRect(cx - 10, 560, 20, 54);
    // lantern
    g.fillStyle = '#2d3833';
    g.beginPath(); g.moveTo(cx - 30, 62); g.lineTo(cx + 30, 62); g.lineTo(cx + 18, 40); g.lineTo(cx - 18, 40); g.closePath(); g.fill();
    const glass = g.createLinearGradient(cx - 22, 0, cx + 22, 0);
    glass.addColorStop(0, 'rgba(236,240,238,0.95)'); glass.addColorStop(1, 'rgba(170,182,182,0.95)');
    g.fillStyle = glass;
    g.beginPath(); g.moveTo(cx - 22, 64); g.lineTo(cx + 22, 64); g.lineTo(cx + 14, 92); g.lineTo(cx - 14, 92); g.closePath(); g.fill();
    g.fillStyle = '#2d3833'; g.fillRect(cx - 15, 90, 30, 6);
    snowCap(g, cx - 32, cx + 32, 42, 14, r);
    g.fillStyle = 'rgba(246,249,252,0.95)';
    g.beginPath(); g.ellipse(cx, 612, 26, 6, 0, 0, TAU); g.fill();
    return fin(s);
  }

  function snowBall(g, x, y, rad, r) {
    const p = new Path2D();
    const n = 30;
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU;
      const rr = rad * (1 + (U.n1(i * 0.9 + rad) - 0.5) * 0.05);
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) p.moveTo(px, py); else p.lineTo(px, py);
    }
    p.closePath();
    g.fillStyle = radial(g, x - rad * 0.35, y - rad * 0.4, rad * 1.5, [[0, '#ffffff'], [0.45, '#eef3f8'], [0.8, '#c9d5e4'], [1, '#aab9cc']]);
    g.fill(p);
    g.save(); g.clip(p);
    for (let i = 0; i < 90; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * rad;
      g.fillStyle = r() < 0.5 ? 'rgba(150,170,195,0.18)' : 'rgba(255,255,255,0.5)';
      g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1 + r() * 2.5, 0, TAU); g.fill();
    }
    g.restore();
  }

  function makeSnowman(R) {
    const s = mk(240, 240, R, 120, 232);
    const g = s.g, r = U.rng(19);
    const cx = 120;
    // twig arms (behind)
    g.strokeStyle = '#5b4636'; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(cx - 50, 128); g.lineTo(cx - 100, 96); g.moveTo(cx - 86, 104); g.lineTo(cx - 96, 82); g.moveTo(cx - 92, 100); g.lineTo(cx - 112, 104); g.stroke();
    g.beginPath(); g.moveTo(cx + 50, 128); g.lineTo(cx + 102, 104); g.moveTo(cx + 88, 110); g.lineTo(cx + 100, 90); g.stroke();
    snowBall(g, cx, 172, 62, r);
    snowBall(g, cx + 2, 86, 45, r);
    // contact shadow between balls
    g.fillStyle = 'rgba(120,140,170,0.25)';
    g.beginPath(); g.ellipse(cx + 2, 126, 34, 6, 0, 0, TAU); g.fill();
    // charcoal eyes / buttons
    const coal = (x, y, rr) => { g.fillStyle = '#1d1b1a'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.85, r(), 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(x - rr * 0.3, y - rr * 0.3, rr * 0.3, 0, TAU); g.fill(); };
    coal(cx - 13, 78, 4.5); coal(cx + 15, 78, 4.5);
    coal(cx, 150, 4.5); coal(cx + 1, 172, 4.5); coal(cx + 2, 194, 4.5);
    // carrot nose
    const cg = g.createLinearGradient(cx, 88, cx - 34, 96);
    cg.addColorStop(0, '#e2742a'); cg.addColorStop(1, '#c7561a');
    g.fillStyle = cg;
    g.beginPath(); g.moveTo(cx + 2, 86); g.lineTo(cx - 34, 97); g.lineTo(cx + 2, 95); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,50,10,0.4)'; g.lineWidth = 0.8;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(cx - i * 8, 89 + i * 2.2); g.lineTo(cx - i * 8, 95 + i * 0.4); g.stroke(); }
    // smile (pebbles)
    for (let i = 0; i < 5; i++) { const a = Math.PI * (0.25 + i * 0.125); coal(cx + 2 + Math.cos(a) * 18, 96 + Math.sin(a) * 12, 2.2); }
    return fin(s);
  }
  function makeBucket(R) {
    const s = mk(80, 64, R, 40, 58);
    const g = s.g;
    const lg = g.createLinearGradient(10, 0, 70, 0);
    lg.addColorStop(0, '#f0584a'); lg.addColorStop(0.45, '#d6382d'); lg.addColorStop(1, '#8e1f18');
    g.fillStyle = lg;
    g.beginPath(); g.moveTo(14, 56); g.lineTo(66, 56); g.lineTo(58, 12); g.lineTo(22, 12); g.closePath(); g.fill();
    g.fillStyle = '#b52c22'; g.beginPath(); g.ellipse(40, 56, 27, 5, 0, 0, TAU); g.fill();
    g.fillStyle = '#e65446'; g.beginPath(); g.ellipse(40, 12, 18, 3.5, 0, 0, TAU); g.fill();
    // handle
    g.strokeStyle = '#c8c8c8'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(20, 30); g.quadraticCurveTo(40, 64, 60, 30); g.stroke();
    // snow on top
    g.fillStyle = '#fbfdff';
    g.beginPath(); g.ellipse(40, 10, 19, 6, 0, Math.PI, TAU); g.fill();
    return fin(s);
  }

  // ----- playground -----
  function makeSlide(R) {
    const s = mk(480, 380, R, 240, 372);
    const g = s.g, r = U.rng(23);
    const blue = '#2f6fb8', blueD = '#1f4c82';
    // ladder
    g.strokeStyle = blueD; g.lineWidth = 7;
    g.beginPath(); g.moveTo(70, 372); g.lineTo(120, 130); g.moveTo(110, 372); g.lineTo(152, 130); g.stroke();
    g.strokeStyle = '#9aa3ad'; g.lineWidth = 4;
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const y = 372 - t * 242;
      g.beginPath(); g.moveTo(70 + t * 50, y); g.lineTo(110 + t * 42, y); g.stroke();
      snowCap(g, 70 + t * 50 - 2, 110 + t * 42 + 2, y - 2, 4, r);
    }
    // platform posts
    g.strokeStyle = blue; g.lineWidth = 8;
    g.beginPath(); g.moveTo(130, 128); g.lineTo(130, 372); g.moveTo(200, 128); g.lineTo(200, 372); g.stroke();
    // platform
    g.fillStyle = '#7d8790'; g.fillRect(118, 122, 96, 10);
    snowCap(g, 116, 216, 122, 12, r);
    // rails
    g.strokeStyle = '#d23d36'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(122, 120); g.lineTo(122, 70); g.quadraticCurveTo(122, 60, 132, 60); g.lineTo(200, 60); g.quadraticCurveTo(210, 60, 210, 70); g.lineTo(210, 120); g.stroke();
    snowCap(g, 126, 206, 58, 7, r);
    // chute
    const cg = g.createLinearGradient(0, 130, 0, 370);
    cg.addColorStop(0, '#d9dee3'); cg.addColorStop(1, '#a7b0ba');
    g.fillStyle = cg;
    g.beginPath(); g.moveTo(205, 118); g.bezierCurveTo(290, 150, 330, 330, 440, 344); g.lineTo(446, 362); g.bezierCurveTo(320, 352, 280, 170, 205, 140); g.closePath(); g.fill();
    g.strokeStyle = '#d23d36'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(205, 116); g.bezierCurveTo(290, 148, 330, 328, 442, 342); g.stroke();
    // snow in chute
    g.fillStyle = 'rgba(252,253,255,0.95)';
    g.beginPath(); g.moveTo(210, 116); g.bezierCurveTo(292, 146, 332, 326, 440, 338); g.lineTo(440, 346); g.bezierCurveTo(330, 336, 286, 158, 210, 126); g.closePath(); g.fill();
    // supports
    g.strokeStyle = blueD; g.lineWidth = 6;
    g.beginPath(); g.moveTo(330, 270); g.lineTo(330, 372); g.moveTo(420, 342); g.lineTo(420, 372); g.stroke();
    g.fillStyle = 'rgba(246,249,252,0.95)';
    [70, 110, 130, 200, 330, 420].forEach((x) => { g.beginPath(); g.ellipse(x, 370, 14, 4, 0, 0, TAU); g.fill(); });
    return fin(s);
  }
  function makeSwingFrame(R) {
    const s = mk(440, 320, R, 220, 312);
    const g = s.g, r = U.rng(29);
    const col = '#e0a22c', colD = '#a8741a';
    g.lineWidth = 9;
    const leg = (x0, x1, c) => { g.strokeStyle = c; g.beginPath(); g.moveTo(x0, 40); g.lineTo(x1, 312); g.stroke(); };
    leg(40, 10, colD); leg(40, 70, col); leg(400, 370, colD); leg(400, 430, col);
    g.strokeStyle = col; g.lineWidth = 10;
    g.beginPath(); g.moveTo(30, 40); g.lineTo(410, 40); g.stroke();
    snowCap(g, 26, 414, 35, 10, r);
    g.fillStyle = 'rgba(246,249,252,0.95)';
    [10, 70, 370, 430].forEach((x) => { g.beginPath(); g.ellipse(x, 310, 14, 4, 0, 0, TAU); g.fill(); });
    return fin(s);
  }
  function makeJungle(R) {
    const s = mk(320, 260, R, 160, 252);
    const g = s.g, r = U.rng(31);
    const cols = ['#d23d36', '#2f7fc8', '#e2b326', '#3a9a5a'];
    const n = 4, size = 60, ox = 40, oy = 252, dx = 22, dy = -14;
    const P = (i, j, k) => [ox + i * size + k * dx, oy - j * size + k * dy];
    g.lineWidth = 4.5;
    const lines = [];
    for (let k = 0; k <= 2; k++) for (let j = 0; j <= 3; j++) for (let i = 0; i <= n; i++) {
      if (i < n) lines.push([P(i, j, k), P(i + 1, j, k), j, k]);
      if (j < 3) lines.push([P(i, j, k), P(i, j + 1, k), -1, k]);
      if (k < 2) lines.push([P(i, j, k), P(i, j, k + 1), j, k]);
    }
    lines.sort((a, b) => b[3] - a[3]);
    lines.forEach((ln, idx) => {
      g.strokeStyle = cols[idx % 4];
      g.globalAlpha = 1 - ln[3] * 0.12;
      g.beginPath(); g.moveTo(ln[0][0], ln[0][1]); g.lineTo(ln[1][0], ln[1][1]); g.stroke();
    });
    g.globalAlpha = 1;
    // snow on horizontal bars
    lines.forEach((ln) => {
      if (ln[2] < 0) return;
      g.strokeStyle = 'rgba(252,253,255,0.95)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(ln[0][0], ln[0][1] - 3); g.lineTo(ln[1][0], ln[1][1] - 3); g.stroke();
    });
    return fin(s);
  }
  function makeShrub(seed, R) {
    const s = mk(300, 140, R, 150, 132);
    const g = s.g, r = U.rng(seed * 7 + 2);
    // leaves peeking
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI, d = r();
      const x = 150 + Math.cos(a) * 130 * d, y = 128 - Math.sin(a) * 100 * d * 0.9;
      g.fillStyle = r() < 0.5 ? '#2f4a2e' : '#3e5c38';
      g.beginPath(); g.ellipse(x, y, 7, 4, r() * 3, 0, TAU); g.fill();
    }
    // snow blanket
    const p = new Path2D();
    for (let i = 0; i < 16; i++) {
      const u = i / 15, x = 20 + u * 260;
      const y = 128 - Math.sin(u * Math.PI) * (78 + r() * 18);
      const rr = 26 + Math.sin(u * Math.PI) * 22;
      p.moveTo(x + rr, y); p.arc(x, y, rr, 0, TAU);
    }
    g.save();
    g.beginPath(); g.rect(0, 0, 300, 132); g.clip();
    const lg = g.createLinearGradient(40, 20, 260, 130);
    lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.55, '#eef3f8'); lg.addColorStop(1, '#b9c8da');
    g.fillStyle = lg; g.fill(p);
    g.restore();
    // a few leaves on the lower edge
    for (let i = 0; i < 26; i++) {
      const x = 30 + r() * 240, y = 112 + r() * 18;
      g.fillStyle = '#2c4529';
      g.beginPath(); g.ellipse(x, y, 6, 3.5, r() * 3, 0, TAU); g.fill();
    }
    return fin(s);
  }
  function makeGrass(seed, R) {
    const s = mk(160, 150, R, 80, 140);
    const g = s.g, r = U.rng(seed * 5 + 1);
    for (let i = 0; i < 26; i++) {
      const x = 45 + r() * 70, h = 35 + r() * 60, bend = (r() - 0.5) * 40;
      g.strokeStyle = r() < 0.5 ? '#b59a6a' : '#8f774e'; g.lineWidth = 1.2 + r() * 1.3;
      g.beginPath(); g.moveTo(x, 136); g.quadraticCurveTo(x + bend * 0.3, 136 - h * 0.6, x + bend, 136 - h); g.stroke();
      if (r() < 0.35) {
        g.fillStyle = '#c9b38a';
        g.beginPath(); g.ellipse(x + bend, 136 - h, 2.4, 7, bend * 0.01, 0, TAU); g.fill();
      }
    }
    g.fillStyle = radial(g, 80, 138, 70, [[0, '#ffffff'], [0.6, '#eef3f8'], [1, 'rgba(225,233,242,0)']]);
    g.beginPath(); g.ellipse(80, 140, 70, 18, 0, Math.PI, TAU); g.fill();
    return fin(s);
  }
  function makeDrift() {
    const w = 256, h = 64;
    const c = U.canvas(w, h), g = c.getContext('2d');
    const lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, 'rgba(255,255,255,0.85)');
    lg.addColorStop(0.45, 'rgba(255,255,255,0.15)');
    lg.addColorStop(0.62, 'rgba(150,172,205,0.0)');
    lg.addColorStop(1, 'rgba(120,145,185,0.4)');
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    g.save(); g.translate(w / 2, h / 2); g.scale(1, h / w);
    g.fillStyle = radial(g, 0, 0, w / 2, [[0, 'rgba(0,0,0,1)'], [0.5, 'rgba(0,0,0,0.8)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-w / 2, -w / 2, w, w);
    g.restore();
    return c;
  }
  function makeClump() {
    const c = U.canvas(64, 64), g = c.getContext('2d');
    const r = U.rng(3);
    for (let i = 0; i < 9; i++) {
      const x = 32 + (r() - 0.5) * 26, y = 32 + (r() - 0.5) * 20, rr = 9 + r() * 9;
      g.fillStyle = radial(g, x - rr * 0.3, y - rr * 0.4, rr * 1.4, [[0, '#ffffff'], [0.6, '#eef3f8'], [1, '#b8c7da']]);
      g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
    }
    return c;
  }

  Sp.build = function (R) {
    Sp.R = R;
    Sp.puff = makePuff();
    Sp.shadow = makeShadow();
    Sp.glint = makeGlint();
    Sp.fur = makeFur();
    Sp.clump = makeClump();
    Sp.clouds = [0, 1, 2, 3].map(makeCloudMass);
    Sp.cumulus = [0, 1, 2].map(makeCumulus);
    Sp.evergreen = [0, 1, 2].map((i) => makeEvergreen(i, Math.max(0.6, R * 0.5)));
    Sp.bareFar = [0, 1].map((i) => makeBareTree(i + 10, Math.max(0.5, R * 0.5), 0.8));
    Sp.bareNear = [makeBareTree(3, Math.min(R, 1.25), 1.0), makeBareTree(8, Math.min(R, 1.1), 1.0)];
    Sp.bench = makeBench(R);
    Sp.lamp = makeLamp(R);
    Sp.snowman = makeSnowman(R);
    Sp.bucket = makeBucket(R);
    Sp.slide = makeSlide(R * 0.7);
    Sp.swing = makeSwingFrame(R * 0.7);
    Sp.jungle = makeJungle(R * 0.7);
    Sp.shrub = [0, 1].map((i) => makeShrub(i, R * 0.8));
    Sp.grass = [0, 1, 2].map((i) => makeGrass(i, R));
    Sp.drift = makeDrift();
  };
  Sp.buildFar = function (px) {
    px = U.clamp(px, 0.6, 1.6);
    if (Sp._farPx && Math.abs(Sp._farPx - px) < 0.05) return;
    Sp._farPx = px;
    Sp.city = makeCity(px);
    Sp.mountains = makeMountains(px);
  };
  window.Sp = Sp;
})();
