#!/bin/bash
# bear.sh NODE_MODULES TMPDIR [density] [quality] — sculpt, plant and pack the bear
set -e; cd "$(dirname "$0")"; NM=$1; T=$2; mkdir -p $T/bear; [ bear.cpp -nt $T/bearbin ] && g++ -O3 -march=native -fopenmp -o $T/bearbin bear.cpp
read -r SU EY < <(node --input-type=module -e "import {place} from '$PWD/../src/place.js';const p=place();console.log(p.sun.join(',')+' '+p.eye.join(','))"); $T/bearbin $T/bear ${SU//,/ } ${EY//,/ } ${3:-1} ${4:-1}; node pack.mjs $NM - - $T/bear ../assets bear
