// kit.js — small tools shared by the ideas (a02…a16)
import * as THREE from 'three';
import { consts } from './glsl.js';
import { oklch } from './color.js';
export const V3 = THREE.Vector3, C = (l, c, h) => consts.v3(oklch(l, c, h)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), TAU = Math.PI * 2;
export const PENTA = [0, 2, 4, 7, 9]; export const note = k => 523.25 * 2 ** ((PENTA[((k % 5) + 5) % 5] + 12 * Math.floor(k / 5)) / 12); // the one scale every sound of the game is taken from
export const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
export class Build { // solid little shapes gathered into one geometry; every vertex carries `kind` (up to 4 numbers)
  constructor(size = 2) { this.P = []; this.K = []; this.size = size; }
  tri(a, b, c, k) { this.P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) this.K.push(...(typeof k === 'function' ? k([a, b, c][i]) : k)); return this; }
  lens(o, t, k, f = p => p, mid) { const n = o.length, c = mid || [o.reduce((s, p) => s + p[0], 0) / n, o.reduce((s, p) => s + p[1], 0) / n]; for (let i = 0; i < n; i++) { const a = o[i], b = o[(i + 1) % n]; this.tri(f([c[0], c[1], t]), f([a[0], a[1], 0]), f([b[0], b[1], 0]), k); this.tri(f([c[0], c[1], -t]), f([b[0], b[1], 0]), f([a[0], a[1], 0]), k); } return this; } // an outline that swells to thickness 2t in the middle
  geo(g, k, f = p => p) { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, q = i => f([p.getX(i), p.getY(i), p.getZ(i)]); for (let i = 0; i < p.count; i += 3) this.tri(q(i), q(i + 1), q(i + 2), k); return this; }
  done(round = true) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.computeVertexNormals(); if (round) { const N = g.attributes.normal, M = new Map(), P = this.P, key = i => P[i * 3].toFixed(4) + P[i * 3 + 1].toFixed(4) + P[i * 3 + 2].toFixed(4) + '|' + Math.round(this.K[i * this.size]); for (let i = 0; i < N.count; i++) { const k = key(i), m = M.get(k) || [0, 0, 0]; m[0] += N.getX(i); m[1] += N.getY(i); m[2] += N.getZ(i); M.set(k, m); } for (let i = 0; i < N.count; i++) { const m = M.get(key(i)), l = Math.hypot(...m) || 1; N.setXYZ(i, m[0] / l, m[1] / l, m[2] / l); } } /* pillows, not paper: normals flow over the edges */ g.setAttribute('kind', new THREE.Float32BufferAttribute(this.K, this.size)); return g; }
}
export const ball = (n = 1) => new THREE.IcosahedronGeometry(1, n), sm = (g) => { const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = p.getX(i) / l; a[i * 3 + 1] = p.getY(i) / l; a[i * 3 + 2] = p.getZ(i) / l; } g.setAttribute('normal', new THREE.BufferAttribute(a, 3)); return g; };
