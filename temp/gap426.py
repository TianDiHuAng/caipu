# -*- coding: utf-8 -*-
import json, io, os, glob
root = r"E:\ai_project\marvis_project\caipu"
tax = json.load(io.open(os.path.join(root, "data", "taxonomy.json"), encoding="utf-8"))
print("cuisine keys:", list(tax["cuisines"][0].keys()))
rows = []
for c in tax["cuisines"]:
    slug = c["slug"]
    tgt = c.get("target") or c.get("target_per_category") or 0
    d = os.path.join(root, "data", "recipes", "intl", slug)
    if not os.path.isdir(d):
        d = os.path.join(root, "data", "recipes", slug)
    files = glob.glob(os.path.join(d, "*.json"))
    cnt = {}
    for f in files:
        j = json.load(io.open(f, encoding="utf-8"))
        cnt[j["category"]] = cnt.get(j["category"], 0) + 1
    core = c.get("core_categories") or c.get("categories") or []
    core = [x for x in core if isinstance(x, str)]
    miss = {k: tgt - cnt.get(k, 0) for k in core if cnt.get(k, 0) < tgt}
    if miss:
        rows.append((slug, len(files), tgt, miss))
rows.sort(key=lambda x: -sum(x[3].values()))
print("cuisines with gap:", len(rows), "cells:", sum(len(r[3]) for r in rows))
for r in rows[:14]:
    print(r[0], "files", r[1], "tgt", r[2], r[3])
