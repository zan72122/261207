import * as THREE from 'three';
import raw from '../baked/shapes.bin';
let H, buf, base; const cache = {};
function open() { if (H) return; buf = raw.buffer; const o = raw.byteOffset, L = new DataView(buf, o).getUint32(0, true); H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, o + 4, L))); base = o + 4 + L; if (base % 4) { const c = raw.slice(4 + L); buf = c.buffer; base = c.byteOffset; } }
const A = (T, [o, n]) => new T(buf, base + o, n);
export function shape(name) {
  open(); if (cache[name]) return cache[name]; const h = H[name]; if (!h) throw new Error('no shape ' + name);
  const g = new THREE.BufferGeometry(), q = A(Uint16Array, h.p), p = new Float32Array(h.nv * 3); for (let i = 0; i < h.nv; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = q[i * 4 + k] * h.s + h.lo[k];
  const uq = A(Int16Array, h.uv), uv = new Float32Array(uq.length); for (let i = 0; i < uv.length; i++) uv[i] = uq[i] / 2048;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, h.n), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aCol', new THREE.BufferAttribute(A(Uint8Array, h.c), 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(A(Uint8Array, h.a), 4, true));
  g.setIndex(new THREE.BufferAttribute(A(h.big ? Uint32Array : Uint16Array, h.ix), 1)); if (h.bi) { g.setAttribute('skinIndex', new THREE.BufferAttribute(A(Uint8Array, h.bi), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(A(Uint8Array, h.bw), 4, true)); }
  g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.h = h; return cache[name] = g;
}
export const meta = n => { open(); return H[n]; };
export function rig(name, mat, dep) {
  const g = shape(name), h = g.userData.h, bones = h.bones.map(([n]) => { const b = new THREE.Bone(); b.name = n; return b; }), B = {};
  h.bones.forEach(([n, p, x, y, z], i) => { const b = bones[i]; if (p >= 0) { const q = h.bones[p]; b.position.set(x - q[2], y - q[3], z - q[4]); bones[p].add(b); } else b.position.set(x, y, z); b.userData.rest = b.position.clone(); B[n] = b; });
  const m = new THREE.SkinnedMesh(g, mat); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = dep; m.boundingSphere = g.boundingSphere.clone(); m.boundingSphere.radius *= 1.5; m.B = B; return m;
}
