#!/bin/sh
# 測定をすべて行う。途中で止めても、もう一度実行すれば続きから進む（1行 = 1回ぶんの遊び）
cd "$(dirname "$0")/.." || exit 1
RUN="node tools/run.mjs --secs 180"
# 1. 基準を決めるための測定（種 1〜10）
$RUN --out results/calib.jsonl --builds m09,m01,m09-cosmetic,m09-anytap --seeds 1-10
$RUN --out results/calib.jsonl --builds m01-auto,m09-dead,m01-dead --seeds 1-2
# 2. 決めた基準を確かめるための測定（使っていない種 101〜110）
$RUN --out results/valid.jsonl --builds m09,m01,m09-cosmetic,m09-anytap --seeds 101-110
$RUN --out results/valid.jsonl --builds m01-auto,m09-dead,m01-dead --seeds 101-102
# 3. 判定の境目：触った回のうち 10〜75% だけ効く版（種 1〜5）
$RUN --out results/extra.jsonl --builds m09-eff10,m09-eff25,m09-eff50,m09-eff75 --bots mash,curious,shortest,twin --seeds 1-5
# 4. 手数をそろえなかったら：毎秒1回の連打型・好奇心型（種 1〜5）
$RUN --out results/extra.jsonl --builds m09-anytap,m09,m01 --bots mash,curious --rate 1 --seeds 1-5
# 5. 見逃す例：正しい物を押すと決まった一歩だけ進む「一本道」（種 1〜5）
$RUN --out results/extra.jsonl --builds m01-story --seeds 1-5
# 6. 誤って疑う例：間合いで遊ぶゲーム（c08）と、その拍の判定だけを外した版。追加検査の「おくれ型」は、どこでも同じ版にも当てて比べる（種 1〜5）
$RUN --out results/extra.jsonl --builds c08,c08-nobeat --bots idle,mash,curious,shortest,twin,late --seeds 1-5
$RUN --out results/extra.jsonl --builds m09-anytap --bots late --seeds 1-5
# 7. 一本道版を10分ずつ遊ばせる：180秒では、最短型のほかはほとんどゴールに着かないため（種 1〜5）
node tools/run.mjs --secs 600 --out results/long.jsonl --builds m01-story --bots mash,curious --seeds 1-5
