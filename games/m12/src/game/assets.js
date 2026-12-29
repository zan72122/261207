// unpack the baked models embedded in the page
import * as THREE from 'three';
import { inflateSync } from 'fflate';
export const GEO = {}; // name -> {group: BufferGeometry}
export function loadModels() {
  const el = document.getElementById('models'), s = atob(el.textContent.trim()), z = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) z[i] = s.charCodeAt(i); el.remove();
  const raw = inflateSync(z), hl = raw[0] | raw[1] << 8 | raw[2] << 16 | raw[3] << 24, head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + hl))), b0 = Math.ceil((4 + hl) / 4) * 4, buf = raw.buffer, off = raw.byteOffset + b0;
  for (const h of head) {
    const n = h.v, o = h.o, P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), M = new Uint8Array(n * 4); let k = 0;
    for (let c = 0; c < 3; c++) { const a = new Uint16Array(buf, off + o[k++], n), lo = h.lo[c], d = (h.hi[c] - lo) / 65535; for (let i = 0; i < n; i++) P[i * 3 + c] = lo + a[i] * d; }
    for (let c = 0; c < 3; c++) { const a = new Int8Array(buf, off + o[k++], n); for (let i = 0; i < n; i++) N[i * 4 + c] = a[i]; }
    for (let c = 0; c < 4; c++) { const a = new Uint8Array(buf, off + o[k++], n); for (let i = 0; i < n; i++) C[i * 4 + c] = a[i]; }
    for (let c = 0; c < 4; c++) { const a = new Uint8Array(buf, off + o[k++], n); for (let i = 0; i < n; i++) M[i * 4 + c] = a[i]; }
    const d = h.s ? new Int16Array(buf, off + o[k], h.i) : new Int32Array(buf, off + o[k], h.i), I = n < 65536 ? new Uint16Array(h.i) : new Uint32Array(h.i); let v = 0; for (let i = 0; i < h.i; i++) I[i] = v += d[i];
    const pa = new THREE.BufferAttribute(P, 3), na = new THREE.BufferAttribute(N, 4, true), ca = new THREE.BufferAttribute(C, 4, true), ma = new THREE.BufferAttribute(M, 4, true), out = GEO[h.n] = {};
    for (const [g, s0, c] of h.g) { const q = new THREE.BufferGeometry(); q.setAttribute('position', pa); q.setAttribute('normal', na); q.setAttribute('aCol', ca); q.setAttribute('aMat', ma); q.setIndex(new THREE.BufferAttribute(I.subarray(s0, s0 + c), 1)); q.computeBoundingSphere(); q.computeBoundingBox(); out[g] = q; }
  }
}
