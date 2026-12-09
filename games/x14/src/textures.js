import * as THREE from 'three';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cv(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function tex(c, srgb = true, repeat = false) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

// 木目の筋を描く
function grain(g, x, y, w, h, R, alpha = 0.14, dark = '90,55,25') {
  const n = Math.max(4, Math.round(w / 3.2));
  for (let k = 0; k < n; k++) {
    const gx = x + R() * w;
    const amp = 0.6 + R() * 2.2;
    const f = 0.004 + R() * 0.01;
    const ph = R() * 10;
    g.strokeStyle = `rgba(${dark},${alpha * (0.3 + R())})`;
    g.lineWidth = 0.6 + R() * 1.3;
    g.beginPath();
    for (let yy = 0; yy <= h; yy += 6) {
      const xx = gx + Math.sin((y + yy) * f + ph) * amp + Math.sin((y + yy) * f * 3.7 + ph) * amp * 0.3;
      if (yy === 0) g.moveTo(xx, y + yy);
      else g.lineTo(xx, y + yy);
    }
    g.stroke();
  }
}

// フローリング（1タイル = 1.6m 四方、板幅 10cm）
export function floorTextures() {
  const S = 1024;
  const [c, g] = cv(S, S);
  const [bc, bg] = cv(S, S);
  const [rc, rg] = cv(S, S);
  const R = rng(11);
  const cols = 16;
  const pw = S / cols;
  bg.fillStyle = '#fff';
  bg.fillRect(0, 0, S, S);
  rg.fillStyle = 'rgb(118,118,118)';
  rg.fillRect(0, 0, S, S);
  for (let i = 0; i < cols; i++) {
    const x = i * pw;
    let y = -R() * S * 0.8;
    while (y < S) {
      const len = S * (0.3 + R() * 0.45);
      const hue = 32 + R() * 7;
      const sat = 40 + R() * 16;
      const lig = 64 + R() * 11;
      for (const yy of [y, y + S, y - S]) {
        if (yy > S || yy + len < 0) continue;
        g.fillStyle = `hsl(${hue},${sat}%,${lig}%)`;
        g.fillRect(x, yy, pw, len);
        // 板の中の明暗ムラ
        const grd = g.createLinearGradient(x, 0, x + pw, 0);
        grd.addColorStop(0, 'rgba(80,50,20,0.06)');
        grd.addColorStop(0.5, 'rgba(255,240,210,0.05)');
        grd.addColorStop(1, 'rgba(80,50,20,0.08)');
        g.fillStyle = grd;
        g.fillRect(x, yy, pw, len);
        const RR = rng(Math.floor(hue * 1000 + lig * 77));
        grain(g, x + 2, yy, pw - 4, len, RR, 0.16);
        if (RR() < 0.25) {
          // 節
          const kx = x + 6 + RR() * (pw - 12);
          const ky = yy + RR() * len;
          const kg = g.createRadialGradient(kx, ky, 0, kx, ky, 7);
          kg.addColorStop(0, 'rgba(90,55,25,0.5)');
          kg.addColorStop(1, 'rgba(90,55,25,0)');
          g.fillStyle = kg;
          g.beginPath();
          g.ellipse(kx, ky, 4, 9, 0, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = 'rgba(70,42,20,0.55)';
        g.fillRect(x, yy, pw, 1.5);
        bg.fillStyle = '#555';
        bg.fillRect(x, yy, pw, 1.5);
        const rv = 105 + R() * 30;
        rg.fillStyle = `rgb(${rv},${rv},${rv})`;
        rg.fillRect(x, yy + 2, pw, len - 2);
      }
      y += len;
    }
    g.fillStyle = 'rgba(70,42,20,0.6)';
    g.fillRect(x, 0, 1.6, S);
    bg.fillStyle = '#444';
    bg.fillRect(x, 0, 1.6, S);
  }
  // 細かい擦れ
  for (let k = 0; k < 2500; k++) {
    rg.fillStyle = `rgba(255,255,255,${0.04 + R() * 0.06})`;
    rg.fillRect(R() * S, R() * S, 1 + R() * 18, 1);
  }
  return { map: tex(c, true, true), bump: tex(bc, false, true), rough: tex(rc, false, true) };
}

// しっくい壁
export function plasterTexture() {
  const S = 512;
  const [c, g] = cv(S, S);
  const R = rng(3);
  g.fillStyle = '#f4ecdc';
  g.fillRect(0, 0, S, S);
  for (let k = 0; k < 9000; k++) {
    const v = R() < 0.5 ? '255,255,250' : '190,175,150';
    g.fillStyle = `rgba(${v},${0.04 + R() * 0.06})`;
    const s = 1 + R() * 3;
    g.fillRect(R() * S, R() * S, s, s);
  }
  return tex(c, true, true);
}

// 腰板（縦張りの板）
export function wainscotTexture() {
  const W = 512;
  const H = 256;
  const [c, g] = cv(W, H);
  const R = rng(5);
  const n = 8;
  const bw = W / n;
  for (let i = 0; i < n; i++) {
    const hue = 34 + R() * 5;
    g.fillStyle = `hsl(${hue},${36 + R() * 10}%,${70 + R() * 7}%)`;
    g.fillRect(i * bw, 0, bw, H);
    grain(g, i * bw + 2, 0, bw - 4, H, R, 0.12);
    g.fillStyle = 'rgba(90,60,30,0.45)';
    g.fillRect(i * bw, 0, 2, H);
    g.fillStyle = 'rgba(255,250,235,0.35)';
    g.fillRect(i * bw + 2, 0, 1, H);
  }
  return tex(c, true, true);
}

// ラグ（織物）
export function rugTexture() {
  const W = 1024;
  const H = 640;
  const [c, g] = cv(W, H);
  const R = rng(21);
  g.fillStyle = '#e9dcc2';
  g.fillRect(0, 0, W, H);
  // 縁取り
  const bands = [
    [0, '#5e8f86'],
    [26, '#e9dcc2'],
    [36, '#d98b5f'],
    [52, '#e9dcc2'],
  ];
  for (const [inset, col] of bands) {
    g.fillStyle = col;
    g.fillRect(inset, inset, W - inset * 2, H - inset * 2);
  }
  g.fillStyle = '#efe4cc';
  g.fillRect(60, 60, W - 120, H - 120);
  // 内側の水玉模様
  for (let y = 110; y < H - 90; y += 70) {
    for (let x = 110 + ((y / 70) % 2) * 35; x < W - 90; x += 70) {
      g.fillStyle = ['#a9c9a0', '#f0c27a', '#9ec2d9', '#e7a7a0'][Math.floor(R() * 4)];
      g.beginPath();
      g.arc(x, y, 9, 0, Math.PI * 2);
      g.fill();
    }
  }
  // 織り目
  for (let y = 0; y < H; y += 3) {
    g.fillStyle = `rgba(80,60,40,${0.035 + R() * 0.03})`;
    g.fillRect(0, y, W, 1);
  }
  for (let x = 0; x < W; x += 3) {
    g.fillStyle = `rgba(255,255,255,${0.02 + R() * 0.03})`;
    g.fillRect(x, 0, 1, H);
  }
  for (let k = 0; k < 6000; k++) {
    g.fillStyle = `rgba(60,40,20,${R() * 0.05})`;
    g.fillRect(R() * W, R() * H, 2, 2);
  }
  return tex(c, true, false);
}

// クレヨンの線
function crayon(g, R, pts, color, width) {
  for (let pass = 0; pass < 3; pass++) {
    g.strokeStyle = color;
    g.globalAlpha = 0.55 + R() * 0.3;
    g.lineWidth = width * (0.7 + R() * 0.5);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = x + (R() - 0.5) * width * 0.6;
      const jy = y + (R() - 0.5) * width * 0.6;
      if (i === 0) g.moveTo(jx, jy);
      else g.lineTo(jx, jy);
    });
    g.stroke();
  }
  g.globalAlpha = 1;
}

function circlePts(cx, cy, r, n = 28, ry = r) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]);
  }
  return p;
}

