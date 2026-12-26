#!/bin/bash
# まっさらから成果物 dist/index.html を作る。
#   ./build.sh            最終品質（格子倍率 1.0、間接光 96 本）
#   ./build.sh 0.7 40     下見（粗い格子・少ない光線）
# 必要なもの：Rust（cargo, rustup）と Node 18 以上。乱数はすべて固定種なので、同じ入力から同じ形ができる。
set -euo pipefail
cd "$(dirname "$0")"
Q="${1:-1.0}"; RAYS="${2:-96}"
rustup target list --installed | grep -q wasm32-unknown-unknown || rustup target add wasm32-unknown-unknown
echo "[1/4] ブラウザの中で動く抽出器（WASM）"; (cd live && cargo build --release)
cp live/target/wasm32-unknown-unknown/release/live.wasm viewer/live.wasm
echo "[2/4] 抽出・間引き・光の焼き込みの道具"; (cd core && cargo build --release)
echo "[3/4] 場 → 三角形 → 光 （倍率 $Q・光線 $RAYS）"; mkdir -p out
(cd core && ./target/release/implicit build --q "$Q" --rays "$RAYS") 2> >(tee out/build.log >&2)
echo "[4/4] 1つの HTML にまとめる"; node tools/assemble.mjs
