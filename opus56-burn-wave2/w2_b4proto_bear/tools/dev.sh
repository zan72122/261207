#!/bin/bash
# dev.sh NODE_MODULES TMP — rebuild the bear when its sculpture changed, then the page
set -e; cd "$(dirname "$0")"; if [ bear.cpp -nt ../assets/bear.bin ] || [ ../src/place.js -nt ../assets/bear.bin ] || [ pack_bear.mjs -nt ../assets/bear.bin ]; then ./bear.sh $1 $2 | grep -E "tufts|bin"; fi; node build.mjs $1
