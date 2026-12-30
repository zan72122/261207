// 人の答えと、機械の判定を突き合わせる。
//   node human/compare.mjs <コピーした結果のファイル…> [--verdicts findings/11_known/verdicts.json] [--json 出力先]
// 見本で動きを見る： node human/compare.mjs human/sample/MIHON_not_real_answers.txt --verdicts human/sample/MIHON_not_real_verdicts.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, argv } from '../core/run.mjs';
import balance from '../games/m09/balance.mjs';
import versions from '../games/m09/variants.mjs';
const a = argv(), files = a._, vf = resolve(ROOT, a.verdicts || 'findings/11_known/verdicts.json'), stop = m => { console.error(m); process.exit(1); };
if (!files.length) stop('使い方： node human/compare.mjs <コピーした結果のファイル…> [--verdicts …]'); if (!existsSync(vf)) stop('機械の判定がまだ無い： ' + vf);

// ── 読みこみ ──（貼りつけで改行や引用符が変わっていても読む。同じ回が何度もコピーされていたら、いちばん長いものだけ残す）
const all = new Map(); for (const f of files) { const t = readFileSync(existsSync(f) ? f : resolve(ROOT, f), 'utf8'); let n = 0; for (const m of t.matchAll(/<<m09\s+([\s\S]*?)\s+m09>>/g)) { let s; try { s = JSON.parse(m[1].replace(/[\r\n]/g, '').replace(/[“”„]/g, '"')); } catch (e) { stop(`${f} の ${n + 1} つ目の結果が読めない（途中で切れているかもしれない）： ${e.message}`); } n++; const k = s.id || JSON.stringify(s.plays); if (!all.has(k) || all.get(k).plays.length < s.plays.length) all.set(k, s); } if (!n) stop(`${f} の中に結果が見つからない（「<<m09」から「m09>>」までを、そのまま貼りつけてください）`); }
const S = [...all.values()], fake = S.filter(s => s.sample || s.auto); if (fake.length && fake.length < S.length) stop('見本（または機械の試運転）と、本物の答えが混ざっている。分けて実行してください');
const V = JSON.parse(readFileSync(vf, 'utf8')), machine = new Map(V.map(v => [v.code, v])), mihonV = V.some(v => v.sample); if (mihonV !== !!fake.length && (mihonV || S.some(s => s.sample))) stop('見本の答えは見本の判定と、本物の答えは本物の判定と、くらべてください');

// ── 言葉をそろえる ──  人：早すぎた・ちょうどよい・遅すぎた ⇔ 機械：簡単すぎ・ちょうどよい・難しすぎ
const W = { early: '早すぎ', ok: 'ちょうどよい', late: '遅すぎ', mixed: 'まだら', unknown: '—', good: 'このままでよい', fix: '直したい' }, YN = { yes: '○', mid: '・', no: '×', skip: '—' };
const total = v => /まだら/.test(v.verdict) ? 'mixed' : /簡単すぎ/.test(v.verdict) ? 'early' : /難しすぎ/.test(v.verdict) ? 'late' : /ちょうどよい/.test(v.verdict) ? 'ok' : 'unknown';
const TIME = /^(first|firstWorst|reached|gap|gapMin|goals)$/, timing = v => { const L = (v.items || []).filter(i => TIME.test(i.key)); if (!L.length) return 'unknown'; const e = L.some(i => i.side === 'easy'), h = L.some(i => i.side === 'hard'); return e && h ? 'mixed' : e ? 'early' : h ? 'late' : 'ok'; };
const about = c => { const v = versions.find(q => q.code === c); return !v ? '（知らない版）' : Object.entries(v.values).map(([k, x]) => { const p = balance.params.find(q => q.id === k); return `${p.label} ${p.base}→${x}`; }).join('、') || '原本'; };
// このゲームだけの決まり：D は「山場のあとの休み」だけが違うので、最初の山場が終わって10秒たつまでは原本とまったく同じ
const noDiff = p => p.c === 'D' && (p.first === null || p.game < p.first + 18.6 + 10);
const usable = p => p.f !== 'skip' && !noDiff(p), feel = p => p.t === 'unknown' ? 'unknown' : p.t !== 'ok' || p.f === 'no' || p.a === 'no' ? 'fix' : 'good';
for (const s of S) { const first = new Map(); s.used = []; for (const p of s.plays) { if (first.has(p.c)) { s.again = [first.get(p.c), p]; continue; } first.set(p.c, p); s.used.push(p); } } // 2回目に出た同じ版は、ゆれを見るためだけに使う

