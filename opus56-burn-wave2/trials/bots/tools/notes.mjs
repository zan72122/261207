// 補足の集計。例: node tools/notes.mjs results/calib.jsonl results/extra.jsonl
//   (1) 手数をそろえなかったら判定がどうなるか  (2) 放置より悪くなる操作はあるか  (3) 触った回数の写しを指標にしてしまったら  (4) 同じ回数だけ測り直したら点はどのくらい揺れるか  (5) 点の計算のしかたを変えても結論は同じか
import { load, median, delta, quant, mulberry, BOT_NAMES } from './stats.mjs';
import { group, score, metricsOf, A_PAIRS, B_PAIRS } from './judge.mjs';
const SURE = .8; // 確かさ δ がこれ以上（1回ずつ比べて9勝1敗以上）のものだけを挙げる
const [main, extra] = process.argv.slice(2); if (!main) { console.error('記録のファイルを指定してください。例: node tools/notes.mjs results/calib.jsonl results/extra.jsonl'); process.exit(1); }
const R = load(main), X = extra ? load(extra) : [], G = group(R), S1 = group(X.filter(r => r.rate === 1)), few = group(R.filter(r => r.seed <= 5)), f = v => v.toFixed(2);
console.log('(1) 連打型と好奇心型の点。手数をそろえた場合と、ずらした場合（毎秒4回＝720回、毎秒1回＝180回。種1〜5）');
for (const b of ['m09-anytap', 'm09', 'm01']) if (S1[b]) { const M = metricsOf(b), s = (x, y) => f(score({ x, y }, M, ['x', 'y']).s), a = few[b], c = S1[b]; console.log(`  ${b.padEnd(12)} どちらも毎秒4回 ${s(a.curious, a.mash)} / どちらも毎秒1回 ${s(c.curious, c.mash)} / 好奇心4・連打1 ${s(a.curious, c.mash)} / 好奇心1・連打4 ${s(c.curious, a.mash)}`); }
console.log('\n(2) 放置型より悪くなった指標（確かさ δ が ' + SURE + ' 以上のものだけ。中央値の比）');
for (const b of ['m09', 'm01']) for (const bot of ['mash', 'curious', 'shortest', 'twin']) { const L = metricsOf(b).map(m => { const x = G[b][bot].map(r => r[m.k]), y = G[b].idle.map(r => r[m.k]), d = delta(x, y) * (m.low ? -1 : 1); return d <= -SURE ? `${m.name} ${f(median(x) / median(y))}倍` : null; }).filter(Boolean); console.log(`  ${b} ${BOT_NAMES[bot]}：${L.join('、') || 'なし'}`); }
console.log('\n(3) 触った回数の写し（m01 の着せ替え回数）を指標にすると'); { const v = k => G.m01[k].map(r => r.restyle); console.log('  ' + ['idle', 'mash', 'curious', 'shortest', 'twin'].map(k => `${BOT_NAMES[k]} ${median(v(k))}`).join('、')); }
console.log('\n(4) 記録からくじ引き（重複あり）で同じ回数を選び直したときの点。2000回の 95% が入る範囲');
{ const rnd = mulberry(3), again = a => a.map(() => a[rnd() * a.length | 0]); for (const b of ['m09', 'm01']) for (const [x, y] of [['curious', 'mash'], ['shortest', 'twin']]) { const v = Array.from({ length: 2000 }, () => score({ x: again(G[b][x]), y: again(G[b][y]) }, metricsOf(b), ['x', 'y']).s); console.log(`  ${b} ${BOT_NAMES[x]}×${BOT_NAMES[y]}：${f(quant(v, .025))}〜${f(quant(v, .975))}（実測 ${f(score(G[b], metricsOf(b), [x, y]).s)}）`); } }
console.log('\n(5) 点の計算を変えたときの、本物の最低点とダミーの最高点');
{ const mean = a => a.reduce((x, y) => x + y, 0) / a.length, WAYS = { '差×確かさ の中央値（この文書の案）': c => median(c.map(x => x.D * Math.abs(x.d))), '差×確かさ の平均': c => mean(c.map(x => x.D * Math.abs(x.d))), '差×確かさ の最大（いちばん差の出た指標だけを見る）': c => Math.max(...c.map(x => x.D * Math.abs(x.d))), '差だけの中央値': c => median(c.map(x => x.D)), '確かさ0.8未満を0とした差の中央値': c => median(c.map(x => Math.abs(x.d) >= .8 ? x.D : 0)) };
  const total = (b, way, A, B) => Math.min(...[A, B].filter(P => P.length).map(P => Math.max(...P.map(p => way(score(G[b], metricsOf(b), p).cells))))), all = Object.keys(G).filter(b => G[b].twin && G[b].mash && !b.includes('story')), real = all.filter(b => !b.includes('-')), fake = all.filter(b => b.includes('-'));
  for (const [n, way] of Object.entries(WAYS)) console.log(`  ${n}：` + [['5体すべて', A_PAIRS, B_PAIRS], ['連打型×好奇心型だけ', [], [['curious', 'mash']]], ['最短型×ものまね型だけ', [], [['shortest', 'twin']]]].map(([t, A, B]) => `${t} 本物${f(Math.min(...real.map(b => total(b, way, A, B))))}／ダミー${f(Math.max(...fake.map(b => total(b, way, A, B))))}`).join('、')); }
