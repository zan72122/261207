// P4 共通部品: 盤面の「同じとみなす鍵」を定義ごとに作る。リポジトリのファイルは読むだけ。
const R = '../../src/';
export const { compile, initial, apply, isWin } = await import(R + 'rules.mjs');
export const { solve, keyOf } = await import(R + 'solver.mjs');
export const { rng, opts, CLASSES } = await import(R + 'common.mjs');
export const { genRandom, localOK } = await import(R + 'gen_random.mjs');
export const { genReverse } = await import(R + 'gen_reverse.mjs');
export const { dupKey, decode } = await import(R + 'codec.mjs');
export const { targets } = await import(R + 'rules.mjs');

export const DEFS = ['i', 'ii', 'ii_p', 'ii_ps', 'iii', 'iii_place'];
export const DEFNAME = {
  i: '元の定義（上下反転を同一視）',
  ii: '最短解でどの板も触れない岩を除いて同じ（板は全部残す）',
  ii_p: 'ii に加え、最短解に要らない板も除いて同じ',
  ii_ps: 'ii_p に加え、上下にずらせば重なるものも同じ',
  iii: '手順の形: 各手の（板の長さ・板の中心が動く向き8方向／岸から／岸へ）の列が同じ',
  iii_place: '手順の形・別の読み: 各手の（板の長さ・立っている側から見て板をかける向き4方向）の列が同じ',
};
// dupKey の文字列から盤面を復元する。向き・岩の順・板の順がそろうので、以後の鍵は「元の定義で同じ盤面」どうしで必ず一致する。
export function fromKey(k) {
  const [wh, rs, ps] = k.split('|'), [w, h] = wh.split('x').map(Number);
  return { w, h, rocks: rs ? rs.split(';').map(t => t.split(',').map(Number)) : [], planks: ps.split(';').map(t => { const [l, a] = t.split(':'); return { len: +l, at: a === 'S' ? 'S' : a.split(',').map(Number) }; }) };
}
const sgn = Math.sign, FL = { u: 'd', d: 'u' };
const flipStr = s => s.replace(/[ud]/g, c => FL[c]);
const minFlip = s => { const t = flipStr(s); return s < t ? s : t; };
const seg = s => [s.x1, s.y1, s.x2, s.y2];

// 解答1本から全定義の鍵を作る
export function keysOf(board, cb, sol) {
  let st = initial(cb); const mv = [];
  for (const [i, to] of sol) {
    const from = st.pos[i], n = apply(cb, st, i, to); if (!n) throw new Error('違反手');
    const len = cb.lens[i]; let move, place;
    if (to === cb.STACK) { move = 'H'; place = 'H'; }
    else {
      const t = cb.slots[to];
      if (from === cb.STACK) move = 'S';
      else { const f = cb.slots[from], dx = sgn(t.x1 + t.x2 - f.x1 - f.x2), dy = sgn(t.y1 + t.y2 - f.y1 - f.y2); move = (dx > 0 ? 'r' : dx < 0 ? 'l' : '') + (dy > 0 ? 'd' : dy < 0 ? 'u' : '') || 'o'; }
      const fwd = n.at === t.a; place = t.y1 === t.y2 ? (fwd ? 'r' : 'l') : (fwd ? 'd' : 'u');
    }
    mv.push([len, move, place]); st = n;
  }
  if (!isWin(cb, st)) throw new Error('渡れていない');
  // 触れる岩: どれかの板が、最初または手順の途中で乗る岩
  const reduce = keep => {
    const u = new Set(), add = s => { for (const [x, y] of [[s.x1, s.y1], [s.x2, s.y2]]) if (x >= 1 && x <= board.w) u.add(x + ',' + y); };
    keep.forEach(i => { if (cb.start[i] !== cb.STACK) add(cb.slots[cb.start[i]]); });
    sol.forEach(([, to]) => { if (to !== cb.STACK) add(cb.slots[to]); });
    return { w: board.w, h: board.h, rocks: board.rocks.filter(([x, y]) => u.has(x + ',' + y)), planks: keep.map(i => board.planks[i]) };
  };
  const all = board.planks.map((_, i) => i), moved = new Set(sol.map(m => m[0]));
  // 要らない板: 一度も動かさず、無くても同じ手順で渡れる板
  let keep = all;
  for (const i of all) if (!moved.has(i)) {
    const k2 = keep.filter(j => j !== i), cb2 = { ...cb, lens: k2.map(j => cb.lens[j]), start: k2.map(j => cb.start[j]) };
    let s = initial(cb2); for (const [j, to] of sol) { s = s && apply(cb2, s, k2.indexOf(j), to); }
    if (s && isWin(cb2, s)) keep = k2;
  }
  const rp = reduce(keep), ys = [...rp.rocks.map(r => r[1]), ...rp.planks.flatMap(p => p.at === 'S' ? [] : [p.at[1], p.at[3]])];
  // 岸にだけ接する手（岩なし）でも行がずれるだけなら同じとみなす
  const y0 = ys.length ? Math.min(...ys) : 0, y1 = ys.length ? Math.max(...ys) : 0;
  const rps = { w: rp.w, h: y1 - y0 + 1, rocks: rp.rocks.map(([x, y]) => [x, y - y0]), planks: rp.planks.map(p => p.at === 'S' ? p : { len: p.len, at: [p.at[0], p.at[1] - y0, p.at[2], p.at[3] - y0] }) };
  return {
    ii: dupKey(reduce(all)), ii_p: dupKey(rp), ii_ps: dupKey(rps),
    iii: minFlip(mv.map(m => m[0] + m[1]).join(' ')), iii_place: minFlip(mv.map(m => m[0] + m[2]).join(' ')),
    usedRocks: rp.rocks.length, usedPlanks: keep.length,
  };
}
// 盤面1枚の検証と鍵。鍵 (元の定義) ごとに1回だけ計算して使い回す。
const cache = new Map();
export function info(k) {
  let o = cache.get(k); if (o) return o;
  const b = fromKey(k), t0 = performance.now(), cb = compile(b), v = solve(cb);
  o = { ms: performance.now() - t0, ok: v.solvable, capped: v.capped, len: v.length, states: v.states };
  if (v.solvable && v.length >= 1) Object.assign(o, keysOf(b, cb, v.solution), { i: k });
  cache.set(k, o); return o;
}
export const resetCache = () => cache.clear();
