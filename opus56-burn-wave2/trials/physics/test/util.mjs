import { World } from '../src/physics.js';
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const KINDS = ['ball', 'ball', 'star', 'heart'];
export function drop(w, R, kinds = KINDS, top = 0) {
  const k = kinds[R() * kinds.length | 0], r = k === 'ball' ? 17 + R() * 7 : 23 + R() * 5;
  return w.add(k, (R() - 0.5) * (w.width - 80), top || 1300 + R() * 60, r, { a: R() * 6.28, vy: -6 });
}
export function fill(w, R, n, kinds, extra = 400) { while (w.n < n) { for (let i = 0; i < 2 && w.n < n; i++) drop(w, R, kinds); for (let s = 0; s < 4; s++) w.step(); } for (let s = 0; s < extra; s++) w.step(); }
export { World };
