// 形を集めて1つの描画にまとめる箱。色・色の番号・揺れやすさを頂点に書く。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
export const xf = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
export function attr(g, color, band = 7, sway = 0) { // color: 文字列 / (x,y,z)=>Color / null=元の色を残す
  const n = g.attributes.position.count, p = g.attributes.position, c = new THREE.Color();
  if (color) { const a = new Float32Array(n * 3); if (typeof color === 'string') c.set(color); for (let i = 0; i < n; i++) { const k = typeof color === 'function' ? color(p.getX(i), p.getY(i), p.getZ(i)) : c; a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  g.setAttribute('aBand', new THREE.BufferAttribute(new Float32Array(n).fill(band), 1)); const s = new Float32Array(n); for (let i = 0; i < n; i++) s[i] = typeof sway === 'function' ? sway(p.getX(i), p.getY(i), p.getZ(i)) : sway; g.setAttribute('aSway', new THREE.BufferAttribute(s, 1)); return g;
}
export class Kit {
  constructor() { this.l = []; }
  add(g, color, band = 7, m = null, sway = 0) { g = g.clone(); attr(g, color, band, sway); if (m) g.applyMatrix4(m); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'aBand', 'aSway'].includes(k)) g.deleteAttribute(k); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); const I = g.index.array; if (!(I instanceof Uint32Array)) g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); this.l.push(g); return this; }
  box(size, color, band, p, r, rad = .04, seg = 2) { return this.add(new RoundedBoxGeometry(...size, seg, Math.min(rad, ...size.map(v => v / 2.02))), color, band, xf(p, r)); }
  cyl(r0, r1, h, color, band, p, r, seg = 18) { return this.add(new THREE.CylinderGeometry(r1, r0, h, seg, 1), color, band, xf(p, r)); }
  ball(r, color, band, p, s = 1, seg = 16) { return this.add(new THREE.SphereGeometry(r, seg, Math.round(seg * .7)), color, band, xf(p, [0, 0, 0], s)); }
  lathe(pts, color, band, p, seg = 40, r) { return this.add(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(...a)), seg), color, band, xf(p, r)); }
  tube(pts, r, color, band, seg = 40, rs = 8, closed = false) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a)), closed), seg, r, rs, closed), color, band); }
  torus(R, r, color, band, p, rot = [Math.PI / 2, 0, 0], seg = R < .3 ? 14 : 32) { return this.add(new THREE.TorusGeometry(R, r, r < .032 ? 5 : 7, Math.min(seg, R < .2 ? 13 : 32)), color, band, xf(p, rot)); }
  geo() { return mergeGeometries(this.l); }
}
export const col = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
export function inst(g, mat, list, { shadow = true, receive = true, depth } = {}) { // list: [{m, c?, band?, born?}]
  const im = new THREE.InstancedMesh(g, mat, list.length), h = list.some(e => e.c), C = new THREE.Color(1, 1, 1); list.forEach((e, i) => { im.setMatrixAt(i, e.m); if (h) im.setColorAt(i, e.c || C); });
  if (list.some(e => e.band != null)) g.setAttribute('iBand', new THREE.InstancedBufferAttribute(new Float32Array(list.map(e => e.band ?? 7)), 1)); if (list.some(e => e.born != null)) g.setAttribute('iBorn', new THREE.InstancedBufferAttribute(new Float32Array(list.map(e => e.born ?? 1e6)), 1));
  im.castShadow = shadow; im.receiveShadow = receive; im.frustumCulled = false; if (depth) im.customDepthMaterial = depth; return im;
}
