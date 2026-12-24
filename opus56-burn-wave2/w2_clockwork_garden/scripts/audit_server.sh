#!/usr/bin/env bash
# Keep the whole garden (no princess, no blur, no haze) loaded and render every wip/audit/*.job. Stop with: touch wip/audit/stop
cd "$(dirname "$0")/.."; mkdir -p wip/audit; rm -f wip/audit/stop
exec nice -n "${NICE:-0}" build_final/garden --no-hero --detail 1 --shot nohero --threads "${THREADS:-3}" --time 70 --serve wip/audit > wip/audit_server.log 2>&1
