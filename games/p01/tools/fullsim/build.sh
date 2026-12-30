#!/bin/sh
# 比較用の全粒子シミュレーションを WASM(SIMD) にする
cd "$(dirname "$0")" && RUSTFLAGS="-C target-feature=+simd128,+bulk-memory" cargo build --release --target wasm32-unknown-unknown && cp target/wasm32-unknown-unknown/release/fullsim.wasm ../../dist/assets/fullsim.wasm && ls -l ../../dist/assets/fullsim.wasm
