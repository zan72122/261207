#!/bin/bash
# 使い方：mk.sh NN  自分の作業場 $S/w/NN を、統合版の今の中身から作る
S=/tmp/claude-0/s/424984452208/scratchpad; K=/home/user/261207/opus56-burn-wave2/w2_game_b5_oasis_kakuju; W=$S/w/$1; [ -e $W ] && { echo ある; exit 1; }
mkdir -p $W/dist/assets $S/out/$1; cp -r $K/src $K/tests $K/tools $K/semantics.json $K/build.mjs $K/package.json $K/WORLDVIEW.md $W/; ln -s $K/assets $W/assets; ln -s $K/../w2_game_b5_oasis/node_modules $W/node_modules
for f in $K/dist/assets/*; do ln -s $f $W/dist/assets/; done; cp $K/dist/index.html $K/dist/game.js $W/dist/
cd $W; printf 'dist\nassets\nnode_modules\n' > .gitignore; git init -q; git add -A; git -c user.name=x -c user.email=x@x commit -qm base; echo $W
