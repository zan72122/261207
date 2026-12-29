#!/usr/bin/env bash
# 納品の大きさで全カットを描く（4コアで約9時間）。描き終えたカットは飛ばすので、途中で止めても続きから回せる
cd "$(dirname "$0")"; O=${O:-work/out}; mkdir -p $O
#     カット 巡 1巡の本数 1巡のフォトン
while read -r c n q p; do [ -f $O/${c}_c.png ] && continue; echo "$(date +%H:%M:%S) $c"; PH=$p ./shoot.sh 1 $n $q $O $c; done <<L
${CUTS:-lady 48 3 5000000
floor 48 3 5000000
face 56 3 2500000
wide 48 3 6000000
vessel 56 3 4000000
hand 48 3 4000000
fount 56 3 4000000
bust 48 3 2500000}
L
