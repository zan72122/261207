// 安い判定の部品。どれも「実際の状態」を1つも展開しない (BFS をしない)。
// kind: 必要 = 解ける盤面なら必ず通る (証明の筋を書き、run.mjs が BFS で偽陰性0を確かめる)
//       目安 = 解ける盤面も捨てる / 十分 = 通れば必ず解ける (解ける盤面も捨てる)
import { initial, reach, has, targets, S, G } from '../../src/rules.mjs';

export const stat = { n: 0 }; // cb.slots を通らずに置き場を見た回数 (手間の計数用)
export const notWon = cb => !has(reach(cb, cb.start, S), G); // C3
export const firstMove = cb => { const st = initial(cb); return cb.lens.some((_, i) => targets(cb, st, i).length > 0); }; // 必要: 渡れていないなら最初の1手が要る

// 目安: 手持ちの長さの置き場をたどる最短の枚数 <= 板の枚数 (使い回しを忘れた下限)
export function staticCount(cb) {
  const u = new Set(cb.lens), d = new Array(cb.N).fill(99); d[S] = 0;
  for (let k = 0; k < cb.lens.length; k++) { const nx = d.slice(); for (const s of cb.slots) if (u.has(s.len)) { nx[s.b] = Math.min(nx[s.b], d[s.a] + 1); nx[s.a] = Math.min(nx[s.a], d[s.b] + 1); } nx.forEach((v, i) => d[i] = v); }
  return d[G] <= cb.lens.length;
}
export const totalLen = cb => cb.lens.reduce((a, b) => a + b, 0) >= cb.w + 1; // 目安: 板の長さの合計 >= 岸から岸の距離

// 最初に手の届く板 (岸に置いてある / 岸から歩いて行ける)
function startInfo(cb) {
  const m = reach(cb, cb.start, S), hand = [0, 0, 0, 0], stray = [];
  cb.start.forEach((p, i) => { if (p === cb.STACK || has(m, cb.slots[p].a)) hand[cb.lens[i]]++; else stray.push(p); });
  return { hand, stray };
}
// 目安: 手の届く板のうち2枚を使って、岸から2つ目の岩 (または向こう岸) まで進める
export function twoStep(cb) {
  const { hand } = startInfo(cb);
  for (const s of cb.slots) if ((s.a === S || s.b === S) && hand[s.len]) {
    const n = s.a === S ? s.b : s.a; if (n === G) return true; hand[s.len]--;
    for (const t of cb.slots) if (t.id !== s.id && hand[t.len] && (t.a === n || t.b === n) && t.a !== S && t.b !== S && !cb.conflict[s.id].includes(t.id)) { hand[s.len]++; return true; }
    hand[s.len]++;
  }
  return false;
}

// 必要 (置きっぱなしの緩和): 一度手が届いた板は、同時に何か所にでも置けることにする。それでも向こう岸に届かなければ解けない。
// 証明: 実際の手順で行ける足場・取れる板は、手数の帰納法ですべてこの緩和でも行け、取れる。まだ取れない板がふさぐ置き場は、取れるようになるまで本当に使えない。
export function relax(cb) {
  const R = new Uint8Array(cb.N), act = cb.start.map(p => p === cb.STACK); R[S] = 1;
  const types = [0, 0, 0, 0]; cb.lens.forEach((l, i) => { if (act[i]) types[l]++; });
  for (let ch = true; ch;) {
    ch = false;
    cb.start.forEach((p, i) => { if (act[i]) return; const s = cb.slots[p]; if (R[s.a] || R[s.b]) { act[i] = true; types[s.len]++; R[s.a] = R[s.b] = 1; ch = true; } });
    for (const s of cb.slots) if (types[s.len] && R[s.a] !== R[s.b] && !blocked(cb, act, s.id)) { R[s.a] = R[s.b] = 1; ch = true; }
    if (R[G]) return true;
  }
  return false;
}
function blocked(cb, act, id) { for (let i = 0; i < act.length; i++) if (!act[i] && (cb.start[i] === id || cb.conflict[id].includes(cb.start[i]))) return true; return false; }

