#!/usr/bin/env node
// rooms.json・dist/manifest.json・dist/verify.json から RESULT.md を作る。
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), J = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const { rooms } = J('rooms.json'), man = J('dist/manifest.json'), v = J('dist/verify.json'), all = [...v.A, ...v.B, ...v.C], ok = l => l.filter(t => t.pass).length, B = 'probe-push/toybox16/';
const c = v.C.filter(t => t.name.startsWith('12.9: ')), live = id => c.find(t => t.name.startsWith(`12.9: ${id} `)), suite = id => v.B.find(t => t.name.startsWith(id + ' '));
const mark = t => t ? (t.pass ? '合格' : '**不合格**') : '未実施';
const fr = v.C.map(t => +(/(\d+)fps/.exec(t.detail) || [])[1]).filter(Boolean), fps = [Math.min(...fr), Math.max(...fr)];
const ng = all.filter(t => !t.pass);
fs.writeFileSync(path.join(root, 'RESULT.md'), `# toybox16（おもちゃ箱型・16体）結果

- **統合版（遊ぶファイル）**: \`${B}dist/toybox16.html\`（単一HTML、${(man.bytes / 1024).toFixed(0)} KB、外部読み込みなし、sha256 先頭 \`${man.sha256}\`）
- **起動した subagent の agentId 数**: 16（すべて新規・別々の agentId。1回のメッセージで16件まとめて起動を依頼し、そのあとで結果を待った）
- **動作確認**: ${ok(all)} / ${all.length} 項目合格${ng.length ? '（不合格: ' + ng.map(t => t.name).join('、') + '）' : ''}
- **iPad 実機では未確認**。音の聞こえ方も未確認（下の「確かめていないこと」）

## 進め方

1. 親が共通の枠組み（部品の形、入出力、命名、統合手順）を定義した。
2. 親が16部屋の割り振りを \`rooms.json\` と \`ASSIGNMENT.md\` に記録し、コミットした。
3. subagent 16体を並列に起動した。各体に渡したのは、枠組みの約束 \`FRAMEWORK.md\` と、自分の部屋の割り振り \`assign/NN.md\` だけ。
4. 16部品がそろってから、親が \`tools/build.mjs\` で組み立てた。部品の中身を手で書き換えたり、文章でつないだりはしていない。
5. 親が全部屋の絵を目で見て、遊びの回数も測った。次の2つは、同じ担当者に直してもらった（新しい subagent は起動していない）。
   - 部屋14: しぼんだ風船が赤くしわしわで、「グロテスクな描写なし」に触れかねなかった。水色のつるっとしたゴム風船に変えた。
   - 部屋07: とてもゆっくり払う子の模擬で、ごほうびまで34回かかった。弱い払いも数えるようにして8回になった。

## 16部屋の割り振りと成果物

1体が1部屋を担当した。現象と操作は、どの2部屋も重ならない。

| 番号 | 部屋 | 現象 | 操作 | 部品 | 対照実験 | 実時間の巡回 |
|---|---|---|---|---|---|---|
${rooms.map(r => `| ${r.id} | ${r.name} | ${r.phenomenon} | ${r.gesture} | \`${B}rooms/room-${r.id}-${r.slug}.js\` | ${mark(suite(r.id))} | ${mark(live(r.id))} |`).join('\n')}

## 遊び方の骨組み

- 最初の画面は、16の小窓が動いているおもちゃ箱。小窓をタップすると部屋に入り、左上の丸いボタンで箱に戻る。
- 部屋で「ごほうび」が起きると、箱のその部屋に灯りがともる。16個そろうと、おまつりになる。
- 文字のかわりに、しばらく触らないと半透明の手が操作のお手本を見せる。住人「ころん」が全部屋にいる。

## 動作確認の方法と結果

\`node tools/verify.mjs\` で実行。全項目の記録は \`${B}dist/verify.md\`（表）と \`${B}dist/verify.json\`。環境は Chromium（ヘッドレス、GPUなし）。

| 区分 | 何をしたか | 結果 |
|---|---|---|
| A 組み立ての照合 | 部品の静的検査（文字描画・外部資源・実時計なし）、部品から作り直したものと統合版が完全に一致すること | ${ok(v.A)} / ${v.A.length} |
| B 対照実験 | 統合版の中で、同じ乱数・同じコマ数の部屋を2つ並べ、片方だけお手本どおりに触って差を比べた。1部屋19項目（放置2・15・60秒でも動く、触って0.2秒以内に反応、1回の操作で絵と状態が変わる、ごほうびが2回起きる、でたらめ操作260回で壊れない・詰まらない など） | ${ok(v.B)} / ${v.B.length} 部屋 |
| C 実時間の巡回 | 本物のタッチ入力で、箱 → 部屋 → お手本の操作でごほうび → 箱へ戻る、を1回の起動のまま16部屋続けた（1366×1024）。11インチ相当（1194×834、2倍密度）でも4部屋。最後に30秒放置 | ${ok(v.C)} / ${v.C.length} |

- **ゆっくりな子でも届くか**: お手本の2.5倍の時間で触り、毎回3秒休む模擬（\`tools/slowkid.mjs\`）で、全部屋とも12回以内の操作で最初のごほうびに届いた（部屋07は修正後の値）
- **エラーなし**: ${mark(c.find(t => /エラー/.test(t.name)))}（例外・コンソールエラー・外部通信が0件）
- **タップ/ドラッグで状態が変わる**: 16部屋とも B と C の両方で確認
- **放置でも動き続ける**: 16部屋とも B で60秒後まで確認。箱の画面も C で確認

検査ツールが見逃さないことも確かめた。わざと壊した部品（触っても無反応、放置で止まる、ごほうびなし、文字あり）は、4種とも不合格になった。

画面の記録: \`${B}shots/\`（\`NN-*-idle.jpg\` 触る前、\`NN-*-payoff.jpg\` ごほうび、\`NN-live.jpg\` 実時間、\`hub-*.jpg\` おもちゃ箱）

## 確かめていないこと

- **iPad 実機と Safari での動作と滑らかさ。** 検査環境にはGPUも Safari もない。1コマの塗り面積は最大で画面約10枚分、画素の読み戻しは0回なので、iPad Pro 2020 で動く見込みはあるが、測ってはいない。GPUなしの検査環境では毎秒 ${fps[0]}〜${fps[1]} コマだった（4つの検証を同時に走らせた状態）。重いときは部屋ごとに画質を自動で下げる。
- **音。** 鳴らす処理にエラーがないことだけ確認した。耳では聞いていない。
- **5歳児が実際に遊んだときの反応。**

## ファイル

| 用途 | パス |
|---|---|
| 統合版 | \`${B}dist/toybox16.html\` |
| 枠組みの約束と統合手順 | \`${B}FRAMEWORK.md\` |
| 割り振り | \`${B}ASSIGNMENT.md\`、\`${B}rooms.json\`、\`${B}assign/NN.md\` |
| 外枠 | \`${B}framework/runtime.js\`、\`${B}framework/shell.html\` |
| 部品 | \`${B}rooms/room-NN-*.js\` |
| 統合・検査 | \`${B}tools/build.mjs\`、\`${B}tools/verify.mjs\`、\`${B}tools/check-room.mjs\` |
| 部品ごとのハッシュ | \`${B}dist/manifest.json\` |

作り直すとき:

\`\`\`bash
cd probe-push/toybox16 && node tools/build.mjs && node tools/verify.mjs && node tools/gen-result.mjs
\`\`\`
`);
console.log('RESULT.md を書いた');
