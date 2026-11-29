# -*- coding: utf-8 -*-
import json, io, os, glob
root = r"E:\ai_project\marvis_project\caipu"
D = json.load(io.open(os.path.join(root, "temp", "drafts", "batch-426.json"), encoding="utf-8"))
ing = json.load(io.open(os.path.join(root, "data", "ingredients.json"), encoding="utf-8"))["items"]
known = {}
for it in ing:
    known[it["zh"]] = it["key"]
    for a in it.get("aliases", []) or []:
        known.setdefault(a, it["key"])
bad = []
for d in D:
    # id collision
    hits = glob.glob(os.path.join(root, "data", "recipes", "**", d["id"] + ".json"), recursive=True)
    if hits: bad.append((d["id"], "ID_EXISTS", hits[0]))
    for s in d["steps"]:
        if len(s["t"]) < 21: bad.append((d["id"], "STEP", s["t"]))
        if len(s.get("tip", "")) < 17: bad.append((d["id"], "TIP", s.get("tip")))
        if len(s.get("cue", "")) < 10: bad.append((d["id"], "CUE", s.get("cue")))
    st = sum(s["time"] for s in d["steps"])
    if st > d["prep"] + d["cook"]: bad.append((d["id"], "TIME_SUM", st, d["prep"] + d["cook"]))
    for k, mn in [("variations", 17), ("mistakes", 17), ("storage", 20), ("serving", 20), ("origin", 46), ("safety", 20), ("tags", 2), ("equipment", 2), ("tips", 15)]:
        if k not in d:
            bad.append((d["id"], "MISSING_" + k))
            continue
        v = d[k]
        if isinstance(v, str):
            if len(v) < mn: bad.append((d["id"], k, len(v), v[:20]))
        else:
            for x in v:
                if len(x) < mn: bad.append((d["id"], k, len(x), x[:20]))
    for t in d["tips"]:
        if len(t) < 15: bad.append((d["id"], "TIPS_ITEM", t))
    for m in d["mistakes"]:
        if len(m) < 15: bad.append((d["id"], "MIST", m))
    # ingredients
    names = []
    for g in d["ingredients"]:
        for itm in g["items"]:
            names.append(itm["n"])
            if itm["n"] not in known: bad.append((d["id"], "UNKNOWN_ING", itm["n"]))
            if len(itm.get("note", "")) < 2: bad.append((d["id"], "NOTE", itm["n"]))
    total_main = sum(i["a"] for g in d["ingredients"] if g["group"] == "main" for i in g["items"])
    if total_main / d["servings"] < 60: bad.append((d["id"], "MAIN_LOW", total_main, d["servings"]))
print("drafts", len(D), "problems", len(bad))
for b in bad: print(b)
