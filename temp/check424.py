# -*- coding: utf-8 -*-
import json, re
P = r"E:\ai_project\marvis_project\caipu\temp\drafts\batch-424.json"
D = json.load(open(P, encoding="utf-8"))
bad = []
for d in D:
    for i, s in enumerate(d["steps"]):
        if len(s["t"]) < 22: bad.append((d["id"], f"step{i} t", len(s["t"])))
        if len(s["tip"]) < 18: bad.append((d["id"], f"step{i} tip", len(s["tip"])))
        if len(s["cue"]) < 12: bad.append((d["id"], f"step{i} cue", len(s["cue"])))
    tot = sum(s["time"] for s in d["steps"])
    if tot > d["prep"] + d["cook"]: bad.append((d["id"], "时长", tot, d["prep"] + d["cook"]))
    if abs(d["prep"] + d["cook"] - d.get("total", d["prep"] + d["cook"])) > 5: pass
    for k in ["tips", "mistakes", "variations"]:
        for x in d[k]:
            if len(x) < 18: bad.append((d["id"], k, x))
    if len(d["serving"]) < 21: bad.append((d["id"], "serving", len(d["serving"])))
    if len(d["storage"]) < 21: bad.append((d["id"], "storage", len(d["storage"])))
    if len(d["origin"]) < 50: bad.append((d["id"], "origin", len(d["origin"])))
    for x in d["safety"]:
        if len(x) < 21: bad.append((d["id"], "safety", len(x)))
    # 主料每份
    for g in d["ingredients"]:
        if g["group"] == "main":
            per = sum(it["a"] for it in g["items"]) / d["servings"]
            if per < 60: bad.append((d["id"], "main per", round(per, 1)))
    for g in d["ingredients"]:
        for it in g["items"]:
            if "note" in it and len(it["note"]) < 2: bad.append((d["id"], "note", it))
print(len(bad))
for b in bad: print(b)
