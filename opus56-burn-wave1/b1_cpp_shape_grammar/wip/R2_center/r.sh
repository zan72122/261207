#!/bin/bash
# r.sh name cam res scale spp
cd /home/user/261207/opus56-burn-wave1/b1_cpp_shape_grammar
scripts/sector.sh R2_center --cam "$2" --res ${3:-1600,1000} --scale ${4:-.6} --spp ${5:-8} --time 30 --stats wip/R2_center/st.md --out wip/R2_center/$1 2>&1 | grep -v "^spp\|terrain\|sea bed"; date +%T
