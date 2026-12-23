#!/bin/bash
# freeze the current program + rules for an audit round: scripts/freeze.sh <round>   -> build/audit/<round> (build/audit/now points to it)
set -e; cd "$(dirname "$0")/.."; R=$PWD; B=build scripts/build.sh; d=build/audit/$1; mkdir -p "$d"
cp build/palace "$d/"; for x in sectors grammar data; do [ -e $x ] && rm -rf "$d/$x" && cp -r $x "$d/$x"; done; ln -sfn "$R/cache" "$d/cache"; ln -sfn "$1" build/audit/now; echo "frozen $d ($(git rev-parse --short HEAD))"
