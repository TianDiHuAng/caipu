# -*- coding: utf-8 -*-
import json, glob, os, sys

os.chdir(r"E:\ai_project\marvis_project\caipu")
part = sys.argv[1] if len(sys.argv) > 1 else "temp/drafts/part418.json"
out = sys.argv[2] if len(sys.argv) > 2 else "temp/drafts/batch-418.json"

ing = json.load(open("data/ingredients.json", encoding="utf-8"))["items"]
ing_names = set()
for it in ing:
    ing_names.add(it["zh"]); ing_names.update(it.get("aliases") or [])

tax = json.load(open("data/taxonomy.json", encoding="utf-8"))
flavor_ok = {f["slug"] for f in tax["flavors"]}
diet_ok = {d["slug"] for d in tax["dietTags"]}
cat_ok = {c["slug"] for c in tax["categories"]}

existing = set()
cat_of = {}
for p in glob.glob("data/recipes/*/*/*.json"):
    try:
        j = json.load(open(p, encoding="utf-8"))
        existing.add(j["id"])
        cat_of[j["id"]] = j["category"]
    except Exception:
        pass

D = json.load(open(part, encoding="utf-8"))
errs = []
for d in D:
    i = d["id"]
    if i in existing: errs.append((i, "id已存在"))
    for f in d["flavor"]:
        if f not in flavor_ok: errs.append((i, "flavor非法:" + f))
    for t in d["diet"]:
        if t not in diet_ok: errs.append((i, "diet非法:" + t))
    for c in d["category"]:
        if c not in cat_ok: errs.append((i, "category非法:" + c))
    for r in d["related"]:
        if r not in existing and r not in {x["id"] for x in D}:
            errs.append((i, "related不存在:" + r))
    if not d["equipment"]: errs.append((i, "无equipment"))
    for st in d["steps"]:
        if len(st["t"]) < 21: errs.append((i, "t短%d:%s" % (len(st["t"]), st["t"])))
        if len(st["tip"]) < 17: errs.append((i, "tip短%d:%s" % (len(st["tip"]), st["tip"])))
        if len(st["cue"]) < 10: errs.append((i, "cue短%d:%s" % (len(st["cue"]), st["cue"])))
    tot = sum(s["time"] for s in d["steps"])
    if tot > d["prep"] + d["cook"]:
        errs.append((i, "时长超%d>%d" % (tot, d["prep"] + d["cook"])))
    for lst, name, mn in ((d["tips"], "tips", 15), (d["mistakes"], "mistakes", 17),
                          (d["variations"], "variations", 17)):
        for x in lst:
            if len(x) < mn: errs.append((i, "%s短%d:%s" % (name, len(x), x)))
    for k in ("serving", "storage", "origin"):
        if len(d[k]) < (46 if k == "origin" else 20):
            errs.append((i, "%s短%d" % (k, len(d[k]))))
    if len(d["safety"]) < 1 or len(d["safety"][0]) < 20:
        errs.append((i, "safety短"))
    for g in d["ingredients"]:
        for it in g["items"]:
            if it["n"] not in ing_names: errs.append((i, "食材未登记:" + it["n"]))
            if len(it["note"]) < 2: errs.append((i, "note短:" + it["n"]))
    if "drink" not in d["category"]:
        mg = sum(it["a"] for g in d["ingredients"] if g["group"] == "main"
                 for it in g["items"] if it["u"] == "g")
        if mg / d["servings"] < 60:
            errs.append((i, "主料克重%.0f" % (mg / d["servings"])))
    oil = sum(it["a"] for g in d["ingredients"] for it in g["items"]
              if it["u"] == "ml" and "油" in it["n"])
    if oil > 45 * d["servings"]:
        errs.append((i, "油量超%d" % oil))

print("existing", len(existing), "total", len(D), "errs", len(errs))
for e in errs[:40]: print(e)
if not errs:
    json.dump(D, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("written", out, len(D))