// ── 偶然とくらべる ──  機械の答えを版のあいだで入れかえた全部の並びのうち、いくつ以上当たる並びがどれだけあるか（正確な割合）
function versus(name, human, mach) {
  const codes = versions.map(v => v.code).filter(c => machine.has(c) && mach(machine.get(c)) !== 'unknown' && S.some(s => s.used.some(p => p.c === c && usable(p) && human(p) !== 'unknown'))), row = codes.map(c => { const L = S.flatMap(s => s.used.filter(p => p.c === c && usable(p) && human(p) !== 'unknown').map(p => human(p))), n = {}; for (const l of L) n[l] = (n[l] || 0) + 1; return { c, m: mach(machine.get(c)), n, k: L.length }; });
  const asked = row.reduce((x, r) => x + r.k, 0), hit = row.reduce((x, r) => x + (r.n[r.m] || 0), 0), kinds = [...new Set(row.map(r => r.m))], memo = new Map();
  const dist = (i, left) => { if (i === row.length) return new Map([[0, 1]]); const key = i + ':' + left; if (memo.has(key)) return memo.get(key); const o = new Map(); kinds.forEach((k, j) => { if (!left[j]) return; const L = left.slice(); L[j]--; const g = row[i].n[k] || 0; for (const [h, w] of dist(i + 1, L)) o.set(h + g, (o.get(h + g) || 0) + w); }); memo.set(key, o); return o; };
  const D = dist(0, kinds.map(k => row.filter(r => r.m === k).length)), sum = [...D.values()].reduce((x, y) => x + y, 0), mean = [...D].reduce((x, [h, w]) => x + h * w, 0) / sum, atLeast = [...D].reduce((x, [h, w]) => x + (h >= hit ? w : 0), 0) / sum, top = Math.max(...D.keys()), best = D.get(top) / sum;
  return { name, asked, hit, chance: +mean.toFixed(2), luck: +atLeast.toFixed(4), best: +best.toFixed(4), row };
}
const pc = (x, n) => n ? `${Math.round(x / n * 100)}%` : '—', tests = [versus('山場の早さ × 機械の総合の判定', p => p.t, total), versus('山場の早さ × 機械の「山場の時間」の項目だけ', p => p.t, timing), versus('直したいか × 機械が「ちょうどよい」以外か', feel, v => total(v) === 'ok' ? 'good' : 'fix')];

