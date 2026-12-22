#!/usr/bin/env bash
# look-dev contact sheet: scripts/look.sh out "shot[:extra args]" ...   (runs sequentially, each uses all cores)
cd "$(dirname "$0")/.."; out=$1; shift; i=0; fs=()
for s in "$@"; do n=${s%%:*}; x=""; [[ "$s" == *:* ]] && x=${s#*:}; ./build/mermaid --shot "$n" --detail "${D:-0.5}" --scale "${S:-0.5}" --spp "${P:-8}" $x --out "wip/_l$i" > "wip/_l$i.log" 2>&1 || tail -3 "wip/_l$i.log"; tail -1 "wip/_l$i.log"; fs+=("wip/_l$i.png"); i=$((i+1)); done
python3 - "$out" "${fs[@]}" <<'P'
import sys
from PIL import Image
a=[Image.open(f) for f in sys.argv[2:]];h=max(i.height for i in a)
w=Image.new('RGB',(sum(i.width for i in a),h));x=0
for i in a:w.paste(i,(x,0));x+=i.width
w.save(sys.argv[1]);print(w.size)
P
