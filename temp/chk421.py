# -*- coding: utf-8 -*-
import json

D = json.load(open(r"E:\ai_project\marvis_project\caipu\temp\drafts\part421.json", encoding="utf-8"))
errs = []
for r in D:
    rid = r["id"]
    if len(r["origin"]) < 48:
        errs.append((rid, "origin", len(r["origin"])))
    if len(r["serving"]) < 21:
        errs.append((rid, "serving", len(r["serving"])))
    if len(r["storage"]) < 21:
        errs.append((rid, "storage", len(r["storage"])))
    for i, s in enumerate(r["steps"]):
        if len(s["t"]) < 22:
            errs.append((rid, "step%d text" % i, len(s["t"])))
        if len(s["tip"]) < 18:
            errs.append((rid, "step%d tip" % i, len(s["tip"])))
        if len(s["cue"]) < 11:
            errs.append((rid, "step%d cue" % i, len(s["cue"])))
        if s["heat"] not in ("无火", "小火", "中火", "中大火", "大火"):
            errs.append((rid, "step%d heat" % i, s["heat"]))
    for k in ("tips", "mistakes"):
        for j, x in enumerate(r[k]):
            if len(x) < 16:
                errs.append((rid, "%s%d" % (k, j), len(x)))
    if not (len(r["variations"]) >= 3):
        errs.append((rid, "variations count", len(r["variations"])))
    tot = sum(s["time"] for s in r["steps"])
    if tot > r["prep"] + r["cook"]:
        errs.append((rid, "time overflow", (tot, r["prep"], r["cook"])))
    # 主料每份 >= 60g
    main = [it for g in r["ingredients"] if g["group"] == "main" for it in g["items"]]
    msum = sum(it["a"] for it in main if it["u"] == "g")
    if msum / r["servings"] < 60:
        errs.append((rid, "main per serving", msum / r["servings"]))
    if len(r["equipment"]) < 1:
        errs.append((rid, "equipment", 0))
    # 过敏原安全词检查
    txt = json.dumps(r, ensure_ascii=False)
    if ("鸡蛋" in txt or "培根" in txt or "奶酪" in txt or "鳕鱼" in txt or "奶油" in txt):
        if not any(k in " ".join(r["safety"]) for k in ["熟透", "彻底加热", "中心", "全熟", "滚热", "不可半生", "熟至"]):
            errs.append((rid, "safety keyword", r["safety"]))

print("recipes", len(D), "errors", len(errs))
for e in errs:
    print(e)
