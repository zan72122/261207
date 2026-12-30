import * as THREE from 'three';
let lib = null;
const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; lin[i] = c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
export async function loadBaked(b64) {
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  const len = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), base = 4 + len; lib = {};
  for (const [n, h] of Object.entries(head)) lib[n] = { h, P: new Uint16Array(buf, base + h.P, h.nv * 3), N: new Int8Array(buf, base + h.N, h.nv * 3), C: new Uint8Array(buf, base + h.C, h.nv * 4), I: h.w === 4 ? new Uint32Array(buf, base + h.I, h.ni) : new Uint16Array(buf, base + h.I, h.ni) };
}
// くぼみの陰は黒でなく赤紫に寄せる
const AO = [.42, .30, .40];
export function baked(name, { ao = 1, flip = false, raw = false } = {}) {
  const { h, P, N, C, I } = lib[name], n = h.nv, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), g = new THREE.BufferGeometry(), sx = flip ? -1 : 1;
  for (let i = 0; i < n * 3; i++) { const a = i % 3, s = a ? 1 : sx; pos[i] = s * (h.lo[a] + P[i] / 65535 * (h.hi[a] - h.lo[a])); nor[i] = s * N[i] / 127; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (raw) { const uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { uv[i * 2] = C[i * 4] / 255; uv[i * 2 + 1] = C[i * 4 + 1] / 255; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
  else { const col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = 1 - (1 - C[i * 4 + 3] / 255) * ao; for (let k = 0; k < 3; k++) col[i * 3 + k] = lin[C[i * 4 + k]] * (AO[k] + (1 - AO[k]) * a); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  const idx = I.slice(); if (flip) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
