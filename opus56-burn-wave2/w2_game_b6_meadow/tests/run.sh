#!/bin/bash
# 全部の検査を並列4本で走らせる（約1分）。結果は tests/out/*.txt
cd "$(dirname "$0")/.."; mkdir -p tests/out; rm -f tests/out/*.txt
J=("perf|tests/perf.mjs" "semantics|tools/semantics.mjs" "play_demo|tests/play.mjs demo 7" "play_follow|tests/play.mjs follow 21" "play_random|tests/play.mjs random 3" "camera|tests/camera.mjs 3" "camera2|tests/camera.mjs 9" "play_random2|tests/play.mjs random 8" "walk|tests/walk.mjs" "input|tests/input.mjs" "look_a|tests/look.mjs a" "look_b|tests/look.mjs b" "look_c|tests/look.mjs c" "tier|tests/tier.mjs" "touch|tests/touch.mjs")
printf '%s\n' "${J[@]}" | xargs -P 4 -I{} bash -c 'n="${1%%|*}"; node ${1#*|} > tests/out/$n.txt 2>&1; echo "$? $n"' _ {} | sort | tee tests/out/_all.txt.tmp; mv tests/out/_all.txt.tmp tests/out/_all.txt; grep -h "不合格\|不一致" tests/out/*.txt; ! grep -qv "^0" tests/out/_all.txt
