#!/usr/bin/env bash
# Control faces (hand-tuned values of four earlier works + the untouched mean face) under the exact breeding conditions -> wip/breed/control
cd "$(dirname "$0")/.."; mkdir -p wip/breed/control; t0=$(date +%s)
timeout 600 build_dev/facelab_run --genomes pdca/breeding/control_genomes.txt --out wip/breed/control --spp 12 --threads 4 > wip/breed/control.log 2>&1
echo "control $(ls wip/breed/control/*.png | wc -l) images $(( $(date +%s)-t0 )) s"
