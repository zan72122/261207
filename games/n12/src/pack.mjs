// distance copies + binary packing
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
await MeshoptEncoder.ready;
import { clamp, min, max } from './modelkit.mjs';
export function lod(o, tris) { // attribute-aware simplification for far copies
  const n = o.pos.length / 3, A = new Float32Array(n * 6); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { A[i * 6 + c] = o.nor[i * 3 + c]; A[i * 6 + 3 + c] = o.col[i * 3 + c]; } }
  const [ix] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(o.idx), new Float32Array(o.pos), 3, A, 6, [.25, .25, .25, .35, .35, .35], null, Math.min(tris * 3, o.idx.length), .06, ['Prune']); const mp = new Map(), q = { name: o.name + '_lo', pos: [], nor: [], col: [], mat: [], ao: [], idx: [], grp: [] };
  for (const v of ix) { let k = mp.get(v); if (k === undefined) { k = mp.size; mp.set(v, k); for (let c = 0; c < 3; c++) { q.pos.push(o.pos[v * 3 + c]); q.nor.push(o.nor[v * 3 + c]); q.col.push(o.col[v * 3 + c]); } for (let c = 0; c < 4; c++) q.mat.push(o.mat[v * 4 + c]); q.ao.push(o.ao[v]); } q.idx.push(k); } q.grp = [['o', 0, q.idx.length]]; return q;
}
// lighter version of the same model: colour and normal changes are protected, separate parts are never dropped
export function trim(o, tris) {
  const n = o.pos.length / 3, A = new Float32Array(n * 8); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { A[i * 8 + c] = o.nor[i * 3 + c]; A[i * 8 + 3 + c] = o.col[i * 3 + c]; } A[i * 8 + 6] = o.mat[i * 4 + 3]; A[i * 8 + 7] = o.ao[i]; } const T = o.idx.length / 3; if (tris >= T) return o;
  const q = { name: o.name, pos: [], nor: [], col: [], mat: [], ao: [], idx: [], grp: [] }, mp = new Map(), P = new Float32Array(o.pos);
  for (const [nm, a, c] of o.grp) { const [ix] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(o.idx.slice(a, a + c)), P, 3, A, 8, [.5, .5, .5, 1, 1, 1, 1, .3], null, Math.floor(c / 3 * tris / T) * 3, .012, []); const s = q.idx.length; for (const v of ix) { let k = mp.get(v); if (k === undefined) { k = mp.size; mp.set(v, k); for (let c = 0; c < 3; c++) { q.pos.push(o.pos[v * 3 + c]); q.nor.push(o.nor[v * 3 + c]); q.col.push(o.col[v * 3 + c]); } for (let c = 0; c < 4; c++) q.mat.push(o.mat[v * 4 + c]); q.ao.push(o.ao[v]); } q.idx.push(k); } q.grp.push([nm, s, q.idx.length - s]); } return q;
}
// each model becomes one self-contained block: triangles in cache order, vertices in order of first use,
// 14-bit positions, every stream stored as the difference from the vertex before (lossless apart from the 14 bits)
export function pack(models) { // -> {head: [{n, at, len, ...}], bin}
  const head = [], chunks = []; let off = 0;
  for (const { out: m } of models) {
    const n = m.pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = min(lo[i % 3], m.pos[i]); hi[i % 3] = max(hi[i % 3], m.pos[i]); }
    const names = [...new Set(m.grp.map(g => g[0]))], ix = new Uint32Array(m.grp.reduce((s, g) => s + g[2], 0)), groups = []; let e = 0;
    for (const nm of names) { const s = e; for (const [g, a, c] of m.grp) if (g === nm) for (let i = 0; i < c; i++) ix[e++] = m.idx[a + i]; const q = ix.slice(s, e), [re] = MeshoptEncoder.reorderMesh(q, true, true), inv = new Uint32Array(n); for (let i = 0; i < n; i++) if (re[i] !== 0xffffffff) inv[re[i]] = i; for (let i = 0; i < q.length; i++) ix[s + i] = inv[q[i]]; groups.push([nm, s, e - s]); }
    const mp = new Int32Array(n).fill(-1), ord = []; for (let i = 0; i < e; i++) { const a = ix[i]; if (mp[a] < 0) { mp[a] = ord.length; ord.push(a); } ix[i] = mp[a]; } const N = ord.length, at = off, put = u => { chunks.push(u); off += u.length; };
    for (let c = 0; c < 3; c++) { const a = new Uint8Array(N), b = new Uint8Array(N); let p = 0; for (let i = 0; i < N; i++) { const v = Math.round((m.pos[ord[i] * 3 + c] - lo[c]) / max(hi[c] - lo[c], 1e-6) * 16383), d = v - p, z = d << 1 ^ d >> 31; p = v; a[i] = z & 255; b[i] = z >> 8; } put(a); put(b); }
    const S = [...[0, 1, 2].map(c => i => Math.round(clamp(m.nor[i * 3 + c], -1, 1) * 127)), ...[0, 1, 2].map(c => i => Math.round(clamp(m.col[i * 3 + c]) * 255)), i => Math.round(m.ao[i] * 255), ...[0, 1, 2, 3].map(c => i => c === 2 ? m.mat[i * 4 + 2] * 32 : Math.round(m.mat[i * 4 + c] * 255))];
    for (const f of S) { const a = new Uint8Array(N); let p = 0; for (let i = 0; i < N; i++) { const v = f(ord[i]) & 255; a[i] = v - p; p = v; } put(a); }
    { const a = new Uint8Array(e), b = new Uint8Array(e), c = N > 65535 ? new Uint8Array(e) : null; let mx = 0; for (let i = 0; i < e; i++) { const d = mx - ix[i]; if (!d) mx++; a[i] = d; b[i] = d >> 8; if (c) c[i] = d >> 16; } put(a); put(b); if (c) put(c); }
    head.push({ n: m.name, v: N, i: e, lo: lo.map(x => +x.toFixed(5)), hi: hi.map(x => +x.toFixed(5)), g: groups, at, len: off - at });
  }
  const bin = new Uint8Array(off); let o = 0; for (const c of chunks) { bin.set(c, o); o += c.length; } return { head, bin };
}
