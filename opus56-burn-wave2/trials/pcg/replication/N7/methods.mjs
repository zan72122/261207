// 作り方。どれも返すのは { board, q } (q = 最後の検査の結果) か null。検査はすべて game の chk (全状態の調査) で、W.states に足される。
import { W, parts } from './game.mjs';
// 足してよいか: まだ解けない→解けないままなら可 (V4 は木を足しても解けるようにならないので不可)、解けたなら手詰まり0のときだけ。解ける→手詰まりを増やさないときだけ
const okAdd = (g, a, z) => !a.ok ? (z.ok ? z.dead === 0 : g.growFromUnsolved) : z.ok && z.dead <= a.dead;
// 案1 「足すたびに検査」: 飾りを外した芯 (a は動かせない物だけ、b は正解の手順に要る物だけ) に、1つずつ足す
export function add1by1(g, r, o, method) {
  const s = g.strip(o, method); let b = s.core, q = g.chk(b), left = s.need; const kinds = s.kinds ? r.shuffle(s.kinds) : [];
  if (!q.ok && !g.growFromUnsolved) return null;
  for (const c of r.shuffle(s.cand)) { if (!left) break; const t = g.add(b, c, kinds[left - 1]), z = g.chk(t); if (okAdd(g, q, z)) { b = t; q = z; left--; } }
  return { board: b, q, short: left };
}
// 案2・3 「直す」「直して登る」: 部品を1つ動かしては検査する。手詰まりがあるうちは手詰まりの割合を減らす (最短手数は元より縮めない)。無くなったら、分かれ道を保ったまま手数を伸ばす
const val = q => !q.ok || q.len > 8 ? [0, 0] : q.dead ? [1, -q.dead / q.states] : q.fork ? [3, q.len] : [2, q.len];
export function repair(g, r, o, budget, climb) {
  let b = o.board, q = g.chk(b), n = 1; const L0 = q.ok ? Math.min(q.len, 8) : 1;
  while (n < budget) {
    if (!climb && q.ok && !q.dead && q.len <= 8) break;
    const t = g.mutate(r, b, q); if (!t) { n++; continue; }
    const z = g.chk(t); n++;
    const A = val(q), B = val(z); if (B[0] && z.len < L0 && !(A[0] === 0)) continue;
    if (B[0] > A[0] || (B[0] === A[0] && B[1] >= A[1])) { b = t; q = z; }
  }
  return { board: b, q };
}
// 案4 「1手戻すたびに検査」
// V4: 木と丸太の数を決めて木を先に置き、渡り終えた瞬間から引き戻す。戻した先の状態から全状態を調べ、手詰まりがあればそこで捨てる
//     (手詰まりのある状態へ行ける状態は、必ず手詰まりを持つ。だから捨てても取りこぼさない)。手数の長い状態から順に広げ、budget 回の検査で止める
export function back4(g, r, spec, budget) {
  const { B, h, R } = spec, w = B + R, nbk = parts.bank({ B, h, R }), row = r.int(0, h - 1), cells = r.shuffle(nbk.filter(c => c !== row * w + B - 1));
  const trees = cells.slice(0, spec.trees), extra = cells.slice(spec.trees, spec.trees + spec.logs - R), T = new Set(trees);
  const nb = (c, d) => { const x = c % w, y = (c - x) / w, a = x + [1, -1, 0, 0][d], e = y + [0, 0, 1, -1][d]; return a < 0 || a >= w || e < 0 || e >= h ? -1 : e * w + a; }, OPP = [1, 0, 3, 2];
  let br = 0; for (let i = 0; i < R; i++) br |= 1 << (row * w + B + i);
  const region = (L, br, me) => { const f = [me], m = new Set(f); for (const c of f) for (let d = 0; d < 4; d++) { const n = nb(c, d); if (n >= 0 && !m.has(n) && !L.has(n) && !T.has(n) && (n % w < B || br >> n & 1)) { m.add(n); f.push(n); } } return m; };
  const seen = new Set(), open = [{ L: new Set(extra), br, me: row * w + B + R - 2, len: 0 }]; let best = null, n = 0;
  while (open.length && n < budget) {
    let k = 0; for (let i = 1; i < open.length; i++) if (open[i].len > open[k].len) k = i;
    const s = open.splice(k, 1)[0], reg = region(s.L, s.br, s.me);
    for (const c of s.len ? reg : [s.me]) for (let d = 0; d < 4 && n < budget; d++) {
      const f = nb(c, d), back = nb(c, OPP[d]); if (f < 0 || back < 0 || !region(s.L, s.br, c).has(back)) continue;
      const un = !s.L.has(f) && (s.br >> f & 1); if (!s.L.has(f) && !un) continue; if (!s.len && !(un && d === 0)) continue;
      const L = new Set(s.L); let b2 = s.br; if (un) b2 &= ~(1 << f); else L.delete(f); L.add(c);
      const R2 = region(L, b2, back), key = [...L].sort((x, y) => x - y) + '|' + b2 + '|' + Math.min(...R2); if (seen.has(key)) continue; seen.add(key);
      const board = { cls: spec.cls, B, R, h, trees, logs: [...L], rabbit: Math.min(...R2) }, q = g.chk(board, b2); n++;
      if (!q.ok || q.dead) continue;
      open.push({ L, br: b2, me: back, len: q.len });
      if (!b2 && [...L].every(z => z % w < B) && q.len <= 8 && (!best || (q.fork ? 1 : 0) > (best.q.fork ? 1 : 0) || (q.fork === best.q.fork && q.len > best.q.len))) best = { board: { ...board, rabbit: [...R2].filter(z => z % w < B)[0] }, q };
    }
  }
  return best;
}
// V3: 岩の無い氷から、1手戻すごとに (止める岩を足して) 戻した先から全状態を調べる。手詰まりが無い候補を採り、無ければ手詰まりの割合が最小の候補で続ける。最後に飾りを案1で足す
export function back3(g, r, spec, T, tries) {
  const { w, h } = spec, N4 = [[1, 0], [0, -1], [0, 1], [-1, 0]];
  for (let a = 0; a < 20; a++) {
    const gy = r.int(0, h - 1), rock = new Set(), keep = new Set(), K = (x, y) => x + ',' + y, wall = (x, y) => x < 1 || x > w || y < 0 || y >= h || rock.has(K(x, y));
    let x = r.int(1, w), y = gy, last = 0, steps = 1, stops = [[w + 1, gy]], fail = false; for (let i = x; i <= w; i++) keep.add(K(i, y)); const seen = new Set([K(x, y)]);
    while (!(steps >= T && x === 1)) {
      if (steps >= T + 3) { fail = true; break; }
      let cand = []; for (let d = 0; d < 4; d++) { if (d === last) continue; const [dx, dy] = N4[d], bx = x + dx, by = y + dy; if (bx === w + 1 && by === gy) continue; const need = !wall(bx, by); if (need && (rock.size >= spec.rocks || keep.has(K(bx, by)))) continue;
        for (let u = x - dx, v = y - dy; !wall(u, v); u -= dx, v -= dy) if (!seen.has(K(u, v))) cand.push([d, u, v, need ? [bx, by] : null]); }
      if (steps >= T - 1) { const z = cand.filter(c => c[1] === 1); if (z.length) cand = z; }
      let pick = null, bs = 2; for (const c of r.shuffle(cand).slice(0, tries)) { const rocks = [...rock].map(s => s.split(',').map(Number)); if (c[3]) rocks.push(c[3]); const q = g.chk({ w, h, rocks, sy: 0, gy }, [c[1], c[2]]), v = q.ok ? q.dead / q.states : 1.5; if (v < bs) { bs = v; pick = c; } if (v === 0) break; }
      if (!pick) { fail = true; break; }
      const [d, u, v, nr] = pick, [dx, dy] = N4[d]; if (nr) rock.add(K(...nr)); stops.unshift([x, y]);
      for (let i = x, j = y; ; i -= dx, j -= dy) { keep.add(K(i, j)); if (i === u && j === v) break; } x = u; y = v; last = d; steps++; seen.add(K(x, y));
    }
    if (fail) continue;
    const core = [...rock].map(s => s.split(',').map(Number)), dummy = Array.from({ length: spec.rocks - core.length }, () => [0, 0]);
    return add1by1(g, r, { board: { w, h, rocks: core.concat(dummy), sy: y, gy }, core, stops }, 'b');
  }
  return null;
}
// V4 の別案「戻すたびに検査し、手詰まりが出たら木を足してふさぐ」: 木0本から始める。1手戻して手詰まりが出たら、手順の通り道でない所に木を1本ずつ足し、手詰まりが減る木だけ残す。0にできた手だけ採る
export function back4t(g, r, spec, budget) {
  const { B, h, R } = spec, w = B + R, bk = parts.bank({ B, h, R }), row = r.int(0, h - 1), n0 = W.checks, left = () => W.checks - n0 < budget;
  const nb = (c, d) => { const x = c % w, y = (c - x) / w, a = x + [1, -1, 0, 0][d], e = y + [0, 0, 1, -1][d]; return a < 0 || a >= w || e < 0 || e >= h ? -1 : e * w + a; }, OPP = [1, 0, 3, 2];
  const region = (T, L, br, me) => { const f = [me], m = new Set(f); for (const c of f) for (let d = 0; d < 4; d++) { const n = nb(c, d); if (n >= 0 && !m.has(n) && !L.has(n) && !T.has(n) && (n % w < B || br >> n & 1)) { m.add(n); f.push(n); } } return m; };
  let br = 0; for (let i = 0; i < R; i++) br |= 1 << (row * w + B + i);
  let T = new Set(), L = new Set(r.shuffle(bk.filter(c => c !== row * w + B - 1)).slice(0, spec.logs - R)), me = row * w + B + R - 2, steps = 0, best = null; const keep = new Set([row * w + B - 1]), seen = new Set();
  const mk = (T, L, reg) => ({ cls: spec.cls, B, R, h, trees: [...T], logs: [...L], rabbit: Math.min(...reg) });
  while (left()) {
    const cand = []; for (const c of steps ? region(T, L, br, me) : [me]) for (let d = 0; d < 4; d++) { const f = nb(c, d), back = nb(c, OPP[d]); if (f < 0 || back < 0 || T.has(back) || L.has(back) || (back % w >= B && !(br >> back & 1))) continue; const un = !L.has(f) && (br >> f & 1); if (!L.has(f) && !un) continue; if (!steps && !(un && d === 0)) continue; cand.push([c, d, f, back, un]); }
    let done = false;
    for (const [c, d, f, back, un] of r.shuffle(cand)) {
      if (!left()) break; const L2 = new Set(L); let b2 = br; if (un) b2 &= ~(1 << f); else L2.delete(f); L2.add(c);
      let T2 = new Set(T), reg = region(T2, L2, b2, back); const key = [...L2].sort((x, y) => x - y) + '|' + b2 + '|' + Math.min(...reg); if (seen.has(key)) continue; seen.add(key);
      let q = g.chk(mk(T2, L2, reg), b2);
      if (q.ok && q.dead) for (const z of r.shuffle(bk.filter(z => !keep.has(z) && !L2.has(z) && !T2.has(z) && z !== c && z !== f && z !== back))) { if (T2.size >= spec.trees || !q.dead || !left()) break; const T3 = new Set(T2).add(z), g3 = region(T3, L2, b2, back), q3 = g.chk(mk(T3, L2, g3), b2); if (q3.ok && q3.dead < q.dead) { T2 = T3; q = q3; reg = g3; } }
      if (!q.ok || q.dead) continue;
      T = T2; L = L2; br = b2; me = back; steps++; for (const z of [c, f, back]) keep.add(z); done = true;
      if (!br && [...L].every(z => z % w < B) && q.len <= 8 && (!best || (q.fork && !best.q.fork) || (q.fork === best.q.fork && q.len > best.q.len))) best = { board: { ...mk(T, L, reg), rabbit: [...reg].filter(z => z % w < B)[0] }, q };
      break;
    }
    if (!done) break;
  }
  if (!best) return null;
  let b = best.board, q = best.q; const used = new Set([...keep, ...b.logs]); // 足りない木は、手詰まりを増やさない所へ足す
  for (const c of r.shuffle(bk.filter(z => !used.has(z) && !b.trees.includes(z)))) { if (b.trees.length >= spec.trees) break; const t = { ...b, trees: b.trees.concat(c) }, z = g.chk(t); if (z.ok && !z.dead && (z.fork || !q.fork)) { b = t; q = z; } }
  return { board: b, q, short: spec.trees - b.trees.length };
}
