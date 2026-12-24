#!/bin/bash
# garden rebuilt with other seeds: assembly + full mechanism check, two at a time. usage: seeds.sh [binary] seed...
cd "$(dirname "$0")/.."; B=${1:-./build/garden}; shift; mkdir -p wip/seeds; n=0
for s in "$@"; do (nice timeout 100 $B --threads 1 --seed $s --zones auto --no-hero --no-render --verify wip/seeds/s$s.csv --sem wip/seeds/s$s.json >wip/seeds/s$s.log 2>&1) & n=$((n+1)); [ $((n%2)) = 0 ] && wait; done; wait
for s in "$@"; do echo "seed $s | $(grep -h '^verify' wip/seeds/s$s.log | sed 's/verify: //') | $(grep -h 'semantics:' wip/seeds/s$s.log)"; grep -hE "body:|shaft:|overlap |WARN|crowded" wip/seeds/s$s.log | head -4; done
