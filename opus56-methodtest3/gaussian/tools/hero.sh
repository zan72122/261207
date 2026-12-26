#!/bin/bash
# 主役まわりだけ丁寧に焼いて撮る： hero.sh 画角 幅x高
cd "$(dirname "$0")/.."; W=${GSW:-/tmp/claude-0/s/598453761992/scratchpad}; PARTS="${PARTS:-iron.gs glass.gs outside.gs tall.gs arch.gs twig.gs face.gs body.gs dress.gs hair.gs}" FO=${FO:-0,1.57,0,.30} BK="${BK:---rays 24 --sun 6 --bounce 1 --dens .45}" tools/scene.sh | grep -E "反射|書き"; SC=$W/s.gsp tools/v.sh $1 $2 "${3:-{\"lod\":1\}}" | tail -1
