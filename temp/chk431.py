# -*- coding: utf-8 -*-
import json, io, glob, re
root = r"E:\ai_project\marvis_project\caipu"
files = [root+r"\temp\drafts\batch-431"+x+".json" for x in ("a","b","c","d")]
errs = []
for f in files:
    for r in json.load(io.open(f, encoding="utf-8")):
        rid = r["id"]
        # 步骤文本长度
        for i, s in enumerate(r["steps"], 1):
            if len(s["t"]) < 21: errs.append((rid, "STEP%d len=%d" % (i, len(s["t"])), s["t"]))
            if len(s["tip"]) < 17: errs.append((rid, "TIP%d len=%d" % (i, len(s["tip"])), s["tip"]))
            if len(s["cue"]) < 10: errs.append((rid, "CUE%d len=%d" % (i, len(s["cue"])), s["cue"]))
        for k, mn in (("tips",17),("mistakes",17),("variations",17),("safety",20)):
            for j, t in enumerate(r[k], 1):
                if len(t) < mn: errs.append((rid, "%s%d len=%d" % (k, j, len(t)), t))
        if len(r["serving"]) < 20: errs.append((rid, "serving len=%d" % len(r["serving"]), r["serving"]))
        if len(r["storage"]) < 20: errs.append((rid, "storage len=%d" % len(r["storage"]), r["storage"]))
        if len(r["origin"]) < 46: errs.append((rid, "origin len=%d" % len(r["origin"]), r["origin"]))
        # 时长
        tot = sum(s["time"] for s in r["steps"])
        if tot > r["prep"] + r["cook"]:
            errs.append((rid, "TIME 步骤合计%d > prep+cook%d" % (tot, r["prep"]+r["cook"]), ""))
        t2 = r["prep"] + r["cook"]
        if abs(t2 - 0) < 1: pass
        # 主料克重
        main_g = 0
        for g in r["ingredients"]:
            if g["group"] == "main":
                for it in g["items"]:
                    if it["u"] == "g": main_g += it["a"]
                    elif it["u"] == "piece": main_g += it["a"] * 50
        if r["category"] != ["drink"] and main_g / r["servings"] < 60:
            errs.append((rid, "MAIN %.0f/份 <60" % (main_g / r["servings"]), ""))
        # 单位枚举
        for g in r["ingredients"]:
            for it in g["items"]:
                if it["u"] not in ("g","ml","piece","clove","slice","stalk","to-taste","pinch"):
                    errs.append((rid, "UNIT " + it["u"], it["n"]))
        # flavor 枚举
        FLA = {"salty","sweet","sour","spicy","numbing","umami","fragrant","rich","light","savory","smoky","nutty","herbal","tangy"}
        for fl in r["flavor"]:
            if fl not in FLA: errs.append((rid, "FLAVOR " + fl, ""))
        # 英文残留与模糊词
        for s in r["steps"] + r["tips"] + r["mistakes"] + r["variations"] + [r["origin"], r["serving"], r["storage"]] + r["safety"]:
            txt = s if isinstance(s, str) else s["t"]
            if re.search(r"[A-Za-z]{3,}", txt): errs.append((rid, "EN?", txt))
            if "适量" in txt: errs.append((rid, "模糊量", txt))
            if "<" in txt or ">" in txt: errs.append((rid, "符号", txt))
print("错误数", len(errs))
for e in errs: print(e)
