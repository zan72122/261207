#!/bin/bash
# 退避：作業フォルダの変更を commit して push する。 tools/checkpoint.sh "文"
cd "$(dirname "$0")/.." || exit 1
exec 9>/tmp/tsumugi_git.lock; flock 9
git add -A . && { git diff --cached --quiet && { echo "変更なし"; exit 0; }; }
git commit -qm "b2: $1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017tygc1QVVTQWv9631HaMpy"
for i in 1 2 3 4; do timeout 100 git push -q origin HEAD:claude/loving-allen-ccxw2w 2>&1 | tail -1; [ "${PIPESTATUS[0]}" = 0 ] && break; sleep $((i*4)); done
git log --oneline -1
