#!/bin/sh
# 基準を決めるための測定（種 1〜20）。途中で止めても、もう一度実行すれば続きから進む
cd "$(dirname "$0")/.." || exit 1
R="node tools/run.mjs --secs 180 --out results/calib.jsonl"
$R --builds m09,m01,m09-cosmetic,m09-anytap,m01-auto,m09-dead,m01-dead --seeds 1-5
$R --builds m09,m01,m09-cosmetic,m09-anytap --seeds 6-20
$R --builds m01-auto --bots idle --seeds 6-20
