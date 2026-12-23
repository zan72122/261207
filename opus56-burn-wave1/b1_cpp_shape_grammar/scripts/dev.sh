#!/bin/bash
# integrator's preview: scripts/dev.sh [palace options]   (dev build; waits until 7 GB are free so that it can run beside an audit render)
cd "$(dirname "$0")/.."; for i in $(seq 60); do [ $(awk '/MemAvailable/{print int($2/1e6)}' /proc/meminfo) -ge ${GB:-7} ] && break; sleep 2; done
exec nice -n 5 timeout ${T:-85} ${BIN:-build_dev/palace_base} --detail ${DET:-.6} "$@"
