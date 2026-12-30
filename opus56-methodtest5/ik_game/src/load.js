import * as THREE from 'three';
export async function gunzip(u8) { const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip')); return new Response(s).arrayBuffer(); }
export function parseBin(ab) { const n = new DataView(ab).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), o = { meta: h }, T = { Float32Array, Uint32Array, Uint16Array, Int16Array, Uint8Array, Int8Array }; for (const [k, t, off, len] of h.arrays) o[k] = new T[t](ab, 4 + n + off, len); return o; }
export const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
export async function asset(n) { return parseBin(await gunzip(b64(window.__ASSETS[n]))); }
export function partGeo(bin, name) {
  const g = new THREE.BufferGeometry(), m = bin.meta.parts[name], q = bin[name + '.pos'], b = m.bb, P = new Float32Array(q.length); for (let i = 0; i < q.length; i++) { const c = i % 3; P[i] = b[c] + q[i] / 65535 * (b[c + 3] - b[c]); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(bin[name + '.nrm'], 3, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(bin[name + '.si'], 4, false)); g.setAttribute('skinWeight', new THREE.BufferAttribute(bin[name + '.sw'], 4, true)); g.setAttribute('col', new THREE.BufferAttribute(bin[name + '.col'], 4, true)); if (bin[name + '.flow']) g.setAttribute('aFlow', new THREE.BufferAttribute(bin[name + '.flow'], 3, true)); g.setIndex(new THREE.BufferAttribute(bin[name + '.idx'], 1)); return g;
}
