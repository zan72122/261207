// 形（断面ロフトの陰関数）→ 三角形＋骨の重み＋毛の流れ＋色 をまとめて詰める
import { Model, smoothAttr, norm } from './sdf.mjs'; import { oklabToLin } from '../src/oklch.js'; export { Model, norm };
export const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lch = (L, C, H) => [L, C * Math.cos(H * Math.PI / 180), C * Math.sin(H * Math.PI / 180)];
export class Baker {
  constructor(bones) { this.bones = bones; this.BI = Object.fromEntries(bones.map((b, i) => [b, i])); this.out = {}; this.meta = { bones, parts: {} }; }
  // o: h 網目, bb 範囲, sym, cut, smooth, sig, color(p,n,tag)->OKLab, fur(p,n,tag)->長さm
  part(name, M, o) {
    const t0 = Date.now(), m = mirZ(M.mesh(o.h, o.bb, o.cut || null, !!o.sym), o.mirZ), n = m.pos.length / 3, nb = this.bones.length, BI = this.BI; let W = new Float32Array(n * nb), F = new Float32Array(n * 3), C = new Float32Array(n * 3), L = new Float32Array(n); const acts = [], isR = []; if (o.mirZ) for (let v = n / 2; v < n; v++) isR[v] = 1; if (o.sym) for (let v = 0; v < m.half; v++) { acts[v] = m.acts[v]; if (m.mirror[v] !== v) { acts[m.mirror[v]] = m.acts[v]; isR[m.mirror[v]] = 1; } } else for (let v = 0; v < n; v++) acts[v] = m.acts[v];
    const sw = b => b.endsWith('L') ? b.slice(0, -1) + 'R' : b.endsWith('R') ? b.slice(0, -1) + 'L' : b;
    for (let v = 0; v < n; v++) {
      const p = [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]]; if (isR[v]) p[2] = -p[2]; const a = M.attr(p, acts[v], o.sig || .02); if (isR[v]) { p[2] = -p[2]; a.flow[2] *= -1; const B = {}; for (const b in a.bones) B[sw(b)] = a.bones[b]; a.bones = B; }
      if (o.bones) a.bones = o.bones(p, a.tag, a.bones); let s = 0; for (const b in a.bones) { if (BI[b] === undefined) throw Error('bone ' + b); W[v * nb + BI[b]] = a.bones[b]; s += a.bones[b]; } for (let i = 0; i < nb; i++) W[v * nb + i] /= s || 1; const N = [m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]], d = a.flow[0] * N[0] + a.flow[1] * N[1] + a.flow[2] * N[2]; F.set(norm(a.flow.map((x, i) => x - d * N[i])), v * 3); C.set(o.color(p, N, a.tag), v * 3); L[v] = o.fur ? o.fur(p, N, a.tag) : 0;
    }
    if (o.relax) { for (let i = 0; i < o.relax; i++) m.pos = smoothAttr(m.idx, n, m.pos, 3, 1, i % 2 ? -.52 : .5); const N = new Float32Array(n * 3), P = m.pos; for (let i = 0; i < m.idx.length; i += 3) { const a = m.idx[i] * 3, b = m.idx[i + 1] * 3, c = m.idx[i + 2] * 3, u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], w = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const k of [a, b, c]) for (let d = 0; d < 3; d++) N[k + d] += q[d]; } let sg = 0; for (let i = 0; i < n * 3; i++) sg += N[i] * m.nrm[i]; for (let v = 0; v < n; v++) m.nrm.set(norm([N[v * 3], N[v * 3 + 1], N[v * 3 + 2]].map(x => sg < 0 ? -x : x)), v * 3); m.nrm = smoothAttr(m.idx, n, m.nrm, 3, 2, .5); for (let v = 0; v < n; v++) m.nrm.set(norm([m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]]), v * 3); }
    W = smoothAttr(m.idx, n, W, nb, o.smooth ?? 6, .5); F = smoothAttr(m.idx, n, F, 3, 4, .6); if (o.csmooth !== 0) C = smoothAttr(m.idx, n, C, 3, o.csmooth ?? 1, .4); this.put(name, { pos: m.pos, nrm: m.nrm, idx: m.idx, W, F, C, L }); console.log(name, n, 'verts', m.idx.length / 3, 'tris', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  put(name, { pos, nrm, idx, W, F, C, L }) {
    const n = pos.length / 3, nb = this.bones.length, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { b[i % 3] = Math.min(b[i % 3], pos[i]); b[i % 3 + 3] = Math.max(b[i % 3 + 3], pos[i]); }
    const P = new Uint16Array(n * 3), N = new Int8Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), col = new Uint8Array(n * 4), fl = F && new Int8Array(n * 3);
    for (let i = 0; i < n * 3; i++) { const c = i % 3; P[i] = Math.round((pos[i] - b[c]) / (b[c + 3] - b[c] || 1) * 65535); N[i] = Math.round(nrm[i] * 127); }
    for (let v = 0; v < n; v++) {
      const rgb = oklabToLin(C[v * 3], C[v * 3 + 1], C[v * 3 + 2]); for (let c = 0; c < 3; c++) col[v * 4 + c] = Math.round(255 * Math.sqrt(Math.max(0, Math.min(1, rgb[c])))); col[v * 4 + 3] = Math.max(0, Math.min(255, Math.round((L ? L[v] : 0) * 2000)));   // 色は√線形、4つめは毛の長さ
      if (fl) { const q = norm([F[v * 3], F[v * 3 + 1], F[v * 3 + 2]]); for (let c = 0; c < 3; c++) fl[v * 3 + c] = Math.round(q[c] * 127); }
      const o = []; for (let i = 0; i < nb; i++) if (W[v * nb + i] > .006) o.push([W[v * nb + i], i]); o.sort((a, c) => c[0] - a[0]); const q = o.slice(0, 4), s = q.reduce((a, c) => a + c[0], 0); let left = 255; q.forEach(([w, i], k) => { const x = k === q.length - 1 ? left : Math.min(left, Math.round(w / s * 255)); si[v * 4 + k] = i; sw[v * 4 + k] = x; left -= x; });
    }
    this.meta.parts[name] = { bb: b, n, tri: idx.length / 3 }; Object.assign(this.out, { [name + '.pos']: P, [name + '.nrm']: N, [name + '.si']: si, [name + '.sw']: sw, [name + '.col']: col, [name + '.idx']: n < 65536 ? new Uint16Array(idx) : idx }); if (fl) this.out[name + '.flow'] = fl;
  }
  // 骨1本に付く手作りの部品（位置は静立姿勢）
  rigid(name, g, bone, col) { const n = g.pos.length / 3, nb = this.bones.length, W = new Float32Array(n * nb), C = new Float32Array(n * 3); for (let v = 0; v < n; v++) { const p = [g.pos[v * 3], g.pos[v * 3 + 1], g.pos[v * 3 + 2]]; W[v * nb + this.BI[typeof bone === 'function' ? bone(p) : bone]] = 1; C.set(col(p, v), v * 3); } this.put(name, { pos: g.pos, nrm: g.nrm, idx: g.idx, W, C }); }
}
// 右側だけ作った部品を鏡映して両側にする（耳など、中心線をまたがない物）
function mirZ(m, on) { if (!on) return m; const n = m.pos.length / 3, P = new Float32Array(n * 6), N = new Float32Array(n * 6), I = new Uint32Array(m.idx.length * 2); P.set(m.pos); N.set(m.nrm); I.set(m.idx); for (let v = 0; v < n; v++) for (let c = 0; c < 3; c++) { P[(n + v) * 3 + c] = m.pos[v * 3 + c] * (c === 2 ? -1 : 1); N[(n + v) * 3 + c] = m.nrm[v * 3 + c] * (c === 2 ? -1 : 1); } for (let i = 0; i < m.idx.length; i += 3) { I[m.idx.length + i] = m.idx[i] + n; I[m.idx.length + i + 1] = m.idx[i + 2] + n; I[m.idx.length + i + 2] = m.idx[i + 1] + n; } m.pos = P; m.nrm = N; m.idx = I; m.acts = [...m.acts, ...m.acts]; return m; }
