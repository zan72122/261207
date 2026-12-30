// 川わたりの「実際のルール」。生成器・検証器・試作ゲームの3者がこの1ファイルを共有する。
//
// 盤面: { w, h, rocks:[[x,y]...], planks:[{len, at}] }
//   x = 0 は手前の岸, x = 1..w は川, x = w+1 は向こう岸。岸は行によらず1つの足場とみなす。
//   at = 'S' (手前の岸に置いてある) または [x1,y1,x2,y2] (最初から川にかかっている)
// 足場 (node): 0 = 手前の岸, 1 = 向こう岸, 2.. = 岩
// 置き場 (slot): 同じ行/列で隣り合う足場の間。距離 1..3 で、板の長さとぴったり同じときだけ置ける。
//   途中に岩がある置き場は存在しない。交差する2枚は同時に置けない。
// 1手: 「いま歩いて行ける板を1枚取り、歩いて行ける側に接する置き場(または手前の岸)に置き直す」
//   板を取ると足場が2つに割れることがある。主人公は、次に板を置く側に立っていたことになる。
//   この1手は必ず逆の1手で戻せる (可逆)。解ける盤面では、何をしても手詰まりにならない。
// 勝ち: 主人公が向こう岸まで歩いて行ける。

export const MAXLEN = 3;
export const S = 0, G = 1;

export function compile(board) {
  const { w, h } = board;
  const grid = new Map();
  const nodes = [{ x: 0, y: -1 }, { x: w + 1, y: -1 }];
  board.rocks.forEach(([x, y]) => { grid.set(x + ',' + y, nodes.length); nodes.push({ x, y }); });
  const slots = [];
  const add = (a, b, x1, y1, x2, y2) =>
    slots.push({ id: slots.length, a, b, x1, y1, x2, y2, len: Math.abs(x2 - x1) + Math.abs(y2 - y1) });
  for (let y = 0; y < h; y++) {
    let prev = S, px = 0;
    for (let x = 1; x <= w + 1; x++) {
      const n = x === w + 1 ? G : grid.get(x + ',' + y);
      if (n === undefined) continue;
      if (x - px <= MAXLEN) add(prev, n, px, y, x, y);
      prev = n; px = x;
    }
  }
  for (let x = 1; x <= w; x++) {
    let prev = -1, py = 0;
    for (let y = 0; y < h; y++) {
      const n = grid.get(x + ',' + y);
      if (n === undefined) continue;
      if (prev >= 0 && y - py <= MAXLEN) add(prev, n, x, py, x, y);
      prev = n; py = y;
    }
  }
  const conflict = slots.map(() => []);
  for (const s of slots) for (const t of slots) {
    if (s.id >= t.id) continue;
    const sh = s.y1 === s.y2, th = t.y1 === t.y2;
    if (sh === th) continue;
    const H = sh ? s : t, V = sh ? t : s;
    if (V.x1 > H.x1 && V.x1 < H.x2 && H.y1 > V.y1 && H.y1 < V.y2) { conflict[s.id].push(t.id); conflict[t.id].push(s.id); }
  }
  const STACK = slots.length;
  const lens = board.planks.map(p => p.len);
  const start = board.planks.map(p => {
    if (p.at === 'S') return STACK;
    const [x1, y1, x2, y2] = p.at;
    const s = slots.find(q => q.x1 === x1 && q.y1 === y1 && q.x2 === x2 && q.y2 === y2);
    if (!s) throw new Error('板が置き場にない: ' + JSON.stringify(p));
    if (s.len !== p.len) throw new Error('板の長さが合わない');
    return s.id;
  });
  for (let i = 0; i < start.length; i++) for (let j = 0; j < i; j++) {
    if (start[i] === STACK || start[j] === STACK) continue;
    if (start[i] === start[j] || conflict[start[i]].includes(start[j])) throw new Error('最初の板が重なっている');
  }
  return { w, h, nodes, slots, conflict, STACK, lens, start, N: nodes.length };
}

// from から歩いて行ける足場の集合 (ビットマスク)。skip 番の板は無いものとして扱う。
export function reach(cb, pos, from, skip = -1) {
  let mask = 1 << from, grew = true;
  while (grew) {
    grew = false;
    for (let i = 0; i < pos.length; i++) {
      if (i === skip || pos[i] === cb.STACK) continue;
      const s = cb.slots[pos[i]], a = (mask >> s.a) & 1, b = (mask >> s.b) & 1;
      if (a !== b) { mask |= (1 << s.a) | (1 << s.b); grew = true; }
    }
  }
  return mask;
}

export const has = (mask, n) => ((mask >> n) & 1) === 1;
export const lowest = mask => 31 - Math.clz32(mask & -mask);
export const initial = cb => ({ pos: cb.start.slice(), at: S });
export const isWin = (cb, st) => has(reach(cb, st.pos, st.at), G);

// 板 i を今の状態で取れるか
export function canTake(cb, st, i, mask = reach(cb, st.pos, st.at)) {
  return st.pos[i] === cb.STACK ? has(mask, S) : has(mask, cb.slots[st.pos[i]].a);
}

// 板 i の行き先一覧。[{to, side}] side = 置くときに主人公が立っている足場
export function targets(cb, st, i) {
  if (!canTake(cb, st, i)) return [];
  const from = st.pos[i], out = [];
  const sides = [];
  if (from === cb.STACK) sides.push(reach(cb, st.pos, st.at, i));
  else {
    const m1 = reach(cb, st.pos, cb.slots[from].a, i);
    sides.push(m1);
    if (!has(m1, cb.slots[from].b)) sides.push(reach(cb, st.pos, cb.slots[from].b, i));
  }
  for (const s of cb.slots) {
    if (s.len !== cb.lens[i] || s.id === from) continue;
    if (st.pos.some((p, j) => j !== i && (p === s.id || cb.conflict[s.id].includes(p)))) continue;
    for (const m of sides) {
      const a = has(m, s.a), b = has(m, s.b);
      if (a || b) { out.push({ to: s.id, side: a ? s.a : s.b }); break; }
    }
  }
  if (from !== cb.STACK && sides.some(m => has(m, S))) out.push({ to: cb.STACK, side: S });
  return out;
}

// 1手進める。違反手は null。
export function apply(cb, st, i, to) {
  const t = targets(cb, st, i).find(q => q.to === to);
  if (!t) return null;
  const pos = st.pos.slice(); pos[i] = to;
  return { pos, at: t.side };
}
