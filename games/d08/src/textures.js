// Canvas-painted textures (no image files, no extra triangles).
import * as THREE from '../lib/three.module.js';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

// Small deterministic RNG so the garden looks the same every visit.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function repeatTex(c, renderer) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

// Near-white mottled lawn: multiplied by the GLB grass colour.
export function grassTexture(renderer) {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = rng(7);
  g.fillStyle = 'rgb(214,222,205)';
  g.fillRect(0, 0, S, S);
  // soft blotches (patchy lawn)
  for (let i = 0; i < 90; i++) {
    const x = r() * S, y = r() * S, rad = 20 + r() * 70;
    const l = 175 + r() * 80;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    const col = `rgba(${l * (0.95 + r() * 0.1) | 0},${l | 0},${l * (0.82 + r() * 0.1) | 0},`;
    grd.addColorStop(0, col + '0.35)');
    grd.addColorStop(1, col + '0)');
    g.fillStyle = grd;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      g.beginPath(); g.arc(x + ox, y + oy, rad, 0, Math.PI * 2); g.fill();
    }
  }
  // blades
  g.lineCap = 'round';
  for (let i = 0; i < 9000; i++) {
    const x = r() * S, y = r() * S;
    const len = 3 + r() * 7;
    const a = -Math.PI / 2 + (r() - 0.5) * 1.2;
    const l = 140 + r() * 115;
    g.strokeStyle = `rgba(${l * (0.9 + r() * 0.2) | 0},${l | 0},${l * 0.8 | 0},${0.35 + r() * 0.4})`;
    g.lineWidth = 0.8 + r() * 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  return repeatTex(c, renderer);
}

// Sandy, gravelly footpath.
export function pathTexture(renderer) {
  const S = 256;
  const [c, g] = canvas(S, S);
  const r = rng(11);
  g.fillStyle = 'rgb(236,228,210)';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const x = r() * S, y = r() * S, rad = 0.6 + r() * 2.2;
    const l = 150 + r() * 105;
    g.fillStyle = `rgba(${l | 0},${l * 0.95 | 0},${l * 0.86 | 0},${0.35 + r() * 0.5})`;
    g.beginPath(); g.ellipse(x, y, rad, rad * (0.6 + r() * 0.4), r() * 3, 0, Math.PI * 2); g.fill();
  }
  return repeatTex(c, renderer);
}

