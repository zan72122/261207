# $1=記号 $2=ディレクトリ $3=操作
S=/tmp/claude-0/s/818019334918/scratchpad; R=/home/user/261207/probe-push/o17-remake; T=$S/film_work/$1; mkdir -p $T $S/judge/$1
if [ "$2" = base ]; then F=/home/user/261207/games/o17/index.html; export REC=10; else F=$R/proposals/$2/index.html; export REC=6; fi
case $3 in
 demo) (cd $R/proposals/$2 && node demo.js $T/demo.mp4) > $T/demo.log 2>&1; cp $T/demo.mp4 $S/judge/$1/4_mise_ba.mp4;;
 hide) node $R/tools/common_ops.js $F hide 7 $T/hide.mp4 1,2,3,5,6 > $T/hide.log 2>&1; cp $T/hide.mp4 $S/judge/$1/1_kakusu.mp4;;
 dodge) node $R/tools/common_ops.js $F dodge 7 $T/dodge.mp4 1,3,5,6 > $T/dodge.log 2>&1; cp $T/dodge.mp4 $S/judge/$1/2_nigasu.mp4;;
 shuttle) node $R/tools/common_ops.js $F shuttle 7 $T/shuttle.mp4 1,2,4 > $T/shuttle.log 2>&1; cp $T/shuttle.mp4 $S/judge/$1/3_oufuku.mp4;;
esac
