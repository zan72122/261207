#!/bin/sh
# 元の作品(読み取り専用)を work/crate へ写し、書き出し用の export.rs を足してビルドする。
# 使い方: tools/build.sh [元の rust/ フォルダ]
# 省略時は origin/claude/peaceful-hawking-rgpqvn から取り出す。
set -e
T=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$T/work/crate"
if [ -n "$1" ]; then
  cp -r "$1/." "$T/work/crate/"
else
  git -C "$T" fetch -q origin claude/peaceful-hawking-rgpqvn
  (cd "$(git -C "$T" rev-parse --show-toplevel)" && git archive origin/claude/peaceful-hawking-rgpqvn opus56-methodtest2/rust) | tar x -C "$T/work/crate" --strip-components=2
fi
cp "$T/export.rs" "$T/work/crate/src/export.rs"
grep -q '^mod export;' "$T/work/crate/src/main.rs" || sed -i 's/^mod color;$/mod color;\nmod export;/; s/"preview" => preview::run(&args),/"preview" => preview::run(\&args),\n        "export-dump" => export::dump(\&args),\n        "export-bake" => export::bake(\&args),/' "$T/work/crate/src/main.rs"
cd "$T/work/crate" && cargo build --profile final
