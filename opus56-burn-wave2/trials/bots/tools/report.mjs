// 記録から表を作り、TRIAL.md の <!-- 表:名前 --> 〜 <!-- /表 --> のあいだへ流し込む。
// 例: node tools/report.mjs（書き込む）／ node tools/report.mjs --check（書き込まず、文書と記録が食い違っていれば失敗する）
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, BUILDS } from './run.mjs';
import { load, median, quant, sample, mulberry, BOT_NAMES } from './stats.mjs';
import { judge, group, identical, metricsOf, score, short, A_PAIRS, B_PAIRS, BOTS, LABEL } from './judge.mjs';
import { tally, isReal } from './rules.mjs';

const at = f => load(join(ROOT, 'results', f)), C = at('calib.jsonl'), V = at('valid.jsonl'), X = at('extra.jsonl'), Gc = group(C), Gv = group(V), f2 = v => v.toFixed(2), head = (h, a) => `| ${h.join(' | ')} |\n|${a.map(x => x === 'r' ? '---:' : '---').join('|')}|\n`, row = c => `| ${c.join(' | ')} |\n`;
const num = v => Math.abs(v) >= 100 ? v.toFixed(0) : (+v.toFixed(1)).toString(), title = { m09: 'm09 しゃぼんだま', m01: 'm01 ゆきだるま' }, order = ['m09', 'm01', 'm09-dead', 'm01-dead', 'm09-cosmetic', 'm01-auto', 'm09-anytap'], out = {};

// 2本の判定
out['判定'] = head(['ゲーム', '判定', '触る点', '選ぶ点'], 'llrr'.split('')) + ['m09', 'm01'].map(b => { const J = judge(Gv[b], metricsOf(b)); return row([title[b], `**${LABEL[J.verdict]}**`, f2(J.touch), f2(J.pick)]); }).join('');
// 2本の結果（中央値）と差
for (const b of ['m09', 'm01']) {
  const M = metricsOf(b), J = judge(Gv[b], M), P = [...J.A, ...J.B];
  out[b + '結果'] = head(['指標（中央値）', ...BOTS.map(z => BOT_NAMES[z])], 'lrrrrr'.split('')) + M.map(m => row([m.name + (m.low ? '：短いほど良い' : ''), ...BOTS.map(z => num(median(Gv[b][z].map(r => r[m.k]))))])).join('');
  out[b + '差'] = head(['差の大きさ×確かさ', ...P.map(p => p.pair.map(short).join('×'))], ['l', ...P.map(() => 'r')]) + M.map((m, i) => row([m.name, ...P.map(p => f2(p.cells[i].v))])).join('') + row(['**点（差の真ん中の値）**', ...P.map(p => `**${f2(p.s)}**`)]);
}
// 7本の判定
out['検出'] = head(['版', '正解', '判定', '触る点', '選ぶ点', '基準決めの測定での触る点・選ぶ点'], 'lllrrr'.split('')) + order.map(b => { const J = judge(Gv[b], metricsOf(b)), K = judge(Gc[b], metricsOf(b)), I = identical(V.filter(r => r.build === b)); return row([isReal(b) ? title[b] : `${b}（${BUILDS[b].label}）`, isReal(b) ? '効いている' : b === 'm09-anytap' ? 'どこを触っても同じ' : '動画と同じ', LABEL[J.verdict] + (I.same === I.all ? '（放置と完全一致）' : ''), f2(J.touch), f2(J.pick), `${f2(K.touch)}・${f2(K.pick)}`]); }).join('');
// 回数と時間：7本のうち、いちばん成績の悪い版での「正しく判定できた割合」
{ const all = [...C, ...V], rnd = mulberry(7), ns = [1, 3, 5, 10], ts = [30, 60, 90, 120, 180];
  out['回数'] = head(['遊ぶ長さ', ...ns.map(n => `各${n}回`)], ['l', ...ns.map(() => 'r')]) + ts.map(t => { const G = group(all, t); return row([`${t}秒`, ...ns.map(n => { const w = order.map(b => { const y = tally(G, b, 'full', n, 1000, rnd); return [b, isReal(b) ? y.ok : y.any + y.video]; }).sort((a, b) => a[1] - b[1])[0]; return w[1] >= .9995 ? '100%' : `${(w[1] * 100).toFixed(w[1] > .99 ? 1 : 0)}%（${isReal(w[0]) ? w[0] : BUILDS[w[0]].label}）`; })]); }).join(''); }
