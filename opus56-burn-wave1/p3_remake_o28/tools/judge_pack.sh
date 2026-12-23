#!/bin/bash
# 3案と原作の動画を匿名の色名で judge/clips に並べる。対応表は判定が終わるまで作業外に置く
# bash tools/judge_pack.sh <対応表の置き場>
cd "$(dirname "$0")/.."; K=$1; rm -rf judge/clips; python3 - "$K" <<'P'
import random,sys,os,shutil,json
src={'A':'_tmp/prop_final/A','B':'_tmp/prop_final/B','C':'_tmp/prop_final/C','original':'_tmp/base2'}
c=['赤','青','緑','黄'];r=random.SystemRandom();r.shuffle(c);m=dict(zip(src,c));json.dump(m,open(sys.argv[1],'w'),ensure_ascii=False)
for k,v in m.items():
    os.makedirs(f'judge/clips/{v}')
    for s in ['01','02','03','04','05','06','07','08','10']: shutil.copyfile(f'{src[k]}/s{s}/clip.mp4',f'judge/clips/{v}/m{s}.mp4')
print('packed')
P
