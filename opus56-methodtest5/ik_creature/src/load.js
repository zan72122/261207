import * as THREE from 'three';
export async function gunzip(u8) { const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip')); return new Response(s).arrayBuffer(); }
export function parseBin(ab) { const n = new DataView(ab).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), o = { meta: h }, T = { Float32Array, Uint32Array, Uint16Array, Int16Array, Uint8Array, Int8Array }; for (const [k, t, off, len] of h.arrays) o[k] = new T[t](ab, 4 + n + off, len); return o; }
export const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
// 量子化した部品 → BufferGeometry
export function partGeo(bin, name) {
  const g = new THREE.BufferGeometry(), m = bin.meta.parts[name], q = bin[name + '.pos'], b = m.bb, P = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) { const c = i % 3; P[i] = b[c] + q[i] / 65535 * (b[c + 3] - b[c]); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(bin[name + '.nrm'], 3, true));
  const opt = (k, a, n, norm) => { const v = bin[name + '.' + k]; if (v) g.setAttribute(a, new THREE.BufferAttribute(v, n, norm)); };
  opt('flow', 'aFlow', 3, true); opt('si', 'skinIndex', 4, false); opt('sw', 'skinWeight', 4, true); opt('uv', 'uv', 2, true); opt('col', 'color', 3, true);
  const t = bin[name + '.tag']; if (t) { const n = t.length / 8, A = new Uint8Array(n * 4), B = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) { A[i * 4 + c] = t[i * 8 + c]; B[i * 4 + c] = t[i * 8 + 4 + c]; } g.setAttribute('tagA', new THREE.BufferAttribute(A, 4, true)); g.setAttribute('tagB', new THREE.BufferAttribute(B, 4, true)); }
  g.setIndex(new THREE.BufferAttribute(bin[name + '.idx'], 1)); return g;
}
