#!/bin/bash
# 納品の8点を続けて撮る： tools/shoot.sh <1回のspp> <回数> [画角…]   途中で止めても、同じ命令で続きから足せる（out/acc_* に積む）
cd "$(dirname "$0")/.."; N=${1:-24}; P=${2:-1}; shift 2; V=${*:-1_wide 2_wide_no_princess 7_aerial 3_princess 4_face 5_mid 6_far 8_pearl}
for v in $V; do t=$(date +%s); if timeout 5400 python3 tools/final.py add $v $N $P && timeout 600 python3 tools/final.py dev $v; then echo "ok $v $(( $(date +%s) - t ))s"; else echo "失敗 $v"; fi; done
python3 forge/check.py
