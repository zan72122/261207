// 確かめ用の別の書き方。game.mjs も V1/V3/V4 も読み込まない。盤面を文字の地図にして1マスずつ歩き、状態は文字列で覚え、
// 「あと何手で勝てるか」を、変わらなくなるまで塗り直して求める (chk は幅優先＋逆向きの印つけ)。
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function count(first, step, cap = 60000) { // step(状態) = '勝ち' なら null、そうでなければ次の状態の列
  const no = new Map([[first, 0]]), all = [first], next = [];
  for (let i = 0; i < all.length; i++) { const l = step(all[i]); next.push(l && [...new Set(l)].map(s => { if (!no.has(s)) { no.set(s, all.length); all.push(s); } return no.get(s); })); if (all.length > cap) throw new Error('多すぎる'); }
  const D = next.map(l => l ? 1e9 : 0); let ch = true; while (ch) { ch = false; for (let i = all.length - 1; i >= 0; i--) if (next[i]) for (const t of next[i]) if (D[t] + 1 < D[i]) { D[i] = D[t] + 1; ch = true; } }
  return { states: all.length, dead: D.filter(v => v >= 1e9).length, len: D[0] >= 1e9 ? -1 : D[0], choice: next.some((l, i) => l && l.filter(t => t !== i).length > 1), detour: next.some((l, i) => l && l.some(t => t !== i && D[t] >= D[i])) };
}
export function V1(b) { // 状態 = かけた板 "x,y,向き,長さ" を並べた文字列
  const rock = new Set(b.rocks.map(String)), spot = (x, y) => x <= 0 ? 'S' : x > b.w ? 'G' : rock.has(x + ',' + y) ? x + ',' + y : '', hand0 = [0, 0, 0, 0], fixed = [];
  for (const p of b.planks) if (p.at === 'S') hand0[p.len]++; else fixed.push([p.at[0], p.at[1], p.at[0] === p.at[2] ? 1 : 0, p.len].join());
  const body = s => { const [x, y, v, l] = s.split(',').map(Number), o = []; for (let i = 1; i < l; i++) o.push(v ? x + ',' + (y + i) : (x + i) + ',' + y); return { ends: [spot(x, y), v ? spot(x, y + l) : spot(x + l, y)], o }; };
  const every = []; for (let x = 0; x <= b.w; x++) for (let y = 0; y < b.h; y++) for (let l = 1; l <= 3; l++) for (const v of [0, 1]) { if (v ? (x === 0 || y + l >= b.h) : x + l > b.w + 1) continue; const s = [x, y, v, l].join(), z = body(s); if (z.ends[0] && z.ends[1] && !z.o.some(c => rock.has(c))) every.push({ s, l, ...z }); }
  const at = new Map(every.map(e => [e.s, e]));
  return count('', st => {
    const mine = st ? st.split(' ') : [], lie = [...mine, ...fixed].map(s => at.get(s)), wet = new Set(lie.flatMap(e => e.o)), on = new Set(lie.map(e => e.s)), hand = hand0.slice(); for (const s of mine) hand[at.get(s).l]--;
    const go = new Set(['S']); for (let k = 0; k <= lie.length; k++) for (const e of lie) if (go.has(e.ends[0]) || go.has(e.ends[1])) { go.add(e.ends[0]); go.add(e.ends[1]); }
    if (go.has('G')) return null;
    return every.filter(e => hand[e.l] > 0 && !on.has(e.s) && (go.has(e.ends[0]) || go.has(e.ends[1])) && !e.o.some(c => wet.has(c))).map(e => [...mine, e.s].sort().join(' '));
  });
}
export function V3(b) {
  const m = new Map(b.rocks.map(c => [String(c), 1])), ice = (x, y) => (x === b.w + 1 && y === b.gy) || (x >= 1 && x <= b.w && y >= 0 && y < b.h && !m.has(x + ',' + y)), goal = (b.w + 1) + ',' + b.gy;
  return count('1,' + b.sy, s => { if (s === goal) return null; const o = []; for (const [dx, dy] of D4) { let [x, y] = s.split(',').map(Number), n = 0; while (x <= b.w && ice(x + dx, y + dy)) { x += dx; y += dy; n++; } if (n) o.push(x + ',' + y); } return o; });
}
export function V4(b) { // 状態 = 地図の文字列 + うさぎの居場所の代表。 .岸 T木 o丸太 ~水 =橋 0橋の上の丸太
  const W = b.B + b.R, H = b.h, a = []; for (let i = 0; i < W * H; i++) a.push(i % W < b.B ? '.' : '~'); b.trees.forEach(t => a[t] = 'T'); b.logs.forEach(l => a[l] = 'o');
  const walk = (g, from) => { const s = new Set([from]), q = [from]; while (q.length) { const c = q.pop(), x = c % W; for (const n of [x + 1 < W ? c + 1 : -1, x ? c - 1 : -1, c + W, c - W]) if (n >= 0 && n < W * H && !s.has(n) && (g[n] === '.' || g[n] === '=')) { s.add(n); q.push(n); } } return s; };
  const name = (g, from) => { let k = 99; for (const c of walk(g, from)) if (c < k) k = c; return g.join('') + k; };
  return count(name(a, b.rabbit), s => {
    const g = [...s.slice(0, W * H)], area = walk(g, +s.slice(W * H)); for (const c of area) if (c % W === W - 1) return null;
    const o = []; for (const c of area) { const x = c % W, y = (c - x) / W; for (const [dx, dy] of D4) { const x1 = x + dx, y1 = y + dy, x2 = x1 + dx, y2 = y1 + dy; if (x2 < 0 || x2 >= W || y2 < 0 || y2 >= H) continue; const p = y1 * W + x1, t = y2 * W + x2; if ((g[p] !== 'o' && g[p] !== '0') || !'.~='.includes(g[t])) continue;
      const n = g.slice(); n[p] = g[p] === 'o' ? '.' : '='; n[t] = g[t] === '~' ? '=' : g[t] === '=' ? '0' : 'o'; o.push(name(n, p)); } } return o;
  });
}
