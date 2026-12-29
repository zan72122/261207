#!/bin/bash
# runsim.sh workdir simdir d sdfh key=val...   : collision -> sdf -> DFSPH
set -e; W=$1; O=$2; D=$3; H=$4; shift 4; B=${BIN:-work/bin}; mkdir -p $O
[ -f $W/sdf_$H.sdf ] && [ $W/sdf_$H.sdf -nt $W/collision.tri ] || $B/sdfgen $W/collision.tri $W/sdf_$H.sdf $H -3.5 -5.7 -1.2 3.5 4.4 4.0
{ cat $W/scene.cfg; echo "d $D"; echo "sdf $W/sdf_$H.sdf"; echo "out $O"; echo "save $O/ck.bin"; for a in "$@"; do echo "$a" | tr '=,' '  '; done; } > $O/run.cfg
exec $B/sph $O/run.cfg
