# bash tools/all.sh <出力の親フォルダ> <html> s01 s02 …  場面を順に撮る
cd /home/user/261207/opus56-burn-wave1/p3_remake_o28
B=$1; F=$2; shift 2
for s in "$@"; do node tools/run.cjs tools/scenes/$s.cjs --file $F --out $B/$s; done
