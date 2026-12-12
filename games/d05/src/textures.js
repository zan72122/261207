// Procedural canvas textures (no image files needed).
import * as THREE from 'three';

export function rng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

let maxAniso = 4;
export function setMaxAniso(a) { maxAniso = Math.min(8, a || 4); }

export function toTex(canvas, { repeat = false, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = maxAniso;
  t.needsUpdate = true;
  return t;
}

function hsl(h, s, l, a = 1) { return `hsla(${h},${s}%,${l}%,${a})`; }

function addNoise(ctx, w, h, amt, seed = 1) {
  const r = rng(seed);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * amt;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

// ---------- floor: light oak planks running along x ----------
export function woodFloorTexture() {
  const S = 1024, c = makeCanvas(S, S), g = c.getContext('2d');
  const r = rng(7);
  const rows = 14, rh = S / rows;
  g.fillStyle = '#c9a37a'; g.fillRect(0, 0, S, S);
  for (let row = 0; row < rows; row++) {
    const y0 = row * rh;
    let x = -r() * 500;
    while (x < S) {
      const len = 380 + r() * 420;
      const hue = 30 + r() * 6, sat = 38 + r() * 14, lig = 63 + r() * 10;
      // draw (with wrap-around so the texture tiles)
      for (const off of [0, -S, S]) {
        const bx = x + off;
        if (bx > S || bx + len < 0) continue;
        g.fillStyle = hsl(hue, sat, lig);
        g.fillRect(bx, y0, len, rh);
        // grain
        const gr = rng(Math.floor((x + 1000) * 13 + row * 7919));
        for (let k = 0; k < 26; k++) {
          const gy = y0 + 2 + gr() * (rh - 4);
          const amp = 1 + gr() * 3, fr = 0.004 + gr() * 0.01, ph = gr() * 6;
          g.strokeStyle = hsl(hue - 4, sat + 8, lig - 12 - gr() * 10, 0.10 + gr() * 0.14);
          g.lineWidth = 0.6 + gr() * 1.4;
          g.beginPath();
          for (let s = 0; s <= 24; s++) {
            const px = bx + (len * s) / 24;
            const py = gy + Math.sin(px * fr + ph) * amp;
            s ? g.lineTo(px, py) : g.moveTo(px, py);
          }
          g.stroke();
        }
        if (gr() < 0.25) { // small knot
          const kx = bx + 40 + gr() * (len - 80), ky = y0 + rh * (0.3 + gr() * 0.4);
          const rad = g.createRadialGradient(kx, ky, 0, kx, ky, 8);
          rad.addColorStop(0, hsl(hue - 6, 45, 38, 0.7)); rad.addColorStop(1, hsl(hue, 40, 50, 0));
          g.fillStyle = rad; g.beginPath(); g.ellipse(kx, ky, 12, 5, 0, 0, 7); g.fill();
        }
        // end joint
        g.fillStyle = 'rgba(90,60,35,0.55)'; g.fillRect(bx, y0, 2, rh);
        g.fillStyle = 'rgba(255,240,220,0.25)'; g.fillRect(bx + 2, y0, 1, rh);
      }
      x += len;
    }
    g.fillStyle = 'rgba(85,58,34,0.6)'; g.fillRect(0, y0, S, 2);
    g.fillStyle = 'rgba(255,245,230,0.22)'; g.fillRect(0, y0 + 2, S, 1);
  }
  addNoise(g, S, S, 10, 3);
  const t = toTex(c, { repeat: true });
  return t;
}

export function wallTexture() {
  const S = 512, c = makeCanvas(S, S), g = c.getContext('2d');
  g.fillStyle = '#efe7dc'; g.fillRect(0, 0, S, S);
  addNoise(g, S, S, 7, 11);
  return toTex(c, { repeat: true });
}

// fine fabric weave used as a bump map
export function weaveBump() {
  const S = 128, c = makeCanvas(S, S), g = c.getContext('2d');
  const img = g.createImageData(S, S); const d = img.data; const r = rng(5);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = ((x >> 1) + (y >> 1)) & 1;
    const v = 128 + (a ? 30 : -30) * Math.sin(((a ? x : y) % 2) * Math.PI / 2 + 0.8) + (r() - 0.5) * 40;
    const i = (y * S + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = toTex(c, { repeat: true, srgb: false });
  return t;
}

export function woodTexture(base = [28, 45, 38], seed = 9, vertical = true) {
  const W = 256, H = 512, c = makeCanvas(W, H), g = c.getContext('2d');
  const [hh, ss, ll] = base; const r = rng(seed);
  g.fillStyle = hsl(hh, ss, ll); g.fillRect(0, 0, W, H);
  for (let k = 0; k < 70; k++) {
    const x0 = r() * W, amp = 2 + r() * 6, fr = 0.01 + r() * 0.02, ph = r() * 6;
    g.strokeStyle = hsl(hh - 3, ss + 5, ll - 8 - r() * 10, 0.15 + r() * 0.2);
    g.lineWidth = 0.7 + r() * 2;
    g.beginPath();
    for (let s = 0; s <= 40; s++) {
      const py = (H * s) / 40; const px = x0 + Math.sin(py * fr + ph) * amp;
      s ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
  }
  addNoise(g, W, H, 8, seed + 1);
  if (!vertical) {
    const c2 = makeCanvas(H, W), g2 = c2.getContext('2d');
    g2.translate(H / 2, W / 2); g2.rotate(Math.PI / 2); g2.drawImage(c, -W / 2, -H / 2);
    return toTex(c2, { repeat: true });
  }
  return toTex(c, { repeat: true });
}

// ---------- mattress tops (canvas x = bed length head->foot, canvas y = back->front) ----------
export const TOP_W = 1024, TOP_H = 640;

export function topTexture(kind, L, W) {
  const c = makeCanvas(TOP_W, TOP_H), g = c.getContext('2d');
  const X = (u) => u * TOP_W, Y = (v) => v * TOP_H;
  const r = rng(kind.length * 31 + 3);
  if (kind === 'normal') {
    g.fillStyle = '#f7f9fc'; g.fillRect(0, 0, TOP_W, TOP_H);
    g.fillStyle = 'rgba(110,155,215,0.42)';
    for (let y = 18; y < TOP_H; y += 44) g.fillRect(0, y, TOP_W, 5);
    g.fillStyle = 'rgba(110,155,215,0.18)';
    for (let y = 30; y < TOP_H; y += 44) g.fillRect(0, y, TOP_W, 2);
    // soft wrinkles
    for (let k = 0; k < 14; k++) {
      g.strokeStyle = `rgba(120,130,150,${0.05 + r() * 0.05})`; g.lineWidth = 6 + r() * 10;
      const x0 = r() * X(0.42), y0 = r() * TOP_H;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 60, y0 + (r() - .5) * 80, x0 + 120 + r() * 80, y0 + (r() - .5) * 60); g.stroke();
    }
    // duvet
    const d0 = X(0.44);
    g.fillStyle = '#ffd979'; g.fillRect(d0, 0, TOP_W - d0, TOP_H);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    for (let yy = 0, row = 0; yy < TOP_H + 40; yy += 46, row++) {
      for (let xx = d0 + 60 + (row % 2) * 23; xx < TOP_W; xx += 46) {
        g.beginPath(); g.arc(xx, yy, 7, 0, 7); g.fill();
      }
    }
    // turned-down cuff
    g.fillStyle = '#fffdf6'; g.fillRect(d0, 0, X(0.07), TOP_H);
    g.fillStyle = 'rgba(200,170,90,0.5)'; g.fillRect(d0 + X(0.07) - 3, 0, 3, TOP_H);
    g.fillStyle = 'rgba(210,190,150,0.6)';
    for (let y = 0; y < TOP_H; y += 14) g.fillRect(d0 + X(0.06), y, 2, 8);
    // contact shadow below the cuff edge
    const sh = g.createLinearGradient(d0 - 40, 0, d0, 0);
    sh.addColorStop(0, 'rgba(60,70,90,0)'); sh.addColorStop(1, 'rgba(60,70,90,0.22)');
    g.fillStyle = sh; g.fillRect(d0 - 40, 0, 40, TOP_H);
  } else if (kind === 'water') {
    const gr = g.createLinearGradient(0, 0, 0, TOP_H);
    gr.addColorStop(0, '#2b86c8'); gr.addColorStop(1, '#49aee6');
    g.fillStyle = gr; g.fillRect(0, 0, TOP_W, TOP_H);
    for (let k = 0; k < 40; k++) {
      const x = r() * TOP_W, y = r() * TOP_H, rad = 30 + r() * 90;
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, 'rgba(160,225,255,0.18)'); rg.addColorStop(1, 'rgba(160,225,255,0)');
      g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.strokeStyle = 'rgba(190,235,255,0.75)'; g.lineWidth = 5;
    roundRect(g, 26, 26, TOP_W - 52, TOP_H - 52, 40); g.stroke();
    g.strokeStyle = 'rgba(20,80,130,0.35)'; g.lineWidth = 2;
    roundRect(g, 33, 33, TOP_W - 66, TOP_H - 66, 34); g.stroke();
  } else if (kind === 'fluffy') {
    g.fillStyle = '#fbe4ea'; g.fillRect(0, 0, TOP_W, TOP_H);
    // head area sheet with lace edge
    const h0 = X(0.2);
    g.fillStyle = '#fffaf6'; g.fillRect(0, 0, h0, TOP_H);
    g.fillStyle = 'rgba(240,200,210,0.9)';
    for (let y = 8; y < TOP_H; y += 22) { g.beginPath(); g.arc(h0, y, 9, 0, 7); g.fill(); }
    // quilt cells shading + stitches (diamond grid, s = 0.25 m)
    const s = FLUFFY_QUILT;
    const toCanvas = (x, z) => [(x / L + 0.5) * TOP_W, (z / W + 0.5) * TOP_H];
    for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) {
      const cxw = ((a + 0.5) + (b + 0.5)) * s / 2, czw = ((a + 0.5) - (b + 0.5)) * s / 2;
      const [cx, cy] = toCanvas(cxw, czw);
      if (cx < h0 - 20 || cx > TOP_W + 60 || cy < -60 || cy > TOP_H + 60) continue;
      const rr = (s / L) * TOP_W * 0.55;
      const rg = g.createRadialGradient(cx, cy - 4, 0, cx, cy, rr);
      rg.addColorStop(0, 'rgba(255,255,255,0.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    }
    g.save(); g.beginPath(); g.rect(h0 + 6, 0, TOP_W, TOP_H); g.clip();
    g.strokeStyle = 'rgba(214,140,165,0.75)'; g.lineWidth = 2.5; g.setLineDash([9, 7]);
    for (let k = -20; k <= 20; k++) {
      for (const sign of [1, -1]) {
        // lines x + sign*z = k*s
        const p1 = toCanvas(k * s + sign * W, -W), p2 = toCanvas(k * s - sign * W, W);
        g.beginPath(); g.moveTo(p1[0], (p1[1])); g.lineTo(p2[0], p2[1]); g.stroke();
      }
    }
    g.restore();
    const sh = g.createLinearGradient(h0, 0, h0 + 30, 0);
    sh.addColorStop(0, 'rgba(150,90,110,0.18)'); sh.addColorStop(1, 'rgba(150,90,110,0)');
    g.fillStyle = sh; g.fillRect(h0, 0, 30, TOP_H);
  } else if (kind === 'air') {
    g.fillStyle = '#6fbf62'; g.fillRect(0, 0, TOP_W, TOP_H);
    addNoise(g, TOP_W, TOP_H, 18, 21);
    const n = AIR_TUBES;
    for (let k = 1; k < n; k++) {
      const y = (k / n) * TOP_H;
      const gr = g.createLinearGradient(0, y - 14, 0, y + 14);
      gr.addColorStop(0, 'rgba(40,90,40,0)'); gr.addColorStop(0.5, 'rgba(40,90,40,0.45)'); gr.addColorStop(1, 'rgba(40,90,40,0)');
      g.fillStyle = gr; g.fillRect(X(AIR_PILLOW) + 10, y - 14, TOP_W, 28);
    }
    // integrated pillow
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 0, X(AIR_PILLOW), TOP_H);
    g.fillStyle = 'rgba(40,90,40,0.5)'; g.fillRect(X(AIR_PILLOW), 0, 6, TOP_H);
  }
  return toTex(c);
}
export const FLUFFY_QUILT = 0.26;
export const AIR_TUBES = 7;
export const AIR_PILLOW = 0.2;

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export function pillowTexture(base, edge, pattern = 'plain') {
  const W = 256, H = 256, c = makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  if (pattern === 'lace') {
    g.fillStyle = edge;
    for (let x = 0; x < W; x += 20) { g.beginPath(); g.arc(x, 8, 9, 0, 7); g.arc(x, H - 8, 9, 0, 7); g.fill(); }
  } else if (pattern === 'button') {
    const rg = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    rg.addColorStop(0, 'rgba(0,0,0,0.12)'); rg.addColorStop(0.15, 'rgba(0,0,0,0)'); rg.addColorStop(0.8, 'rgba(255,255,255,0.12)'); rg.addColorStop(1, 'rgba(0,0,0,0.1)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    g.fillStyle = edge; g.beginPath(); g.arc(W / 2, H / 2, 12, 0, 7); g.fill();
  } else {
    g.strokeStyle = edge; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12);
  }
  addNoise(g, W, H, 10, 13);
  return toTex(c);
}

export function featherTexture(down = false) {
  const W = 128, H = 64, c = makeCanvas(W, H), g = c.getContext('2d');
  const r = rng(down ? 77 : 41);
  g.clearRect(0, 0, W, H);
  if (!down) {
    // shaft from (12,40) to (120,22)
    const P = (t) => [12 + 108 * t, 40 - 18 * t - Math.sin(t * Math.PI) * 6];
    for (let i = 0; i < 160; i++) {
      const t = 0.08 + r() * 0.9; const [x, y] = P(t);
      const side = r() < 0.5 ? -1 : 1;
      const len = (1 - Math.pow(Math.abs(t - 0.45) * 1.6, 2)) * (side < 0 ? 20 : 16) + 3;
      g.strokeStyle = `rgba(${248 - r() * 12},${248 - r() * 12},${250 - r() * 10},${0.55 + r() * 0.4})`;
      g.lineWidth = 1.1 + r();
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + 5, y + side * len * 0.5, x + 10 + r() * 5, y + side * len);
      g.stroke();
    }
    g.strokeStyle = 'rgba(225,220,210,1)'; g.lineWidth = 2;
    g.beginPath(); for (let s = 0; s <= 20; s++) { const [x, y] = P(s / 20); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  } else {
    const cx = 64, cy = 32;
    for (let i = 0; i < 120; i++) {
      const a = r() * Math.PI * 2, l = 10 + r() * 20;
      g.strokeStyle = `rgba(250,248,244,${0.35 + r() * 0.5})`; g.lineWidth = 0.8 + r() * 1.2;
      g.beginPath(); g.moveTo(cx, cy);
      g.quadraticCurveTo(cx + Math.cos(a + 0.4) * l * 0.6, cy + Math.sin(a + 0.4) * l * 0.4, cx + Math.cos(a) * l * 1.8, cy + Math.sin(a) * l);
      g.stroke();
    }
    const rg = g.createRadialGradient(cx, cy, 0, cx, cy, 8);
    rg.addColorStop(0, 'rgba(240,235,225,1)'); rg.addColorStop(1, 'rgba(240,235,225,0)');
    g.fillStyle = rg; g.fillRect(cx - 8, cy - 8, 16, 16);
  }
  const t = toTex(c);
  return t;
}

export function starTexture() {
  const S = 128, c = makeCanvas(S, S), g = c.getContext('2d');
  const rg = g.createRadialGradient(64, 64, 10, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255,240,160,0.9)'); rg.addColorStop(1, 'rgba(255,240,160,0)');
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
  drawStar(g, 64, 66, 40, 18, '#ffc21a', '#e08e00');
  return toTex(c);
}

export function drawStar(g, cx, cy, R, r, fill, stroke, lw = 4) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r : R;
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

export function arrowTexture() {
  const W = 256, H = 256, c = makeCanvas(W, H), g = c.getContext('2d');
  const rg = g.createRadialGradient(128, 128, 30, 128, 128, 128);
  rg.addColorStop(0, 'rgba(255,255,255,0.85)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.beginPath();
  g.moveTo(60, 100); g.lineTo(140, 100); g.lineTo(140, 58); g.lineTo(212, 128); g.lineTo(140, 198); g.lineTo(140, 156); g.lineTo(60, 156); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke();
  g.fillStyle = '#ff8a3d'; g.fill();
  g.lineWidth = 5; g.strokeStyle = '#e0652a'; g.stroke();
  return toTex(c);
}

export function rugTexture(kind) {
  const W = 512, H = 512, c = makeCanvas(W, H), g = c.getContext('2d');
  const r = rng(kind.length * 17);
  const pal = {
    normal: ['#e9dcc6', '#c9b08a', '#f5ecdd'],
    water: ['#e8eef4', '#4f7fae', '#ffffff'],
    fluffy: ['#f6dbe3', '#e8a9bd', '#fff4f7'],
    air: ['#dfe6d8', '#8aa67a', '#f2f5ee'],
  }[kind];
  g.fillStyle = pal[0]; g.fillRect(0, 0, W, H);
  if (kind === 'water') {
    g.fillStyle = pal[1];
    for (let x = 0; x < W; x += 64) g.fillRect(x, 0, 30, H);
  } else {
    g.strokeStyle = pal[1]; g.lineWidth = 14; g.strokeRect(30, 30, W - 60, H - 60);
    g.lineWidth = 4; g.strokeRect(54, 54, W - 108, H - 108);
  }
  // pile texture
  const img = g.getImageData(0, 0, W, H); const d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 34; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  return toTex(c);
}

// landscape seen through the window (static) + clouds layer (scrolls)
export function backdropTexture() {
  const W = 2048, H = 768, c = makeCanvas(W, H), g = c.getContext('2d');
  const r = rng(99);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#5fb0ec'); sky.addColorStop(0.55, '#a9d8f6'); sky.addColorStop(0.72, '#e2f2fb');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // far hills
  g.fillStyle = '#a9c9a4';
  g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) g.lineTo(x, H * 0.62 - Math.sin(x * 0.004) * 30 - Math.sin(x * 0.011 + 1) * 14);
  g.lineTo(W, H); g.fill();
  // tree line
  for (let k = 0; k < 140; k++) {
    const x = r() * W, y = H * (0.66 + r() * 0.06), rad = 26 + r() * 40;
    const shade = 30 + r() * 18;
    g.fillStyle = `hsl(${100 + r() * 30},${35 + r() * 15}%,${shade}%)`;
    for (const off of [0, -W, W]) { g.beginPath(); g.arc(x + off, y, rad, 0, 7); g.fill(); }
    g.fillStyle = `hsla(${90 + r() * 20},50%,${shade + 14}%,0.6)`;
    for (const off of [0, -W, W]) { g.beginPath(); g.arc(x + off - rad * 0.3, y - rad * 0.35, rad * 0.5, 0, 7); g.fill(); }
  }
  // lawn
  const lawn = g.createLinearGradient(0, H * 0.74, 0, H);
  lawn.addColorStop(0, '#8fcf6c'); lawn.addColorStop(1, '#6fb455');
  g.fillStyle = lawn; g.fillRect(0, H * 0.74, W, H * 0.26);
  addNoise(g, W, H, 6, 5);
  return toTex(c, { repeat: true });
}

export function cloudsTexture() {
  const W = 2048, H = 512, c = makeCanvas(W, H), g = c.getContext('2d');
  const r = rng(123);
  for (let k = 0; k < 16; k++) {
    const cx = r() * W, cy = 60 + r() * 220, sc = 0.6 + r() * 0.8;
    for (let p = 0; p < 14; p++) {
      const x = cx + (r() - 0.5) * 260 * sc, y = cy + (r() - 0.5) * 50 * sc, rad = (30 + r() * 50) * sc;
      for (const off of [0, -W, W]) {
        const rg = g.createRadialGradient(x + off, y, 0, x + off, y, rad);
        rg.addColorStop(0, 'rgba(255,255,255,0.85)'); rg.addColorStop(0.6, 'rgba(255,255,255,0.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg; g.fillRect(x + off - rad, y - rad, rad * 2, rad * 2);
      }
    }
  }
  return toTex(c, { repeat: true });
}

export function causticTexture() {
  const S = 256, c = makeCanvas(S, S), g = c.getContext('2d');
  const r = rng(55); const N = 26; const pts = [];
  for (let i = 0; i < N; i++) pts.push([r() * S, r() * S]);
  const img = g.createImageData(S, S); const d = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let d1 = 1e9, d2 = 1e9;
    for (const [px, py] of pts) {
      for (let oy = -S; oy <= S; oy += S) for (let ox = -S; ox <= S; ox += S) {
        const dx = x - px - ox, dy = y - py - oy; const dd = dx * dx + dy * dy;
        if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd;
      }
    }
    const e = Math.sqrt(d2) - Math.sqrt(d1);
    const v = Math.max(0, 1 - e / 7);
    const i = (y * S + x) * 4;
    d[i] = 200 * v + 40; d[i + 1] = 240 * v + 15; d[i + 2] = 255 * v; d[i + 3] = 255 * v * v;
  }
  g.putImageData(img, 0, 0);
  return toTex(c, { repeat: true });
}

export function moteTexture() {
  const S = 32, c = makeCanvas(S, S), g = c.getContext('2d');
  const rg = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  rg.addColorStop(0, 'rgba(255,250,235,1)'); rg.addColorStop(1, 'rgba(255,250,235,0)');
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
  return toTex(c);
}

export function leafTexture() {
  const W = 64, H = 256, c = makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#2f6b35'; g.fillRect(0, 0, W, H);
  const r = rng(8);
  for (let y = 0; y < H; y += 10 + r() * 14) {
    g.fillStyle = `rgba(150,190,110,${0.25 + r() * 0.3})`;
    g.beginPath(); g.ellipse(W / 2, y, W * 0.5, 3 + r() * 3, 0, 0, 7); g.fill();
  }
  g.fillStyle = 'rgba(220,210,120,0.7)'; g.fillRect(0, 0, 4, H); g.fillRect(W - 4, 0, 4, H);
  return toTex(c);
}

export function tuftTexture(base, dark) {
  const W = 512, H = 512, c = makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  const step = 85;
  for (let y = step / 2, row = 0; y < H + step; y += step * 0.86, row++) {
    for (let x = (row % 2) * step / 2; x < W + step; x += step) {
      const rg = g.createRadialGradient(x, y - 6, 2, x, y, step * 0.62);
      rg.addColorStop(0, 'rgba(255,255,255,0.35)'); rg.addColorStop(0.7, 'rgba(255,255,255,0.05)'); rg.addColorStop(1, 'rgba(0,0,0,0.12)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, step * 0.62, 0, 7); g.fill();
    }
  }
  for (let y = 0, row = 0; y < H + step; y += step * 0.86, row++) {
    for (let x = (row % 2) * step / 2 + step / 2; x < W + step; x += step) {
      g.fillStyle = dark; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x - 2, y - 2, 2, 0, 7); g.fill();
    }
  }
  addNoise(g, W, H, 12, 77);
  return toTex(c, { repeat: true });
}
