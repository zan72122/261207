// 画質の自動調整：いろいろな速さの機械を計算で模して、段階の動きを確かめる（実機の代わりにはならない）
import fs from 'node:fs'; import { report } from './lib.mjs'; const R = report('画質の段階');
const s = fs.readFileSync('src/main.js', 'utf8'), T = s.match(/const TIER = (\[.*?\]); app\.TIER/)[1], f = s.match(/const tune = (\(ms\) => \{.*\});\n/)[1];
const sim = (name, cost, vs) => { const TIER = eval(T), app = { tier: 1, fixed: false }, pf = { ms: 16, n: 0, bad: 0, good: 0 }, tune = eval(f), log = [1]; let r = 3; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9000; i++) { const c = cost(TIER[app.tier], i) * (0.9 + 0.2 * rnd()); tune(Math.ceil(c / vs - 1e-6) * vs + (rnd() - 0.5) * 0.6); if (log.at(-1) !== app.tier) log.push(app.tier); } R.note(`${name}：段階 ${log.join('→')}、最後の1コマ ${pf.ms.toFixed(1)} ms`); return { log, tier: app.tier, ms: pf.ms }; };
let q = sim('速い機械', (t) => 4 * t.mp, 16.67); R.ok(q.tier === 0, '速い機械では最高の画質になる');
q = sim('中くらい', (t) => 9 + 7 * t.mp, 16.67); R.ok(q.ms < 18 && q.log.length < 9, '中くらいの機械では60コマに落ち着き、段階を何度も行き来しない');
q = sim('遅い', (t) => 20 + 40 * t.mp, 16.67); R.ok(q.tier === 5, '遅い機械では最も軽い段階まで下がる');
q = sim('省電力で30コマ固定', (t) => 4 * t.mp, 33.33); R.ok(q.tier <= 1, '30コマ固定の画面では、効かない画質落ちを元へ戻す');
q = sim('途中から熱で遅くなる', (t, i) => (i < 2000 ? 5 : 14) * t.mp + 3, 16.67); R.ok(q.ms < 18, '途中で遅くなっても60コマへ戻る'); R.end([]);
