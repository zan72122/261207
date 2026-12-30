#!/usr/bin/env bash
# 納品画と比較図を dist/ から撮る： tools/stills.sh [重ねる枚数=24] [幅=1920] [高さ=1200]
# 別の置き場の記録を使う時は REC=フォルダ（A/ wA/ wB/ scene/ が入っているもの）
# 要るもの：playwright（node）と Chromium、python3 と Pillow。CPU だけの描画なら 4 コアで 40 分ほど
set -euo pipefail; cd "$(dirname "$0")/.."; N=${1:-24}; W=${2:-1920}; H=${3:-1200}; T=${T:-1.10}; PY=${PY:-python3}; O=work/shots; mkdir -p "$O" dist/stills dist/compare
node tools/shoot.mjs dist "$O" "wide:sph:$T:$W:$H:$N:01_wide" "stream:sph:$T:$W:$H:$N:02_stream" "lady:sph:$T:$W:$H:$N:03_lady" "face:sph:$T:$W:$H:$N:04_face" "fall:sph:$T:$W:$H:$N:05_fall" "water:sph:$T:$W:$H:$N:06_water" "wheel:sph:$T:$W:$H:$N:07_wheel" "hand:sph:$T:$W:$H:$N:08_hand" "wide:sph:$T:$W:$H:1:09_realtime_1sample"
C=$((N/3+2)); for c in wide stream; do node tools/shoot.mjs dist "$O" "$c:fake:$T:1200:750:$C:c_${c}_fake" "$c:sph:$T:1200:750:$C:c_${c}_sph"; done
# 粒そのもの：比較図では間引かずに全部の粒を描く。計算の記録（$REC）が手元にある時だけ、その 1 コマの全粒を入れた別の dist を作って撮る。無ければ納品の dist の間引いた粒で撮る
REC=${REC:-work/full}; PD=dist; if [ -f "$REC/A/f0000.bin" ]; then F=$(node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1]));let b=0;j.frames.forEach((f,i)=>{if(f.t<=+process.argv[2]%j.loop_s)b=i});console.log(b)' "$REC/wA/frames.json" "$T"); node tools/parts.mjs "$REC/A" "$REC/wA" "$O/all" every=1 only="$F"; PARTS_PREFIX="$O/all" node tools/dist.mjs "$REC/scene" "$REC/wA" work/dist_all "$REC/wB"; PD=work/dist_all; fi
for c in wide stream; do node tools/shoot.mjs "$PD" "$O" "$c:part:$T:1200:750:3:c_${c}_part"; done
for c in wide stream; do "$PY" tools/panel.py "$O/compare_$c.png" 3 "見た目だけの水（粒子計算なし）=$O/c_${c}_fake.png" "計算した粒そのもの（色は速さ）=$O/c_${c}_part.png" "粒から作った水面（納品の描画）=$O/c_${c}_sph.png"; done
"$PY" - "$O" <<'P'
import sys,glob,os
from PIL import Image
o=sys.argv[1]
# 計算の発散（真っ黒な塊、ありえない赤い光）が 1 枚でもあれば、納品せずに止める
for f in sorted(glob.glob(o+'/0*.png'))+sorted(glob.glob(o+'/c_*.png')):
    im=Image.open(f).convert('RGB').resize((320,200),Image.BOX);px=list(im.getdata())
    bad=sum(max(p)==0 for p in px)+sum(p[0]>245 and p[1]<110 and p[2]<110 for p in px)
    if bad>6: sys.exit(f'{f} に異常な画素の塊が {bad} 個ある。描画の式を疑うこと')
for f in sorted(glob.glob(o+'/0*.png')): Image.open(f).convert('RGB').save('dist/stills/'+os.path.basename(f)[:-4]+'.jpg',quality=93,subsampling=0)
for f in sorted(glob.glob(o+'/compare_*.png')): Image.open(f).convert('RGB').save('dist/compare/'+os.path.basename(f)[:-4]+'.jpg',quality=92,subsampling=0)
P
ls -la dist/stills dist/compare
