import * as THREE from 'three';
import { gunzipSync } from 'fflate';
const T = { float32: Float32Array, uint8: Uint8Array, int8: Int8Array, uint16: Uint16Array, int16: Int16Array, uint32: Uint32Array };
/** ArrayBuffer -> { meta, get(name) -> {geometry, extra}, names } */
export function parsePack(buf) {
  const dv = new DataView(buf), jl = dv.getUint32(4, true);
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, jl))), base = 8 + jl, map = new Map();
  for (const m of j.meshes) {
    const g = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(m.attrs)) g.setAttribute(k, new THREE.BufferAttribute(new T[a.t](buf, base + a.o, a.n * a.c), a.n, !!a.norm));
    if (m.index) g.setIndex(new THREE.BufferAttribute(new T[m.index.t](buf, base + m.index.o, m.index.c), 1));
    map.set(m.name, { geometry: g, extra: m.extra });
  }
  return { meta: j.meta, names: [...map.keys()], get: n => { const r = map.get(n); if (!r) throw new Error('no mesh ' + n); return r; }, has: n => map.has(n) };
}
// The published page ships x.bin.gz (tools/build.mjs --release writes them and defines P08_GZ); development reads x.bin.
export const binUrl = url => (typeof P08_GZ !== 'undefined' && P08_GZ ? url + '.gz' : url);
export const fetchBin = async url => { const r = await fetch(binUrl(url)); if (!r.ok) throw new Error(url + ' ' + r.status); const b = new Uint8Array(await r.arrayBuffer()); return b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b).buffer : b.buffer; };
export const loadPack = async url => parsePack(await fetchBin(url));
