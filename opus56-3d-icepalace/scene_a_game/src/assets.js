// 資産の読み込み: data/*.js は gzip した .bin を base64 で window.__PACK に入れるだけの小さな台本（file:// でも開ける）
import * as T from 'three';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
const AT = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, f4: Float32Array };
const b64 = s => { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; };
export async function loadPack(id) {
  if (!window.__PACK || !window.__PACK[id]) await new Promise((ok, ng) => { const s = document.createElement('script'); s.src = `data/${id}.js`; s.onload = ok; s.onerror = () => ng(new Error('資産を読めません: ' + id)); document.head.append(s); });
  const u = b64(window.__PACK[id]); window.__PACK[id] = null; let d;
  if (typeof DecompressionStream !== 'undefined') d = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); else d = gunzipSync(u);
  const hl = new DataView(d.buffer, d.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(d.subarray(4, 4 + hl))), base = 4 + hl, pk = { h, has: n => n in h };
  pk.arr = n => { const e = h[n]; if (!e) throw new Error('asset ' + n); const C = AT[e.t], N = e.n * e.c, sz = C.BYTES_PER_ELEMENT, src = d.subarray(base + e.o, base + e.o + e.l); if (e.f !== 'dz') return new C(src.slice().buffer);
    const out = new C(N), c = e.c; for (let i = 0; i < N; i++) { let z = src[i]; if (sz > 1) z |= src[i + N] << 8; if (sz > 2) z = (z | src[i + 2 * N] << 16 | src[i + 3 * N] << 24) >>> 0; const v = (z >>> 1) ^ -(z & 1); out[i] = i < c ? v : (out[i - c] + v); } return out; };
  pk.f32 = n => { const e = h[n], a = pk.arr(n), o = new Float32Array(a.length); if (e.lo) { for (let i = 0; i < a.length; i++) { const k = i % e.c; o[i] = e.lo[k] + a[i] / e.q * e.ex[k]; } } else if (e.q) for (let i = 0; i < a.length; i++) o[i] = a[i] / e.q; else o.set(a); return o; };
  pk.geo = (n, extra = {}) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pk.f32(n + '.p'), 3)); if (h[n + '.n']) g.setAttribute('normal', new T.BufferAttribute(pk.arr(n + '.n'), 3, true));
    for (const k in extra) { const e = h[n + '.' + k]; if (e) g.setAttribute(extra[k], new T.BufferAttribute(pk.f32(n + '.' + k), e.c)); } const ix = pk.arr(n + '.i'); g.setIndex(new T.BufferAttribute(g.attributes.position.count < 65536 ? new Uint16Array(ix) : ix, 1)); return g; };
  return pk;
}
