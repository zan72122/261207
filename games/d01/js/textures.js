// キャンバスで作る小さなテクスチャ群（外部画像なし・文字なし）
import * as THREE from '../vendor/three.module.min.js';

export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  t.userData.canvas = c;
  return t;
}

// ふんわりした煙のかたまり（丸を重ねた雲形）
export function puffTexture() {
  return canvasTex(128, 128, (g) => {
    const blobs = [[64, 70, 40], [42, 74, 28], [86, 72, 30], [56, 50, 30], [78, 52, 26]];
    for (const [x, y, r] of blobs) {
      const rg = g.createRadialGradient(x, y - r * 0.25, r * 0.1, x, y, r);
      rg.addColorStop(0, 'rgba(255,255,255,0.95)');
      rg.addColorStop(0.65, 'rgba(240,242,248,0.7)');
      rg.addColorStop(1, 'rgba(230,232,240,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
}

// きらきら星
export function starTexture() {
  return canvasTex(128, 128, (g) => {
    const glow = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    glow.addColorStop(0, 'rgba(255,255,255,0.9)');
    glow.addColorStop(0.35, 'rgba(255,255,255,0.25)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 === 0 ? 46 : 19;
      g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    }
    g.closePath(); g.fill();
  });
}

// まるい光（ランプのにじみ）
export function glowTexture() {
  return canvasTex(128, 128, (g) => {
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  });
}

// ベルト：ゴムの山＋黄色いチョーク印（回っているのが分かる）
export function beltTexture() {
  return canvasTex(1024, 32, (g, w, h) => {
    g.fillStyle = '#26262b'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) {
      g.fillStyle = '#3a3a42'; g.fillRect(x, 0, 4, h);
      g.fillStyle = '#1a1a1e'; g.fillRect(x + 4, 0, 1, h);
    }
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, 2, w, 3);
    g.fillStyle = '#ffd23a'; g.fillRect(40, 3, 26, h - 6);
    g.fillStyle = '#ffffff'; g.fillRect(520, 6, 10, h - 12);
  }, { repeat: true });
}

// ラジエーターのフィン
export function radiatorTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5b636d'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      g.fillStyle = '#7d8691'; g.fillRect(0, y, w, 2);
      g.fillStyle = '#3c424a'; g.fillRect(0, y + 3, w, 1);
    }
    for (let x = 10; x < w; x += 28) {
      g.fillStyle = 'rgba(40,44,50,0.9)'; g.fillRect(x, 0, 7, h);
      g.fillStyle = 'rgba(150,160,170,0.7)'; g.fillRect(x + 1, 0, 2, h);
    }
  });
}

// 床の模様（コンクリート）
export function groundTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#b9b3a8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const v = 150 + Math.random() * 60 | 0;
      g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`;
      g.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
    g.strokeStyle = 'rgba(120,114,104,0.45)'; g.lineWidth = 3;
    g.strokeRect(0, 0, w, h);
  }, { repeat: true });
}

// 車庫のシャッター
export function shutterTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d9dee4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      g.fillStyle = '#b4bcc6'; g.fillRect(0, y + 11, w, 3);
      g.fillStyle = '#eef2f6'; g.fillRect(0, y + 1, w, 2);
    }
  });
}

// 空（夕方にむかうあたたかいグラデーション）
export function skyTexture() {
  return canvasTex(16, 512, (g, w, h) => {
    const lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, '#6fa9ee');
    lg.addColorStop(0.45, '#a9cdf5');
    lg.addColorStop(0.72, '#f9d9c4');
    lg.addColorStop(1, '#ffd3a1');
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
  });
}

// 雲
export function cloudTexture() {
  return canvasTex(256, 128, (g) => {
    const blobs = [[70, 80, 40], [120, 64, 52], [175, 78, 40], [100, 88, 34], [150, 92, 32]];
    for (const [x, y, r] of blobs) {
      const rg = g.createRadialGradient(x, y - 10, 4, x, y, r);
      rg.addColorStop(0, 'rgba(255,255,255,0.95)');
      rg.addColorStop(0.75, 'rgba(255,250,246,0.8)');
      rg.addColorStop(1, 'rgba(255,245,240,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
}

// ドット表示器（後ろ窓の中のLED）— 絵だけを出す
export const LED_W = 30, LED_H = 11;
export function ledTexture() {
  return canvasTex(LED_W * 8, LED_H * 8, (g, w, h) => { g.fillStyle = '#120c08'; g.fillRect(0, 0, w, h); });
}
export function drawLED(tex, cells, color = '#ffa424') {
  const c = tex.userData.canvas, g = c.getContext('2d');
  g.fillStyle = '#120c08'; g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < LED_H; y++) {
    for (let x = 0; x < LED_W; x++) {
      const on = cells[y * LED_W + x];
      g.fillStyle = on ? (typeof on === 'string' ? on : color) : '#2b1c10';
      g.beginPath(); g.arc(x * 8 + 4, y * 8 + 4, on ? 3.3 : 2.4, 0, Math.PI * 2); g.fill();
    }
  }
  tex.needsUpdate = true;
}
