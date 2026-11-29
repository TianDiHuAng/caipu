# -*- coding: utf-8 -*-
import json, glob, os, re, sys

os.chdir(r"E:\ai_project\marvis_project\caipu")

ing = json.load(open("data/ingredients.json", encoding="utf-8"))["items"]
ing_names = set()
for it in ing:
    ing_names.add(it["zh"])
    for a in (it.get("aliases") or []):
        ing_names.add(a)
ing_en = {}
for it in ing:
    ing_en[it["zh"]] = it.get("en", "")

tax = json.load(open("data/taxonomy.json", encoding="utf-8"))
flavor_ok = {f["slug"] for f in tax["flavors"]}
diet_ok = {d["slug"] for d in tax["dietTags"]}

existing = set()
for p in glob.glob("data/recipes/*/*/*.json"):
    try:
        existing.add(json.load(open(p, encoding="utf-8"))["id"])
    except Exception:
        pass

D = json.load(open("temp/drafts/part417a.json", encoding="utf-8")) + \
    json.load(open("temp/drafts/part417b.json", encoding="utf-8"))

errs = []
for d in D:
    _id = d["id"]
    if _id in existing:
        errs.append((_id, "id 已存在"))
    for f in d["flavor"]:
        if f not in flavor_ok:
            errs.append((_id, "flavor非法:" + f))
    for t in d["diet"]:
        if t not in diet_ok:
            errs.append((_id, "diet非法:" + t))
    for r in d["related"]:
        if r not in existing and r not in {x["id"] for x in D}:
            errs.append((_id, "related不存在:" + r))
    if not d["equipment"]:
        errs.append((_id, "无equipment"))
    for st in d["steps"]:
        if len(st["t"]) < 21: errs.append((_id, "t短:%d %s" % (len(st["t"]), st["t"])))
        if len(st["tip"]) < 17: errs.append((_id, "tip短:%d %s" % (len(st["tip"]), st["tip"])))
        if len(st["cue"]) < 10: errs.append((_id, "cue短:%d %s" % (len(st["cue"]), st["cue"])))
    tot = sum(s["time"] for s in d["steps"])
    if tot > d["prep"] + d["cook"]:
        errs.append((_id, "时长超:%d>%d" % (tot, d["prep"] + d["cook"])))
    if abs(d["prep"] + d["cook"] - (d["prep"] + d["cook"])) > 0:
        pass
    for lst, name, mn in ((d["tips"], "tips", 15), (d["mistakes"], "mistakes", 17),
                          (d["variations"], "variations", 17)):
        for x in lst:
            if len(x) < mn:
                errs.append((_id, "%s短:%d %s" % (name, len(x), x)))
    for k in ("serving", "storage", "origin"):
        if len(d[k]) < (46 if k == "origin" else 20):
            errs.append((_id, "%s短:%d" % (k, len(d[k]))))
    if len(d["safety"]) < 1 or len(d["safety"][0]) < 20:
        errs.append((_id, "safety短"))
    # 食材登记
    for g in d["ingredients"]:
        for it in g["items"]:
            if it["n"] not in ing_names:
                errs.append((_id, "食材未登记:" + it["n"]))
            if len(it["note"]) < 2:
                errs.append((_id, "note短:" + it["n"]))
    # 主料克重（drink 跳过）
    if "drink" not in d["category"]:
        main_g = sum(i["a"] for g in d["ingredients"] if g["group"] == "main"
                     for i in g["items"] if i["u"] in ("g",))
        if main_g / d["servings"] < 60:
            errs.append((_id, "主料克重不足:%.0f" % (main_g / d["servings"])))
    # 油量上限
    oil = sum(i["a"] for g in d["ingredients"] for i in g["items"]
              if i["u"] == "ml" and ("油" in i["n"]))
    if oil > 45 * d["servings"]:
        errs.append((_id, "油量超:%d" % oil))

print("existing", len(existing), "total", len(D), "errs", len(errs))
for e in errs[:40]:
    print(e)

if not errs:
    json.dump(D, open("temp/drafts/batch-417.json", "w", encoding="utf-8"),
              ensure_ascii=False, indent=2)
    print("written batch-417.json", len(D))
