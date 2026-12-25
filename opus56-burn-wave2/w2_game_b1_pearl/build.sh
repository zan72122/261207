#!/bin/sh
# build.sh X_DIR NODE_MODULES — X_DIR に変換の結果（world.glb, princess.glb, kit.glb, *.webp, things.tsv ほか）がある。一覧を作り直し、dist/ を組み立てる
set -e; H=$(cd "$(dirname "$0")" && pwd); X=$1; mkdir -p "$H/dist"; for f in world.glb princess.glb kit.glb env.webp floorlight.webp caustic.webp emb.webp; do cp -u "$X/$f" "$H/dist/$f"; done; cp -u "$X/probes.f32" "$H/dist/probes.bin"
[ -n "$NOSEM" ] || python3 "$H/tools/semantics.py" "$X" "$H/dist"; node "$H/viewer/build.mjs" "$2" "$H/dist"
