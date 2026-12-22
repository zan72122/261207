#!/bin/zsh
# backup.sh "commit message" — mirror scripts, notes, progress and versioned renders into the git clone and push.
# Uses repo/ once its clone is complete, otherwise the lightweight clone in cache/repo_light.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BRANCH=claude/blender-seapalace
SUB=opus56-blender-seapalace
R="$ROOT/repo"
git -C "$R" rev-parse -q --verify HEAD >/dev/null 2>&1 || R="$ROOT/cache/repo_light"
cd "$R" || exit 1
git rev-parse -q --verify "$BRANCH" >/dev/null || git branch "$BRANCH" HEAD
git symbolic-ref HEAD "refs/heads/$BRANCH"
[ -f .git/index ] || git read-tree HEAD
mkdir -p "$SUB"
rsync -a --delete --exclude __pycache__ "$ROOT/scripts/" "$SUB/scripts/"
rsync -a --delete "$ROOT/notes/" "$SUB/notes/"
rsync -a --exclude dev --exclude frames "$ROOT/renders/" "$SUB/renders/"
[ -d "$ROOT/pdca" ] && rsync -a "$ROOT/pdca/" "$SUB/pdca/"
mkdir -p "$SUB/reference" "$SUB/scene"
cp "$ROOT/reference/benchmark_sea.jpg" "$SUB/reference/"
[ -f "$ROOT/reference/web/SOURCES.md" ] && cp "$ROOT/reference/web/SOURCES.md" "$SUB/reference/"
for f in BRIEF.md TECH.md SPEC.md PROGRESS.md RESEARCH.md; do [ -f "$ROOT/$f" ] && cp "$ROOT/$f" "$SUB/"; done
# .blend files only below 50 MB, and only top-level (assembled) scenes
find "$ROOT/scene" -maxdepth 1 -name '*.blend' -size -50M -exec cp {} "$SUB/scene/" \;
git add -A "$SUB"
git commit -q -m "$1

Co-Authored-By: Claude Code <noreply@anthropic.com>" || { echo "[backup] nothing to commit"; exit 0; }
GIT_TERMINAL_PROMPT=0 git push -q -u origin "$BRANCH" 2>&1 | tail -3
if [ "${pipestatus[1]}" != 0 ]; then
  echo "[backup] https push failed, trying ssh"
  GIT_SSH_COMMAND="ssh -o BatchMode=yes" git push -q git@github.com:zan72122/261207.git "$BRANCH:$BRANCH" 2>&1 | tail -3
fi
echo "[backup] $(git log -1 --format='%h %s' | head -1)"
git ls-remote origin "$BRANCH"
