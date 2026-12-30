// 別実装の審判。rules.mjs・solver.mjs・flow.mjs を一切使わず、盤面の座標と文字列だけでルールを書き直したもの。
// 用途: (1) 解答の再生 (2) 抜き取りで「解けるか・最短手数・手詰まりに入れるか」を総当たりで突き合わせる
const P = (x, y, w) => x <= 0 ? 'near' : x > w ? 'far' : `${x}/${y}`;
const cells = ([x1, y1, x2, y2]) => { const o = []; for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) o.push(`${x}/${y}`); return o; };
export class Referee {
  constructor(board, variant) {
    this.b = board; this.v = variant; this.rock = new Set(board.rocks.map(([x, y]) => `${x}/${y}`));
    this.start = { where: board.planks.map(p => p.at === 'S' ? null : p.at.slice()), who: 'near' };
    this.len = board.planks.map(p => p.len);
    this.places = {}; // 長さごとの、岩や岸にぴったりはまる線分
    for (const L of [1, 2, 3]) { const o = this.places[L] = [];
      for (let y = 0; y < board.h; y++) for (let x = 0; x <= board.w + 1; x++) { if (this.fits([x, y, x + L, y])) o.push([x, y, x + L, y]); if (this.fits([x, y, x, y + L])) o.push([x, y, x, y + L]); } }
  }
  foot(x, y) { return y >= 0 && y < this.b.h && x >= 0 && x <= this.b.w + 1 && (x === 0 || x === this.b.w + 1 || this.rock.has(`${x}/${y}`)); }
  fits(s) { const [x1, y1, x2, y2] = s; if (x1 === x2 && (x1 === 0 || x1 === this.b.w + 1)) return false; if (!this.foot(x1, y1) || !this.foot(x2, y2)) return false; return cells(s).slice(1, -1).every(c => !this.rock.has(c)); }
  walk(where, from) { const got = new Set([from]), todo = [from]; while (todo.length) { const n = todo.pop(); for (const s of where) { if (!s) continue; const a = P(s[0], s[1], this.b.w), b = P(s[2], s[3], this.b.w); const o = a === n ? b : b === n ? a : null; if (o && !got.has(o)) { got.add(o); todo.push(o); } } } return got; }
  won(st) { return this.walk(st.where, st.who).has('far'); }
  play(st, i, dest) { // dest = 線分 または null (手前の岸)。違反なら null
    const from = st.where[i], w = this.b.w, area = this.walk(st.where, st.who);
    if (from ? !area.has(P(from[0], from[1], w)) : !area.has('near')) return null;
    if (!from && !dest) return null;
    if (from && dest && from.join() === dest.join()) return null;
    if (this.v !== 'O' && from) { if (!dest) { if (this.v === 'B') return null; } else if (dest[1] + dest[3] < from[1] + from[3]) return null; }
    const rest = st.where.slice(); rest[i] = null;
    const stands = from ? [P(from[0], from[1], w), P(from[2], from[3], w)] : [st.who];
    const after = where => { for (const s of stands) { const g = this.walk(rest, s); if (!dest) { if (g.has('near')) return { where, who: 'near' }; } else for (const e of [P(dest[0], dest[1], w), P(dest[2], dest[3], w)]) if (g.has(e)) return { where, who: e }; } return null; };
    if (dest) {
      if (dest[2] - dest[0] + dest[3] - dest[1] !== this.len[i] || !this.fits(dest)) return null;
      const mid = new Set(cells(dest).slice(1, -1));
      for (const o of rest) if (o && (o.join() === dest.join() || cells(o).slice(1, -1).some(c => mid.has(c)))) return null;
    }
    const where = rest.slice(); where[i] = dest; return after(where);
  }
  replay(sol) { let st = this.start; if (this.won(st)) return false; for (let j = 0; j < sol.length; j++) { st = this.play(st, sol[j][0], sol[j][1]); if (!st) return false; if (this.won(st) !== (j === sol.length - 1)) return false; } return this.won(st); }
  // 途中で早く渡れてしまってもよい再生 (生成器の手順の確認用)
  replayLoose(sol) { let st = this.start; for (const [i, d] of sol) { st = this.play(st, i, d); if (!st) return false; } return this.won(st); }
  explore() { // 素朴な総当たり (状態は文字列)
    const key = st => st.where.map((s, i) => this.len[i] + (s ? s.join('') : 'n')).sort().join('|') + '#' + [...this.walk(st.where, st.who)].sort()[0];
    const id = new Map([[key(this.start), 0]]), S = [this.start], D = [0], W = [this.won(this.start)], back = [[]]; let best = W[0] ? 0 : -1;
    for (let h = 0; h < S.length; h++) { if (W[h]) continue; for (let i = 0; i < this.len.length; i++) for (const d of [null, ...this.places[this.len[i]]]) { const t = this.play(S[h], i, d); if (!t) continue; const k = key(t); let n = id.get(k); if (n === undefined) { n = S.length; id.set(k, n); S.push(t); D.push(D[h] + 1); W.push(this.won(t)); back.push([]); if (W[n] && best < 0) best = D[n]; } back[n].push(h); } }
    const ok = new Set(), q = []; W.forEach((w, k) => { if (w) { ok.add(k); q.push(k); } }); while (q.length) for (const p of back[q.pop()]) if (!ok.has(p)) { ok.add(p); q.push(p); }
    return { len: best, trap: best >= 0 && ok.size < S.length, n: S.length };
  }
}
