#!/bin/bash
# 使い方: pv.sh 出力名 部品 目の位置(/区切り) 注視点 画角 幅 高さ [spp] [追加引数]
cd "$(dirname "$0")/../core" && cargo build --release 2>&1 | grep -E "^error" -A8; o=$1; p=$2; e=$3; a=$4; f=$5; w=$6; h=$7; s=${8:-10}; shift 8
timeout 110 ./target/release/implicit preview ../out/$o.png --only $p --eye $e --at $a --fov $f --w $w --hgt $h --spp $s --sun -0.75,0.6,0.7 "$@" 2>&1
