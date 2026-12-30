// results/*.json から ../RESULTS.md を作る（数字は手で書かない）
import fs from 'node:fs'; import path from 'node:path'; import { GROUP, bad, avg } from './show.mjs';
const J = (f) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'results', f + '.json'))), SEEDS = [1001, 1002, 1003, 1004], F = SEEDS.map((s) => J('final_' + s));
const NAME = { tap: 'ふつうのタップ', slip: '指がすべるタップ（8〜60px）', long: '押しっぱなしのタップ（0.5〜4秒）', restTap: '別の手を置いたままタップ（手の揺れ 0〜48px）', twoTap: '2本指で1回タップ（時間差 0〜0.25秒）', drum: '両手で交互にたたく（間隔 0.06〜0.4秒）', handOnly: '手が触れていただけ（0.3〜8秒）', look: '大きく見回す（80〜400px）', lookMid: '画面の中央から大きく見回す', nudge: '小さく見回す（15〜70px）', waitLook: '押さえてから見回す（0.3〜2.5秒）', restLook: '別の手を置いたまま見回す（手の揺れ 0〜48px）', pinch: 'つまむ・広げる', slowPinch: '2本目が遅れるつまむ操作（0.15〜4秒）', unevenPinch: '片方だけ大きく動くつまむ操作（遅れ 0.05〜4秒）', pinchLook: 'つまんだあと、残した指で見回す', tailPinch: 'つまんだあと、残りの指がすべる（3〜60px）', anchorPinch: '1本目を止めたまま広げる（0.02〜4秒）', dragWisp: 'つむじ風を動かす（30〜300px）', dragPrincess: '姫の手を引く（30〜300px）' };
const sum = (w, i) => { const o = {}; for (const f of F) for (const [k, z] of Object.entries(f[w][i])) for (const [r, n] of Object.entries(z)) { o[k] = o[k] || {}; o[k][r] = (o[k][r] || 0) + n; } return o; }, tot = (z) => Object.values(z).reduce((a, b) => a + b, 0), pc = (x) => (isNaN(x) ? '—' : x.toFixed(1) + '%'), miss = (z) => `${tot(z) - (z.ok || 0)}/${tot(z)}`;
const B = sum('before', 0), N = sum('before', 4), A = sum('after', 0), all = Object.values(GROUP).flat(), det = (z) => Object.entries(z).filter(([k]) => k !== 'ok').sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join('、') || 'なし', O = F[0].opt;
let t = `# RESULTS：誤判定の測定結果

このファイルは \`measure/report.mjs\` が測定記録（\`measure/results/\`）から作ります。

- **誤判定**：つもりと違う結果になった操作の割合。小さいほどよい
- 入力は、自分で決めた分布から作った模擬の操作。**本物の子どもの記録ではない**
- **率は、操作の範囲の決め方で大きく変わる。** 値を小さくしても大きくしても失敗が増えるように範囲を決めたので、どんな値でも必ず失敗する操作が入っている。「実際の遊びで何%失敗するか」は、この表からは分からない
- 見てほしいのは、同じ操作での改良前後の差と、値を動かしたときに何と何が引き換えになるか
- 画面は1180×820（iPad 相当）、場面は種ごとに10通り

## 1. 改良前と改良後

値を決めるときとは別の乱数（種1001〜1004）で数えました。「数字だけ変更」は、改良前のコードの11pxと600ミリ秒を、${O.slop.touch}pxと${O.rest}ミリ秒に差し替えただけの版です。

| つもり | 改良前 | 数字だけ変更 | 改良後 | 改良後の件数 |
|---|---:|---:|---:|---:|
`;
for (const [g, ks] of Object.entries(GROUP)) { for (const k of ks) t += `| ${NAME[k]} | ${pc(bad(B[k]))} | ${pc(bad(N[k]))} | ${pc(bad(A[k]))} | ${miss(A[k])} |\n`; if (ks.length > 1) t += `| **${g}の単純な平均** | **${pc(avg(B, ks))}** | **${pc(avg(N, ks))}** | **${pc(avg(A, ks))}** | |\n`; }
t += `
「物」の改良前が100%なのは、物をドラッグする機能がなかったためです。判別の誤りが減ったという意味ではありません。改良後の値は「つかめたか」だけで、運べたかは2節に分けました。

### 誤判定の中身

| つもり | 改良前 | 改良後 |
|---|---|---|
`; for (const k of all) t += `| ${NAME[k]} | ${det(B[k])} | ${det(A[k])} |\n`;
{ const C = SEEDS.flatMap((s) => J('carry_' + s)), near = (e, k) => e[k] <= Math.max(44, Math.min(0.13 * 820, e.r)); t += `
## 2. つかんだ物を、指の下まで運べたか（改良後）

1節の「物を動かす」と同じ操作を、物を本当に動かして流しました。「指の下」は、画面の上でのずれが、当たりの半径か44pxの大きいほうより小さいことです。指が空か、カメラから32m より遠くを指しているときは、縦は合いようがないので、横のずれだけを見ました。姫は歩いて追いつくので、向かっている場所で見ました。

「途中で消えた」は、運ぶ途中で姫が花びらを拾いきった回です。

| 物 | 回数 | つかめなかった | 途中で消えた | 地面を指して離した回 | うち、指の下 | 空や遠くを指して離した回 | うち、横が合った |
|---|---:|---:|---:|---:|---:|---:|---:|
`; for (const [k, n] of [['dragWisp', 'つむじ風'], ['dragPrincess', '姫']]) { const l = C.filter((x) => x.kind === k), g = l.filter((x) => x.mode === 'grab'), v = g.filter((x) => !x.sky), s = g.filter((x) => x.sky), a = v.filter((x) => near(x.now, 'd')).length, b = s.filter((x) => near(x.now, 'dx')).length, gone = l.filter((x) => x.gone).length; t += `| ${n} | ${l.length} | ${l.length - g.length - gone} | ${gone} | ${v.length} | ${a}（${pc((100 * a) / v.length)}） | ${s.length} | ${b}（${pc((100 * b) / s.length)}） |\n`; } }
const tbl = (f, w, lab, fmt) => { const d = J(f), H = { slip: 'すべるタップ', long: '押しっぱなし', nudge: '小さく見回す', handOnly: '手が触れただけ', restLook: '手を置いて見回す', anchorPinch: '止めたまま広げる' }, ks = Object.keys(H); return `| ${lab} | タップの平均 | カメラの平均 | ${ks.map((k) => H[k]).join(' | ')} |\n|---|---:|---:|${ks.map(() => '---:').join('|')}|\n` + d.sets.map((s, i) => { const z = d[w][i]; return `| ${fmt(s)} | ${pc(avg(z, GROUP.タップ))} | ${pc(avg(z, GROUP.カメラ))} | ${ks.map((k) => pc(bad(z[k]))).join(' | ')} |`; }).join('\n') + '\n'; };
const px = (s) => `${s.D}px`, ms = (s) => (s.T > 1e8 ? '上限なし' : `${s.T}ミリ秒`);
t += `
## 3. 値を変えた場合

値を決めるための乱数（種1）です。1つの値につき、各操作200回です。表にした値のほかは、推奨値のままです。

### 移動の閾値（改良後）

${tbl('tune_dist', 'after', '閾値', px)}
### 移動の閾値（改良前。時間の上限は600ミリ秒のまま）

${tbl('tune_dist', 'before', '閾値', px)}
### 「置いた手」とみなす時間（改良後）

これより長く止まっている指は、タップにも、つまむ相手にもしません。

${tbl('tune_time', 'after', '時間', ms)}
### 時間の上限（改良前。移動の閾値は11pxのまま）

${tbl('tune_time', 'before', '上限', ms)}`;
const two = (f, key, ks, lab, fmt = (v) => v) => { const d = J(f); return `| ${lab} | ${ks.map((k) => NAME[k]).join(' | ')} |\n|---|${ks.map(() => '---:').join('|')}|\n` + d.sets.map((s, i) => `| ${fmt(s[key])}${s[key] === O[key] ? '（推奨）' : ''} | ${ks.map((k) => pc(bad(d.after[i][k]))).join(' | ')} |`).join('\n') + '\n'; };
t += `
### 画面の端で「置いた手」とみなす時間（ミリ秒）

${two('tune_restEdge', 'restEdge', ['tap', 'long', 'handOnly', 'restTap', 'restLook'], '時間')}
### 端とみなす幅（画面の短い辺に対する割合）

${two('tune_edge', 'edge', ['tap', 'long', 'handOnly', 'restLook', 'anchorPinch'], '割合')}
### 同じ手のひとまとまりとみなす時間（ミリ秒）

${two('tune_together', 'together', ['twoTap', 'drum'], '時間')}
### 同じ手のひとまとまりとみなす距離（px）

${two('tune_near', 'near', ['twoTap', 'drum'], '距離')}
### つまむ相手とみなす動き（移動の閾値に対する割合）

${two('tune_partner', 'partner', ['restLook', 'unevenPinch', 'slowPinch'], '割合')}
### 置いた手の動きを、直前どれだけの間で見るか（ミリ秒）

${two('tune_recent', 'recent', ['restTap', 'restLook', 'handOnly', 'waitLook', 'slowPinch', 'unevenPinch'], '時間', (v) => (v > 1e8 ? '触れてからの全部' : v))}
### つかんですぐ離したらタップに直す時間（ミリ秒）

${two('tune_flick', 'flick', ['slip', 'dragWisp', 'dragPrincess'], '時間')}
### つまんだあと、残りの指を無視する時間（ミリ秒）

${two('tune_settle', 'settle', ['tailPinch', 'pinchLook'], '時間')}`;
{ const d = J('tune_parts'), L = ['（全部あり）', '閾値までの動きを足す', '触れた瞬間に相手を決める', '「置いた手」と、つまむ相手を見分ける', '近くへほぼ同時に触れた指をまとめる', '画面の端を特別に扱う', 'つかんですぐ離したらタップに直す', 'つまんだあと、残りの指を待つ', '置いた手は、直前の動きだけで見る'], ch = (i) => all.map((k) => [k, bad(d.after[i][k]) - bad(d.after[0][k])]).filter(([, v]) => Math.abs(v) >= 3).sort((a, b) => b[1] - a[1]); t += `
## 4. 作りを1つずつ外した場合（改良後）

差が3ポイント以上の操作だけを載せました。プラスは、外すと失敗が増える（その作りが効いている）ことです。

| 外した作り | 失敗の変化 |
|---|---|
`; for (let i = 1; i < d.sets.length; i++) t += `| ${L[i]} | ${ch(i).map(([k, v]) => `${NAME[k].replace(/（.*/, '')} ${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}`).join('、') || '3ポイント以上の差なし'} |\n`; }
const JS = [['0.5', '半分'], ['', '仮定どおり'], ['1.5', '1.5倍'], ['2', '2倍']], Ds = [8, 11, 14, 18, 22, 26, 30, 36, 44];
t += `
## 5. 指のぶれの仮定を変えた場合

ぶれの大きさは、タップで指がすべる量と、止めている指の揺れに掛けました。改良後の値で、各欄は「タップの平均／カメラの平均」です。

| 閾値 | ${JS.map((x) => 'ぶれが' + x[1]).join(' | ')} |
|---|${JS.map(() => '---:').join('|')}|
`; const best = {};
for (const D of Ds) t += `| ${D}px | ` + JS.map(([j]) => { const d = J(j ? 'tune_jitter' + j : 'tune_dist'), i = d.sets.findIndex((s) => s.D === D), z = d.after[i], a = avg(z, GROUP.タップ), b = avg(z, GROUP.カメラ); if (!best[j] || a + b < best[j][0]) best[j] = [a + b, D]; return `${a.toFixed(1)}／${b.toFixed(1)}`; }).join(' | ') + ' |\n'; t += `| 2つの和が最小の閾値 | ${JS.map(([j]) => best[j][1] + 'px').join(' | ')} |\n`;
t += `
推奨値のまま、ぶれだけを変えた最後の成績（種1001〜1004）です。

| ぶれ | 改良前 タップ | 改良後 タップ | 改良前 カメラ | 改良後 カメラ |
|---|---:|---:|---:|---:|
`; for (const [i, n] of [[1, '半分'], [0, '仮定どおり'], [2, '1.5倍'], [3, '2倍']]) { const b = sum('before', i), a = sum('after', i); t += `| ${n} | ${pc(avg(b, GROUP.タップ))} | ${pc(avg(a, GROUP.タップ))} | ${pc(avg(b, GROUP.カメラ))} | ${pc(avg(a, GROUP.カメラ))} |\n`; }
const I = J('interrupt'); t += `
## 6. 途中で切れた操作のあと

切れたあとの「次のタップ」と「次の見回し」がふつうに効いた回数です。

| 切れ方 | 改良前 タップ | 改良前 見回し | 改良後 タップ | 改良後 見回し | 改良後 カメラが止まったまま |
|---|---:|---:|---:|---:|---:|
`; for (const k of Object.keys(I.before)) { const b = I.before[k], a = I.after[k]; t += `| ${k} | ${b['タップが効く']}/${b.n} | ${b['見回しが効く']}/${b.n} | ${a['タップが効く']}/${a.n} | ${a['見回しが効く']}/${a.n} | ${a['カメラ停止が残る']} |\n`; }
const R = [J('real_0'), J('real_1')], rr = (w) => { const l = R.flatMap((x) => x[w]); return [l.length, l.filter((x) => x.syn !== x.real)]; }, [nb, db] = rr('before'), [na, da] = rr('after'), sm = J('same');
t += `
## 7. 測り方の確かめ

- **本物のタッチとの一致**：上の数は、仮想の時計と合成した入力で数えた。同じ操作の一部を、ブラウザーの本物のタッチ入力として実時間で流した。結果の一致は、改良前 ${nb - db.length}/${nb}、改良後 ${na - da.length}/${na}${[...db, ...da].map((x) => `\n  - 食い違い：${NAME[x.k]}（合成では ${x.syn}、本物では ${x.real}）。押す予定 ${x.dur.join('・')}ミリ秒に対し、送り終えるまで${x.sent}ミリ秒かかった`).join('')}
- **ほかを壊していないか**：つかむ操作を含まない同じ操作を180秒流すと、改良前後でカメラと姫の位置が小数4桁まで一致したのは、乱数 ${sm.length} 通りのうち ${sm.filter((x) => x.same).length} 通り
- 改良前後で同じ場面が並んでいることは、測定のたびに確かめている（違えば止まる）
`;
fs.writeFileSync(path.join(import.meta.dirname, '../RESULTS.md'), t); if (process.argv[2]) console.log(t);
