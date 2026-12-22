cd /tmp/claude-0/s/818019334918/scratchpad/judge
for v in ${@:-*/*.mp4}; do o=${v%.mp4}_ichiran.jpg; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $v); 
 ffmpeg -y -loglevel error -i $v -vf "fps=1,scale=400:-2,drawtext=text='%{pts\:flt}s':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x$(python3 -c "import math;print(max(1,math.ceil($d/6)))"):padding=4" -frames:v 1 -q:v 3 $o; echo "$v ${d}s"; done
