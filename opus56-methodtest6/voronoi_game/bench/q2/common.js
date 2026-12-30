// 実測で使う岩の大きさと、段階1つぶんの並び（stage2・stage3 の置き方に合わせて 小5・中4・大3 ＝12個）
import { rng } from '../../src/core/rng.js';
// 値は src/game/rocks.js の SIZE と同じ。G だけは問いの条件（半径2m・120個）
export const SIZES = {
  S: { rock: { radius: 0.34, level: 3 }, n: 12, cavity: 0.34, focus: 0.3 },
  M: { rock: { radius: 0.6, level: 4 }, n: 26, cavity: 0.42, focus: 0.5 },
  L: { rock: { radius: 0.95, level: 4 }, n: 44, cavity: 0.46, focus: 0.5 },
  G: { rock: { radius: 2.0, level: 5 }, n: 120, cavity: 0.62, focus: 0.5 },
};
export const STAGE = [...'SSSSSMMMMLLL'];
// たたく所：岩の上半分〜横の、向き d の表面
export const surf = (s, d) => { const q = s.R(d[0], d[1], d[2]); return [d[0] * q * s.sc[0], d[1] * q * s.sc[1], d[2] * q * s.sc[2]]; };
export function tapDir(r) { let d; do d = r.dir(); while (d[1] < 0 || d[1] > 0.97); return d; }
// C：先に用意しておく6つの向き（真上と、少し上を向いた横まわり5つ）
export const DIRS6 = [[0, 1, 0], ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * 2 * Math.PI, y = 0.34, h = Math.sqrt(1 - y * y); return [Math.cos(a) * h, y, Math.sin(a) * h]; })];
export const nearest6 = (d) => { let b = 0, m = -2; DIRS6.forEach((q, i) => { const s = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (s > m) { m = s; b = i; } }); return b; };
export const optA = (z, seed) => ({ n: SIZES[z].n, cavity: SIZES[z].cavity, seed });
export const optB = (z, seed, impact, focus = SIZES[z].focus) => ({ n: SIZES[z].n, cavity: SIZES[z].cavity, seed, impact, focus });
export const med = (a) => pct(a, 0.5);
export const pct = (a, p) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(b.length * p))] : NaN; };
export const stat = (a) => ({ 最小: +Math.min(...a).toFixed(3), 中央: +med(a).toFixed(3), p95: +pct(a, 0.95).toFixed(3), 最大: +Math.max(...a).toFixed(3) });
// ArrayBuffer の合計（同じ入れ物を2度数えない）
export function bytes(o, seen = new Set()) {
  let b = 0;
  const go = (v) => { if (!v || typeof v !== 'object') return; if (ArrayBuffer.isView(v)) { if (!seen.has(v.buffer)) { seen.add(v.buffer); b += v.buffer.byteLength; } return; } if (Array.isArray(v) && typeof v[0] === 'number') return; for (const k in v) if (typeof v[k] === 'object') go(v[k]); };
  go(o); return b;
}
export const gpuBytes = (f) => f.position.byteLength + f.normal.byteLength + f.edge.byteLength + f.id.byteLength + f.index.byteLength;
export { rng };
