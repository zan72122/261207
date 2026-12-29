// distance copies + binary packing
import { MeshoptSimplifier } from 'meshoptimizer';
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
export function pack(models) { // -> {json, bin}
  const head = [], chunks = []; let off = 0; const put = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), pad = (4 - u.length % 4) % 4, o = off; chunks.push(u); if (pad) chunks.push(new Uint8Array(pad)); off += u.length + pad; return o; };
  for (const { out: m } of models) {
    const n = m.pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = min(lo[i % 3], m.pos[i]); hi[i % 3] = max(hi[i % 3], m.pos[i]); }
    // reorder groups: merge same-group ranges
    const names = [...new Set(m.grp.map(g => g[0]))], idx = [], groups = []; for (const nm of names) { const s = idx.length; for (const [g, a, c] of m.grp) if (g === nm) for (let i = 0; i < c; i++) idx.push(m.idx[a + i]); groups.push([nm, s, idx.length - s]); }
    // planar streams compress better
    const p = [new Uint16Array(n), new Uint16Array(n), new Uint16Array(n)]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) p[c][i] = Math.round((m.pos[i * 3 + c] - lo[c]) / max(hi[c] - lo[c], 1e-6) * 65535);
    const nb = [0, 1, 2].map(c => Int8Array.from({ length: n }, (_, i) => Math.round(clamp(m.nor[i * 3 + c], -1, 1) * 127))), cb = [0, 1, 2].map(c => Uint8Array.from({ length: n }, (_, i) => Math.round(clamp(m.col[i * 3 + c]) * 255))), ab = Uint8Array.from(m.ao, x => Math.round(x * 255)), tb = [0, 1, 2, 3].map(c => Uint8Array.from({ length: n }, (_, i) => c === 2 ? m.mat[i * 4 + 2] * 32 : Math.round(m.mat[i * 4 + c] * 255)));
    const ix = new Int32Array(idx.length); let pv = 0; for (let i = 0; i < idx.length; i++) { ix[i] = idx[i] - pv; pv = idx[i]; } const i16 = n < 32767; const ixa = i16 ? Int16Array.from(ix) : ix;
    head.push({ n: m.name, v: n, i: idx.length, s: i16 ? 1 : 0, lo: lo.map(x => +x.toFixed(5)), hi: hi.map(x => +x.toFixed(5)), g: groups, o: [...p.map(put), ...nb.map(put), ...cb.map(put), put(ab), ...tb.map(put), put(ixa)] });
  }
  const bin = new Uint8Array(off); let o = 0; for (const c of chunks) { bin.set(c, o); o += c.length; } return { head, bin };
}