function fillScribble(g, R, cx, cy, rx, ry, color, w = 5) {
  for (let y = -ry; y < ry; y += w * 0.7) {
    const span = rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2));
    crayon(g, R, [[cx - span, cy + y], [cx + span, cy + y + w * 0.5]], color, w);
  }
}

// 子どもの絵（文字なし）
export function drawingTexture(kind, seed) {
  const W = 256;
  const H = 200;
  const [c, g] = cv(W, H);
  const R = rng(seed);
  g.fillStyle = ['#fffdf6', '#fdf6e4', '#f6fbff'][seed % 3];
  g.fillRect(0, 0, W, H);
  for (let k = 0; k < 400; k++) {
    g.fillStyle = `rgba(150,130,100,${R() * 0.05})`;
    g.fillRect(R() * W, R() * H, 2, 2);
  }
  if (kind === 'sun') {
    fillScribble(g, R, 128, 95, 42, 42, '#f5b52a', 7);
    crayon(g, R, circlePts(128, 95, 44), '#e8892a', 5);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      crayon(g, R, [[128 + Math.cos(a) * 56, 95 + Math.sin(a) * 56], [128 + Math.cos(a) * 80, 95 + Math.sin(a) * 80]], '#f0a020', 5);
    }
    crayon(g, R, [[112, 88], [114, 90]], '#5a3a20', 6);
    crayon(g, R, [[142, 88], [144, 90]], '#5a3a20', 6);
    crayon(g, R, [[110, 108], [128, 120], [146, 108]], '#d0402a', 4);
  } else if (kind === 'flower') {
    crayon(g, R, [[128, 105], [126, 150], [130, 190]], '#3c9a3c', 6);
    fillScribble(g, R, 108, 160, 18, 8, '#4fae4a', 5);
    fillScribble(g, R, 150, 150, 18, 8, '#4fae4a', 5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      fillScribble(g, R, 128 + Math.cos(a) * 30, 75 + Math.sin(a) * 30, 18, 18, '#ef6f9a', 6);
    }
    fillScribble(g, R, 128, 75, 16, 16, '#f7c933', 6);
    crayon(g, R, [[0, 192], [256, 190]], '#6cbf55', 8);
  } else if (kind === 'rainbow') {
    const cols = ['#e8453c', '#f39a2b', '#f5d02e', '#55b04a', '#3d8fd6', '#7d58c4'];
    cols.forEach((col, i) => {
      const r = 95 - i * 11;
      const p = [];
      for (let k = 0; k <= 24; k++) {
        const a = Math.PI + (k / 24) * Math.PI;
        p.push([128 + Math.cos(a) * r, 170 + Math.sin(a) * r]);
      }
      crayon(g, R, p, col, 9);
    });
    fillScribble(g, R, 40, 175, 30, 14, '#d8e8f5', 7);
    fillScribble(g, R, 216, 175, 30, 14, '#d8e8f5', 7);
  } else if (kind === 'house') {
    fillScribble(g, R, 128, 135, 52, 40, '#f2d7a6', 6);
    crayon(g, R, [[76, 96], [180, 96], [180, 176], [76, 176], [76, 96]], '#a8642c', 5);
    crayon(g, R, [[66, 100], [128, 45], [190, 100], [66, 100]], '#d9443a', 6);
    fillScribble(g, R, 128, 82, 35, 14, '#e35a48', 6);
    crayon(g, R, [[112, 176], [112, 140], [138, 140], [138, 176]], '#7a4a22', 5);
    crayon(g, R, [[150, 115], [170, 115], [170, 132], [150, 132], [150, 115]], '#3d8fd6', 4);
    fillScribble(g, R, 215, 40, 20, 20, '#f5b52a', 6);
    crayon(g, R, [[0, 182], [256, 180]], '#6cbf55', 8);
  } else if (kind === 'train') {
    // 電車の絵
    fillScribble(g, R, 100, 120, 56, 26, '#4c9be0', 7);
    crayon(g, R, [[44, 94], [158, 94], [168, 146], [44, 146], [44, 94]], '#2a62a8', 4);
    fillScribble(g, R, 196, 125, 28, 21, '#f3a43a', 7);
    for (const x of [62, 92, 122]) crayon(g, R, [[x, 104], [x + 18, 104], [x + 18, 120], [x, 120], [x, 104]], '#fff', 5);
    for (const x of [66, 136, 192]) {
      fillScribble(g, R, x, 152, 11, 11, '#333', 5);
    }
    crayon(g, R, [[10, 166], [246, 166]], '#8a6a4a', 5);
  } else if (kind === 'cat') {
    fillScribble(g, R, 128, 110, 52, 46, '#f2a65a', 7);
    crayon(g, R, circlePts(128, 110, 54, 28, 48), '#c46a1e', 5);
    crayon(g, R, [[84, 80], [86, 40], [112, 66]], '#c46a1e', 5);
    crayon(g, R, [[144, 66], [170, 40], [172, 80]], '#c46a1e', 5);
    fillScribble(g, R, 108, 102, 5, 7, '#2a2a2a', 4);
    fillScribble(g, R, 148, 102, 5, 7, '#2a2a2a', 4);
    crayon(g, R, [[118, 122], [128, 130], [138, 122]], '#7a3a20', 4);
    crayon(g, R, [[70, 118], [100, 120]], '#7a3a20', 3);
    crayon(g, R, [[156, 120], [186, 118]], '#7a3a20', 3);
  }
  return tex(c, true, false);
}

