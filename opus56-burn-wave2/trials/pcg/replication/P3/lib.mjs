// 共通部品。リポジトリの生成器・検証器をそのまま import して使う(リポジトリは変更しない)。
const R = '../../src/';
const { compile, targets, isWin, initial } = await import(R + 'rules.mjs');
const { solve, keyOf } = await import(R + 'solver.mjs');
const { rng, CLASSES, opts } = await import(R + 'common.mjs');
const { genRandom, connectedOK } = await import(R + 'gen_random.mjs');
const { genReverse } = await import(R + 'gen_reverse.mjs');
const { normalize, dupKey } = await import(R + 'codec.mjs');
opts.feasible = true;
export const FULL = 300000, SHIPMAX = 8;
// 7x6 と 8x7 は tools/run_extra.mjs の scale と同じ。9x7 / 9x8 は岩の密度(約3割)をそろえて延ばした。
export const SIZES = {
  '7x6': { w: 7, h: 6, rocks: [12, 14], planks: [4, 5], T: [5, 10] },
  '8x7': { w: 8, h: 7, rocks: [16, 18], planks: [5, 6], T: [6, 12] },
  '9x7': { w: 9, h: 7, rocks: [18, 20], planks: [5, 6], T: [6, 12] },        // 板の数は 8x7 と同じ = 盤面の広さだけの効果
  '9x7+': { w: 9, h: 7, rocks: [18, 20], planks: [6, 7], T: [7, 14] },       // 板を1枚ふやす = 板の数の効果
  '9x8': { w: 9, h: 8, rocks: [21, 23], planks: [6, 7], T: [7, 14] },
};
// solve() と同じ順の BFS。深さ D までに見つかる状態の数 at[d] を記録する(深さ d の状態がすべて出そろった時点の数)。
// 「8手より長い盤面は出荷しない」ので、深さ8で止めた検証の費用が分かる。
function depthProfile(cb, D, cap) {
  const at = [1], s0 = initial(cb), seen = new Set([keyOf(cb, s0)]), q = [{ st: s0, d: 0 }];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    if (cur.d === at.length) { at.push(seen.size); if (cur.d === D) return { at, win: -1, states: seen.size, stop: 'depth' }; }
    const tried = new Set();
    for (let i = 0; i < cb.lens.length; i++) {
      const tag = cb.lens[i] * 100 + cur.st.pos[i]; if (tried.has(tag)) continue; tried.add(tag);
      for (const t of targets(cb, cur.st, i)) {
        const pos = cur.st.pos.slice(); pos[i] = t.to; const st = { pos, at: t.side }, k = keyOf(cb, st);
        if (seen.has(k)) continue; seen.add(k);
        if (isWin(cb, st)) return { at, win: cur.d + 1, states: seen.size, stop: 'win' };
        q.push({ st, d: cur.d + 1 });
        if (seen.size > cap) return { at, win: -1, states: seen.size, stop: 'cap' };
      }
    }
  }
  return { at, win: -1, states: seen.size, stop: 'exhausted' };
}
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
export function measure(size, method, n, seed, { cap = FULL, directCaps = [500, 2000], from = 0, to = n, skipHeavy = false } = {}) {
  CLASSES.X = SIZES[size];
  const gen = method === 'a' ? genRandom : genReverse, r = rng(seed), rows = [];
  for (let i = 0; i < Math.min(n, to); i++) {
    let c0 = cpu(), t = performance.now(); const g = gen(r, 'X'); const genMs = performance.now() - t, genCpu = cpu() - c0;
    if (i < from) continue;                                   // 乱数の並びを保ったまま、分けて実行するため
    const board = normalize(g.board);
    c0 = cpu(); t = performance.now(); const cb = compile(board), v = solve(cb, cap); const verMs = performance.now() - t, verCpu = cpu() - c0;
    const p = depthProfile(cb, SHIPMAX, cap);
    let bad = 0;                                              // 自作の探索と solve() の一致
    if (v.solvable && v.length <= SHIPMAX && !(p.win === v.length && p.states === v.states)) bad++;
    if (!v.solvable && p.win >= 0) bad++;
    if (v.solvable && v.length > SHIPMAX && p.stop !== 'depth') bad++;
    const row = { i, sol: v.solvable, cap: v.capped, len: v.length, st: v.states, d8: v.solvable && v.length <= SHIPMAX ? v.states : p.states, conn: connectedOK(cb), att: g.attempts, steps: g.steps, np: cb.lens.length, nr: board.rocks.length, slots: cb.slots.length, nodes: cb.N, key: dupKey(board), genMs, verMs, genCpu, verCpu };
    for (const c of directCaps) { const u = solve(cb, c), e = underCap(row, c); if (u.solvable !== e.sol || u.capped !== e.cap || u.states !== e.st) bad++; } // 換算式の確認
    row.bad = bad; rows.push(row);
  }
  return rows;
}
// 上限 c で solve() を走らせたときの結果を、上限300,000の結果から求める(solve は「数え終わって c を超えたら」止まり、勝ちの判定が先)。
export function underCap(r, c, st = r.st) {
  if (r.sol && st <= c + 1) return { sol: true, cap: false, st };
  if (st > c) return { sol: false, cap: true, st: c + 1 };
  return { sol: false, cap: r.cap, st };
}
export const sum = a => a.reduce((x, y) => x + y, 0);
export const quant = (a, p) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : null; };
export const dist = a => a.length ? { n: a.length, median: quant(a, .5), mean: +(sum(a) / a.length).toFixed(1), p95: quant(a, .95), max: Math.max(...a), total: sum(a) } : { n: 0 };
export const topShare = (a, f) => { a = a.slice().sort((x, y) => y - x); return sum(a.slice(0, Math.max(1, Math.round(a.length * f)))) / sum(a); };
const hist = a => a.reduce((o, v) => (o[v] = (o[v] || 0) + 1, o), {});
// 検証のやり方 {cap, d8, conn} ごとに、出荷できる枚数と状態数を数える
export function policy(rows, { cap = FULL, d8 = false, conn = false }) {
  const seen = new Set(), lens = []; let st = 0, pass = 0, capped = 0, failSt = 0, passSt = 0, cutSt = 0, tooLong = 0;
  for (const r of rows) {
    if (conn && !r.conn) continue;                              // 探索しない(0状態)
    const long = d8 && r.sol && r.len > SHIPMAX;
    const e = underCap(d8 ? { ...r, sol: r.sol && !long, cap: r.d8 > FULL } : r, cap, d8 ? r.d8 : r.st);
    st += e.st; if (e.sol) { pass++; passSt += e.st; } else if (e.cap) { capped++; cutSt += e.st; } else failSt += e.st;
    if (!e.sol) continue;
    if (r.len > SHIPMAX) { tooLong++; continue; }
    if (r.len < 1 || seen.has(r.key)) continue;
    seen.add(r.key); lens.push(r.len);
  }
  const ge = k => lens.filter(l => l >= k).length, ship = lens.length;
  return { cap, d8, conn, n: rows.length, pass, capped, ship, tooLong, meanLen: +(sum(lens) / ship).toFixed(3), hist: hist(lens), ge3: ge(3), ge5: ge(5), ge7: ge(7),
    statesTotal: st, passStates: passSt, failStates: failSt, cutStates: cutSt, statesPerShip: +(st / ship).toFixed(1), statesPerGe5: ge(5) ? +(st / ge(5)).toFixed(1) : null };
}
