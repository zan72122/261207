#!/usr/bin/env bash
# shoot.sh 倍率 巡 spp 出力先 [カメラ...]：納品画の描画。A/B/C の三層を残し、「あり」と「なし」の二枚を現像する
set -e; cd "$(dirname "$0")"; k=${1:-1}; n=${2:-64}; q=${3:-3}; o=${4:-work/out}; shift 4 || true; mkdir -p "$o"; PH=${PH:-2500000}; EV=${EV:--1.15}; CON=${CON:-1.14}
declare -A W=( [wide]="" [floor]="w_nearfloor=.55 w_pool=.25 w_cut=0 w_gob=0 w_vase=0 w_egg=0" [hand]="w_nearhand=.6 w_pool=.15 w_cut=0 w_gob=0 w_vase=0 w_egg=0" [vessel]="w_cut=.25 w_gob=.20 w_vase=.14 w_egg=.10 w_pool=.3" [fount]="w_fount1=.10 w_fount2=.2 w_fount3=.12 w_cut=0 w_gob=0 w_vase=0 w_egg=0" [lady]="w_cut=0 w_gob=0 w_vase=0 w_egg=0" [bust]="w_eyel=.05 w_eyer=.05 w_head=.10 w_cut=0 w_gob=0 w_vase=0 w_egg=0" [face]="w_eyel=.05 w_eyer=.05 w_head=.12 w_cut=0 w_gob=0 w_vase=0 w_egg=0" )
for c in ${@:-wide lady floor vessel face bust fount hand}; do
  work/bin/hikari ${HK_WORK:-work}/geo/scene.txt cam=$c out=$o/$c scale=$k passes=$n spp=$q photons=$PH ${W[$c]} 2>&1 | tail -1
  dn=0; [ $c = vessel ] && dn=.6 # 器の寄りは奥の水へ配るフォトンが薄いので、集光の粒を 6 割だけ均す
  python3 tools/post.py $o/$c $o/$c.png ev=$EV con=$CON cdn=$dn; python3 tools/post.py $o/$c $o/${c}_off.png ev=$EV con=$CON layers=A; python3 tools/post.py $o/$c $o/${c}_c.png ev=$EV con=$CON cdn=$dn layers=C
done
