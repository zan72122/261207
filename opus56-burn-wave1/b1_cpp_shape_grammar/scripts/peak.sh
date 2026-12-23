#!/bin/bash
# run a command and print its peak memory: scripts/peak.sh <cmd...>
"$@" & p=$!; m=0; while kill -0 $p 2>/dev/null; do r=$(awk '/VmHWM/{print $2}' /proc/$p/status 2>/dev/null); [ -n "$r" ] && [ "$r" -gt $m ] && m=$r; sleep .5; done; wait $p; c=$?; echo "peak $((m/1000)) MB, exit $c"
