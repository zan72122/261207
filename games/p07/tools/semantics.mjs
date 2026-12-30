// 触れるもの全件の表（src/semantics.js）から SEMANTIC_MAP.md を書き出す
//   node tools/semantics.mjs          書き出す
//   node tools/semantics.mjs --check  書き出し済みの表と実装が同じかだけを見る
import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { ENTRIES } from '../src/semantics.js';
const f = fileURLToPath(new URL('../SEMANTIC_MAP.md', import.meta.url)); const ST = { 1: '段階1から', 2: '段階2から', 3: '段階3から', 4: '段階4から' };
const row = e => `| ${e.name} | ${e.mean} | ${e.re} | ${e.drag || '―'} | ${e.chain} | \`${e.id}\` |`;
const groups = [1, 2, 3, 4].map(s => [s, ENTRIES.filter(e => (e.stage || 1) === s)]).filter(g => g[1].length);
const md = `# 意味マップ：触れるもの全件（${ENTRIES.length}種）

この表は \`src/semantics.js\` から書き出しています（\`node tools/semantics.mjs\`）。ゲーム本体も同じ表だけを読んで、触った所が何かを決めています。
表に無いものは、触れるようにできません。表にあるものは、必ず反応の中身（\`act\`）を持ちます。

照合は \`node tools/test/semantics.mjs\` で行います。

1. この表と実装の表が同じ内容であること。
2. 全件について、ゲーム画面のその場所を実際にタップし、表のとおりのものとして受けとられ、動き・音・粒・歩き出しのどれかが返ること。
3. 画面のどこをタップしても、表のどれかの反応になること（無反応の場所が無いこと）。

${groups.map(([s, L]) => `## ${ST[s]}触れるもの（${L.length}種）

| 触れるもの | この世界での意味 | タップすると | ひっぱると | つながる先 | 実装の名前 |
|---|---|---|---|---|---|
${L.map(row).join('\n')}
`).join('\n')}
## 画面のボタン（世界の外にあるもの）

| ボタン | 意味 | タップすると |
|---|---|---|
| 風車の丸ボタン（はじめの画面） | はじめる。続きがあれば、その続きから | 村へ降りる |
| 芽のボタン（続きがある時だけ） | はじめからやりなおす | 夜明け前の村に戻る |
| 鈴のボタン（右上） | 音を出す・消す | 鈴に線が入る |
| 白い鳥のボタン（右下） | しるべの鳥にまかせる | 姫が、次にすると良いことを一つ自分でする |

空いた所を1本指でひっぱると見まわし、姫をひっぱると手を引いて歩けます。
`;
if (process.argv.includes('--check')) { const ok = readFileSync(f, 'utf8') === md; console.log(ok ? `OK 意味マップ：書き出しと実装の表が一致（${ENTRIES.length}種）` : 'NG 意味マップ：SEMANTIC_MAP.md が古い。node tools/semantics.mjs で書き出す'); process.exit(ok ? 0 : 1); }
writeFileSync(f, md); console.log('SEMANTIC_MAP.md', ENTRIES.length, '種');
