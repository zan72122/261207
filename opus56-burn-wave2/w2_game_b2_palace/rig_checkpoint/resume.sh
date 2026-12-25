#!/usr/bin/env bash
# リグ版の再開スクリプト。何度走らせても同じ結果（済んでいる所は飛ばす）。まっさらな作業場でも、このリポジトリだけから続きができる。
#   bash resume.sh setup   … 道具と材料を作業場へ用意する（約 1 分）
#   bash resume.sh app     … src/ を直したあと：HTML だけ作り直す（数秒）
#   bash resume.sh glb     … tools/rig_build.py などモデルを直したあと：姫を作り直して GLB に詰め、HTML も作る（約 40 秒）
#   bash resume.sh way     … 段・歩ける場所・歩き方を直したあと：段の橋を全部越えさせて選び直す（約 2 分）→ glb も詰め直す
#   bash resume.sh clips   … 動きを直したあと：標準アニメ 4 本を録り直す（約 30 秒）→ glb も詰め直す
#   bash resume.sh check   … ひと通りの検査（約 8 分、並列。結果は作業場の log/）
#   bash resume.sh save    … 作業場の結果を rig_checkpoint/ へ写す（このあと git commit と push、PROGRESS.md の「再開カード」を書き直す）
#   bash resume.sh finish  … 完成したときだけ：rig_checkpoint/dist を dist/ へ写す
# 作業場は W2WORK（既定 /tmp/w2_rig）。dist/（公開版と同じ旧版）には finish 以外では触らない。公開リポジトリには触らない。
set -euo pipefail
C="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; W="$(dirname "$C")"; R="$(git -C "$W" rev-parse --show-toplevel)"; K="${W2WORK:-/tmp/w2_rig}"; export W2TMP="$K/w2" B2ROOT="$K/B"; OUT="$K/out"; BR=claude/loving-allen-ccxw2w; SRC=opus56-burn-wave1/b2_tsumugi_shape_grammar
setup() {
  mkdir -p "$K/w2/glb" "$K/B" "$K/app" "$OUT"
  [ -f "$K/.src" ] || { tar -C "$K/w2" -xJf "$C/materials/princess_src.tar.xz"; touch "$K/.src"; }
  [ -f "$K/.world" ] || { cat "$C"/materials/world.tar.xz.* | tar -C "$K/w2/glb" -xJf -; touch "$K/.world"; }
  [ -f "$K/.data" ] || { tar -C "$K/w2/glb" -xJf "$C/materials/rig_data.tar.xz"; touch "$K/.data"; }
  [ -f "$K/.b2" ] || { git -C "$R" rev-parse -q --verify "origin/$BR" >/dev/null || git -C "$R" fetch -q origin "$BR:refs/remotes/origin/$BR"; git -C "$R" archive "origin/$BR" "$SRC/forge" | tar -x -C "$K/B" --strip-components=2; touch "$K/.b2"; }
  [ -d "$K/app/node_modules/three" ] || { cp "$W/tools/package.json" "$K/app/"; (cd "$K/app" && npm install --no-audit --no-fund --silent); }
  python3 -c 'import numpy, scipy, PIL' 2>/dev/null || pip install -q numpy scipy pillow
  [ -f "$OUT/palace.glb" ] || cp "$C"/dist/* "$OUT/"; echo "用意できた：$K"; }
js() { cp "$W"/tools/{pack,build_app,princess_glb}.mjs "$K/app/"; }
app() { js; (cd "$K/app" && node build_app.mjs "$W/src" "$OUT"); }
pack() { js; (cd "$K/app" && node pack.mjs "$K/w2/glb" "$OUT/palace.glb" | tail -1); }
case "${1:-}" in
  setup) setup;;
  app) setup; app;;
  glb) setup; (cd "$W/tools" && python3 rig_build.py | tail -1); pack; app;;
  way) setup; app; node "$W/tools/n4_way.mjs" "$OUT" "$K/w2/glb/way.json"; pack;;
  clips) setup; app; node "$W/tools/bake_clips.mjs" "$OUT" "$K/w2/glb/clips.json"; pack;;
  check) setup; T="$W/test"; L="$K/log"; mkdir -p "$L"; for i in 0 1 2 3; do node "$T/touch.mjs" "$OUT" $i 4 > "$L/touch$i.txt" 2>&1 & done; wait
    node "$T/shells.mjs" "$OUT" > "$L/shells.txt" 2>&1 & node "$T/play.mjs" "$OUT" > "$L/play.txt" 2>&1 & node "$T/guide.mjs" "$OUT" 1 1194 834 > "$L/guide.txt" 2>&1 & wait
    for s in 11 22 33; do node "$T/move.mjs" "$OUT" 180 $s > "$L/move$s.txt" 2>&1 & done; wait
    node "$T/idle.mjs" "$OUT" > "$L/idle.txt" 2>&1 & node "$T/stats.mjs" "$OUT" > "$L/stats.txt" 2>&1 & node "$T/holes.mjs" "$OUT" "$L" 24 > "$L/holes.txt" 2>&1 & wait
    node "$T/rig/knee.mjs" "$OUT" 5 100 > "$L/knee.txt" 2>&1 & for i in 5 6; do node "$T/rig/kneepix.mjs" "$OUT" $i > "$L/kneepix$i.txt" 2>&1 & done; wait
    node "$T/rig/gait.mjs" "$OUT" > "$L/gait.txt" 2>&1 & for i in 0 1; do node "$T/rig/poke.mjs" "$OUT" $i 6 > "$L/poke$i.txt" 2>&1 & done; wait
    for f in "$L"/*.txt; do echo "== $(basename "$f")"; tail -n 4 "$f" | cut -c1-420; done; (cd "$W/dist" && sha256sum index.html palace.glb | cut -c1-16,65-);;
  save) mkdir -p "$C/dist"; cp "$OUT"/{index.html,palace.glb,semantics.json} "$C/dist/"; js; (cd "$K/app" && node princess_glb.mjs "$C/dist/palace.glb" "$C/princess_rig.glb" | tail -1); tar -C "$K/w2/glb" --sort=name --mtime=@0 --owner=0 --group=0 -cf - clips.json way.json foot.json | xz -6 -c > "$C/materials/rig_data.tar.xz"; echo "写した。次は PROGRESS.md の再開カードを書き直して commit と push";;
  finish) cp "$C"/dist/{index.html,palace.glb,semantics.json} "$W/dist/"; echo "dist/ を新版にした。PROGRESS.md に STATUS: COMPLETED（リグ版）と書いて push";;
  *) sed -n 2,12p "${BASH_SOURCE[0]}";;
esac
