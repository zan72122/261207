// 外見3種の定義。髪・ドレス・靴の「形と色のデータ」だけ。動作の名前や速さは一切出てこない。
import * as THREE from 'three';
import { smooth, lerp, clamp } from '../core/m.js';
import { C } from './body.js';
const { sin, cos, PI, abs, pow, exp } = Math, TAU = PI * 2;
const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))).join(',')})`; };
const tex = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const vgrad = (x, w, h, stops) => { const g = x.createLinearGradient(0, 0, 0, h); for (const [a, c] of stops) g.addColorStop(a, c); x.fillStyle = g; x.fillRect(0, 0, w, h); };
const petalFlower = (x, cx, cy, r, c1, c2, rot = 0, n = 5) => { for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; x.fillStyle = c1; x.beginPath(); x.ellipse(cx + cos(a) * r * .55, cy + sin(a) * r * .55, r * .52, r * .4, a, 0, 7); x.fill(); } x.fillStyle = c2; x.beginPath(); x.arc(cx, cy, r * .28, 0, 7); x.fill(); };
// すかし編みの縁：半円の連なりと小穴（透明）
const lace = (x, w, y, h, n, c, hole = true) => { const s = w / n; x.fillStyle = c; x.fillRect(0, y - 2, w, h * .5); for (let i = 0; i < n; i++) { x.beginPath(); x.arc((i + .5) * s, y + h * .48, s * .5, 0, 7); x.fill(); } if (hole) { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { x.beginPath(); x.arc((i + .5) * s, y + h * .56, s * .17, 0, 7); x.fill(); x.beginPath(); x.arc(i * s, y + h * .2, s * .1, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; } };
const cornerTiers = (T, amp, n) => (th, v) => { let k = 0; while (k < T.length - 1 && v >= T[k + 1]) k++; const a = T[k], b = T[k + 1] ?? 1, u = (v - a) / (b - a || 1), e = pow(clamp(u), 1.5); return amp * e * (1 + .55 * sin(th * n + k * 1.7)) + .004 * sin(th * n * .5 + k) * e - .004; };

// 房の定義を作る。az: 頭のまわりの角度、頭の座標
const chain = (a, dirs, w, t, o) => ({ nodes: dirs.reduce((L, d) => [...L, L.at(-1).map((v, i) => v + d[i])], [a]), w, t, ...o });

export const OUTFITS = [
  { // ばら：長いウェーブの髪、三段フリルの大きなドレス、バレエ靴
    id: 'A', hair: 'A', shoe: 'A', accent: '#ff6d95',
    locks: () => [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k, i) => { const az = (180 + k * 21) * PI / 180, x = sin(az), z = cos(az), e = abs(k) / 4, L = .084 - e * .012; return chain([x * .272, .175 - e * .01, z * .236 - .012], [0, 1, 2, 3, 4, 5].map(j => [x * (.006 - j * .004) + sin(k * 1.3) * .003, -L, z * (.004 - j * .004)]), [.05, .066, .07, .07, .064, .05, .012], [.036, .05, .052, .05, .044, .034, .008], { wave: .021, freq: 1.45, phase: k * .9, soft: 8.5 + (i % 3) * .8, shade: k % 2 ? .12 : 0 }); }),
    skirt: { len: () => .435, hem: th => .425 + .012 * cos(th * 2), profile: u => [pow(sin(u * PI / 2), .78) * .92 + .08 * u, 1 - pow(cos(u * PI / 2), 1.15) * (1 - .12 * u)], ruffle: cornerTiers([0, .34, .67], .034, 15), follow: .28, hemW: 14, hemZ: .4, puff: .075, flutter: .8, rows: 36, cols: 120 },
    skirtTex: () => tex(1024, 512, (x, w, h) => {
      const T = [0, .34, .67, 1]; for (let k = 0; k < 3; k++) { const a = T[k] * h, b = T[k + 1] * h; const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, ['#d63a6c', '#e4527f', '#ef6c94'][k]); g.addColorStop(.35, ['#f2648f', '#f97fa3', '#ff98b5'][k]); g.addColorStop(1, ['#ff8fb0', '#ffa9c1', '#ffc3d3'][k]); x.fillStyle = g; x.fillRect(0, a, w, b - a); x.fillStyle = '#fff3f0'; const y = b - 24, n = 60, s = w / n; for (let i = 0; i < n; i++) { x.beginPath(); x.arc((i + .5) * s, y + 9, s * .5, 0, 7); x.fill(); } x.fillRect(0, y + 8, w, 20); x.fillStyle = '#ffb2c6'; for (let i = 0; i < n; i++) { x.beginPath(); x.arc((i + .5) * s, y + 12, 2.6, 0, 7); x.fill(); } }
      for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) petalFlower(x, (i + .5 + k * .5) % 12 * w / 12, (T[k] + .17) * h, 13, 'rgba(255,240,238,.9)', '#ffd27a', i);
    }),
    inner: '#ffe9ec', sheen: '#ffd9e6', glitter: .5,
    bodice: { neck: th => .243 + .018 * abs(sin(th)) - .016 * exp(-pow(sin(th / 2) * 7, 2)) + .012 * exp(-pow((abs(((th + PI) % TAU) - PI) - .5) * 4, 2)), color: (u, v) => C('#f2648f').lerp(C('#ff9dba'), smooth(.1, 1, v)).lerp(C('#fff0f2'), smooth(.42, .1, abs(((u + .5) % 1) - .5) * 9) * .85), trim: '#fff6f1', belt: '#d83f70', gem: '#ffd27a' },
    sleeve: { r: .086, len: .1, pleats: 11, color: (v, p) => C('#ff86a9').lerp(C('#ffd0dd'), .35 + .3 * p).lerp(C('#fff3f1'), smooth(.86, .97, v)) }, sleeveTrim: '#fff6f1',
    arm: t => C('#ffe3d2'), leg: t => C('#fff4ef'), bow: { mesh: 'bowP', at: [0, .055, -.098], scale: 1.15 }, tiara: true,
  },
  { // そら：高いツインテール、花びらの短いドレス、厚底ブーツ
    id: 'B', hair: 'B', shoe: 'B', accent: '#4fb2ea',
    locks: () => [-1, 1].flatMap(s => [0, 1, 2].map(k => { const a = [s * .3, .418, -.03]; const o = [[.075, .02, -.01], [.062, -.055, -.012], [.03, -.092, -.006], [.004, -.1, .0], [-.014, -.098, .004], [-.02, -.09, .006]], sp = [0, .024, -.024][k], zz = [0, .04, -.042][k]; return chain(a, o.map((d, i) => [s * (d[0] + (i > 1 ? sp * .5 : sp * .4)), d[1] * (k ? .94 : 1.05), d[2] + zz * (i < 3 ? .5 : -.12)]), [.034, .064, .078, .078, .068, .05, .01], [.034, .062, .074, .074, .062, .044, .008], { wave: .03, freq: 1.25, phase: k * 2 + (s > 0 ? 0 : PI), soft: 9.5 + k, hang: .7, shade: k ? .1 : 0 }); })),
    skirt: { len: th => .3 + .018 * cos(th * 8), hem: th => .345 + .02 * cos(th * 8), profile: u => [pow(sin(u * PI / 2), .9), pow(u, 1.25) * .92 + .08 * u], ruffle: (th, v) => .022 * pow(v, 1.3) * cos(th * 8) + .006 * sin(th * 24) * v, follow: .72, hemW: 17, hemZ: .36, puff: .05, flutter: 1.15, rows: 24, cols: 112, innerLen: 1.08 },
    skirtTex: () => tex(1024, 512, (x, w, h) => {
      vgrad(x, w, h, [[0, '#2d8fd6'], [.3, '#57b9f0'], [.72, '#9adcfb'], [1, '#d9f4ff']]); const n = 8, s = w / n;
      for (let i = 0; i < n; i++) { const cx = i * s; x.save(); x.translate(cx, 0); for (const X of [0, w]) { x.save(); x.translate(X, 0); const g = x.createLinearGradient(0, 60, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.55)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 40); x.bezierCurveTo(s * .55, h * .5, s * .48, h * .85, s * .2, h); x.lineTo(-s * .2, h); x.bezierCurveTo(-s * .48, h * .85, -s * .55, h * .5, 0, 40); x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; for (const k of [-.16, 0, .16]) { x.beginPath(); x.moveTo(k * s * .3, 90); x.quadraticCurveTo(k * s * 1.4, h * .55, k * s * 1.3, h * .9); x.stroke(); } x.restore(); } x.restore(); }
      for (let i = 0; i < 90; i++) { const X = (i * 97.3) % w, Y = 60 + (i * 53.7) % (h - 130); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(X, Y, 1.6 + (i % 3) * 1.1, 0, 7); x.fill(); } x.fillStyle = '#fffaf3'; x.fillRect(0, h - 15, w, 15); x.fillStyle = '#ffd98a'; x.fillRect(0, h - 22, w, 5);
    }),
    inner: '#ffffff', sheen: '#d8f3ff', glitter: .45,
    bodice: { neck: th => .285 + .012 * cos(th * 2), color: (u, v) => C('#3f9fdf').lerp(C('#8fd4f8'), smooth(.0, 1, v)), trim: '#fffaf3', belt: '#ffd98a', gem: '#ff8fb0' },
    sleeve: { r: .07, len: .062, pleats: 9, flat: 1, color: (v, p) => C('#7ccbf5').lerp(C('#e2f7ff'), .4 + .35 * p) }, sleeveTrim: '#fffaf3',
    arm: t => C('#ffe3d2'), leg: t => t > .5 ? C('#ffffff').lerp(C('#8fd0f2'), smooth(.4, .6, .5 + .5 * sin(t * 74))) : C('#ffe3d2'), sock: true, bows: 'bow',
  },
  { // すみれ：編み込みの冠とおだんご、前が短く後ろが長いドレス、かかとの高いガラスの靴、長い手袋
    id: 'C', hair: 'C', shoe: 'C', accent: '#9a79e6',
    locks: () => [-1, 1].flatMap(s => [0, 1].map(k => chain([s * (.262 - k * .03), .118 - k * .02, .05 - k * .09], [0, 1, 2, 3, 4, 5].map(j => [s * (.012 - j * .002), -.05 + k * .006, .004 - k * .006]), [.024, .03, .032, .03, .026, .02, .005], [.022, .027, .028, .027, .023, .017, .004], { wave: .02, freq: 1.8, phase: k * 2 + (s > 0 ? 0 : PI), soft: 13 }))),
    skirt: { len: th => .36 + .13 * smooth(-.2, -1, cos(th)) - .03 * smooth(.3, 1, cos(th)), hem: th => .3 + .12 * smooth(.0, -1, cos(th)) + .02 * abs(sin(th)), profile: u => [pow(sin(u * PI / 2), 1.05) * .86 + .14 * u * u, pow(u, 1.12)], ruffle: (th, v) => .014 * pow(v, 1.4) * sin(th * 14) + .008 * pow(v, 4) * sin(th * 28 + 1), follow: .62, hemW: 11, hemZ: .36, puff: .04, flutter: 1, rows: 28, cols: 128, innerLen: .92 },
    skirtTex: () => tex(1024, 512, (x, w, h) => {
      vgrad(x, w, h, [[0, '#5b3fae'], [.25, '#7d5fd0'], [.6, '#a98cee'], [.88, '#d9c4ff'], [1, '#fbeaff']]); for (let i = 0; i < 14; i++) { const X = (i + .5) * w / 14, g = x.createLinearGradient(X - 30, 0, X + 30, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,240,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X - 30, 0, 60, h); }
      for (let i = 0; i < 10; i++) { const X = i * w / 10 + 30; x.strokeStyle = 'rgba(255,246,255,.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X, h - 40); x.bezierCurveTo(X + 34, h - 100, X - 24, h - 150, X + 14, h - 210); x.stroke(); for (const [dx, dy, r] of [[6, -70, 13], [-6, -120, 11], [6, -168, 9], [14, -214, 7]]) petalFlower(x, X + dx, h + dy, r, 'rgba(255,248,255,.95)', '#ffe08a', i + dy); }
      x.fillStyle = '#ffffff'; for (let i = 0; i < 48; i++) { x.beginPath(); x.arc((i + .5) * w / 48, h - 12, 9, 0, 7); x.fill(); }
    }),
    inner: '#efe3ff', sheen: '#f2e2ff', glitter: .8,
    bodice: { neck: th => .235 + .03 * abs(sin(th)) + .022 * exp(-pow((abs(((th + PI) % TAU) - PI) - .42) * 4.5, 2)), color: (u, v) => C('#6848bd').lerp(C('#b79bf3'), smooth(.0, 1, v)), trim: '#fff0ff', belt: '#ffe08a', gem: '#9ff0ff' },
    sleeve: null, straps: '#e6d6ff', arm: t => t > .36 ? C('#cbb6fa').lerp(C('#efe4ff'), smooth(.36, .42, t) * (1 - smooth(.42, .47, t)) + .25 * smooth(.6, 1, t)) : C('#ffe3d2'), glove: '#cbb6fa', leg: t => C('#fff1f4'), crown: true, bow: { mesh: 'bloomV', at: [.062, .07, .07], scale: .75, ry: .7 },
  },
];
