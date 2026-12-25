#!/usr/bin/env bash
# commit + push this folder; other sessions share the branch, so a refused push is merged and repeated. Usage: scripts/save.sh "message" (trailers are added from wip/trailers.txt when present)
set -uo pipefail
cd "$(dirname "$0")/.."; git add -A . ; { printf '%s\n\n' "$1"; cat wip/trailers.txt 2>/dev/null; } | git commit -qF - ; b=$(git branch --show-current)
for t in 2 4 8 16; do timeout 100 git push -q -u origin "$b" 2>/dev/null && break; git fetch -q origin "$b" && git merge -q --no-edit FETCH_HEAD; sleep $t; done
git fetch -q origin "$b"; git log --oneline -1; git status -sb | head -1
