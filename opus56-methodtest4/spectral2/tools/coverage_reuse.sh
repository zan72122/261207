#!/usr/bin/env bash
# 使い回しの実測: 第1題材のコードのうち、第2題材の生成・描画で実際に実行された行の割合を測る(本番の場面データには触れない)
set -e; cd "$(dirname "$0")/.."; T=${1:-out/cov}; mkdir -p $T; PY=${PYTHON:-python3}
rm -rf $T/s2; mkdir -p $T/s2/spectral2 ; cp -r scene $T/s2/spectral2/scene; rm -rf $T/s2/spectral2/scene/data; ln -sfn "$(cd ../spectral && pwd)" $T/s2/spectral
( cd $T/s2/spectral2 && FAST=1 $PY -m coverage run --source="$(cd ../spectral && pwd -P)/scene" scene/build.py lo 3000 >/dev/null && $PY -m coverage report --precision=0 ) > $T/python.txt; cat $T/python.txt
