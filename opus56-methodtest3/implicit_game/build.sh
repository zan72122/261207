#!/usr/bin/env bash
# 場 → 三角形 → 光 → 1枚の HTML。  ./build.sh [--re 部品,…] [--rays 本数]
set -euo pipefail; cd "$(dirname "$0")"; export PATH="$HOME/.cargo/bin:$PATH"; RAYS="${RAYS:-96}"
rustup target list --installed 2>/dev/null | grep -q wasm32-unknown-unknown || rustup target add wasm32-unknown-unknown
(cd core && cargo build --release --quiet) ; (cd live && cargo build --release --quiet)
if [ "${1:-}" != "--js" ]; then (cd core && ./target/release/igame build --rays "$RAYS" --out ../out "$@"); fi
node tools/assemble.mjs; if [ -f tools/check_semantics.mjs ]; then node tools/check_semantics.mjs; fi
