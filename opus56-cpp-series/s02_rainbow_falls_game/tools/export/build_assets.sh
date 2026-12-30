#!/bin/sh
# Rebuilds assets/princess.bin and assets/face.jpg from the still's C++ builders. Needs embree, tbb, zlib, python3-PIL and `npm i` in the game folder.
set -e
H=$(cd "$(dirname "$0")" && pwd); G=$H/../..; B=${1:-/tmp/rainbow_export}; mkdir -p "$B" "$G/assets"
cmake -S "$H" -B "$B" >/dev/null && make -C "$B" -j4 | grep -E "error|Built" || true
cd "$G/../s02_rainbow_falls" && "$B/export_princess" "$B/princess_raw.bin" "$B/face.ppm" data "${CACHE:-cache}"
cd "$G" && node tools/pack_princess.mjs "$B/princess_raw.bin" assets/princess.bin "${NM:-$G/node_modules}"
python3 -c "from PIL import Image;Image.open('$B/face.ppm').save('$G/assets/face.jpg',quality=90,subsampling=0)"
ls -la "$G/assets"
