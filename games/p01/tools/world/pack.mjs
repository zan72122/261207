// raw → 量子化 → meshopt 圧縮。使い方: node pack.mjs <raw> <out.bin> <out.json> <一覧.json...>
import fs from 'fs'; import { MeshoptEncoder as E, MeshoptSimplifier as Z } from 'meshoptimizer';
await E.ready; await Z.ready; const [,, raw, outBin, outJson, ...lists] = process.argv; const chunks = []; let off = 0; const out = [];
const put = (u8, meta) => { chunks.push(u8); const o = off; off += u8.length; const pad = (4 - off % 4) % 4; if (pad) { chunks.push(new Uint8Array(pad)); off += pad; } return { o, l: u8.length, ...meta }; };
const FMT = { position: ['i16', 4], normal: ['i16n', 4], uv: ['f32', 2], uv1: ['u16n', 2], color: ['u8n', 4], aux: ['f32', 4], m0: ['f32', 3], m1: ['f32', 3], m2: ['f32', 3], skinIndex: ['u8', 4], skinWeight: ['u8n', 4] };
// 遠くに置いたとき用の軽い形も作る（数の多い飾りだけ）
const LO = /^p_(stag|fan|plate|kelp|grass|flower|shell$|raft$|conch$|nautilus$)|^pr_(hair|dress|skin|head)$/, Q = []; for (const L of lists) for (const m of JSON.parse(fs.readFileSync(`${raw}/${L}`))) { Q.push(m); if (LO.test(m.name)) Q.push({ ...m, name: m.name + '_lo', from: m.name, attrs: m.attrs }); }
for (const m0 of Q) { const m = { ...m0 }; const src = m.from ?? m.name; delete m.from;
  const b = fs.readFileSync(`${raw}/${src}.raw`); const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); let p = 0; let idx = new Uint32Array(ab, 0, m.nt * 3); p += m.nt * 12;
  const A = {}; for (const k in m.attrs) { const n = m.attrs[k]; A[k] = new Float32Array(ab.slice(p, p + m.nv * n * 4)); p += m.nv * n * 4; }
  if (src !== m.name) { const [r, err] = Z.simplify(idx.slice(), A.position, 3, Math.floor(m.nt * (/^pr/.test(src) ? .16 : .24)) * 3, .06, ['Permissive', 'Prune']); idx = r; m.nt = r.length / 3; }
  const [remap, uniq] = E.reorderMesh(idx = idx.slice(), true, true); const order = (src, n, bytes, T) => { const d = new T(uniq * n); for (let i = 0; i < m.nv; i++) { const r = remap[i]; if (r === 0xffffffff) continue; for (let c = 0; c < n; c++) d[r * n + c] = src[i * n + c]; } return d; };
  const o = { ...m, nv: uniq, attrs: {} }; delete o.attrsRaw; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.nv; i++) for (let c = 0; c < 3; c++) { const v = A.position[i * 3 + c]; lo[c] = Math.min(lo[c], v); hi[c] = Math.max(hi[c], v); }
  const ext = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1; o.lo = lo.map(v => +v.toFixed(5)); o.sc = +(ext).toFixed(6); o.hi = hi.map(v => +v.toFixed(4));
  for (const k in A) { const n = m.attrs[k], [t, w] = FMT[k]; const s = A[k]; let q; const N = m.nv;
    if (t === 'i16') { q = new Uint16Array(N * 4); for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) q[i * 4 + c] = Math.max(0, Math.min(65535, Math.round((s[i * 3 + c] - o.lo[c]) / o.sc * 65535))); /* 端の丸めで範囲を越えると反対側へ飛ぶため止める */ q = order(q, 4, 8, Uint16Array); }
    else if (t === 'i16n') { q = new Int16Array(N * 4); for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) q[i * 4 + c] = Math.round(Math.max(-1, Math.min(1, s[i * 3 + c])) * 2047) * 16; q = order(q, 4, 8, Int16Array); }
    else if (t === 'u16n') { q = order(Uint16Array.from(s, v => Math.round(Math.max(0, Math.min(1, v)) * 65535)), 2, 4, Uint16Array); }
    else if (t === 'u8n') { const g = k === 'color' ? (v, i) => i % 4 === 3 ? v : Math.sqrt(Math.max(0, v)) : v => v; q = Uint8Array.from(s, (v, i) => Math.round(Math.max(0, Math.min(1, g(v, i))) * 255)); if (k === 'skinWeight') for (let i = 0; i < N; i++) { let e = 255; for (let c = 0; c < 4; c++) e -= q[i * 4 + c]; let mx = 0; for (let c = 1; c < 4; c++) if (q[i * 4 + c] > q[i * 4 + mx]) mx = c; q[i * 4 + mx] += e; } q = order(q, 4, 4, Uint8Array); }
    else if (t === 'u8') q = order(Uint8Array.from(s), 4, 4, Uint8Array); else q = order(Float32Array.from(s, v => Math.fround(Math.round(v * 8192) / 8192)), w, w * 4, Float32Array);
    const st = q.byteLength / uniq; const enc = E.encodeVertexBuffer(new Uint8Array(q.buffer), uniq, st); o.attrs[k] = put(enc, { s: st, t }); }
  const small = uniq < 65536; const I = small ? Uint16Array.from(idx) : idx; o.ix = put(E.encodeIndexBuffer(new Uint8Array(I.buffer), idx.length, small ? 2 : 4), { s: small ? 2 : 4 }); out.push(o);
}
const total = new Uint8Array(off); let q = 0; for (const c of chunks) { total.set(c, q); q += c.length; } fs.writeFileSync(outBin, total); fs.writeFileSync(outJson, JSON.stringify(out)); console.log(outBin, (off / 1024).toFixed(0) + 'KB', out.length, 'meshes', out.reduce((a, m) => a + m.nt, 0), 'tris');
