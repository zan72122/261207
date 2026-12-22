#!/usr/bin/env bash
# look-dev: look.sh out.png "<common args>" shot1 shot2 ...  (small renders tiled side by side)
cd "$(dirname "$0")/.."; o=$1; a=$2; shift 2; f=(); for s in "$@"; do ./build/rainbowfalls --shot "$s" $a --out "wip/_$s" > "wip/_$s.log" 2>&1 || { tail -5 "wip/_$s.log"; exit 1; }; grep -E "^done|embree|no bone" "wip/_$s.log" | sed "s/^/$s: /"; f+=("wip/_$s.png"); done
python3 scripts/contact.py "$o" "${f[@]}"
