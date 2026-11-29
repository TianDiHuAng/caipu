# -*- coding: utf-8 -*-
import json, sys, re
ROOT = r"E:\ai_project\marvis_project\caipu"
DRAFT = ROOT + r"\temp\drafts\batch-429.json"
tax = json.load(open(ROOT + r"\data\taxonomy.json", encoding="utf-8"))
ing = json.load(open(ROOT + r"\data\ingredients.json", encoding="utf-8"))["items"]
names = {}
for it in ing:
    names[it["zh"]] = it["key"]
    for a in (it.get("aliases") or []):
        names[a] = it["key"]
FLAV = {"salty","spicy","numbing","sour","sweet","bitter","umami","smoky","fragrant","light","rich","tangy","savory","herbal"}
cuis = {c["slug"]: c for c in tax["cuisines"]}
cat_slugs = {c["slug"] for c in tax["categories"]}
d = json.load(open(DRAFT, encoding="utf-8"))
errs = []
print("校验文件: batch-429 菜谱数:", len(d))
for r in d:
    rid = r["id"]
    def E(m): errs.append(f"{rid}: {m}")
    if r["cuisine"] not in cuis: E("菜系不存在")
    else:
        cu = cuis[r["cuisine"]]
        core = set(cu.get("core") or [])
        uns = set(cu.get("unsupported") or [])
        for c in r["category"]:
            if c not in cat_slugs: E(f"品类不存在 {c}")
            if c in uns: E(f"品类 {c} 属菜系不支持")
            if c not in core and c not in (cu.get("ext") or cu.get("extended") or []):
                pass
    for f in r["flavor"]:
        if f not in FLAV: E(f"flavor {f} 非法")
    # 长度
    for i, s in enumerate(r["steps"], 1):
        if len(s["t"]) < 21: E(f"步骤{i} 文本过短 {len(s['t'])}")
        if len(s["tip"]) < 17: E(f"步骤{i} tip过短 {len(s['tip'])}")
        if len(s["cue"]) < 10: E(f"步骤{i} cue过短 {len(s['cue'])}")
    for k, mn in [("tips",17),("mistakes",17),("variations",17),("safety",20)]:
        for x in r.get(k, []):
            if len(x) < mn: E(f"{k} 过短 {len(x)}: {x[:12]}")
    if len(r["serving"]) < 20: E("serving 过短")
    if len(r["storage"]) < 20: E("storage 过短")
    if len(r["origin"]) < 46: E(f"origin 过短 {len(r['origin'])}")
    # 时长
    tot = sum(s["time"] for s in r["steps"])
    cap = r["prep"] + r["cook"]
    if tot > cap: E(f"步骤时长{tot} > prep+cook {cap}")
    # 食材登记
    decl = []
    for g in r["ingredients"]:
        for it in g["items"]:
            decl.append(it["n"])
            if it["n"] not in names: E(f"食材未登记 {it['n']}")
    # 主料克重
    served = r["servings"]
    main_g = 0
    for g in r["ingredients"]:
        if g["group"] == "main":
            for it in g["items"]:
                if it["u"] == "g": main_g += it["a"]
                elif it["u"] == "ml": main_g += it["a"]
    if main_g / served < 60: E(f"主料每份 {main_g/served:.1f}g < 60g")
    # 盐 / 油
    for g in r["ingredients"]:
        for it in g["items"]:
            if it["n"] == "盐" and it["u"] == "g" and it["a"] / served > 6:
                E(f"盐每份 {it['a']/served:.1f}g 超 6g")
            if it["n"].endswith("油") and "奶油" not in it["n"]:
                lim = 90 * served if "炸" in r["zh"] else 45 * served
                if it["u"] in ("g","ml") and it["a"] > lim:
                    E(f"油量 {it['a']} > 上限 {lim}")
    # 文本提到未登记食材检查（仅提示）
    txt = " ".join(s["t"] + s["tip"] for s in r["steps"])
    for nm in decl:
        if nm not in txt:
            E(f"配料 {nm} 未在步骤中出现")
print("ERRORS:", len(errs))
for e in errs: print(" -", e)
