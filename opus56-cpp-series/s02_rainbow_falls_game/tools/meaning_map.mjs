// writes MEANING_MAP.md from the table the game itself uses, with the counts of the last automated play
import {MEANING} from '../src/meaning.js';import fs from 'fs';
let c={};try{c=JSON.parse(fs.readFileSync(new URL('../tests/result.json',import.meta.url))).fired;}catch(e){}
fs.writeFileSync(new URL('../MEANING_MAP.md',import.meta.url),`# 意味マップ — さわれるもの全 ${MEANING.length} 件

この表は、ゲームが実際に読む \`src/meaning.js\` から \`node tools/meaning_map.mjs\` で生成している（手書きの写しではない）。
反応の実装は \`src/game.js\` の \`on_<id>\` に 1 対 1 で対応し、自動プレイ（\`tests/playtest.mjs\`）は全 id が画面上のタップ・ドラッグで少なくとも 1 回反応したことを確かめる。右端はその回数。

| id | さわれるもの | 意味 | タップ・ドラッグの反応 | つぎに起こすもの（連鎖） | たまるもの | 段階 | 自動プレイ |
|---|---|---|---|---|---|---|---|
${MEANING.map(m=>`| \`${m.id}\` | ${m.ja} | ${m.mean} | ${m.tap} | ${m.wakes} | ${m.stores} | ${m.stage} | ${c[m.id]||0} 回 |`).join('\n')}

## 段階（4 つ）

| 段階 | 場所 | すること | もどる色 |
|---|---|---|---|
| 1 | 睡蓮の入江 | 波紋で睡蓮を順に開き、大きな睡蓮の下の魚を起こす | 赤・橙・黄 |
| 2 | 雲の庭（雲の壁が開く） | 雨の雲を運び、かわいた庭を咲かせる | 緑・青緑 |
| 3 | 歌う石柱 | 石を鳴らしてせり上げ、階段を作って登る | 空色・紫 |
| 4 | 二重の虹 | 虹をすべり降り、元の静止画の場面へ。そのあと自由に遊ぶ | 全色（虹色の魚） |

## たまるもの（4 種）

1. **しずく → 水晶の杯**：何かが目をさますたび 1 つ。満ちると虹の雨を降らせる。使うたび杯が大きくなり、届く範囲も広がる。
2. **咲いた花 → ドレスの花**：咲かせた数だけドレスに薔薇がふえる。多いほど「くるり」の花びらの風が遠くまで届く。
3. **もどった色 → ティアラの宝石・滝の帯・仲間の魚・曲の声**：7 つ。朝の光も 1 色ごとに強くなる。
4. **上がった石柱 → 階段**：上がった石はもどらず、曲も長くなる。

## 連鎖の見え方

- 起こした物から次の物へ、光の粒が弧をえがいて渡る。着いた瞬間に次が起きる。
- 1 つつながるごとに音が 1 つ上がり、画面上に真珠が 1 つふえる。7 つごとにごほうびのしずく。
- 主な連鎖：波紋→睡蓮→睡蓮→大きな睡蓮→魚→滝の色→宝石・音楽・朝の光／雨→庭の潤い→つぼみの波→魚／石柱→となりの石柱→今までの石の合唱／雲→となりの雲。
`);console.log('MEANING_MAP.md',MEANING.length);
