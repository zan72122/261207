// 共有の木の近・中の形をそのまま使い、遠い形だけ葉の枚数を減らして1枚を大きくした自前版（遠LODの三角形を約4割にする）
import { ID } from './lib.js';
import { RNG } from '../../../core/math.js';
const copy = (m, s) => { for (const k of ['P', 'N', 'C', 'X', 'I']) for (const v of s[k]) m[k].push(v); };
// つながった三角形のまとまりごとに間引く。小さいまとまり（葉）だけを割合 f で残し、面積が変わらないよう広げる
export function thin(m, s, f, seed) {
  const n = s.P.length / 3, up = Array.from({ length: n }, (_, i) => i), root = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  for (let i = 0; i < s.I.length; i += 3) { up[root(s.I[i + 1])] = root(s.I[i]); up[root(s.I[i + 2])] = root(s.I[i]); }
  const G = new Map(); for (let i = 0; i < s.I.length; i += 3) { const k = root(s.I[i]); (G.get(k) || G.set(k, []).get(k)).push(i); }
  const r = RNG(seed), g = 1 / Math.sqrt(f); for (const T of G.values()) { const leaf = T.length <= 6; if (leaf && r() > f) continue; const V = [...new Set(T.flatMap((i) => [s.I[i], s.I[i + 1], s.I[i + 2]]))], c = [0, 1, 2].map((a) => V.reduce((q, v) => q + s.P[v * 3 + a], 0) / V.length), id = new Map(); for (const v of V) { id.set(v, m.P.length / 3); for (let a = 0; a < 3; a++) { m.P.push(leaf ? c[a] + (s.P[v * 3 + a] - c[a]) * g : s.P[v * 3 + a]); m.N.push(s.N[v * 3 + a]); } m.C.push(s.C[v]); m.X.push(s.X[v]); } for (const i of T) for (let a = 0; a < 3; a++) m.I.push(id.get(s.I[i + a])); }
}
export function defineFarTrees(kit) {
  for (const [n, src, f] of [['poplar', 'tree_poplar', 0.36], ['willow', 'tree_willow', 0.32], ['oak', 'tree_green_a', 0.36], ['elm', 'tree_green_b', 0.34], ['goldtree', 'tree_gold', 0.38]]) { const p = kit.get(src); kit.define(ID + n, (m, d) => (d === 2 && n === 'willow' ? thin(m, p.lods[0], 0.93, 9) /* 近い柳は頂点が多いので葉を7%だけ間引く */ : d ? copy(m, p.lods[2 - d]) : thin(m, p.lods[p.lods.length - 1], f, 5)), { tintA: p.tintA, tintB: p.tintB, px: [p.px[0], p.px[1] * 0.8] }); }
}