// 必要 (運びの緩和) = 「板の枚数で届くか」を使い回しに正しく直した版。
// 長さLの板を置き場 r から s へ移せるのは、r の端と s の端が「ほかの板だけ」で同時につながっているときだけ。
// ほかの板は、それぞれ別の板で、その長さの枚数以内で、置けると分かっている置き場にあり、互いに交差しない。
// 緩めている点: ほかの板がその並びに「同時に」本当に並べられるかは見ない。
// 証明: 実際の1手では、板を取った後の主人公のまわり (連結成分) に r の端と s の端があり、それをつなぐのは今ある別々の板。帰納法で全ての置き場が live に入る。
export function carry(cb) {
  const k = cb.lens.length, R = new Uint8Array(cb.N), act = cb.start.map(p => p === cb.STACK), cnt = [0, 0, 0, 0], stack = [0, 0, 0, 0];
  const live = new Uint8Array(cb.slots.length); R[S] = 1;
  cb.lens.forEach((l, i) => { if (act[i]) { cnt[l]++; stack[l] = 1; } });
  const adj = Array.from({ length: cb.N }, () => []);
  for (const s of cb.slots) if (cb.lens.includes(s.len)) { adj[s.a].push(s); adj[s.b].push(s); }
  let ch;
  const wake = () => { for (let g = true; g;) { g = false; cb.start.forEach((p, i) => { if (act[i]) return; const s = cb.slots[p]; if (R[s.a] || R[s.b]) { act[i] = true; cnt[s.len]++; live[p] = 1; R[s.a] = R[s.b] = 1; g = ch = true; } }); } };
  const path = [];
  const clash = id => { stat.n += path.length; for (const p of path) if (p === id || cb.conflict[id].includes(p)) return true; return false; };
  const go = (n, L, r, seen) => {
    if (n === S && !stack[L]) { stack[L] = 1; ch = true; }
    for (const s of adj[n]) {
      stat.n++;
      const id = s.id, m = s.a === n ? s.b : s.a;
      if (id === r) continue;
      if (s.len === L && !live[id] && !clash(id) && !blocked(cb, act, id)) { live[id] = 1; R[s.a] = R[s.b] = 1; ch = true; }
      if (live[id] && cnt[s.len] && !((seen >> m) & 1) && !clash(id)) { cnt[s.len]--; path.push(id); go(m, L, r, seen | 1 << m); path.pop(); cnt[s.len]++; }
    }
  };
  for (ch = true; ch;) {
    ch = false; wake(); if (R[G]) return true;
    for (let L = 1; L <= 3; L++) if (cnt[L]) {
      cnt[L]--;
      if (stack[L]) go(S, L, -1, 1 << S);
      for (const s of cb.slots) if (s.len === L && live[s.id]) { go(s.a, L, s.id, 1 << s.a); go(s.b, L, s.id, 1 << s.b); }
      cnt[L]++;
      if (R[G]) return true;
    }
  }
  return false;
}

// 十分1 (一気がけ): 手の届く板を岸に集め、岸から順にかけるだけで向こう岸に届く (使い回しなし)。漂う板は動かさず、踏むだけ。
// 十分2 (1枚運び): 上の一気がけで作った足場から、残した板のうち1枚を何度でもかけ直して進むと届く。
function build(cb, walker) {
  const { hand, stray } = startInfo(cb), path = [], st = new Set(stray);
  const adj = Array.from({ length: cb.N }, () => []); for (const s of cb.slots) { adj[s.a].push(s); adj[s.b].push(s); }
  const bad = id => st.has(id) || cb.conflict[id].some(q => st.has(q) || path.includes(q)) || path.includes(id);
  const free = R => { for (let g = true; g;) { g = false; for (const p of stray) { const s = cb.slots[p]; if (((R >> s.a) ^ (R >> s.b)) & 1) { R |= 1 << s.a | 1 << s.b; g = true; } } } return R; };
  const go = R => {
    if (has(R, G)) return true;
    if (walker) for (let L = 1; L <= 3; L++) if (hand[L]) { let W = R; for (let g = true; g;) { g = false; for (const s of cb.slots) if (s.len === L && ((W >> s.a) ^ (W >> s.b)) & 1 && !bad(s.id)) { W = free(W | 1 << s.a | 1 << s.b); g = true; } } if (has(W, G)) return true; }
    for (const s of cb.slots) if (hand[s.len] && ((R >> s.a) ^ (R >> s.b)) & 1 && !bad(s.id)) { hand[s.len]--; path.push(s.id); const ok = go(free(R | 1 << s.a | 1 << s.b)); path.pop(); hand[s.len]++; if (ok) return true; }
    return false;
  };
  return go(1 << S);
}
export const suffStatic = cb => build(cb, false);
export const suffWalk = cb => build(cb, true);
