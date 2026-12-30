// 盤面モジュールの試験。src/board.js の判定を信用せず、別の書き方の検証器と突き合わせる。
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import * as B from '../src/board.js';
import { POOL } from '../src/pool.js';

// 第2の検証器: 向きは角度で、対応づけは総当たりの順列で調べる。board.js の関数を使わない。
const perms = (a, n) => n === 0 ? [[]] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)], n - 1).map((p) => [x, ...p]));
const nearOf = (b, q) => b.landmarks.filter((m) => { const d = (m.c - q.c) ** 2 + (m.r - q.r) ** 2; return d === 1 || d === 2; });
const angle = (dc, dr) => Math.atan2(dr, dc) * 180 / Math.PI;
const apart = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
function candidates2(b, clue, dug) {
  return b.spots.map((q, s) => s).filter((s) => {
    if (dug.includes(s)) return false;
    const near = nearOf(b, b.spots[s]);
    if (clue.kind === 's') return clue.heard.filter((t) => !near.map((m) => m.type).includes(t)).length === 0;
    if (near.length < clue.seen.length) return false;
    return perms(near, clue.seen.length).some((p) => p.every((m, i) => m.type === clue.seen[i].type &&
      apart(angle(m.c - b.spots[s].c, m.r - b.spots[s].r), angle(clue.seen[i].dc, clue.seen[i].dr)) < 46));
  });
}
function solve2(b) {
  const dug = []; let clue = b.clues[0];
  for (;;) {
    if (!(clue.heard || clue.seen).length) return false;
    const c = candidates2(b, clue, dug);
    if (c.length !== 1) return false;
    dug.push(c[0]);
    if (c[0] === b.chain[b.chain.length - 1]) return true;
    const at = b.chain.indexOf(c[0]); if (at < 0) return false;
    clue = b.clues[at + 1];
  }
}

let n = 0, agreeYes = 0, agreeNo = 0;
for (const st of B.STAGES) for (let i = 0; i < 4000; i++) for (const g of [B.generateRandom(st, 77_000 + i), B.generateReverse(st, 77_000 + i, undefined, { check: i % 2 === 0 }), B.generateForward(st, 77_000 + i)]) {
  const a = B.solve(g).ok, b = solve2(g);
  assert.equal(a, b, `2つの検証器が食い違う: stage ${st.id} seed ${g.seed} ${g.method}`);
  if (a) agreeYes++; else agreeNo++; n++;
}
console.log(`検証器2本の一致: ${n} 枚 (可解 ${agreeYes} / 不可解 ${agreeNo})`);

// 同じ種からは同じ盤面
for (const st of B.STAGES) assert.deepEqual(B.generateReverse(st, 5), B.generateReverse(st, 5));

// 可解な盤面に「同じ景色の砂山」を1つ足す。形は正しく、手がかりも元のまま。検証器だけが気づける壊れ方。
let twins = 0, noRoom = 0;
for (const st of B.STAGES) for (let i = 0; i < 400; i++) {
  const g = B.generateReverse(st, 88_000 + i), taken = (q) => [...g.landmarks, ...g.spots].some((o) => o.c === q.c && o.r === q.r);
  // 足す場所は第2の検証器の言葉で探す: どれかの手がかりに当てはまって見える空きマス
  const room = B.islandCells(st).filter((q) => !taken(q)).find((q) => { const b = { ...g, spots: [...g.spots, q] }; return g.clues.some((c) => candidates2(b, c, []).includes(g.spots.length)); });
  if (!room) { noRoom++; continue; }
  const bad = { ...structuredClone(g), spots: [...g.spots, room] };
  assert.equal(B.solve(bad).ok, false, `同じ景色の砂山を見逃した: 段階${st.id} 種${g.seed}`); assert.equal(solve2(bad), false); twins++;
}
console.log(`同じ景色の砂山を足した盤面: ${twins} 枚すべてを検証器が不可解と判定 (足せる空きがない ${noRoom} 枚)`);

// 手がかりと中身を食い違わせた盤面は、形の検査が落とす
let caught = 0;
for (const st of B.STAGES) for (let i = 0; i < 400; i++) { const bad = structuredClone(B.generateReverse(st, 88_000 + i)); [bad.chain[0], bad.chain[1]] = [bad.chain[1], bad.chain[0]]; caught += !B.wellFormed(bad); }
assert.equal(caught, 1600); console.log(`手がかりと中身が食い違う盤面: ${caught}/1600 を形の検査が検出`);

// 本編プールを両方の検証器で全数確認
let pool = 0;
POOL.forEach((rows, id) => rows.forEach((r) => { const b = B.unpack(id, r); assert(B.shippable(b)); assert(B.friendly(b)); assert(solve2(b)); pool++; }));
console.log(`本編プール: ${pool} 枚すべて、検証器2本で可解・隠れなし・形も正しい・5歳児向けの条件も満たす`);
writeFileSync(new URL('../data/test-board.json', import.meta.url), JSON.stringify({ boards: n, solvable: agreeYes, duplicated: twins, tampered: caught, pool }));
