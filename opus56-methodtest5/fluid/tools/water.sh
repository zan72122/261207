#!/bin/bash
# water.sh workdir simdir sdf d g N M fps [err ratio dropcap] : solver frames -> looped surface stream + flying drops in dist/data
set -e; cd "$(dirname "$0")/.."; W=$1; S=$2; SDF=$3; D=$4; G=$5; N=$6; M=$7; F=$8; ERR=${9:-0.0035}; RAT=${10:-0.12}; CAP=${11:-2600}; B=${BIN:-work/bin}; O=${OUT:-dist}/data
rm -rf $S/surf; mkdir -p $S/surf; eval $(python - <<P
import sys; sys.path.insert(0,'model'); from layout import *
c=WHEEL['c']; print('C="%g %g %g" A="%g %g %g"'%(*c,*WA))
P
)
$B/surf $SDF - $D $G $N $M 0 $N $S $S/surf $C $A > $S/surf.log 2>&1; tail -2 $S/surf.log
FPS=$F node tools/packwater.mjs $S/surf $O/water.bin $O/water.json $ERR $RAT
python tools/drops.py $S $N $M $F $S/drops.raw $O/drops.json $CAP $(python -c "print($D*.30)"); node tools/encdrops.mjs $S/drops.raw $O/drops.bin; python tools/tracks.py $S $N ${TRACKS:-24000} $O/tracks.bin $O/tracks.json
D=$D python tools/veil.py $S $N $M $O/veil.bin $O/veil.json
python tools/threads.py $S $N $M $F $S/threads.raw $O/threads.json ${THREADS:-130000}; node tools/encdrops.mjs $S/threads.raw $O/threads.bin
