#!/bin/sh
# WGSL と描画経路の素早い確認（区画なし・160×90・順番待ちなし。約10秒）
cd "$(dirname "$0")/.."; mkdir -p .tmp/chk; ZONES=none node tools/bundle.mjs .tmp/chk/index.html >/dev/null && LIMIT=50 timeout 55 node tools/shot.cjs .tmp/chk "{\"html\":\"$PWD/.tmp/chk/index.html\",\"w\":160,\"h\":90,\"dens\":0.05,\"petals\":2000,\"princess\":1,\"sky\":0}" '[{"cam":"wide","sim":0.1,"out":"c.png"}]' 2>&1 | tail -6 | cut -c1-700
