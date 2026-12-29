// 計算済みの形（assets/shapes.js）と雲の絵（assets/clouds.js）の読み出し口。
// ファイルが読めない時は、その場で計算した形をそのまま使う（時間は少しかかるが同じように遊べる）。
import * as THREE from 'three';
const S = globalThis.N01 ||= {};
export const clouds = () => S.clouds || null;

// 形のデータは圧縮して文字にしてある。古い Safari などでほどけない時は、その場で計算する方に切りかわる。
let bytes = null;
export async function ready() {
  const h = S.shapes; if (!h) return; try { const t = atob(h.data), z = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) z[i] = t.charCodeAt(i); h.data = null; bytes = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); } catch { S.shapes = null; }
}
// 差分（ジグザグ）を下位・上位・最上位の面に分けて置く。w = 面の数
function read(s, o, n, k, w) {
  const N = n * k, out = new Uint32Array(N); for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < n; i++) { const j = o + c * n + i; let d = s[j]; if (w > 1) d |= s[j + N] << 8; if (w > 2) d |= s[j + 2 * N] << 16; v += d & 1 ? -((d + 1) >> 1) : d >> 1; out[i * k + c] = v; } } return out;
}
function write(v, n, k, w) {
  const N = n * k, out = new Uint8Array(N * w); for (let c = 0; c < k; c++) { let p = 0; for (let i = 0; i < n; i++) { const x = v[i * k + c], d = x - p, z = d < 0 ? -d * 2 - 1 : d * 2, j = c * n + i; p = x; out[j] = z & 255; if (w > 1) out[j + N] = z >> 8 & 255; if (w > 2) out[j + 2 * N] = z >> 16 & 255; } } return out;
}
// 名前ごとの細かさ：段数と、暗い所を細かくする曲げ（色）
const FINE = { position: [6000, 2], aPart: [4000, 2], normal: [255, 2], color: [255, 2, 1], aMat: [127, 1], skinWeight: [127, 1], skinIndex: [0, 1] };
function unpack(h) {
  const g = new THREE.BufferGeometry(), s = bytes; for (const [name, k, o, w, m, lo, sc] of h.a) {
    const q = read(s, o, h.n, k, w); if (!m) { g.setAttribute(name, new THREE.BufferAttribute(new Uint8Array(q), k)); continue; }
    const f = new Float32Array(q.length), pw = FINE[name][2]; for (let i = 0; i < f.length; i++) { const t = q[i] / m; f[i] = lo[i % k] + (pw ? t * t : t) * sc[i % k]; } g.setAttribute(name, new THREE.BufferAttribute(f, k));
  }
  const ix = read(s, h.i[0], h.i[1], 1, h.i[2]); g.setIndex(new THREE.BufferAttribute(h.n < 65536 ? new Uint16Array(ix) : ix, 1)); return g;
}
// 書き出しの時だけ __bake に集める
export function baked(key, make) {
  const h = bytes && S.shapes?.list[key]; if (h) return unpack(h); const g = make(); if (globalThis.__bake) globalThis.__bake[key] = g; return g;
}
export function pack(all) {
  const list = {}, parts = []; let at = 0; const put = s => { const o = at; parts.push(s); at += s.length; return o; };
  for (const [key, g] of Object.entries(all)) {
    const n = g.attributes.position.count, a = []; for (const [name, b] of Object.entries(g.attributes)) { if (!FINE[name] || b.isInstancedBufferAttribute) continue;
      const k = b.itemSize, v = b.array, [m, w0, pw] = FINE[name]; if (!m) { a.push([name, k, put(write(v, n, k, 1)), 1, 0]); continue; }
      const lo = Array(k).fill(1e9), hi = Array(k).fill(-1e9); for (let i = 0; i < v.length; i++) { lo[i % k] = Math.min(lo[i % k], v[i]); hi[i % k] = Math.max(hi[i % k], v[i]); }
      const sc = hi.map((x, i) => x - lo[i] || 1), q = new Uint32Array(v.length); for (let i = 0; i < v.length; i++) { const t = Math.max(0, (v[i] - lo[i % k]) / sc[i % k]); q[i] = Math.round((pw ? Math.sqrt(t) : t) * m); } a.push([name, k, put(write(q, n, k, w0)), w0, m, lo.map(x => +x.toFixed(5)), sc.map(x => +x.toFixed(5))]);
    }
    const ix = g.index.array, w = n < 32768 ? 2 : 3; list[key] = { n, i: [put(write(ix, ix.length, 1, w)), ix.length, w], a };
  }
  const out = new Uint8Array(at); let o = 0, t = ''; for (const p of parts) { out.set(p, o); o += p.length; } for (let i = 0; i < at; i += 8190) t += btoa(String.fromCharCode(...out.subarray(i, i + 8190))); return { list, data: t };
}
