// 画質の自動調整を、速さの違う仮想の端末で 180 秒動かして確かめる
import { Quality } from '../src/game/quality.js';
let seed = 1; const R = () => ((seed = (seed * 48271) % 2147483647) / 2147483647); let ng = 0;
const run = (name, cost, vs, want, T = 180) => { const q = new Quality(5, 2); let t = 0, ch = 0, slow = 0, n = 0, late = 0; while (t < T) { const c = (typeof cost === 'function' ? cost(q.k, t) : cost[q.k]) * (0.94 + 0.12 * R()) + (R() < 0.01 ? 0.012 : 0); const dt = Math.max(vs, Math.ceil(c / vs - 0.02) * vs); t += dt; n++; if (dt > vs * 1.5) slow++; if (q.tick(dt, t < 6)) { ch++; if (t > 60) late++; } } const ok = want(q, late, slow / n); if (!ok) ng++; console.log(ok ? 'OK' : 'NG', name.padEnd(30), '段階', q.k, '切替', ch, '回（60秒以後', late, '回） 間に合わないコマ', (100 * slow / n).toFixed(1) + '%', q.hist.join('')); };
const V = 1 / 60;
run('とても速い端末', [2, 3, 4, 5, 7].map((x) => x / 1e3), V, (q, l) => q.k === 4 && l === 0);
run('ちょうど中くらいの端末', [6, 9, 13, 19, 26].map((x) => x / 1e3), V, (q, l, s) => q.k === 2 && l <= 6 && s < 0.12);
run('遅い端末', [14, 21, 30, 42, 60].map((x) => x / 1e3), V, (q, l, s) => q.k === 0 && l <= 6 && s < 0.15);
run('一番下でも間に合わない端末', [24, 34, 48, 60, 80].map((x) => x / 1e3), V, (q, l) => q.k === 0 && l === 0);
run('省電力モード（30コマ固定）', [6, 9, 13, 19, 26].map((x) => x / 1e3), 1 / 30, (q, l) => q.k >= 3 && l <= 4);
run('途中から熱で遅くなる端末', (k, t) => [4, 6, 9, 12, 15][k] * (t > 70 ? 1.9 : 1) / 1e3, V, (q, l, s) => q.k >= 1 && q.k <= 3 && s < 0.15);
run('120コマの画面', [3, 5, 7, 10, 14].map((x) => x / 1e3), 1 / 120, (q, l) => q.k >= 3 && l <= 6);
console.log(ng ? `NG ${ng}` : '全部 OK'); process.exit(ng ? 1 : 0);
