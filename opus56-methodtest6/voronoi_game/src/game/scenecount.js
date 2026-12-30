// 描画の木から、物の個数を「一覧とは別の経路」で数える。
// 一覧（semantics）は各部品が自分の控えから作る。こちらは、いま描いている頂点・インスタンス・行テクスチャを読み、
// つながった塊に分け、塊のある所に一覧の物があるかを見る。塊の無い一覧、一覧に無い塊は、どちらも件数のずれとして現れる。
import { xfData } from '../gfx/shared.js';

// 三角形でつながった頂点の塊ごとの重心（同じ場所の頂点は1つとみなす）
function clumps(geo) {
  const P = geo.attributes.position, n = P.count, I = geo.index, up = new Int32Array(n).map((_, i) => i), find = (a) => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; }, join = (a, b) => { a = find(a); b = find(b); if (a !== b) up[b] = a; }, at = new Map();
  for (let i = 0; i < n; i++) { const k = `${Math.round(P.getX(i) * 5e3)},${Math.round(P.getY(i) * 5e3)},${Math.round(P.getZ(i) * 5e3)}`, q = at.get(k); if (q === undefined) at.set(k, i); else join(q, i); }
  const m = I ? I.count : n, ix = (k) => (I ? I.getX(k) : k), used = new Uint8Array(n); for (let k = 0; k < m; k += 3) { const a = ix(k), b = ix(k + 1), c = ix(k + 2); used[a] = used[b] = used[c] = 1; join(a, b); join(b, c); }
  const S = new Map(); for (let i = 0; i < n; i++) { if (!used[i]) continue; const r = find(i), s = S.get(r) || S.set(r, [0, 0, 0, 0]).get(r); s[0] += P.getX(i); s[1] += P.getY(i); s[2] += P.getZ(i); s[3]++; }
  return [...S.values()].map((s) => [s[0] / s[3], s[1] / s[3], s[2] / s[3]]);
}
function points(mesh) {
  const g = mesh.geometry, a = g.attributes.iP || g.attributes.iPos;
  if (a) { const n = Math.min(g.instanceCount ?? a.count, a.count), o = []; for (let i = 0; i < n; i++) o.push([a.getX(i), a.getY(i), a.getZ(i)]); return o; }
  return clumps(g);
}
const drawn = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

export function sceneCount(roots, field, items) {
  const all = new Set(), N = {}, add = (k, v = 1) => { if (v) N[k] = (N[k] || 0) + v; }, byType = {}; for (const i of items) (byType[i.type] ||= []).push(i);
  for (const root of roots) root.traverse((m) => {
    const sem = m.userData.sem; if (!sem || !(m.isMesh || m.isPoints) || !(sem.ids || drawn(m))) return;
    if (typeof sem === 'string') return; if (sem.one) { for (const t of [].concat(sem.one)) add(t); return; }           // 一枚で一件（地面、空、水面…）
    if (sem.instances) { add(sem.instances, m.geometry.instanceCount); return; }    // インスタンスの数＝件数（宝石、鳥）
    // 塊の数え上げ：塊ごとに、その場所にある一覧の物へ印をつける
    if (sem.ids) { const a = m.geometry.attributes[sem.ids], s = new Set(); for (let i = 0; i < a.count; i++) s.add(Math.round(a.getX(i))); add(sem.in[0], s.size); return; } // 頂点に番号がある物（敷石、窓のガラス）
    const L = sem.in.flatMap((t) => byType[t] || []), seen = new Set(), e = sem.pad ?? 0.12; let lost = 0; m.updateWorldMatrix(true, false); const M = m.matrixWorld.elements;
    for (const p of points(m)) {
      const x = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], y = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], z = M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]; let b = null, bd = 1e9;
      for (const i of L) { const [u, v] = i.bounds; if (x < u[0] - e || x > v[0] + e || y < u[1] - e || y > v[1] + e || z < u[2] - e || z > v[2] + e) continue; if (sem.all) { seen.add(i); b = i; continue; } const d = Math.hypot(x - (u[0] + v[0]) / 2, y - (u[1] + v[1]) / 2, z - (u[2] + v[2]) / 2); if (seen.has(i)) { if (!b) b = i; continue; } if (d < bd) { bd = d; b = i; } } // まだ印の無い、いちばん近い物へ
      if (b) seen.add(b); else lost++;
    }
    for (const i of seen) if (!all.has(i)) { all.add(i); add(i.type); } add(`一覧に無い塊(${m.name || sem.in[0]})`, lost);
  });
  // 岩とかけら：メッシュの頂点が指す行テクスチャを読む。動いていない破片が残っていれば岩、動いた破片はかけら
  field.group.children.forEach((m) => {
    if (m.userData.sem !== 'rock' || !m.visible) return; const A = m.geometry.attributes.aId, base = m.material.uniforms.uBase.value, ids = new Set(); for (let i = 0; i < A.count; i++) ids.add(A.getX(i));
    let still = 0; for (const id of ids) { const o = (base + id) * 16; if (!(xfData[o + 3] > 0)) continue; if (m.userData.whole || xfData[o + 14] < 0.9) still++; else add('shard'); }
    if (still) add(m.userData.kind);
  });
  if (document.querySelector('[data-sem="hud-window"]')) add('hud-window');
  return N;
}
