# -*- coding: utf-8 -*-
import json, os, glob, re

os.chdir(r"E:\ai_project\marvis_project\caipu")
A = json.load(open("temp/drafts/part416a.json", encoding="utf-8"))
B = json.load(open("temp/drafts/part416b.json", encoding="utf-8"))
D = A + B

ing = json.load(open("data/ingredients.json", encoding="utf-8"))
items = ing["items"]
names = set()
for it in items:
    names.add(it["zh"])
    for al in it.get("aliases", []) or []:
        names.add(al)

existing = set()
for p in glob.glob("data/recipes/*/*/*.json"):
    existing.add(os.path.splitext(os.path.basename(p))[0])
print("existing ids", len(existing))

batch_ids = set(d["id"] for d in D)
valid_rel = existing | batch_ids

errs = []
for d in D:
    if d["id"] in existing:
        errs.append("ID已存在 " + d["id"])
    rel = [r for r in d.get("related", []) if r in valid_rel and r != d["id"]]
    if not rel:
        errs.append("related 为空 " + d["id"])
    d["related"] = rel[:3]
    for s in d["steps"]:
        if len(s["t"]) < 21: errs.append(f"{d['id']} t短 {len(s['t'])}:{s['t']}")
        if len(s["tip"]) < 17: errs.append(f"{d['id']} tip短 {len(s['tip'])}:{s['tip']}")
        if len(s["cue"]) < 10: errs.append(f"{d['id']} cue短 {len(s['cue'])}:{s['cue']}")
    for k, mn in (("tips", 17), ("mistakes", 17), ("variations", 15), ("safety", 15)):
        for x in d.get(k, []):
            if len(x) < mn: errs.append(f"{d['id']} {k}短 {len(x)}:{x}")
    if len(d["origin"]) < 46: errs.append(f"{d['id']} origin短 {len(d['origin'])}")
    if len(d["serving"]) < 20: errs.append(f"{d['id']} serving短 {len(d['serving'])}")
    if len(d["storage"]) < 20: errs.append(f"{d['id']} storage短 {len(d['storage'])}")
    tot = sum(s["time"] for s in d["steps"])
    if tot > d["prep"] + d["cook"]:
        errs.append(f"{d['id']} 步骤时长{tot} > prep+cook={d['prep']+d['cook']}")
    # 配料登记检查
    for g in d["ingredients"]:
        for i in g["items"]:
            if i["n"] not in names:
                errs.append(f"{d['id']} 食材未登记 {i['n']}")
            if len(str(i.get("note", ""))) < 2:
                errs.append(f"{d['id']} note短 {i['n']}")
    # 主料每份克重
    grams = 0
    for g in d["ingredients"]:
        if g["group"] == "main":
            for i in g["items"]:
                if i["u"] == "g": grams += i["a"]
                elif i["n"] == "鸡蛋": grams += i["a"] * 50
    if grams / d["servings"] < 60:
        errs.append(f"{d['id']} 主料每份{grams/d['servings']:.0f}g 不足60")

json.dump(D, open("temp/drafts/batch-416.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("total", len(D), "errs", len(errs))
for e in errs:
    print(" -", e)
