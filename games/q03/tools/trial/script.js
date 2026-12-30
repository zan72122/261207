// 検証用の台本。同じ入力列を、外見なし（node）と外見あり（ブラウザ）の両方へ流す。
// 1周目 S1 → 2周目 S2 → 3周目 S3 → 雲に乗る → 虹の滑り台。歩きと登りは、1回目はふつう、2回目は長押しと連打で、全速のまま階段へ駆けこむ。歩く・走る・登る・座る・滑る・跳ぶ・喜ぶ・くるりを全部通る。
import { Hero } from '../../src/game/hero.js';
import { FINALE } from '../../src/core/layout.js';
export function play({ seconds = 100, dt = 1 / 60, onFrame, hero = new Hero(7), noise = 0 } = {}) {
  const N = Math.round(seconds / dt); let lap = 0, landT = -1, cloudT = -1, t = 0; hero.autoStart = 1e9; const seen = {};
  for (let i = 0; i < N; i++) {
    t += dt; const s = hero.state, k = hero.t; hero.look = [.5 * Math.sin(t * .7), .15 * Math.sin(t * 1.1)];
    const input = { hold: s === 'walk' && (lap >= 2 || Math.sin(t * .8) > .4) || s === 'climb' && lap >= 2, steer: s === 'slide' && Math.sin(t * .9) > -.2 ? Math.sin(t * 1.9) : null };
    if (s === 'ready' && k > .8) hero.tap(); if (s === 'slide' && Math.floor(t / 2.3) !== Math.floor((t - dt) / 2.3)) hero.tap();
    if (s === 'walk' && Math.floor(t / 4.1) !== Math.floor((t - dt) / 4.1)) hero.spin();
    if (s === 'climb' && lap >= 2 && Math.floor(t / .3) !== Math.floor((t - dt) / .3)) hero.tap();
    if (s === 'cheer') { if (landT < 0) { landT = t; lap++; } if (t - landT > 2.2) { landT = -1; if (lap >= 3) { cloudT = 0; hero.cloud = { p: hero.p.slice(), yaw: .3 }; hero.board(); } else { hero.setStage(lap); hero.walk(); } } }
    if (s === 'ride') { cloudT += dt; const a = Math.min(1, cloudT / 2); hero.cloud = { p: [7 - 11 * a, 1 + 13 * a, 3 - 10 * a], yaw: .3 + a }; if (cloudT > 2.4) { hero.release(FINALE, 1.72); } }
    const P = hero.update(dt, input); hero.ev.length = 0; seen[hero.state] = (seen[hero.state] || 0) + 1; onFrame?.(P, i, t, hero);
  } return { frames: N, seen };
}
export const record = (o = {}) => { const out = []; const r = play({ ...o, onFrame: (P, i, t, h) => { o.onFrame?.(P, i, t, h); P.dump(out); } }); return { ...r, data: Float64Array.from(out), width: out.length / r.frames }; };
export function compare(a, b) { let bits = 0, max = 0, first = -1; const A = new BigUint64Array(a.buffer), B = new BigUint64Array(b.buffer); if (A.length !== B.length) return { bits: Infinity, max: Infinity, first: 0 }; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) { bits++; if (first < 0) first = i; max = Math.max(max, Math.abs(a[i] - b[i])); } return { bits, max, first }; }
