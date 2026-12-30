// 問い1の測定部品。Node・ブラウザ・実機ページで同じ物を使う
import { makeRock, octTable } from '../../src/core/rockshape.js';
import { fracture } from '../../src/core/voronoi.js';

export const COUNTS = [10, 25, 50, 100, 200];
export const CAVITY = 0.42;
const now = () => performance.now();
export const round = (x, d = 3) => Math.round(x * 10 ** d) / 10 ** d;

export function stat(a) {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y), q = (p) => s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))];
  return { n: s.length, min: round(s[0]), med: round(q(0.5)), p95: round(q(0.95)), max: round(s[s.length - 1]), mean: round(s.reduce((x, y) => x + y, 0) / s.length) };
}
// 時計の刻み（Safari は 1ms と粗い。粗いときは何回もまとめて測る）
export function clockStep() {
  let m = 1e9;
  for (let i = 0; i < 12; i++) { const a = now(); let b = a; while (b === a) b = now(); m = Math.min(m, b - a); }
  return m;
}

const cache = new Map();
export function rock(i, level = 4) {
  const k = level * 100000 + i;
  if (!cache.has(k)) cache.set(k, makeRock(i * 37 + 5, { radius: 0.6, level }));
  return cache.get(k);
}
// たたいた点：手前の上寄り。岩ごとに少しずつ変える
export function impactOf(s, i) {
  const a = i * 2.399, d = [0.55 * Math.cos(a), 0.62, 0.55 * Math.sin(a) + 0.25], l = Math.hypot(...d), u = d.map((v) => v / l), q = s.R(...u);
  return [u[0] * q * s.sc[0], u[1] * q * s.sc[1], u[2] * q * s.sc[2]];
}
export const cut = (i, n, cavity = CAVITY, level = 4, salt = 0) => { const s = rock(i, level); return fracture(s, { n, seed: i * 11 + 3 + salt, impact: impactOf(s, i), cavity }); };

// 1) 最初の1回（計算の機械語がまだ用意されていない状態）から数回分。必ず「まっさらな環境」で、いちばん先に呼ぶ
//    ゲームと同じく、岩の用意（形と表）は読み込み中に済んでいるものとして時間に入れない
export function coldRun(n, { cavity = CAVITY, level = 4, calls = 10, stage = 12, warm = 0, warmN = 0 } = {}) {
  for (let i = 0; i < stage; i++) octTable(rock(i, level));
  const w0 = now();
  for (let k = 0; k < warm; k++) cut(900 + k, warmN || n, cavity, k % 2 ? 3 : 3); // 空打ち：読み込み中に粗い岩を割っておく
  const warmMs = now() - w0, t = [];
  for (let i = 0; i < calls; i++) { const a = now(); cut(i % stage, n, cavity, level); t.push(round(now() - a)); }
  return { t, warmMs: round(warmMs) };
}

// 2) 温まった後。岩 rocks 種 × reps 回。rep をまとめるのは時計が粗い端末だけ
export function warmGen({ counts = COUNTS, levels = [3, 4], cavities = [0, CAVITY], rocks = 32, reps = 3, step = 0.01 } = {}) {
  const out = [];
  for (const level of levels) {
    for (let i = 0; i < rocks; i++) rock(i, level);
    for (const cavity of cavities) for (const n of counts) {
      const pack = step > 0.2 ? Math.max(1, Math.round(120 / (n + 20))) : 1; // 1ms 刻みなら、数回の平均を1標本にする
      for (let k = 0; k < Math.max(4, Math.round(300 / (n + 10))); k++) cut(k % rocks, n, cavity, level, 7);
      const all = [], best = new Array(rocks).fill(1e9); let verts = 0, tris = 0, pieces = 0;
      for (let r = 0; r < reps; r++) for (let i = 0; i < rocks; i++) {
        const a = now(); let f; for (let k = 0; k < pack; k++) f = cut(i, n, cavity, level, r);
        const d = (now() - a) / pack; all.push(d); if (d < best[i]) best[i] = d;
        if (!r) { verts += f.vertexCount; tris += f.index.length / 3; pieces += f.frags.filter(Boolean).length; }
      }
      out.push({ n, level, cavity, pack, ms: stat(all), best: stat(best), verts: Math.round(verts / rocks), tris: Math.round(tris / rocks), pieces: round(pieces / rocks, 1) });
    }
  }
  return out;
}
