// 画質の自動調整の検査：速さの違う端末（画素数に比例する描画時間＋固定の時間）をまねて、10分ぶん動かす
import { Quality, LV } from '../src/quality.js';
let ok = true; for (const [name, fix, perMP, hz, want] of [['速い端末 60Hz', 4, 1.4, 60, [0]], ['速い端末 120Hz', 2, 1.0, 120, [0]], ['中くらい（2.0倍は重い）', 4, 2.6, 60, [1]], ['やや遅い（1.35倍まで）', 5, 4.4, 60, [2]], ['遅い', 6, 7.5, 60, [4, 5]], ['とても遅い', 14, 12, 60, [5]]]) {
  const q = new Quality(), per = 1000 / hz, at = new Array(LV.length).fill(0); let t = 0, ch = 0, slow = 0; while (t < 600) { const mp = 1366 * 1024 * LV[q.lv].s ** 2 / 1e6, w = fix + perMP * mp, ms = Math.ceil(w / per - .02) * per + (Math.sin(t * 977) > .995 ? per : 0); t += ms / 1000; at[q.lv] += ms / 1000; if (w > 17) slow += ms / 1000; if (q.tick(ms)) ch++; }
  const main = at.indexOf(Math.max(...at)), pass = want.includes(main) && (ch <= 16) && (main === LV.length - 1 || slow < 12); ok &&= pass; console.log(pass ? 'OK ' : 'NG ', name, '主な段', main, LV[main].s + '倍', '切り替え', ch, '回／10分', '60コマを割った時間', slow.toFixed(1), '秒'); }
process.exit(ok ? 0 : 1);
