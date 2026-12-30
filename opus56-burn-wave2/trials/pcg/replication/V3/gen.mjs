import { work } from './ice.mjs';
export function rng(seed) { // mulberry32 (本体の src/common.mjs と同じ式)
  let a = seed >>> 0;
  const f = () => { work.n++; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)); f.pick = a => a[Math.floor(f() * a.length)];
  return f;
}
export const CLASSES = {
  S: { w: 6, h: 5, rocks: [4, 7], T: [2, 4] }, M: { w: 8, h: 6, rocks: [6, 10], T: [3, 6] }, L: { w: 10, h: 8, rocks: [10, 16], T: [4, 8] },
};
export const RETRY = 60; // 同じ仕様で60回続けて失敗したら仕様(岩の数・T)を引き直す。両方式同じ
const at = (g, x, y) => { work.n++; return x < 1 || x > g.w || y < 0 || y >= g.h ? 1 : g.a[y * g.w + x - 1]; };
const mk = (w, h) => ({ w, h, a: new Uint8Array(w * h), n: 0 });
const put = (g, x, y) => { work.n++; g.a[y * g.w + x - 1] = 1; g.n++; };
const list = g => { const o = []; for (let y = 0; y < g.h; y++) for (let x = 1; x <= g.w; x++) if (g.a[y * g.w + x - 1]) o.push([x, y]); return o; };
const N4 = [[1, 0], [0, -1], [0, 1], [-1, 0]];
// 両方式で共通の「でたらめに岩を足す」。ng(x,y) のマスは避ける
function scatter(r, g, k, ng) { for (let t = 0; g.n < k; t++) { if (t > 40 * g.w * g.h) return false; const x = r.int(1, g.w), y = r.int(0, g.h - 1); if (!at(g, x, y) && !ng(x, y)) put(g, x, y); } return true; }

// 局所の制約 (盤面の一部を見れば分かるものだけ。全体として渡れるかは見ない)
export function localOK(g, sy, gy) {
  if (at(g, 1, sy) || at(g, g.w, gy)) return false;                       // C0 始まりのマスと、開いた所の前に岩がない
  if (!N4.some(([dx, dy]) => !at(g, 1 + dx, sy + dy))) return false;      // C1 始まりから1手は動ける
  let ok = false;                                                          // C2 開いた所へまっすぐ入れる列の中に、たてから来て止まれるマス (または始まり) がある
  for (let x = g.w; x >= 1 && !at(g, x, gy); x--) { if (x === 1 && sy === gy) ok = true; if (at(g, x, gy - 1) !== at(g, x, gy + 1)) ok = true; if (ok) break; }
  if (!ok) return false;
  for (const [x, y] of list(g)) if (!N4.some(([dx, dy]) => !at(g, x + dx, y + dy))) return false; // C3 どの岩にも、となりに氷のマスがある
  return true;
}
// (a) でたらめに置いて、局所の制約を満たすまで引き直す
export function genA(r, c, filter = localOK) {
  let k;
  for (let n = 1; ; n++) {
    if (n % RETRY === 1) k = r.int(...c.rocks);
    const g = mk(c.w, c.h), sy = r.int(0, c.h - 1), gy = r.int(0, c.h - 1);
    scatter(r, g, k, () => false);
    if (filter(g, sy, gy)) return { b: { w: c.w, h: c.h, rocks: list(g), sy, gy }, attempts: n };
  }
}
export const onlyC0 = (g, sy, gy) => !at(g, 1, sy) && !at(g, g.w, gy);
// (b) 逆向き。protect=false は「前の手順の通り道を守らない」素朴版 (壊れ方を数えるため)
export function genB(r, c, protect = true, stat = {}, aim = true) {
  let k, T;
  for (let n = 1; ; n++) {
    if (n % RETRY === 1) { k = r.int(...c.rocks); T = r.int(...c.T); }
    const o = tryB(r, c, k, T, protect, stat, aim);
    if (o) return { ...o, attempts: n };
  }
}
function tryB(r, c, k, T, protect, stat, aim) {
  const { w, h } = c, g = mk(w, h), keep = new Uint8Array(w * h), K = (x, y) => y * w + x - 1, gy = r.int(0, h - 1);
  let x = r.int(1, w), y = gy, guarded = 0, hit = 0; // 最後の手: (x,gy) から右へすべって開いた所に入る
  for (let i = x; i <= w; i++) { work.n++; keep[K(i, y)] = 1; }
  const moves = [0], stops = [[w + 1, gy]], seen = new Set([K(x, y)]);
  while (!(moves.length >= T && x === 1)) {
    if (moves.length >= T + 3) return null;
    // 「(x,y) に向き d ですべって来て止まった」とすると、止める岩が (x,y)+d に要る。来た元 q は反対側のどこか
    const cand = [];
    for (let d = 0; d < 4; d++) {
      if (d === moves[0]) continue;                                        // 同じ向きに2回続けてすべることはない
      const [dx, dy] = N4[d], bx = x + dx, by = y + dy; let need = false;
      if (bx === w + 1 && by === gy) continue;                             // そこは開いた所。止まれずに入ってしまう
      if (!at(g, bx, by)) { if (g.n >= k) continue; if (keep[K(bx, by)]) { guarded++; if (protect) continue; } need = true; }
      for (let qx = x - dx, qy = y - dy; !at(g, qx, qy); qx -= dx, qy -= dy) if (!seen.has(K(qx, qy))) cand.push([d, qx, qy, need]);
    }
    if (!cand.length) return null;
    // aim: そろそろ終えてよい手数なら、手前の岸の列へ戻れる候補を優先する (本体の (b) の「岸に近づく戻し方を優先」にあたる)
    const near = aim && moves.length >= T - 1 ? cand.filter(q => q[1] === 1) : [];
    const [d, qx, qy, need] = r.pick(near.length ? near : cand), [dx, dy] = N4[d];
    if (need) { if (keep[K(x + dx, y + dy)]) hit++; put(g, x + dx, y + dy); }
    moves.unshift(d); stops.unshift([x, y]);
    for (let i = x, j = y; ; i -= dx, j -= dy) { work.n++; keep[K(i, j)] = 1; if (i === qx && j === qy) break; }
    x = qx; y = qy; seen.add(K(x, y));
  }
  const core = list(g);
  if (!protect && at(g, 1, y)) return null;
  // 残りは飾りの岩。通り道を避ける (素朴版は始まりのマスだけ避ける)
  if (!scatter(r, g, k, (i, j) => protect ? keep[K(i, j)] : i === 1 && j === y)) return null;
  stat.guarded = (stat.guarded || 0) + guarded; if (guarded) stat.guardedBoards = (stat.guardedBoards || 0) + 1;
  return { b: { w, h, rocks: list(g), sy: y, gy }, core, moves, stops, steps: moves.length, hit, g };
}
