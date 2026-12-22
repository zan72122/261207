#!/bin/sh
# 顔の三面図
cd "$(dirname "$0")/.."; [ -f .cache.env ] && . ./.cache.env; S=${S:-/tmp}; node tools/build_body.mjs ${L:-2} && ./build.sh && node tools/shoot.mjs $S/f1.png,$S/f2.png,$S/f3.png --p fF,f3,fP --w ${W:-500} --h ${H:-620} --n ${N:-10} --q "model&${CL:-clay}" && tools/sheet.sh $S/face.png $S/f1.png $S/f2.png $S/f3.png