// 窓の外（空・木・園庭）
export function outsideTexture() {
  const W = 2048;
  const H = 1024;
  const [c, g] = cv(W, H);
  const R = rng(17);
  const sky = g.createLinearGradient(0, 0, 0, H * 0.75);
  sky.addColorStop(0, '#7fb9f0');
  sky.addColorStop(0.6, '#bcdcf7');
  sky.addColorStop(1, '#eaf4fb');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  // 遠くの山なみ・街
  g.fillStyle = 'rgba(150,180,200,0.55)';
  g.beginPath();
  g.moveTo(0, H * 0.66);
  for (let x = 0; x <= W; x += 40) g.lineTo(x, H * 0.62 - Math.sin(x * 0.004) * 30 - R() * 10);
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.fill();
  // 芝生
  const grass = g.createLinearGradient(0, H * 0.7, 0, H);
  grass.addColorStop(0, '#9cc96b');
  grass.addColorStop(1, '#6fa64a');
  g.fillStyle = grass;
  g.fillRect(0, H * 0.72, W, H * 0.28);
  // 木々
  g.filter = 'blur(3px)';
  for (let i = 0; i < 26; i++) {
    const x = R() * W;
    const y = H * (0.5 + R() * 0.2);
    const r = 60 + R() * 110;
    g.fillStyle = `hsl(${95 + R() * 30},${35 + R() * 20}%,${30 + R() * 14}%)`;
    for (let k = 0; k < 7; k++) {
      g.beginPath();
      g.arc(x + (R() - 0.5) * r, y + (R() - 0.5) * r * 0.6, r * (0.4 + R() * 0.35), 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = `hsla(${80 + R() * 30},55%,${52 + R() * 12}%,0.6)`;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.arc(x + (R() - 0.5) * r * 0.8, y - r * 0.2 + (R() - 0.5) * r * 0.4, r * (0.2 + R() * 0.2), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.filter = 'none';
  // フェンス
  g.fillStyle = 'rgba(240,240,235,0.9)';
  g.fillRect(0, H * 0.74, W, 8);
  g.fillRect(0, H * 0.79, W, 6);
  for (let x = 0; x < W; x += 34) g.fillRect(x, H * 0.72, 6, H * 0.09);
  return tex(c, true, false);
}

export function cloudTexture() {
  const W = 1024;
  const H = 256;
  const [c, g] = cv(W, H);
  const R = rng(29);
  g.filter = 'blur(6px)';
  for (let i = 0; i < 9; i++) {
    const x = R() * W;
    const y = 60 + R() * 120;
    for (let k = 0; k < 9; k++) {
      const r = 20 + R() * 38;
      g.fillStyle = `rgba(255,255,255,${0.5 + R() * 0.4})`;
      g.beginPath();
      g.arc(x + (R() - 0.5) * 140, y + (R() - 0.5) * 30, r, 0, Math.PI * 2);
      g.fill();
      if (x > W - 150) {
        g.beginPath();
        g.arc(x - W + (R() - 0.5) * 140, y + (R() - 0.5) * 30, r, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  g.filter = 'none';
  const t = tex(c, true, true);
  t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// 窓辺の木（手前の枝葉）
export function treeTexture(seed) {
  const W = 512;
  const H = 1024;
  const [c, g] = cv(W, H);
  const R = rng(seed);
  g.filter = 'blur(2px)';
  g.strokeStyle = '#5a4632';
  g.lineWidth = 26;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(W * 0.5, H);
  g.quadraticCurveTo(W * 0.45, H * 0.6, W * 0.5, H * 0.35);
  g.stroke();
  for (let k = 0; k < 90; k++) {
    const x = W * 0.5 + (R() - 0.5) * W * 0.8;
    const y = H * 0.12 + R() * H * 0.45;
    const r = 30 + R() * 60;
    g.fillStyle = `hsla(${88 + R() * 34},${40 + R() * 25}%,${28 + R() * 22}%,0.95)`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  for (let k = 0; k < 40; k++) {
    const x = W * 0.5 + (R() - 0.5) * W * 0.7;
    const y = H * 0.12 + R() * H * 0.35;
    g.fillStyle = `hsla(${75 + R() * 20},65%,${55 + R() * 15}%,0.55)`;
    g.beginPath();
    g.arc(x, y, 12 + R() * 22, 0, Math.PI * 2);
    g.fill();
  }
  g.filter = 'none';
  return tex(c, true, false);
}

export function blobTexture() {
  const S = 128;
  const [c, g] = cv(S, S);
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, 'rgba(0,0,0,0.85)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.45)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);
  return tex(c, false, false);
}

export function softDotTexture() {
  const S = 64;
  const [c, g] = cv(S, S);
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.5)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);
  return tex(c, false, false);
}

// ビーチボール
export function ballTexture() {
  const W = 512;
  const H = 256;
  const [c, g] = cv(W, H);
  const cols = ['#e8453c', '#ffffff', '#f5c22e', '#ffffff', '#3d8fd6', '#ffffff'];
  cols.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect((i * W) / 6, 0, W / 6 + 1, H);
  });
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, 18);
  g.fillRect(0, H - 18, W, 18);
  return tex(c, true, false);
}

// 絵本のページ（絵だけ）
export function bookPageTexture(seed) {
  const W = 512;
  const H = 256;
  const [c, g] = cv(W, H);
  const R = rng(seed);
  g.fillStyle = '#fbf7ee';
  g.fillRect(0, 0, W, H);
  // 左ページ：空と丘
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#bfe0f5');
  sky.addColorStop(1, '#eaf5fb');
  g.fillStyle = sky;
  g.fillRect(14, 14, W / 2 - 24, H - 28);
  g.fillStyle = '#8cc46a';
  g.beginPath();
  g.ellipse(W / 4, H - 14, 130, 70, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = '#f5c23a';
  g.beginPath();
  g.arc(70, 60, 24, 0, Math.PI * 2);
  g.fill();
  // 右ページ：くま
  g.fillStyle = '#fff5e2';
  g.fillRect(W / 2 + 10, 14, W / 2 - 24, H - 28);
  const bx = W * 0.75;
  const by = H * 0.55;
  g.fillStyle = '#b07a48';
  g.beginPath();
  g.arc(bx - 38, by - 40, 18, 0, Math.PI * 2);
  g.arc(bx + 38, by - 40, 18, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(bx, by, 52, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e8c9a0';
  g.beginPath();
  g.ellipse(bx, by + 16, 22, 16, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#2a1a10';
  g.beginPath();
  g.arc(bx - 18, by - 8, 5, 0, Math.PI * 2);
  g.arc(bx + 18, by - 8, 5, 0, Math.PI * 2);
  g.arc(bx, by + 10, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,0.12)';
  g.fillRect(W / 2 - 3, 0, 6, H);
  for (let k = 0; k < 300; k++) {
    g.fillStyle = `rgba(120,100,80,${R() * 0.04})`;
    g.fillRect(R() * W, R() * H, 2, 2);
  }
  return tex(c, true, false);
}

// 光の筋（窓から差し込む光の板）
export function shaftTexture() {
  const W = 256;
  const H = 256;
  const [c, g] = cv(W, H);
  const img = g.createImageData(W, H);
  const R = rng(41);
  const streaks = [];
  for (let i = 0; i < 24; i++) streaks.push([R(), 0.4 + R() * 0.6, 0.01 + R() * 0.04]);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1);
      const v = y / (H - 1);
      const ex = Math.min(1, Math.min(u, 1 - u) / 0.14);
      const ey = Math.min(1, Math.min(v, 1 - v) / 0.14);
      let s = 0.75;
      for (const [p, a, w] of streaks) {
        const d = Math.abs(u - p);
        s += a * 0.35 * Math.exp(-(d * d) / (w * w));
      }
      const a = ex * ex * (3 - 2 * ex) * (ey * ey * (3 - 2 * ey)) * Math.min(1.4, s);
      const i = (y * W + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 255;
      img.data[i + 2] = 255;
      img.data[i + 3] = Math.max(0, Math.min(255, a * 180));
    }
  }
  g.putImageData(img, 0, 0);
  return tex(c, false, false);
}

// 髪の毛の筋（法線マップ）
export function hairNormalTexture() {
  const W = 512;
  const H = 128;
  const [c, g] = cv(W, H);
  const img = g.createImageData(W, H);
  const R = rng(77);
  const h = new Float32Array(W);
  const waves = [];
  for (let i = 0; i < 40; i++) waves.push([1 + Math.floor(R() * 90) * 2, R() * 6.28, 0.3 + R()]);
  for (let x = 0; x < W; x++) {
    let v = 0;
    for (const [f, p, a] of waves) v += Math.sin((x / W) * Math.PI * 2 * f + p) * a / Math.sqrt(f);
    h[x] = v;
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = (h[(x + 1) % W] - h[(x + W - 1) % W]) * 6;
      const nx = -d;
      const nz = 1;
      const l = Math.hypot(nx, nz);
      const i = (y * W + x) * 4;
      img.data[i] = ((nx / l) * 0.5 + 0.5) * 255;
      img.data[i + 1] = 128;
      img.data[i + 2] = ((nz / l) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = tex(c, false, true);
  return t;
}
