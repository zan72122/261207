#!/bin/bash
# compare.sh scratchDir : renders the control pictures with identical cameras and times, then lays them out in compare/
set -e; cd "$(dirname "$0")/.."; S=$1; mkdir -p $S; K="fake sph particles"
cat > $S/plan.json <<J
{"wide":{"times":[0.6],"kinds":["fake","sph","particles"],"out":"01_wide_same_camera.jpg"},
 "fall":{"times":[0.6],"kinds":["fake","sph","particles"],"out":"02_fall_same_camera.jpg"},
 "water":{"times":[0.6,1.0,1.4],"kinds":["fake","sph"],"out":"03_stream_three_moments.jpg","width":1000},
 "wheel":{"times":[0.6,1.0,1.4],"kinds":["fake","sph"],"out":"04_wheel_three_moments.jpg","width":1000}}
J
node tools/shot.mjs $S 1200x800 "wide_fake_0|wide|0.6|fake" "wide_sph_0|wide|0.6|sph" "wide_particles_0|wide|0.6|particles" & 
node tools/shot.mjs $S 1200x800 "fall_fake_0|fall|0.6|fake" "fall_sph_0|fall|0.6|sph" "fall_particles_0|fall|0.6|particles" & wait
for v in water wheel; do a=(); i=0; for t in 0.6 1.0 1.4; do for k in fake sph; do a+=("${v}_${k}_$i|$v|$t|$k"); done; i=$((i+1)); done; node tools/shot.mjs $S 1200x800 "${a[@]}"; done
python tools/compare.py $S compare
