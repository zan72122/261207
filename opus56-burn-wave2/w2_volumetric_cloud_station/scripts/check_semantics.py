#!/usr/bin/env python3
"""semantics.json の独立検証: 生成器とは別実装で件数・必須項目・一意性・数値の健全性を数える。
使い方: python3 scripts/check_semantics.py semantics.json semantics.json.ids.txt"""
import json, sys, math, collections
doc = json.load(open(sys.argv[1], encoding="utf-8"))
ent = doc["structures"] if isinstance(doc, dict) and "structures" in doc else (doc.get("entries") if isinstance(doc, dict) else doc)
ids = [l.rstrip("\n").split("\t")[0] for l in open(sys.argv[2], encoding="utf-8") if l.strip()]
bad = []
seen = collections.Counter(e["id"] for e in ent)
num = lambda v, n: isinstance(v, list) and len(v) == n and all(isinstance(x, (int, float)) and math.isfinite(x) for x in v)
for e in ent:
    i = e.get("id", "?")
    for k in ("id", "type", "position", "bounds", "interact", "collision"):
        if k not in e: bad.append((i, "欠落 " + k))
    if not num(e.get("position"), 3): bad.append((i, "position"))
    if not num(e.get("bounds"), 3) or min(e["bounds"]) <= 0: bad.append((i, "bounds（0以下の寸法）"))
    elif max(e["bounds"]) > 1e6 or max(abs(x) for x in e["position"]) > 1e6: bad.append((i, "bounds/position（1e6 超）"))
    c = e.get("collision") or {}
    if c.get("shape", c.get("type")) not in ("box", "cylinder"): bad.append((i, "collision"))
    if e.get("interact") is not None:
        for q in (e["interact"] if isinstance(e["interact"], list) else [e["interact"]]):
            if not num(q.get("point", q.get("position")), 3): bad.append((i, "interact"))
    if "movable" in e and not isinstance(e["movable"], dict): bad.append((i, "movable"))
dup = [k for k, v in seen.items() if v > 1]
a, b = set(seen), set(ids)
print(f"semantics.json 件数 = {len(ent)}")
print(f"生成コード側の構造物リスト件数 = {len(ids)}")
print(f"件数一致 = {len(ent) == len(ids)} / ID集合一致 = {a == b} / 重複ID = {len(dup)} / 項目不備 = {len(bad)}")
print("type 内訳:", dict(collections.Counter(e["type"] for e in ent).most_common()))
print("movable =", sum("movable" in e for e in ent), " interact(非null) =", sum(e.get("interact") is not None for e in ent))
for x in bad[:20]: print("  不備", x)
for x in dup[:20]: print("  重複", x)
sys.exit(0 if len(ent) == len(ids) and a == b and not dup and not bad else 1)