// ── 出力 ──
const width = s => [...String(s)].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 2 : 1), 0), pad = (s, n) => String(s) + ' '.repeat(Math.max(1, n - width(s))), line = L => console.log(L.map(([s, n]) => pad(s, n)).join('').trimEnd());
if (fake.length) console.log(`■■■ これは${S.some(s => s.sample) ? '見本（作り話の答え）' : '機械の試運転'}です。人の感覚の実測ではありません ■■■\n`);
for (const s of S) {
  console.log(`【${s.who === 'adult' ? '大人' : '子ども'}・${s.plays.length}/${s.plan}回・1回${s.sec}秒・${s.day}】`); line([['順', 4], ['版', 4], ['人：山場', 14], ['機械：総合', 14], ['機械：時間', 14], ['かい', 6], ['もう一回', 10], ['山場まで(人)', 14], ['山場まで(機械の子ども)', 24], ['触った回数', 11], ['']].map(q => q));
  s.plays.forEach((p, i) => { const m = machine.get(p.c), F = m ? (m.items || []).filter(x => x.key === 'first' && x.value != null && /^child/.test(x.who || '')).map(x => Math.round(x.value)) : [], notes = [s.again && s.again[1] === p && '同じ版の2回目', noDiff(p) && '原本と差が出る前に終わった', p.fps && p.fps < 20 && `動きが重い（1秒${p.fps}コマ）`, p.reloads && '途中で読み直し', p.first === null && p.wall < 45 && '山場を待たずに終えた'].filter(Boolean).join('、'); line([[i + 1, 4], [p.c, 4], [W[p.t], 14], [m ? W[total(m)] + (/触り損/.test(m.verdict) ? '+損' : '') : 'なし', 14], [m ? W[timing(m)] : '', 14], [YN[p.f], 6], [YN[p.a], 10], [p.first === null ? `${Math.round(p.game)}秒でも来ず` : Math.round(p.first) + '秒', 14], [F.length ? [...new Set([Math.min(...F), Math.max(...F)])].join('〜') + '秒' : '—', 24], [p.taps, 11], [notes, 1]]); });
  if (s.again) { const [x, y] = s.again, same = ['t', 'f', 'a'].filter(k => x[k] === y[k]).length; console.log(`  くり返し確認（${x.c} を2回）： 3問のうち ${same} 問が同じ答え${x.t === y.t ? '' : `。山場は「${W[x.t]}」→「${W[y.t]}」`}`); }
  console.log('');
}
console.log('── どれだけ合ったか ──（機械の「簡単すぎ」は「早すぎ」、「難しすぎ」は「遅すぎ」と読みかえている）'); for (const t of tests) { if (!t.asked) { console.log(`${t.name}： くらべられる答えがない`); continue; } console.log(`${t.name}： ${t.hit}/${t.asked} 一致（${pc(t.hit, t.asked)}）。偶然なら平均 ${t.chance}/${t.asked}（${pc(t.chance, t.asked)}）、偶然でこれ以上合う割合 ${(t.luck * 100).toFixed(1)}%`); if (t.best > .05) console.log(`   注意：答えの数や種類が少なく、いちばん合った場合でも、偶然で起きる割合が ${(t.best * 100).toFixed(0)}%。この数だけでは「合っている」と言いきれない`); }
if (S.length > 1) { let n = 0, h = 0; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) for (const p of S[i].used) { const q = S[j].used.find(o => o.c === p.c); if (q && usable(p) && usable(q) && p.t !== 'unknown' && q.t !== 'unknown') { n++; if (p.t === q.t) h++; } } if (n) console.log(`人どうし（山場の早さ）： ${h}/${n} 一致（${pc(h, n)}）。機械との一致は、この割合と見くらべる`); }
console.log('\n── 外れた版と、外れ方 ──'); const miss = [];
for (const s of S) for (const p of s.used) { const m = machine.get(p.c); if (!m || !usable(p) || p.t === 'unknown') continue; const x = total(m); if (x === p.t) continue; const how = x === 'mixed' ? '機械は「まだら」で、向きを決められなかった' : x === 'ok' ? '機械が見のがした（人だけが気づいた）' : p.t === 'ok' ? '機械がきびしすぎた（人は気にならなかった）' : '向きが逆'; miss.push({ who: s.who, code: p.c, human: p.t, machine: x, how }); console.log(`${p.c}（${s.who === 'adult' ? '大人' : '子ども'}） 人「${W[p.t]}」 機械「${W[x]}」… ${how}\n    中身： ${about(p.c)}`); const it = (m.items || []).filter(i => i.side && !['よい', 'なし'].includes(i.side)); if (it.length) console.log(`    機械の理由： ${it.map(i => `${i.id} ${i.value}（線 ${i.min ?? ''}〜${i.max ?? ''}）`).join('、')}`); }
if (!miss.length) console.log('なし'); const count = {}; for (const q of miss) count[q.how] = (count[q.how] || 0) + 1; for (const [k, n] of Object.entries(count)) console.log(`計 ${n} 件： ${k}`);
const cut = S.flatMap(s => s.used.filter(p => !usable(p) || p.t === 'unknown').map(p => `${p.c}（${noDiff(p) ? '原本と差が出る前に終わった' : p.f === 'skip' ? 'とばした' : 'わからない'}）`)); if (cut.length) console.log('数えていない答え： ' + cut.join('、'));
if (a.json) writeFileSync(resolve(a.json), JSON.stringify({ mihon: !!fake.length, tests, miss, sessions: S.map(({ used, again, ...s }) => s) }, null, 1)); process.exit(0);
