#!/usr/bin/env bash
# Several quick views of one built scene (the scene is assembled only once).
# stdin: NAME  x y z  tx ty tz  fov w h spp   -> OUTDIR/NAME.png . Usage: scripts/shots_once.sh OUTDIR < list
# OUTDIR must not exist yet: every call writes to a new folder, so nothing is ever overwritten or removed.
set -uo pipefail
cd "$(dirname "$0")/.."
d=$1
if [ -e "$d" ]; then echo "$d exists already, choose a new folder"; exit 1; fi
mkdir -p "$d"
while read -r name rest; do
  [ -z "$name" ] && continue
  echo "$rest" > "$d/$name.tmpjob"; mv "$d/$name.tmpjob" "$d/$name.job"; sleep .02
done
( while ls "$d"/*.job >/dev/null 2>&1; do sleep .5; done; touch "$d/stop" ) & w=$!
timeout "${LIMIT:-560}" "${BIN:-./build/garden}" ${HERO:---no-hero} --detail 1 --shot nohero --threads "${THREADS:-4}" --time 60 --serve "$d" 2>&1 | grep -E "^done|WARN|clearing"
kill "$w" 2>/dev/null
exit 0
