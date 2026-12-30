#!/bin/sh
# 文書と記録の食い違いをまとめて調べる（数秒で終わる）。使い方: ./tests/check_docs.sh
cd "$(dirname "$0")/.." || exit 1
ng=0; say() { if [ "$1" = 0 ]; then echo "OK  $2"; else echo "NG  $2"; ng=1; fi; }
node tools/report.mjs --check; say $? "TRIAL.md の表と記録"
for f in calib valid; do python3 tests/crosscheck.py results/$f.jsonl | tail -1 | grep -q "すべて一致"; say $? "判定の計算（別の書き方でやり直した結果） $f"; done
python3 tests/crosscheck.py results/extra.jsonl m01-story,c08,c08-nobeat | tail -1 | grep -q "すべて一致"; say $? "判定の計算（別の書き方でやり直した結果） extra の一本道・c08・拍なし"
! grep -q "⟦" TRIAL.md; say $? "書きかけの印が残っていない"
for f in $(grep -oE '\]\((figs/[^)]+)\)' TRIAL.md | sed 's/](//; s/)//'); do [ -s "$f" ]; say $? "図 $f"; done
node -e '
const fs=require("fs"),want={calib:230,valid:230,extra:200,long:10};let bad=0;
for(const k in want){const L=fs.readFileSync(`results/${k}.jsonl`,"utf8").trim().split("\n").map(l=>JSON.parse(l)),key=new Set(L.map(r=>[r.build,r.bot,r.seed,r.secs,r.rate].join())),e=L.filter(r=>r.errors.length||r.problems.length).length;const ok=L.length===want[k]&&key.size===L.length&&!e;if(!ok)bad++;console.log(ok?"OK ":"NG ",`${k}.jsonl ${L.length}回（予定 ${want[k]}）、重複 ${L.length-key.size}、異常 ${e}`)}process.exit(bad?1:0)'; say $? "記録の数と異常"
exit $ng
