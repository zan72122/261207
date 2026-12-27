#!/bin/bash
# 顔の下見：正面・斜め・横
cd "$(dirname "$0")/../core" && cargo build --release 2>&1 | grep -E "^error" -A8; ./target/release/implicit preview ../out/${1:-p}.png --only ${2:-head,eye,lash} --eye "0,0,80/50,2,62/79,0,5" --at 0,0.3,0 --fov 18 --w 620 --hgt 680 --spp ${3:-14} --sun=${4:--0.55,0.55,0.9} --sun ${4:--0.55,0.55,0.9} 
