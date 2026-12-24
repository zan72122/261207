X=${WORK:?a scratch folder}; D=${GAME:?this work folder}; cd ${SRC:?the patched B4 tree}; K=${1:-.0024}; date -u
ninja -C build b4_extract b4_cull b4_bake b4_princess b4_pack 2>&1 | grep -E "error|FAILED"
timeout 400 build/b4_extract --out $X/a2 --k $K --near ${NEAR:-.52} > $X/a2/extract.log 2>&1; tail -n 1 $X/a2/extract.log; grep -i "church" $X/a2/extract.log
python3 $D/tools/structures.py $X/a2 > $X/a2/st.log 2>&1
timeout 600 build/b4_cull $X/a2/scene.bin cull $X/a2/vis.bin ${2:-240} $X/a2/cams.bin > $X/a2/cull.log 2>&1; grep "^visible" $X/a2/cull.log; date -u
timeout 900 build/b4_bake $X/a2 > $X/a2/bake.log 2>&1; grep split $X/a2/bake.log; tail -n 1 $X/a2/bake.log; date -u
cp $X/a/doors.tsv $X/a2/ 2>/dev/null; python3 $D/tools/semantics.py $X/a2 $X/a2/sem_full.json $X/a2/sem_game.json | tail -n 3
timeout 200 build/b4_pack $X/a2 $X/out/harbor2.glb > $X/a2/pack.log; grep "harbor2" $X/a2/pack.log; cmp $X/a2/sem_game.json $D/dist/semantics.json && echo same-semantics; date -u; echo CHAIN_DONE
