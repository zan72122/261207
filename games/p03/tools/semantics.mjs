// 意味マップ.md を、ゲームが実際に読む表（src/game/semantics.js）から作る。数は tests/semantics.mjs が動いているゲームから数えたもの
import fs from 'node:fs'; import { SEM, KINDS } from '../src/game/semantics.js'; const f = 'tests/counts.json', C = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}; const G = [...new Set(KINDS.map(k => SEM[k].g))];
let s = `# 意味マップ — 触れるもの全${KINDS.length}種

このファイルは \`src/game/semantics.js\`（ゲームが実際に読む表）から \`node tools/semantics.mjs\` で作る。手では書きかえない。
\`node tests/semantics.mjs\` が、動いているゲームの中で次の3つを確かめる。

1. この表・反応の実装（\`src/game/react.js\`）・里に置かれた物の登録が、過不足なく1対1で対応している
2. ${KINDS.length}種すべてに実際に触れ、姫が動き、返事が最後まで走る
3. 意味・うごき・見える返事・音の4つが、どの行も埋まっている

**触れたときのきまり**：何に触れても、まず姫がそこへ歩き（または向き直り）、体で応え、物が見えるものと音で返事をする。触れて何も起きない物はない。「里にある数」は、いま触れられる株や物の数。「—」は面や場面で現れるもの。
`; for (const g of G) { s += `\n## ${g}\n\n| 触れるもの | 里にある数 | 里での意味 | 姫のうごき | 見える返事 | 音 | つながる仕事 |\n| --- | ---: | --- | --- | --- | --- | --- |\n`; for (const k of KINDS) { const q = SEM[k]; if (q.g === g) s += `| ${q.name} \`${k}\` | ${C[k] ? C[k].toLocaleString() : '—'} | ${q.mean} | ${q.go} | ${q.see} | ${q.hear} | ${q.job || ''} |\n`; } }
fs.writeFileSync('意味マップ.md', s); console.log(KINDS.length, '種', G.map(g => `${g}${KINDS.filter(k => SEM[k].g === g).length}`).join(' '));
