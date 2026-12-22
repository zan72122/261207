#!/bin/bash
# 何もない所から全部を作る（実測の目安：4コア CPU で形づくり約10分、本描画は render_all.sh の回数しだい）
set -e; cd "$(dirname "$0")"; mkdir -p cache out shots
[ -d witness ] || ./get_witness.sh
(cd core && cargo build --release)
python3 forge/regions.py; python3 forge/eye.py; python3 forge/skin.py; python3 forge/facehair.py   # 人体
python3 forge/dress.py drape; python3 forge/dress.py sew                                               # 衣装（布の力学→縫製）
python3 forge/hair.py 1.0; python3 forge/hall.py; python3 forge/jewel.py                               # 髪・広間・飾り
python3 forge/melt.py; python3 forge/ground.py                                                         # 融け・床・水・花
echo "完了。下見: python3 forge/scene.py wide 960 600 8   本描画: ./render_all.sh 16 4 && python3 forge/final.py dev wide"
