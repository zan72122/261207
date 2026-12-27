#!/bin/bash
# 自分のフォルダだけをコミットし、同じブランチの他担当の更新はマージで取り込む
cd "$(dirname "$0")/../../.." ; git add -A opus56-methodtest3/implicit; git commit -qm "implicit: $1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017tygc5FUrtRqfkDXDm8kcY"
for i in 1 2 3 4; do git fetch -q origin claude/kind-ride-fl794g && git merge -q --no-edit FETCH_HEAD && git push -q -u origin claude/kind-ride-fl794g && break; sleep 3; done; git status -sb | head -2; git log --oneline | head -1
