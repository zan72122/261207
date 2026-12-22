#!/usr/bin/env bash
# face lab: front / three-quarter / profile contact sheet under neutral light.  usage: lab.sh out [extra args]
cd "$(dirname "$0")/.."; o=$1; shift
for v in ${VIEWS:-F 34 S}; do ./build/fitting --shot lab$v --detail 0.5 --scale .5 --spp 14 --time 14 --out wip/_lab$v "$@" > wip/_lab$v.log 2>&1 || cat wip/_lab$v.log; done
python3 - "$o" <<'PY'
import sys; from PIL import Image
a=[Image.open(f'wip/_lab{v}.png') for v in __import__("os").environ.get("VIEWS","F 34 S").split()]; im=Image.new('RGB',(sum(i.width for i in a),a[0].height)); x=0
for i in a: im.paste(i,(x,0)); x+=i.width
im.save(sys.argv[1])
PY
