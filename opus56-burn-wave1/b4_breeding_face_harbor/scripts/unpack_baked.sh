#!/usr/bin/env bash
# The three pre-computed shapes behind the delivered pictures -> cache/. Without them the scene still builds, but
# (1) the eroded mountains come out in a different shape on every build, and
# (2) the skirt and capelet are simulated around the body of the current face instead of g07_20, so their folds move.
# Usage: scripts/unpack_baked.sh [--force]   (an existing file in cache/ is kept unless --force)
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p cache
for x in baked/*.bin.xz; do f=cache/$(basename "$x" .xz); if [ -e "$f" ] && [ "${1:-}" != --force ]; then echo "kept $f"; else xz -dc "$x" > "$f.tmp" && mv "$f.tmp" "$f" && echo "unpacked $f"; fi; done
