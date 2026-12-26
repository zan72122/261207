#!/bin/bash
# 場面全体の下見の焼き込み
W=${GSW:-/tmp/claude-0/s/598453761992/scratchpad}; cd $W/parts; ../bake ../${OUT:-s}.gsp ${BK:---rays 10 --sun 3 --bounce 1 --dens .35} ${PARTS:-iron.gs floor.gs floorbase.gs curbs.gs glass.gs outside.gs shafts.gs bed.gs hydrangea.gs tall.gs arch.gs twig.gs extra.gs face.gs body.gs dress.gs hair.gs}
