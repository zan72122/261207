// 実測4：「道に見える所」と「歩ける所」のずれ。使い方: node tools/fit.mjs [盤面数=60] [出力ファイル名]
// 見える道 = 地面の高さ H が 0.25 m より低く、かたむきが約31度より小さい（N.y > .86。ground.js が横面の苔に塗りかえはじめる角度）の所。
// 歩ける所 = b.nav（0.26 m 格子）で、入口から歩いて行ける所。主人公の体の中心が入れる所なので、体の半径ぶん内側になる。
// 物のまわり = 物の半径 + 体の半径 + 0.52 m（格子2つ）以内。大きな木は 3.2 m（ground.js が土手を平らにならす範囲）。木やシダの葉のかげは、数に入れていない
import { build } from 'esbuild'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), n = +(process.argv[2] || 60);
const src = `export * from './src/gen/board.js'; export { Ground, SHAPE } from './src/world/ground.js'; export { LOOKS } from './src/world/looks.js';`;
const out = await build({ stdin: { contents: src, resolveDir: root }, bundle: true, write: false, format: 'esm', platform: 'node', loader: { '.webp': 'empty' }, logLevel: 'error' });
const { STAGES, PLAZA, makeBoard, flood, Ground, SHAPE, LOOKS, AGENT_R, WALK_F } = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
// 地面の高さ H だけを、ゲームと同じ計算で作る（絵の部分は作らない）
class Shape extends Ground { buildMesh() {} buildStat() {} buildGlow() {} buildWater() {} }
const LOW = .25, FLAT = .86, ALT = [['low15', .15, FLAT], ['low40', .40, FLAT], ['heightOnly25', .25, 0], ['heightOnly40', .40, 0]];
const near = (src, nx, nz, step) => { // いちばん近い src のマスまでの距離 (m)。8方向2回通しの近似では粗いので、近い所だけ正確に
  const R = 16, D = new Float32Array(nx * nz).fill(R * step), off = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) off.push([i, j, Math.hypot(i, j) * step]); off.sort((a, b) => a[2] - b[2]);
  return (k, i, j) => { for (const [p, q, d] of off) { const X = i + p, Y = j + q; if (X >= 0 && Y >= 0 && X < nx && Y < nz && src[Y * nx + X]) return d; } return R * step; }; };
