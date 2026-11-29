# -*- coding: utf-8 -*-
import json, re, sys
root = r"E:\ai_project\marvis_project\caipu"
FLAVOR = {"salty","spicy","numbing","sour","sweet","bitter","umami","smoky","fragrant","light","rich","tangy","savory","herbal"}
HEAT = {"大火","中大火","中火","中小火","小火","微火","无火"}
UNITS = {"g","ml","piece","clove","slice","stalk","to-taste","pinch"}
errs = []
def chk(f):
    for r in json.load(open(f, encoding="utf-8")):
        i = r["id"]
        def e(m): errs.append(f"{i}: {m}")
        for k in ("id","zh","en","cuisine","category","difficulty","servings","flavor","equipment","related","ingredients","steps","tips","mistakes","subs","variations","serving","storage","nutrition","diet","tags","safety","origin","prep","cook"):
            if k not in r: e(f"缺字段 {k}")
        if not r.get("related"): e("related 为空")
        if len(r["steps"]) < 4: e("步骤少于4")
        if any(ch in r["en"] for ch in "中文") : e("英文名含中文")
        for fv in r["flavor"]:
            if fv not in FLAVOR: e(f"flavor 非法 {fv}")
        if len(set(r["flavor"])) != len(r["flavor"]): e("flavor 重复")
        if len(r["equipment"]) < 3: e("equipment 少于3")
        main_g = 0.0
        for g in r["ingredients"]:
            for it in g["items"]:
                if it["u"] not in UNITS: e(f"unit 非法 {it['n']} {it['u']}")
                if len(it.get("note","")) < 2: e(f"配料 note 过短 {it['n']}")
                if not re.search(r"[\u4e00-\u9fa5]", it["n"]): e(f"配料名异常 {it['n']}")
                if g["group"] == "main":
                    main_g += it["a"] if it["u"] in ("g","ml") else it["a"]*50
        if "drink" not in r["category"] and main_g / r["servings"] < 60:
            e(f"主料每份仅 {main_g/r['servings']:.0f}g")
        tot = 0
        for s in r["steps"]:
            tot += s["time"]
            if len(s["t"]) < 22: e(f"步骤过短({len(s['t'])}) {s['t'][:12]}")
            if len(s["tip"]) < 18: e(f"tip 过短({len(s['tip'])})")
            if len(s["cue"]) < 12: e(f"cue 过短({len(s['cue'])})")
            if s["heat"] not in HEAT: e(f"heat 非法 {s['heat']}")
            if re.search(r"[A-Za-z]", s["t"]): e(f"步骤含英文 {s['t'][:20]}")
            if "适量" in s["t"]: e("步骤含适量")
        if tot > r["prep"] + r["cook"]: e(f"步骤时长{tot} > prep+cook {r['prep']+r['cook']}")
        if r["prep"] + r["cook"] - tot > 25: e(f"步骤时长{tot} 远小于 prep+cook")
        for lst, mn, nm in ((r["tips"],18,"tips"),(r["mistakes"],18,"mistakes"),(r["variations"],18,"variations"),(r["safety"],20,"safety")):
            if len(lst) < 2: e(f"{nm} 少于2条")
            for x in lst:
                if len(x) < mn: e(f"{nm} 条过短({len(x)}) {x[:14]}")
        if len(r["serving"]) < 20: e(f"serving 过短({len(r['serving'])})")
        if len(r["storage"]) < 20: e(f"storage 过短({len(r['storage'])})")
        if len(r["origin"]) < 46: e(f"origin 过短({len(r['origin'])})")
        for s in r["subs"]:
            if len(s.get("note","")) < 15: e(f"subs note 过短 {s['sub']}")
            for k in ("orig","sub","ratio","note"):
                if k not in s: e(f"subs 缺 {k}")
        if len(r["tags"]) < 3: e("tags 少于3")
        # 油量
        oil = sum(it["a"] for g in r["ingredients"] for it in g["items"] if it["n"] in ("植物油","花生油","猪油","橄榄油") and it["u"] == "ml")
        if oil > 45 * r["servings"]: e(f"油量 {oil} 超上限 {45*r['servings']}")
        # 英文残留
        blob = json.dumps(r, ensure_ascii=False)
        for w in ["ninety","about"]:
            if w in blob: e(f"英文残留 {w}")
for f in sys.argv[1:]:
    chk(f)
print("错误数:", len(errs))
for x in errs: print(" -", x)
