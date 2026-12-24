# inst.sh : probe the walk map, copy the rebuilt town into dist
X=${WORK:?a scratch folder}; D=${GAME:?this work folder}; cd ${SRC:?the patched B4 tree}; ninja -C build b4_probe 2>&1 | grep -E "error|FAILED"; timeout 90 build/b4_probe $X/a2 $X/out/walk.bin | grep walkable
cp $X/out/harbor2.glb $D/dist/harbor.glb; cp $X/a2/sem_full.json $D/semantics.json; cp $X/a2/sem_game.json $D/dist/semantics.json; cp $X/st/*.webp $D/dist/; cd $D; python3 tools/game_data.py $X/a2 $X/out/walk.bin dist/semantics.json dist/harbor_data.json | tail -n 2
