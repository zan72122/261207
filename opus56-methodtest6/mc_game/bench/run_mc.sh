#!/bin/sh
# 問い1・問い2 の計測を、始めから全部やり直す（静かな時で約 25 分。途中の区切りごとに機械をゆずる）。
#   sh bench/run_mc.sh            全部（各条件 3 回）
#   REPS=1 sh bench/run_mc.sh     1 回ずつ（約 9 分）
#   MC_CHUNK=8 …                  本番の区画の大きさが変わったら合わせる（既定 16）
#   SKIP_REF=1                    換算のものさし（Kraken・Octane・JetStream 2）は前の結果を使う
set -e
cd "$(dirname "$0")/.."
R=${REPS:-3}
node tools/slot.mjs node bench/mc_node.mjs --prep
node bench/mc_node.mjs --reps "$R"
node bench/mc_chromium.mjs --reps "$R"
[ -n "$SKIP_REF" ] || [ ! -d work/ext/octane ] || node bench/mc_ref.mjs --reps "$R"
node bench/report_mc.mjs > /dev/null
node bench/build_ipad.mjs
echo 'できた: bench/results/mc_report.md bench/results/mc_*.json bench/ipad.html'
