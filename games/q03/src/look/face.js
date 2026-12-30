// 目と口の絵。まばたき・よろこびの「合図」は動作側から受け取り、どう描くかだけをここで決める。
import * as THREE from 'three';
import { baked } from '../core/baked.js';
import { S, J } from '../motion/rig.js';
import { rigid } from './body.js';
import { patch } from '../core/patch.js';
const LASH = '#4a2733', F = 512;
function eye(x, kind) { // 本人の左目（画面右側）。外側が +x
  x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
  const lash = (pts, w) => { x.strokeStyle = LASH; x.fillStyle = LASH; x.beginPath(); x.moveTo(...pts[0]); x.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); x.lineWidth = w; x.stroke(); };
  const hairs = (list) => { x.strokeStyle = LASH; for (const [a, b, c, d, w] of list) { x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + 6, b - 4, c, d); x.stroke(); } };
  // まゆ
  x.strokeStyle = 'rgba(122,70,58,.62)'; x.lineWidth = 15; x.beginPath(); const by = kind === 'joy' ? 42 : 58; x.moveTo(140, by + 22); x.quadraticCurveTo(262, by - 28, 382, by + 20); x.stroke();
  if (kind === 'open' || kind === 'half') {
    const cx = 252, cy = 306, rx = 116, ry = 150, top = kind === 'half' ? 268 : 150;
    x.save(); x.beginPath(); x.rect(0, top, F, F); x.clip(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.clip();
    let g = x.createLinearGradient(0, 160, 0, 460); g.addColorStop(0, '#d9cbe8'); g.addColorStop(.28, '#fffaf8'); g.addColorStop(1, '#fff6f3'); x.fillStyle = g; x.fillRect(0, 0, F, F);
    const ix = 250, iy = 312, a = 92, b = 128; g = x.createLinearGradient(0, iy - b, 0, iy + b); g.addColorStop(0, '#2f1d52'); g.addColorStop(.3, '#513a9a'); g.addColorStop(.58, '#5a7ee0'); g.addColorStop(.82, '#6fd3e6'); g.addColorStop(1, '#c6f7e8'); x.fillStyle = g; x.beginPath(); x.ellipse(ix, iy, a, b, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(38,22,72,.85)'; x.lineWidth = 11; x.beginPath(); x.ellipse(ix, iy, a - 4, b - 4, 0, 0, 7); x.stroke();
    // 虹彩の放射線
    x.save(); x.beginPath(); x.ellipse(ix, iy, a - 8, b - 8, 0, 0, 7); x.clip(); for (let i = 0; i < 44; i++) { const t = i / 44 * Math.PI * 2, r0 = .52 + .1 * Math.sin(i * 7.3); x.strokeStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(40,24,100,.16)'; x.lineWidth = 4; x.beginPath(); x.moveTo(ix + Math.cos(t) * a * r0, iy + Math.sin(t) * b * r0); x.lineTo(ix + Math.cos(t) * a * .93, iy + Math.sin(t) * b * .93); x.stroke(); }
    // 下側に小さな虹
    ['#ff9ac0', '#ffd98a', '#c8f7c0', '#a8ecff'].forEach((c, i) => { x.strokeStyle = c; x.globalAlpha = .6; x.lineWidth = 8; x.beginPath(); x.ellipse(ix, iy + 14, a * (.78 - i * .09), b * (.76 - i * .075), 0, .5, Math.PI - .5); x.stroke(); }); x.globalAlpha = 1; x.restore();
    g = x.createRadialGradient(ix, iy - 6, 6, ix, iy - 6, 60); g.addColorStop(0, '#1b1036'); g.addColorStop(.75, '#22153f'); g.addColorStop(1, 'rgba(34,21,63,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(ix, iy - 6, 42, 62, 0, 0, 7); x.fill();
    // まぶたの影
    g = x.createLinearGradient(0, top - 6, 0, top + 74); g.addColorStop(0, 'rgba(58,26,78,.55)'); g.addColorStop(1, 'rgba(58,26,78,0)'); x.fillStyle = g; x.fillRect(0, top - 6, F, 84);
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ix - 34, iy - 56, 34, 42, -.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(ix + 40, iy + 46, 16, 20, 0, 0, 7); x.fill(); x.globalAlpha = .8; x.beginPath(); x.ellipse(ix - 44, iy + 62, 8, 10, 0, 0, 7); x.fill(); x.globalAlpha = 1; x.restore();
    if (kind === 'open') { x.fillStyle = LASH; x.beginPath(); x.moveTo(122, 262); x.bezierCurveTo(140, 128, 330, 96, 392, 226); x.bezierCurveTo(420, 214, 440, 196, 452, 172); x.bezierCurveTo(452, 232, 424, 262, 384, 274); x.bezierCurveTo(338, 158, 172, 160, 136, 268); x.closePath(); x.fill(); hairs([[368, 188, 418, 132, 13], [330, 160, 364, 104, 11]]); x.strokeStyle = 'rgba(190,120,110,.5)'; x.lineWidth = 6; x.beginPath(); x.moveTo(168, 142); x.quadraticCurveTo(262, 74, 352, 122); x.stroke(); }
    else { x.fillStyle = LASH; x.beginPath(); x.moveTo(118, 286); x.bezierCurveTo(170, 242, 330, 236, 392, 282); x.quadraticCurveTo(430, 280, 454, 258); x.quadraticCurveTo(436, 316, 384, 316); x.bezierCurveTo(330, 270, 180, 270, 126, 304); x.closePath(); x.fill(); }
    x.strokeStyle = 'rgba(96,48,58,.6)'; x.lineWidth = 7; x.beginPath(); x.moveTo(176, 428); x.quadraticCurveTo(262, 474, 344, 420); x.stroke();
  } else if (kind === 'shut') { lash([[116, 322], [170, 396], [326, 396], [392, 318]], 24); hairs([[380, 332, 444, 330, 13], [350, 362, 412, 384, 11]]); }
  else { lash([[112, 372], [150, 236], [348, 226], [398, 362]], 27); hairs([[388, 330, 448, 312, 13], [368, 292, 424, 258, 11]]); }
  x.restore();
}
function mouth(x, kind) {
  x.save(); x.lineCap = 'round'; x.strokeStyle = '#a34150'; const c = 256;
  if (kind === 'smile') { x.lineWidth = 19; x.beginPath(); x.moveTo(150, 206); x.quadraticCurveTo(c, 306, 362, 206); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 9; x.beginPath(); x.moveTo(222, 298); x.quadraticCurveTo(c, 308, 290, 298); x.stroke(); }
  else {
    const [w, h, y] = { soft: [88, 96, 206], big: [136, 196, 168], wow: [74, 150, 176] }[kind]; x.beginPath();
    if (kind === 'wow') x.ellipse(c, y + h * .55, w, h * .62, 0, 0, 7); else { x.moveTo(c - w, y); x.quadraticCurveTo(c, y + 26, c + w, y); x.bezierCurveTo(c + w * .96, y + h * 1.12, c - w * .96, y + h * 1.12, c - w, y); } x.closePath();
    const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#8e2440'); g.addColorStop(1, '#c4425a'); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.fillStyle = '#ff8f9c'; x.beginPath(); x.ellipse(c, y + h * .98, w * .78, h * .42, 0, 0, 7); x.fill(); x.fillStyle = '#fffaf5'; if (kind !== 'wow') { x.beginPath(); x.roundRect(c - w * .7, y - 6, w * 1.4, kind === 'big' ? 40 : 26, 14); x.fill(); } x.restore(); x.lineWidth = 13; x.stroke();
  } x.restore();
}
let atlas; export function faceAtlas() {
  if (atlas) return atlas; const c = document.createElement('canvas'); c.width = F * 4; c.height = F * 2; const x = c.getContext('2d');
  ['open', 'half', 'shut', 'joy'].forEach((k, i) => { x.save(); x.translate(i * F, 0); x.beginPath(); x.rect(2, 2, F - 4, F - 4); x.clip(); eye(x, k); x.restore(); }); ['smile', 'soft', 'big', 'wow'].forEach((k, i) => { x.save(); x.translate(i * F, F); x.beginPath(); x.rect(2, 2, F - 4, F - 4); x.clip(); mouth(x, k); x.restore(); });
  atlas = new THREE.CanvasTexture(c); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 4; return atlas;
}
export class Face {
  constructor() {
    this.u = { uEye: { value: 0 }, uMouth: { value: 0 } }; const parts = [];
    for (const [n, flip, kind] of [['eyeL', false, 0], ['eyeL', true, 0], ['mouth', false, 1]]) { const g = baked(n, { raw: true, flip }), uv = g.attributes.uv, k = new Float32Array(uv.count).fill(kind), r = rigid(g, J.head); r.setAttribute('uv', uv); r.setAttribute('aKind', new THREE.BufferAttribute(k, 1)); parts.push(r); }
    // 3枚を1つへ
    const g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight', 'aKind']) { const A = parts.map(p => p.attributes[n]), T = A[0].array.constructor, out = new T(A.reduce((s, a) => s + a.array.length, 0)); let o = 0; for (const a of A) { out.set(a.array, o); o += a.array.length; } g.setAttribute(n, new THREE.BufferAttribute(out, A[0].itemSize)); } const idx = []; let b = 0; for (const p of parts) { for (const i of p.index.array) idx.push(i + b); b += p.attributes.position.count; } g.setIndex(idx);
    const m = new THREE.MeshStandardMaterial({ map: faceAtlas(), transparent: true, depthWrite: false, roughness: .28, polygonOffset: true, polygonOffsetFactor: -2, envMapIntensity: .5 });
    patch(m, 'face', { uniforms: this.u, vHead: 'attribute float aKind; uniform float uEye,uMouth;', vMain: 'vMapUv = (uv*.996+.002 + vec2(aKind<.5?uEye:uMouth, aKind<.5?1.:0.)) / vec2(4.,2.);', fEmis: 'totalEmissiveRadiance += diffuseColor.rgb*.16;' });
    this.geometry = g; this.material = m; this.happy = 0;
  }
  update(P, dt) {
    const s = P.s, b = s[S.blink], joy = s[S.joy], mo = s[S.mouth]; this.happy = joy > .97 ? this.happy + dt : 0; const j = this.happy > .35 && (this.happy % 3.2) < 1.5; this.u.uEye.value = j ? 3 : b > .75 ? 2 : b > .3 ? 1 : 0; this.u.uMouth.value = mo > .62 ? 2 : mo > .3 ? 1 : 0;
  }
}
