#!/usr/bin/env python3
"""節目の控えを zan72122/261207 の claude/blender-nightforest へ1コミットで送る（Git Data API。登録済みの日次ゲーム用トークンだけを使う）。
使い方: repo_push.py "メッセージ" 送るもの ...   （フォルダも可。50MB 以上は送らない。中身が同じものは送らない）"""
import base64, hashlib, json, os, subprocess, sys, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R, BR = "/repos/zan72122/261207", "claude/blender-nightforest"
DST = "opus56-nightforest/"


def call(method, path, body=None):
    req = urllib.request.Request("https://api.github.com" + path, data=json.dumps(body).encode() if body is not None else None, method=method)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    if body is not None:
        req.add_header("Content-Type", "application/json")
    add_surrogate_to_request(req, "custom.github-daily-game", allowed_hosts=["api.github.com"])
    try:
        with urllib.request.build_opener().open(req, timeout=180) as r:
            return r.status, read_json_response(r)
    except urllib.error.HTTPError as e:
        return e.code, {"error": e.read().decode()[:500]}


msg, items = sys.argv[1], sys.argv[2:]
fs = []
for p in items:
    a = os.path.join(ROOT, p)
    if os.path.isdir(a):
        for d, dn, f in os.walk(a):
            dn[:] = [x for x in dn if x != "__pycache__"]
            fs += [os.path.relpath(os.path.join(d, x), ROOT) for x in f]
    else:
        fs.append(p)
c, ref = call("GET", f"{R}/git/ref/heads/{BR}")
new = c == 404
if new:
    c, info = call("GET", R)
    assert c == 200, (c, info)
    c, ref = call("GET", f"{R}/git/ref/heads/{info['default_branch']}")
assert c == 200, (c, ref)
head = ref["object"]["sha"]
c, cm = call("GET", f"{R}/git/commits/{head}")
assert c == 200, (c, cm)
c, tr = call("GET", f"{R}/git/trees/{cm['tree']['sha']}?recursive=1")
have = {t["path"]: t["sha"] for t in tr.get("tree", [])} if c == 200 else {}
ti = []
for f in sorted(set(fs)):
    b = open(os.path.join(ROOT, f), "rb").read()
    if len(b) >= 50e6:
        print("skip(50MB以上)", f)
        continue
    if have.get(DST + f) == hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest():
        continue
    c, bl = call("POST", f"{R}/git/blobs", {"content": base64.b64encode(b).decode(), "encoding": "base64"})
    assert c == 201, (f, c, bl)
    ti.append({"path": DST + f, "mode": "100644", "type": "blob", "sha": bl["sha"]})
if not ti:
    print("変更なし")
    sys.exit()
c, t = call("POST", f"{R}/git/trees", {"base_tree": cm["tree"]["sha"], "tree": ti})
assert c == 201, (c, t)
c, n = call("POST", f"{R}/git/commits", {"message": msg + "\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>", "tree": t["sha"], "parents": [head]})
assert c == 201, (c, n)
c, r = call("POST", f"{R}/git/refs", {"ref": "refs/heads/" + BR, "sha": n["sha"]}) if new else call("PATCH", f"{R}/git/refs/heads/{BR}", {"sha": n["sha"]})
assert c in (200, 201), (c, r)
print("pushed", n["sha"][:10], len(ti), "files")
rp = os.path.join(ROOT, "repo")                          # 手元のクローンも同じ所へ進める（読み取りだけなので公開URLで足りる）
if os.path.isdir(rp + "/.git"):
    print(subprocess.run(["git", "-C", rp, "pull", "-q", "--ff-only"], capture_output=True, text=True).stderr[-200:])
