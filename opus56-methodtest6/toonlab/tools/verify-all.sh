#!/bin/sh
# 全レシピの再現性検証を 4 プロセスで同時に走らせる。 sh tools/verify-all.sh <出力フォルダ> [quickjs-emscripten のパス]
cd "$(dirname "$0")/.." || exit 1
out=${1:?出力フォルダ}; q=${2:+--quickjs $2}; mkdir -p "$out"; pids=""
i=0
for set in laminated-wood,oak-floor,random-aluminium blue-cloth,walnut-board,aged-brass satin-metal,pine-weathered,denim linen-plain,wool-twill,brushed-steel; do
  i=$((i+1)); node tools/verify.mjs $q --only $set --json "$out/verify-$i.json" > "$out/verify-$i.log" 2>&1 & pids="$pids $!"
done
rc=0; for p in $pids; do wait "$p" || rc=1; done
tail -qn1 "$out"/verify-?.log; grep -h FAIL "$out"/verify-?.log; exit $rc
