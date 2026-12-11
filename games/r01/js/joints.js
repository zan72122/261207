'use strict';
// 接合部の形（凸＝差し込む側、凹＝受け口）。すべて多角形（ロボット座標）で表す。
// 部品ごとに違う形：ツメ・アリ溝・コネクタ・ギザギザ・パズル型・矢じり・くし形・鍵穴スライド・バヨネット（回してロック）

const JS = {
  // 引っかけツメ（s=-1 で左向き）
  claw(cx, y0, s) { return [[-4, 0], [-4, 18], [3, 18], [10, 11], [4, 11], [4, 0]].map(([x, y]) => [cx + x * s, y0 + y]); },
  // アリ溝（下ほど広い台形）
  dove(cx, y0, wt, wb, h) { return [[cx - wt / 2, y0], [cx + wt / 2, y0], [cx + wb / 2, y0 + h], [cx - wb / 2, y0 + h]]; },
  // コネクタのピン（太い足と細い足で向きが決まる）
  pins(cx, y0) { return [[-8, 0], [-8, 9], [-4.5, 9], [-4.5, 3.5], [-1, 3.5], [-1, 9], [7.5, 9], [7.5, 0]].map(([x, y]) => [cx + x, y0 + y]); },
  // ギザギザ（のこぎり歯）
  saw(x0, y0, n, w, h) { const p = [[x0, y0]]; for (let i = 0; i < n; i++) p.push([x0 + w * i + w / 2, y0 + h], [x0 + w * (i + 1), y0]); return p; },
  // ジグソーパズルの凸
  jig(cx, y0, n, r, cc) {
    const jy = cc - Math.sqrt(r * r - n * n), p = [[cx - n, y0], [cx - n, y0 + jy]];
    const a0 = Math.atan2(jy - cc, -n), a1 = Math.atan2(jy - cc, n) - Math.PI * 2;
    for (let i = 1; i < 26; i++) { const a = a0 + (a1 - a0) * i / 26; p.push([cx + r * Math.cos(a), y0 + cc + r * Math.sin(a)]); }
    p.push([cx + n, y0 + jy], [cx + n, y0]);
    return p;
  },
  // 左向きの矢じり（返しつき）
  arrowL(x0, cy) { return [[x0, cy - 4], [x0 - 9, cy - 4], [x0 - 9, cy - 11], [x0 - 24, cy], [x0 - 9, cy + 11], [x0 - 9, cy + 4], [x0, cy + 4]]; },
  // くし形（幅のちがう歯）
  comb(y0, teeth, h) { return teeth.map(([a, b]) => [[a, y0], [b, y0], [b, y0 + h - 3], [b - 3, y0 + h], [a + 3, y0 + h], [a, y0 + h - 3]]); },
  // 上向きのキノコ形スタッド
  stud(cx, y0) { return [[-2.5, 0], [-2.5, -6], [-6, -6], [-6, -13], [-4, -15], [4, -15], [6, -13], [6, -6], [2.5, -6], [2.5, 0]].map(([x, y]) => [cx + x, y0 + y]); },
  // 鍵穴スロット（右の広い入口から入れて、左へすべらせてロック）
  keyhole(cx, y0, s) { return [[-2.5, 0], [-2.5, -6], [-6.5, -6], [-6.5, -15.5], [s + 6.5, -15.5], [s + 6.5, 0], [s - 6.5, 0], [s - 6.5, -6], [2.5, -6], [2.5, 0]].map(([x, y]) => [cx + x, y0 + y]); },
  // バヨネット（n 本の爪がある軸／同じ形の穴）
  bay(n, ri, ro, hw) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n - Math.PI / 2, nx = a + Math.PI * 2 / n;
      p.push([ro * Math.cos(a - hw), ro * Math.sin(a - hw)], [ro * Math.cos(a), ro * Math.sin(a)], [ro * Math.cos(a + hw), ro * Math.sin(a + hw)]);
      for (let j = 0; j <= 6; j++) { const b = a + hw + (nx - hw - (a + hw)) * j / 6; p.push([ri * Math.cos(b), ri * Math.sin(b)]); }
    }
    return p;
  },
};

function polyPath(c, polys) {
  c.beginPath();
  for (const p of polys) { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); }
}
// 受け口（へこみ）
function drawCavity(c, polys) {
  c.save();
  polyPath(c, polys); c.fillStyle = '#1c2026'; c.fill();
  c.clip(); c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.stroke();
  c.restore();
  polyPath(c, polys); c.lineJoin = 'round'; c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.stroke();
}
// 差し込む側（でっぱり）
function drawPlug(c, polys, fill) {
  polyPath(c, polys); c.fillStyle = fill; c.fill();
  c.lineJoin = 'round'; c.lineWidth = 1.3; c.strokeStyle = 'rgba(0,0,0,0.5)'; c.stroke();
}
// 光るふち（はまる形の強調）
function glowPolys(c, polys, a, lw) {
  if (a <= 0.01) return;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  polyPath(c, polys);
  c.fillStyle = 'rgba(255,226,90,' + (a * 0.35) + ')'; c.fill();
  c.strokeStyle = 'rgba(255,170,20,' + (a * 0.55) + ')'; c.lineWidth = lw * 3.2; c.stroke();
  c.strokeStyle = 'rgba(255,214,60,' + a + ')'; c.lineWidth = lw * 1.6; c.stroke();
  c.strokeStyle = 'rgba(255,255,235,' + a + ')'; c.lineWidth = lw * 0.6; c.stroke();
  c.restore();
}
// バヨネットの軸（凸側）
function drawBayKey(c, cx, cy, poly, ang) {
  c.save(); c.translate(cx, cy); c.rotate(ang);
  polyPath(c, [poly]); c.fillStyle = RG(c, 'hub', 0, 0, 1, 16, -4, -4); c.fill();
  c.lineWidth = 1.3; c.strokeStyle = '#4b535c'; c.stroke();
  circ(c, 0, 0, 4); c.fillStyle = '#e0442f'; c.fill();
  c.restore();
}

// 部品定義に接合部をつける（plug をその部品の材質で描く）
function withJoint(part, joint) {
  part.joint = joint;
  const body = part.draw;
  part.draw = (c, st) => {
    for (const s of joint.shapes) if (!s.bay) drawPlug(c, s.plug, joint.mat);
    body(c, st);
  };
  // 中心と、火花を飛ばす点
  const pts = [];
  for (const s of joint.shapes) {
    for (const p of s.sock) for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5));
      for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
  }
  joint.pts = pts;
  joint.cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  joint.cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return part;
}
// バヨネット形状（穴＝軸と同じ形）をワールド位置に置いたもの
function bayAt(cx, cy, n) {
  const poly = JS.bay(n, 8, 16, n === 3 ? 0.34 : 0.26);
  return { poly, at: [poly.map(([x, y]) => [cx + x, cy + y])] };
}