// Bright 4-point twinkle with a halo (additive sparkle).
export function starTexture() {
  const S = 64;
  const [c, g] = canvas(S, S);
  const m = S / 2;
  const halo = g.createRadialGradient(m, m, 0, m, m, m);
  halo.addColorStop(0, 'rgba(255,255,255,1)');
  halo.addColorStop(0.18, 'rgba(255,255,255,0.55)');
  halo.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, S, S);
  g.fillStyle = 'rgba(255,255,255,0.95)';
  for (const rot of [0, Math.PI / 2]) {
    g.save();
    g.translate(m, m); g.rotate(rot);
    g.beginPath();
    g.moveTo(-m, 0); g.quadraticCurveTo(0, 2.2, m, 0); g.quadraticCurveTo(0, -2.2, -m, 0);
    g.fill();
    g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Soft puff for chimney smoke.
export function puffTexture() {
  const S = 128;
  const [c, g] = canvas(S, S);
  const r = rng(3);
  const m = S / 2;
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, d = r() * 18;
    const x = m + Math.cos(a) * d, y = m + Math.sin(a) * d;
    const rad = 26 + r() * 22;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    grd.addColorStop(0, 'rgba(255,255,255,0.32)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, S, S);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// What you see through the open front door: a warm lit room.
export function interiorTexture() {
  const W = 128, H = 224;
  const [c, g] = canvas(W, H);
  // wall
  const wall = g.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#7a4a22');
  wall.addColorStop(0.62, '#c98b45');
  wall.addColorStop(1, '#8a5a2c');
  g.fillStyle = wall;
  g.fillRect(0, 0, W, H);
  // lamp glow
  const glow = g.createRadialGradient(W * 0.55, H * 0.25, 2, W * 0.55, H * 0.25, H * 0.55);
  glow.addColorStop(0, 'rgba(255,236,170,1)');
  glow.addColorStop(0.35, 'rgba(255,196,110,0.55)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  // wooden floor
  g.fillStyle = '#7b4c25';
  g.fillRect(0, H * 0.78, W, H * 0.22);
  g.strokeStyle = 'rgba(60,32,14,0.6)';
  g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = H * 0.78 + i * 10;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
  // a little hanging lamp
  g.strokeStyle = '#3a2412'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(W * 0.55, 0); g.lineTo(W * 0.55, H * 0.18); g.stroke();
  g.fillStyle = '#fff3c4';
  g.beginPath(); g.ellipse(W * 0.55, H * 0.23, 13, 9, 0, 0, Math.PI * 2); g.fill();
  // doormat
  g.fillStyle = '#a5402e';
  g.fillRect(W * 0.18, H * 0.9, W * 0.64, H * 0.07);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Warm light pool spilling out of the door onto the path.
export function spillTexture() {
  const S = 128;
  const [c, g] = canvas(S, S);
  const grd = g.createRadialGradient(S / 2, 0, 0, S / 2, 0, S * 0.95);
  grd.addColorStop(0, 'rgba(255,210,130,1)');
  grd.addColorStop(0.5, 'rgba(255,190,110,0.45)');
  grd.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ナミアゲハ (Japanese swallowtail, visits citrus trees): one wing, hinge on the left edge.
export function wingTexture() {
  const W = 128, H = 128;
  const [c, g] = canvas(W, H);
  g.translate(0, 0);
  // forewing (upper) and hindwing (lower, with tail)
  const fore = new Path2D();
  fore.moveTo(4, 60);
  fore.bezierCurveTo(20, 30, 70, 6, 122, 8);
  fore.bezierCurveTo(118, 30, 104, 52, 80, 64);
  fore.bezierCurveTo(50, 68, 20, 66, 4, 64);
  const hind = new Path2D();
  hind.moveTo(4, 64);
  hind.bezierCurveTo(30, 66, 70, 70, 84, 80);
  hind.bezierCurveTo(88, 96, 76, 108, 66, 110);
  hind.lineTo(70, 126); hind.lineTo(60, 124); hind.lineTo(58, 112);
  hind.bezierCurveTo(36, 110, 14, 92, 4, 70);
  hind.closePath();
  g.fillStyle = '#f6dc6a';
  g.fill(fore); g.fill(hind);
  g.save();
  g.clip(fore);
  g.strokeStyle = '#1c1a16';
  g.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(10 + i * 18, 66);
    g.lineTo(30 + i * 19, 4);
    g.stroke();
  }
  g.lineWidth = 12;
  g.stroke(fore);
  g.restore();
  g.save();
  g.clip(hind);
  g.strokeStyle = '#1c1a16';
  g.lineWidth = 14;
  g.stroke(hind);
  g.fillStyle = '#3d6fd0';
  for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(30 + i * 13, 94 - i * 3, 3.2, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#e8792c';
  g.beginPath(); g.arc(70, 102, 4, 0, Math.PI * 2); g.fill();
  g.restore();
  // body edge
  g.fillStyle = '#1c1a16';
  g.fillRect(0, 50, 5, 30);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Terraced mikan orchard seen from above: rows of round dark-green trees dotted with fruit,
// a stone terrace edge below each row. u runs along the contour, v down the slope.
export function orchardTexture(renderer) {
  const W = 512, H = 256;
  const [c, g] = canvas(W, H);
  const r = rng(21);
  g.fillStyle = '#86b35a';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2500; i++) {
    const l = 0.85 + r() * 0.3;
    g.fillStyle = `rgba(${110 * l | 0},${170 * l | 0},${80 * l | 0},0.35)`;
    g.fillRect(r() * W, r() * H, 2 + r() * 4, 1 + r() * 2);
  }
  const ROW = H / 2;
  for (let row = 0; row < 2; row++) {
    const y0 = row * ROW;
    // terrace wall (stone) and its shadow
    g.fillStyle = '#a79f88';
    g.fillRect(0, y0 + ROW - 14, W, 7);
    g.fillStyle = 'rgba(60,70,40,0.25)';
    g.fillRect(0, y0 + ROW - 7, W, 5);
    for (let k = 0; k < 60; k++) {
      g.fillStyle = `rgba(${120 + r() * 60 | 0},${115 + r() * 50 | 0},${95 + r() * 40 | 0},0.8)`;
      g.fillRect(r() * W, y0 + ROW - 14 + r() * 6, 6 + r() * 8, 3);
    }
    // trees
    const n = 4;
    for (let k = 0; k <= n; k++) {
      const x = (k + (row ? 0.5 : 0)) * (W / n) + (r() - 0.5) * 14;
      const y = y0 + ROW * 0.45 + (r() - 0.5) * 8;
      const rad = 44 + r() * 8;
      for (const ox of [-W, 0, W]) {
        const cx = x + ox;
        g.fillStyle = 'rgba(40,60,25,0.35)';
        g.beginPath(); g.ellipse(cx + 8, y + 12, rad, rad * 0.8, 0, 0, Math.PI * 2); g.fill();
        const grd = g.createRadialGradient(cx - rad * 0.3, y - rad * 0.35, rad * 0.1, cx, y, rad);
        grd.addColorStop(0, '#5ea844'); grd.addColorStop(0.7, '#3d7e31'); grd.addColorStop(1, '#326b29');
        g.fillStyle = grd;
        g.beginPath(); g.arc(cx, y, rad, 0, Math.PI * 2); g.fill();
        for (let f = 0; f < 9; f++) {
          const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad * 0.8;
          g.fillStyle = r() < 0.8 ? '#ff9419' : '#ffb347';
          g.beginPath(); g.arc(cx + Math.cos(a) * d, y + Math.sin(a) * d, 4 + r() * 2, 0, Math.PI * 2); g.fill();
        }
      }
    }
  }
  return repeatTex(c, renderer);
}
