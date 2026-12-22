#!/bin/zsh
# Headless Blender runner with a slot lock: at most $SLOTS Blender processes from
# THIS production run at once (other production sessions share the same GPU).
# usage: scripts/bl.sh script.py [args...]      (args available after "--")
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SLOTS=${SEA_SLOTS:-2}
LOCKDIR="$ROOT/cache/locks"; mkdir -p "$LOCKDIR"
SCRIPT="$1"; shift
MYSLOT=""
while [ -z "$MYSLOT" ]; do
  for i in $(seq 1 $SLOTS); do
    L="$LOCKDIR/slot$i"
    if mkdir "$L" 2>/dev/null; then echo $$ > "$L/pid"; MYSLOT="$L"; break
    else
      P=$(cat "$L/pid" 2>/dev/null)
      if [ -n "$P" ] && ! kill -0 "$P" 2>/dev/null; then rm -rf "$L"; fi
    fi
  done
  [ -z "$MYSLOT" ] && sleep 1.5
done
trap 'rm -rf "$MYSLOT"' EXIT INT TERM
# 16 GB machine: do not start another Blender while memory is nearly exhausted
for k in $(seq 1 40); do
  FREE=$(memory_pressure 2>/dev/null | awk -F': ' '/free percentage/{gsub("%","",$2); print $2}')
  [ -z "$FREE" ] || [ "$FREE" -ge 22 ] && break
  sleep 5
done
export PYTHONPATH="$ROOT/scripts:$ROOT/ext/pylib"
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-use-system-env --python-exit-code 7 --python "$SCRIPT" -- "$@" 2>&1 \
  | grep -v -E "^(Fra:|Blender [0-9]|Saved:|Time:| Time|Read prefs|Color management)|Sample [0-9]+/|DeprecationWarning|use_nodes = True|^\s*$|Blender quit"
exit ${pipestatus[1]}