// 連打型×好奇心型だけで見る場合：点のまとめ方（真ん中の値か、いちばん差の出た指標か）と回数で、本物とダミーが分かれるか
{ const G = group([...C, ...V]), rnd = mulberry(11), ns = [3, 5, 10], best = p => Math.max(...p.cells.map(c => c.v)), draw = (a, n) => a.length <= n ? a : sample(a, n, rnd);
  const range = (b, n, f) => { const v = Array.from({ length: 1000 }, () => f(score({ mash: draw(G[b].mash, n), curious: draw(G[b].curious, n) }, metricsOf(b), ['curious', 'mash']))); return [quant(v, .025), quant(v, .975)]; };
  const cells = f => ns.map(n => { const r = order.map(b => [b, f(b, n)]), lo = Math.min(...r.filter(([b]) => isReal(b)).map(x => x[1][0])), hi = Math.max(...r.filter(([b]) => !isReal(b)).map(x => x[1][1])); return `${f2(lo)}／${f2(hi)}${lo > hi + .05 ? '' : '（重なる）'}`; });
  out['連打好奇心'] = head(['使う組と、点のまとめ方', ...ns.map(n => `各${n}回`)], ['l', 'r', 'r', 'r']) + row(['連打型×好奇心型だけ、指標の真ん中の値', ...cells((b, n) => range(b, n, p => p.s))]) + row(['連打型×好奇心型だけ、いちばん差の出た指標', ...cells((b, n) => range(b, n, best))]) + row(['5体すべて、指標の真ん中の値（この文書の案）', ...cells((b, n) => { const t = tally(G, b, 'full', n, 1000, rnd); return [t.lo, t.hi]; })]); }
// 効きの段階と、手数をそろえなかった場合（追加の測定がそろってから）
if (X.filter(r => r.build !== 'm01-story').length === 110) {
  const E = group(X.filter(r => r.rate === 4 && r.build.includes('-eff'))), few = group(C.filter(r => r.seed <= 5)), S1 = group(X.filter(r => r.rate === 1)), M = metricsOf('m09');
  out['効き'] = head(['触った回のうち効く割合', '触る点', '選ぶ点', '判定'], 'rrrl'.split('')) + [0, 10, 25, 50, 75, 100].map(e => { const B = e === 0 ? few['m09-cosmetic'] : e === 100 ? few.m09 : { ...E['m09-eff' + e], idle: few.m09.idle }, J = judge(B, M); return row([e + '%', f2(J.touch), f2(J.pick), LABEL[J.verdict]]); }).join('');
  out['手数'] = head(['版', 'どちらも毎秒4回', 'どちらも毎秒1回', '好奇心型だけ毎秒4回、連打型は毎秒1回'], 'lrrr'.split('')) + ['m09-anytap', 'm09', 'm01'].map(b => { const s = (x, y) => f2(score({ x, y }, metricsOf(b), ['x', 'y']).s), a = few[b], c = S1[b]; return row([isReal(b) ? title[b] : `${b}（${BUILDS[b].label}）`, s(a.curious, a.mash), s(c.curious, c.mash), s(a.curious, c.mash)]); }).join('');
}
// 見逃す例：一本道
{ const B = group(X.filter(r => r.build === 'm01-story'))['m01-story']; if (B) { const J = judge(B, metricsOf('m01')); out['一本道'] = head(['版', '判定', '触る点', '選ぶ点'], 'llrr'.split('')) + row([`m01-story（${BUILDS['m01-story'].label}）`, LABEL[J.verdict], f2(J.touch), f2(J.pick)]); } }
const file = join(ROOT, 'TRIAL.md'), src = readFileSync(file, 'utf8'); let bad = 0; const used = new Set();
const doc = src.replace(/<!-- 表:(.+?) -->\n[\s\S]*?<!-- \/表 -->/g, (_, k) => { used.add(k); if (!out[k]) { bad++; console.log('表がない:', k); return _; } return `<!-- 表:${k} -->\n${out[k]}<!-- /表 -->`; });
for (const k of Object.keys(out)) if (!used.has(k)) console.log('文書で使っていない表:', k);
if (process.argv.includes('--check')) { console.log(doc === src ? '文書の表は、すべて記録と一致' : '食い違いあり：node tools/report.mjs で更新してください'); process.exit(doc === src && !bad ? 0 : 1); }
writeFileSync(file, doc); console.log(`${used.size} 個の表を更新`); process.exit(bad ? 1 : 0);