const one = (st, seed) => {
  const b = makeBoard(st, seed), G = new Shape(b, LOOKS[st.id]), { nx, nz, step, H } = G, F = b.field.F, N = b.nav, reach = flood(N, b.start.x, b.start.z).d, W = new Uint8Array(nx * nz), M = new Uint8Array(nx * nz), ny = new Float32Array(nx * nz);
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i, x = G.ox + i * step, z = G.oz + j * step; ny[k] = 2 * step / Math.hypot(H[k - 1] - H[k + 1], 2 * step, H[k - nx] - H[k + nx]); W[k] = reach[k] >= 0 ? 1 : 0;
    M[k] = Math.hypot(x - b.goal.x, z - b.goal.z) < 3.2 || b.obstacles.slice(1).some(o => Math.hypot(x - o.x, z - o.z) < o.r + AGENT_R + 2 * step) ? 1 : 0; }
  const dW = near(W, nx, nz, step), body = AGENT_R + step / 2, res = {};
  for (const [tag, low, flat] of [['main', LOW, FLAT], ...ALT]) {
    const c = { see: 0, seeC: 0, seeB: 0, far: 0, walk: 0, walkBank: 0 }, e = { ...c }, tap = [], blob = new Uint8Array(nx * nz); let hMax = 0;
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i, see = H[k] < low && ny[k] > flat; if (!see && !W[k]) continue; const d = see ? dW(k, i, j) : 0;
      for (const t of M[k] ? [c] : [c, e]) { if (see) { t.see++; if (!W[k]) t.seeC++; if (d > body) t.seeB++; if (d > 1) t.far++; } if (W[k]) { t.walk++; if (!see) t.walkBank++; } }
      if (see && !M[k]) tap.push(d); if (see && d > body) blob[k] = M[k] ? 2 : 1; if (W[k]) hMax = Math.max(hMax, H[k]); }
    // 体も届かない所が、ひとかたまりで 1 m² 以上ある場所の数（物のまわりに触れないものだけ）
    let big = 0, bigOb = 0, most = 0; if (tag === 'main') { const seen = new Uint8Array(nx * nz); for (let s = 0; s < blob.length; s++) { if (!blob[s] || seen[s]) continue; const q = [s]; seen[s] = 1; let a = 0, ob = 0; while (q.length) { const k = q.pop(); a++; if (blob[k] === 2) ob = 1; for (const o of [1, -1, nx, -nx]) if (blob[k + o] && !seen[k + o]) { seen[k + o] = 1; q.push(k + o); } } const m = a * step * step; if (m >= 1) { if (ob) bigOb++; else { big++; most = Math.max(most, m); } } } }
    res[tag] = { all: c, away: e, tap, big, bigOb, most, hMax };
  }
  // 場 F だけで見た内わけ：場の境（.44）の外 / 体の半径ぶん / ふさがれて行けない
  const why = { bank: 0, body: 0, cut: 0, n: 0 }; for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (W[k] || M[k] || !(H[k] < LOW && ny[k] > FLAT)) continue; why.n++; if (F[k] > WALK_F) why.bank++; else if (N.blocked[k]) why.body++; else why.cut++; }
  // 大きな木のまわり（3.2 m 以内、幹の外）で、平らに見えるのに体も届かない広さ (m²)。inBank はそのうち、もとは土手だった所
  const tree = { m2: 0, inBank: 0 }; for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i, r = Math.hypot(G.ox + i * step - b.goal.x, G.oz + j * step - b.goal.z); if (r < b.goal.r || r >= 3.2 || W[k] || !(H[k] < LOW && ny[k] > FLAT) || dW(k, i, j) <= body) continue; tree.m2 += step * step; if (F[k] > WALK_F) tree.inBank += step * step; }
  return { ...res, why, tree };
};
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, se = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1) / a.length); }, pc = (a) => ({ v: +(mean(a) * 100).toFixed(2), se: +(se(a) * 100).toFixed(2), max: +(Math.max(...a) * 100).toFixed(2) }), rows = [], t0 = performance.now();
for (const st of [...STAGES, PLAZA]) {
  const B = []; for (let i = 0; i < n; i++) B.push(one(st, i * 7717 + 3)); const r = { stage: st.id, boards: n };
  for (const w of ['all', 'away']) { const g = (a, b) => pc(B.map(x => x.main[w][a] / x.main[w][b])); r[w] = { seeNoCenter: g('seeC', 'see'), seeNoBody: g('seeB', 'see'), seeFar1m: g('far', 'see'), walkLooksBank: g('walkBank', 'walk') }; }
  const tap = B.flatMap(x => x.main.tap).sort((a, b) => a - b), q = p => +tap[Math.min(tap.length - 1, Math.floor(tap.length * p))].toFixed(2); r.tapGap = { p50: q(.5), p95: q(.95), p99: q(.99), max: q(1) };
  r.pocket = { perBoard: +mean(B.map(x => x.main.big)).toFixed(2), boardsWith: +mean(B.map(x => (x.main.big ? 1 : 0))).toFixed(3), largest: +Math.max(...B.map(x => x.main.most)).toFixed(1), nearObjectsPerBoard: +mean(B.map(x => x.main.bigOb)).toFixed(2) };
  const s = k => B.reduce((a, x) => a + x.why[k], 0); r.why = { bank: +(s('bank') / s('n')).toFixed(3), body: +(s('body') / s('n')).toFixed(3), cut: +(s('cut') / s('n')).toFixed(3) }; r.tree = { m2: +mean(B.map(x => x.tree.m2)).toFixed(2), se: +se(B.map(x => x.tree.m2)).toFixed(2), max: +Math.max(...B.map(x => x.tree.m2)).toFixed(1), inBank: +(mean(B.map(x => x.tree.inBank)) / mean(B.map(x => x.tree.m2))).toFixed(2) }; r.walkMaxH = +Math.max(...B.map(x => x.main.hMax)).toFixed(2);
  r.alt = Object.fromEntries(ALT.map(([t]) => [t, { seeNoCenter: pc(B.map(x => x[t].away.seeC / x[t].away.see)).v, seeNoBody: pc(B.map(x => x[t].away.seeB / x[t].away.see)).v, walkLooksBank: pc(B.map(x => x[t].away.walkBank / x[t].away.walk)).v }]));
  rows.push(r); console.log(JSON.stringify(r));
}
console.log('秒', ((performance.now() - t0) / 1000).toFixed(1));
if (process.argv[3]) writeFileSync(root + 'results/' + process.argv[3], JSON.stringify({ def: { lowM: LOW, flatNy: FLAT, wall: SHAPE.wall, walkF: WALK_F, agentR: AGENT_R, bodyReachM: +(AGENT_R + .13).toFixed(2), objectMarginM: +(AGENT_R + .52).toFixed(2), tree: 3.2 }, rows }, null, 1));
