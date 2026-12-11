'use strict';
// ---- 各階のピクト（ボタン・表示器用）: [-1,1] の箱に塗りつぶしで描く ----
const PICTO = [
  // 0 りんご（くだもの）
  x => {
    x.beginPath();
    x.moveTo(0, -0.42);
    x.bezierCurveTo(0.35, -0.72, 0.95, -0.52, 0.85, 0.08);
    x.bezierCurveTo(0.8, 0.6, 0.42, 0.95, 0.15, 0.86);
    x.bezierCurveTo(0.05, 0.82, -0.05, 0.82, -0.15, 0.86);
    x.bezierCurveTo(-0.42, 0.95, -0.8, 0.6, -0.85, 0.08);
    x.bezierCurveTo(-0.95, -0.52, -0.35, -0.72, 0, -0.42);
    x.fill();
    x.beginPath(); x.moveTo(-0.05, -0.44); x.quadraticCurveTo(-0.02, -0.78, 0.1, -0.95); x.lineTo(0.19, -0.88); x.quadraticCurveTo(0.08, -0.72, 0.07, -0.44); x.fill();
    x.beginPath(); x.moveTo(0.12, -0.62); x.quadraticCurveTo(0.38, -0.98, 0.72, -0.8); x.quadraticCurveTo(0.45, -0.5, 0.12, -0.62); x.fill();
  },
  // 1 チューリップ（はな）
  x => {
    x.beginPath(); x.moveTo(-0.52, -0.8); x.lineTo(-0.26, -0.5); x.lineTo(0, -0.9); x.lineTo(0.26, -0.5); x.lineTo(0.52, -0.8);
    x.bezierCurveTo(0.62, -0.2, 0.42, 0.06, 0, 0.06); x.bezierCurveTo(-0.42, 0.06, -0.62, -0.2, -0.52, -0.8); x.fill();
    x.fillRect(-0.06, 0, 0.12, 0.95);
    x.beginPath(); x.moveTo(-0.04, 0.9); x.quadraticCurveTo(-0.62, 0.62, -0.58, 0.18); x.quadraticCurveTo(-0.18, 0.42, -0.04, 0.9); x.fill();
    x.beginPath(); x.moveTo(0.04, 0.9); x.quadraticCurveTo(0.62, 0.62, 0.58, 0.18); x.quadraticCurveTo(0.18, 0.42, 0.04, 0.9); x.fill();
  },
  // 2 あしあと（ペット）
  x => {
    x.beginPath(); x.moveTo(0, 0.0);
    x.bezierCurveTo(0.45, 0.0, 0.62, 0.5, 0.5, 0.75); x.bezierCurveTo(0.38, 0.98, 0.15, 0.82, 0, 0.82);
    x.bezierCurveTo(-0.15, 0.82, -0.38, 0.98, -0.5, 0.75); x.bezierCurveTo(-0.62, 0.5, -0.45, 0.0, 0, 0.0); x.fill();
    [[-0.68, -0.12, -0.5], [-0.27, -0.6, -0.15], [0.27, -0.6, 0.15], [0.68, -0.12, 0.5]].forEach(([cx, cy, r]) => {
      x.save(); x.translate(cx, cy); x.rotate(r); x.beginPath(); x.ellipse(0, 0, 0.2, 0.27, 0, 0, TAU); x.fill(); x.restore();
    });
  },
  // 3 くま（おもちゃ）
  x => {
    x.beginPath(); x.arc(0, -0.38, 0.4, 0, TAU); x.fill();
    x.beginPath(); x.arc(-0.34, -0.72, 0.17, 0, TAU); x.arc(0.34, -0.72, 0.17, 0, TAU); x.fill();
    x.beginPath(); x.ellipse(0, 0.42, 0.46, 0.46, 0, 0, TAU); x.fill();
    x.beginPath(); x.arc(-0.52, 0.22, 0.17, 0, TAU); x.arc(0.52, 0.22, 0.17, 0, TAU); x.fill();
    x.beginPath(); x.arc(-0.3, 0.84, 0.17, 0, TAU); x.arc(0.3, 0.84, 0.17, 0, TAU); x.fill();
    x.save(); x.globalCompositeOperation = 'destination-out';
    x.beginPath(); x.arc(-0.15, -0.44, 0.06, 0, TAU); x.arc(0.15, -0.44, 0.06, 0, TAU); x.fill();
    x.beginPath(); x.ellipse(0, -0.24, 0.09, 0.06, 0, 0, TAU); x.fill();
    x.restore();
  },
  // 4 ほん
  x => {
    x.beginPath(); x.moveTo(-0.05, -0.5); x.quadraticCurveTo(-0.45, -0.78, -0.95, -0.62); x.lineTo(-0.95, 0.62);
    x.quadraticCurveTo(-0.45, 0.48, -0.05, 0.76); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(0.05, -0.5); x.quadraticCurveTo(0.45, -0.78, 0.95, -0.62); x.lineTo(0.95, 0.62);
    x.quadraticCurveTo(0.45, 0.48, 0.05, 0.76); x.closePath(); x.fill();
    x.save(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 0.07;
    for (let i = 0; i < 3; i++) {
      const y = -0.3 + i * 0.28;
      x.beginPath(); x.moveTo(-0.78, y - 0.02); x.quadraticCurveTo(-0.45, y - 0.1, -0.2, y + 0.04); x.stroke();
      x.beginPath(); x.moveTo(0.78, y - 0.02); x.quadraticCurveTo(0.45, y - 0.1, 0.2, y + 0.04); x.stroke();
    }
    x.restore();
  },
  // 5 ケーキ
  x => {
    x.beginPath(); x.moveTo(-0.85, -0.05);
    for (let i = 0; i <= 6; i++) { const px = -0.85 + i * (1.7 / 6); x.quadraticCurveTo(px - 0.14, -0.22, px, -0.05); }
    x.lineTo(0.85, 0.8); x.lineTo(-0.85, 0.8); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(0, -0.88); x.bezierCurveTo(0.32, -0.88, 0.3, -0.45, 0, -0.22); x.bezierCurveTo(-0.3, -0.45, -0.32, -0.88, 0, -0.88); x.fill();
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillRect(-0.9, 0.3, 1.8, 0.1); x.restore();
  },
  // 6 さかな
  x => {
    x.beginPath(); x.ellipse(-0.15, 0, 0.62, 0.42, 0, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(0.3, 0); x.lineTo(0.95, -0.48); x.quadraticCurveTo(0.8, 0, 0.95, 0.48); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-0.3, -0.38); x.quadraticCurveTo(-0.05, -0.75, 0.25, -0.3); x.fill();
    x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(-0.48, -0.08, 0.09, 0, TAU); x.fill(); x.restore();
  },
  // 7 たいよう（おくじょう）
  x => {
    x.beginPath(); x.arc(0, 0, 0.44, 0, TAU); x.fill();
    for (let i = 0; i < 8; i++) {
      x.save(); x.rotate(i * Math.PI / 4); rr(x, -0.08, -0.95, 0.16, 0.3, 0.08); x.fill(); x.restore();
    }
  },
];

function pictoSprite(i, size, k, color) {
  return sprite(size, size, k, (x) => {
    x.translate(size / 2, size / 2); x.scale(size / 2, size / 2);
    x.fillStyle = color; x.strokeStyle = color;
    PICTO[i](x);
  });
}

// ---- おみやげ（エレベーターに集まるもの）: 120×120, 下中央が接地点 ----
const SOUV = [];
function drawSouvenir(i, x) {
  switch (i) {
    case 0: { // りんご
      shadow(x, 60, 112, 40, 8, 0.35);
      x.fillStyle = rg(x, 60, 70, 4, 50, [[0, '#ff6a5a'], [0.5, '#d81e1e'], [1, '#7a0a0e']], 46, 54);
      x.beginPath(); x.moveTo(60, 42);
      x.bezierCurveTo(78, 26, 108, 36, 102, 72); x.bezierCurveTo(98, 100, 80, 114, 66, 110);
      x.bezierCurveTo(62, 108, 58, 108, 54, 110); x.bezierCurveTo(40, 114, 22, 100, 18, 72);
      x.bezierCurveTo(12, 36, 42, 26, 60, 42); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.ellipse(40, 58, 8, 13, -0.5, 0, TAU); x.fill();
      x.strokeStyle = '#5a3a1a'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(60, 44); x.quadraticCurveTo(60, 28, 68, 20); x.stroke();
      x.fillStyle = lg(x, 66, 20, 92, 34, [[0, '#2f8a2f'], [1, '#7ccf4a']]);
      x.beginPath(); x.moveTo(66, 30); x.quadraticCurveTo(80, 12, 98, 22); x.quadraticCurveTo(84, 40, 66, 30); x.fill();
      break;
    }
    case 1: { // 鉢植えチューリップ
      shadow(x, 60, 113, 34, 7, 0.35);
      x.fillStyle = lg(x, 34, 0, 86, 0, [[0, '#a8502c'], [0.4, '#d97a48'], [1, '#8f4020']]);
      x.beginPath(); x.moveTo(34, 78); x.lineTo(86, 78); x.lineTo(80, 114); x.lineTo(40, 114); x.closePath(); x.fill();
      x.fillStyle = '#c96a3c'; rr(x, 30, 72, 60, 12, 3); x.fill();
      x.fillStyle = '#4a3020'; x.beginPath(); x.ellipse(60, 73, 26, 4, 0, 0, TAU); x.fill();
      x.strokeStyle = '#3e8a34'; x.lineWidth = 4; x.beginPath(); x.moveTo(60, 74); x.quadraticCurveTo(58, 50, 60, 34); x.stroke();
      x.fillStyle = lg(x, 40, 50, 60, 74, [[0, '#6cc24a'], [1, '#2e7a2a']]);
      x.beginPath(); x.moveTo(59, 74); x.quadraticCurveTo(30, 60, 36, 40); x.quadraticCurveTo(52, 56, 59, 74); x.fill();
      x.beginPath(); x.moveTo(61, 74); x.quadraticCurveTo(88, 62, 84, 44); x.quadraticCurveTo(68, 56, 61, 74); x.fill();
      x.fillStyle = rg(x, 60, 22, 2, 26, [[0, '#ffb3c8'], [0.6, '#f0507a'], [1, '#b8204e']], 54, 16);
      x.beginPath(); x.moveTo(44, 10); x.lineTo(52, 20); x.lineTo(60, 6); x.lineTo(68, 20); x.lineTo(76, 10);
      x.bezierCurveTo(80, 28, 72, 38, 60, 38); x.bezierCurveTo(48, 38, 40, 28, 44, 10); x.fill();
      break;
    }
    case 2: { // テニスボール
      shadow(x, 60, 112, 34, 7, 0.35);
      x.fillStyle = rg(x, 60, 78, 2, 36, [[0, '#f4ff7a'], [0.6, '#cfe02a'], [1, '#8aa012']], 50, 66);
      x.beginPath(); x.arc(60, 78, 34, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.92)'; x.lineWidth = 3.5;
      x.beginPath(); x.arc(22, 78, 28, -0.95, 0.95); x.stroke();
      x.beginPath(); x.arc(98, 78, 28, Math.PI - 0.95, Math.PI + 0.95); x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.3)'; x.beginPath(); x.ellipse(48, 62, 10, 6, -0.6, 0, TAU); x.fill();
      break;
    }
    case 3: { // くまのぬいぐるみ
      shadow(x, 60, 113, 40, 8, 0.35);
      const fur = (cx, cy, r) => rg(x, cx, cy, 1, r, [[0, '#d9a36a'], [0.7, '#a86c3a'], [1, '#7a4a24']], cx - r * 0.3, cy - r * 0.35);
      x.fillStyle = fur(60, 86, 30); x.beginPath(); x.ellipse(60, 86, 28, 26, 0, 0, TAU); x.fill();
      x.fillStyle = fur(34, 104, 12); x.beginPath(); x.ellipse(36, 104, 13, 10, 0, 0, TAU); x.fill();
      x.fillStyle = fur(84, 104, 12); x.beginPath(); x.ellipse(84, 104, 13, 10, 0, 0, TAU); x.fill();
      x.fillStyle = fur(32, 80, 10); x.beginPath(); x.ellipse(33, 80, 9, 13, 0.4, 0, TAU); x.fill();
      x.fillStyle = fur(88, 80, 10); x.beginPath(); x.ellipse(87, 80, 9, 13, -0.4, 0, TAU); x.fill();
      x.fillStyle = fur(36, 24, 11); x.beginPath(); x.arc(37, 26, 11, 0, TAU); x.fill();
      x.fillStyle = fur(84, 24, 11); x.beginPath(); x.arc(83, 26, 11, 0, TAU); x.fill();
      x.fillStyle = '#e8c39a'; x.beginPath(); x.arc(37, 26, 5.5, 0, TAU); x.arc(83, 26, 5.5, 0, TAU); x.fill();
      x.fillStyle = fur(60, 44, 28); x.beginPath(); x.arc(60, 44, 26, 0, TAU); x.fill();
      x.fillStyle = '#ecd0aa'; x.beginPath(); x.ellipse(60, 54, 12, 9, 0, 0, TAU); x.fill();
      x.fillStyle = '#2a1a12'; x.beginPath(); x.ellipse(60, 50, 4.5, 3.2, 0, 0, TAU); x.fill();
      x.beginPath(); x.arc(50, 40, 3.2, 0, TAU); x.arc(70, 40, 3.2, 0, TAU); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(51, 39, 1, 0, TAU); x.arc(71, 39, 1, 0, TAU); x.fill();
      x.fillStyle = '#e0304a'; x.beginPath(); x.moveTo(60, 68); x.lineTo(46, 61); x.lineTo(46, 75); x.closePath(); x.moveTo(60, 68); x.lineTo(74, 61); x.lineTo(74, 75); x.closePath(); x.fill();
      x.beginPath(); x.arc(60, 68, 4, 0, TAU); x.fill();
      break;
    }
    case 4: { // えほん
      shadow(x, 60, 113, 40, 6, 0.3);
      x.save(); x.translate(60, 112); x.rotate(-0.08);
      x.fillStyle = '#f2efe6'; x.fillRect(-36, -88, 74, 86);
      x.fillStyle = lg(x, -40, -90, 40, 0, [[0, '#33b5c8'], [1, '#1f8aa6']]); rr(x, -40, -92, 74, 90, 4); x.fill();
      x.fillStyle = '#1a6f88'; x.fillRect(-40, -92, 8, 90);
      x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(8, -60, 14, 0, TAU); x.fill();
      x.fillStyle = '#fff'; for (const [a, b, r] of [[-8, -28, 10], [4, -32, 13], [18, -27, 9]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }
      x.fillStyle = '#5bc04a'; x.beginPath(); x.ellipse(2, -10, 32, 8, 0, Math.PI, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(-30, -90, 10, 86);
      x.restore();
      break;
    }
    case 5: { // ショートケーキ
      shadow(x, 60, 112, 46, 8, 0.3);
      x.fillStyle = lg(x, 0, 100, 0, 114, [[0, '#ffffff'], [1, '#d8d8dc']]); x.beginPath(); x.ellipse(60, 106, 50, 11, 0, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(170,170,180,0.6)'; x.lineWidth = 1; x.beginPath(); x.ellipse(60, 104, 40, 8, 0, 0, TAU); x.stroke();
      // 側面
      x.fillStyle = '#fffaf0'; x.beginPath(); x.moveTo(24, 58); x.lineTo(92, 52); x.lineTo(96, 100); x.lineTo(24, 104); x.closePath(); x.fill();
      x.fillStyle = lg(x, 0, 60, 0, 104, [[0, '#f8d77a'], [1, '#e9b85a']]);
      x.fillRect(26, 64, 66, 14); x.fillRect(26, 84, 68, 16);
      x.fillStyle = '#e8384a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(36 + i * 16, 81, 6, 3.4, 0, 0, TAU); x.fill(); }
      // 上面
      x.fillStyle = lg(x, 0, 40, 0, 60, [[0, '#ffffff'], [1, '#f4eee2']]); x.beginPath(); x.moveTo(24, 58); x.lineTo(92, 52); x.lineTo(78, 40); x.lineTo(30, 44); x.closePath(); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(60, 40, 10, 0, TAU); x.fill();
      x.fillStyle = rg(x, 60, 28, 1, 14, [[0, '#ff7a7a'], [0.7, '#e01828'], [1, '#a00818']], 56, 24);
      x.beginPath(); x.moveTo(60, 14); x.bezierCurveTo(74, 14, 74, 32, 60, 42); x.bezierCurveTo(46, 32, 46, 14, 60, 14); x.fill();
      x.fillStyle = '#3a9a2a'; x.beginPath(); x.ellipse(60, 15, 7, 3, 0, 0, TAU); x.fill();
      x.fillStyle = '#ffe08a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(54 + (i % 3) * 5, 22 + Math.floor(i / 3) * 8, 0.9, 0, TAU); x.fill(); }
      break;
    }
    case 6: { // 金魚の袋
      shadow(x, 60, 113, 32, 6, 0.25);
      x.fillStyle = 'rgba(200,230,255,0.35)'; x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(52, 18); x.bezierCurveTo(30, 40, 20, 70, 26, 96); x.quadraticCurveTo(60, 120, 94, 96); x.bezierCurveTo(100, 70, 90, 40, 68, 18); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = 'rgba(120,190,240,0.45)'; x.beginPath(); x.moveTo(28, 58); x.quadraticCurveTo(60, 64, 92, 58); x.bezierCurveTo(98, 76, 98, 88, 94, 96); x.quadraticCurveTo(60, 120, 26, 96); x.bezierCurveTo(22, 86, 22, 74, 28, 58); x.fill();
      x.fillStyle = rg(x, 56, 80, 1, 14, [[0, '#ffb04a'], [1, '#e04a10']]);
      x.beginPath(); x.ellipse(56, 80, 13, 8, 0.1, 0, TAU); x.fill();
      x.beginPath(); x.moveTo(67, 81); x.quadraticCurveTo(80, 70, 82, 76); x.quadraticCurveTo(78, 82, 82, 90); x.quadraticCurveTo(78, 92, 67, 81); x.fill();
      x.fillStyle = '#111'; x.beginPath(); x.arc(48, 78, 1.8, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(38, 70, 4, 14, 0.2, 0, TAU); x.fill();
      x.fillStyle = '#e02840'; rr(x, 50, 12, 20, 8, 3); x.fill();
      x.strokeStyle = '#e02840'; x.lineWidth = 2; x.beginPath(); x.moveTo(60, 12); x.quadraticCurveTo(50, 2, 60, 0); x.quadraticCurveTo(70, 2, 60, 12); x.stroke();
      break;
    }
    case 7: { // ふうせん（糸の上側だけ）
      x.fillStyle = rg(x, 60, 50, 3, 46, [[0, '#ff8a8a'], [0.55, '#e8202e'], [1, '#9a0a14']], 46, 34);
      x.beginPath(); x.moveTo(60, 98); x.bezierCurveTo(28, 82, 16, 54, 20, 36); x.bezierCurveTo(26, 8, 94, 8, 100, 36); x.bezierCurveTo(104, 54, 92, 82, 60, 98); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.ellipse(42, 34, 7, 13, 0.5, 0, TAU); x.fill();
      x.fillStyle = '#b8101e'; x.beginPath(); x.moveTo(55, 104); x.lineTo(65, 104); x.lineTo(60, 96); x.closePath(); x.fill();
      break;
    }
  }
}
