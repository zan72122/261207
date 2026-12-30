#!/bin/bash
# finish.sh ASSETS — 形の束を gzip で包む（画面側は DecompressionStream、無ければ小さな展開器で開く）
cd "$1" && for f in near mid far veg nav vox links; do [ -f $f.bin ] && gzip -9 -n -c $f.bin > $f.bin.gz && rm $f.bin; done; ls -l *.gz | awk '{s+=$5} END {print s/1e6 " MB (gz)"}'
