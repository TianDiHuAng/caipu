# -*- coding: utf-8 -*-
import json, sys, io
ROOT = r"E:\ai_project\marvis_project\caipu"
batch = sys.argv[1] if len(sys.argv) > 1 else "batch-428"
drafts = json.load(open(ROOT + "\\temp\\drafts\\" + batch + ".json", encoding="utf-8"))
tax = json.load(open(ROOT + "\\data\\taxonomy.json", encoding="utf-8"))
ing = json.load(open(ROOT + "\\data\\ingredients.json", encoding="utf-8"))["items"]
cuisines = {c["slug"]: c for c in tax["cuisines"]}
cats = {c["slug"] for c in tax["categories"]}
FLAVORS = {"savory","sweet","sour","bitter","salty","spicy","umami","smoky","rich","light","fragrant","tangy","earthy"}
HEATS = {"大火","中大火","中火","中小火","小火","微火","无火"}
UNITS = {"g","ml","piece","clove","slice","stalk","to-taste","pinch"}
ing_idx = {}
for it in ing:
    for n in [it["zh"]] + list(it.get("aliases") or []):
        ing_idx[n] = it["key"]
DISH_FRIED = ("炸","酥","脆皮")
err = []
for d in drafts:
    rid = d["id"]
    def E(m): err.append(f"[{rid}] {m}")
    cu = cuisines.get(d["cuisine"])
    if not cu: E("菜系不存在 " + d["cuisine"]); continue
    core, ext, unsup = set(cu.get("core") or []), set(cu.get("extended") or []), set(cu.get("unsupported") or [])
    cat = d["category"][0]
    if cat not in cats: E("品类非法 " + cat)
    if cat in unsup: E("菜系不支持该品类 " + cat)
    if cat not in core and cat not in ext and cat in unsup: E("品类被菜系排除 " + cat)
    for f in d["flavor"]:
        if f not in FLAVORS: E("flavor 非法 " + f)
    # 食材
    names = []
    main_g = 0.0
    oil = 0.0
    for g in d["ingredients"]:
        for it in g["items"]:
            n = it["n"]
            names.append(n)
            if n not in ing_idx: E("食材未登记 " + n)
            if it["u"] not in UNITS: E("单位非法 " + it["u"])
            if n.endswith("油") and n != "淡奶油":
                oil += it["a"] if it["u"] in ("ml","g") else 0
            if g["group"] == "main":
                if it["u"] == "g": main_g += it["a"]
    per = main_g / d["servings"]
    if per < 60: E(f"主料每份 {per:.1f}g < 60g")
    fried = any(k in d["zh"] for k in DISH_FRIED) or any(k in d["zh"] for k in ("炸",))
    limit = (90 if fried else 45) * d["servings"]
    if oil > limit: E(f"油量 {oil} > 上限 {limit}")
    # 步骤
    tot = 0
    for i, s in enumerate(d["steps"], 1):
        tot += s.get("time") or 0
        if len(s["t"]) < 22: E(f"步骤{i} 文本长度{len(s['t'])}")
        if len(s.get("tip") or "") < 18: E(f"步骤{i} tip长度")
        if len(s.get("cue") or "") < 12: E(f"步骤{i} cue长度")
        if s.get("heat") not in HEATS: E(f"步骤{i} heat非法 {s.get('heat')}")
    for k, need in (("tips",18),("mistakes",18),("variations",18),("safety",15)):
        for s in d[k]:
            if len(s) < need: E(f"{k} 条目过短: {s[:12]}")
    if len(d["serving"]) < 20: E("serving 过短")
    if len(d["storage"]) < 20: E("storage 过短")
    if len(d["origin"]) < 46: E("origin 过短")
    total = d["prep"] + d["cook"]
    if tot > total: E(f"步骤时长合计 {tot} > prep+cook {total}")
    if total - tot > 50: E(f"时长富余过大 {total-tot}")
    # 禁止词
    alltext = " ".join([s["t"] + (s.get("tip") or "") for s in d["steps"]]) + " ".join(d["tips"])
    for bad in ("适量","生粉可","淀粉"):
        if bad in alltext: E("含禁止词 " + bad)
    # 文本提到的食材须在配料表（简单检查常见误命中词）
    for probe in ("面包","奶油 ","土豆","面粉","辣椒","鸡蛋","豆腐","椰奶","牛奶","大麦","花生酱","马黛茶"):
        if probe in alltext and probe.strip() not in names and probe not in ("鸡蛋","辣椒"):
            E(f"文本提到未在配料表的词: {probe}")
print("校验文件:", batch, "菜谱数:", len(drafts))
if err:
    print("ERRORS:", len(err))
    for e in err: print(" -", e)
else:
    print("ERRORS: 0")
