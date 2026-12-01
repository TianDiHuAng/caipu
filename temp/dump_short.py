# -*- coding: utf-8 -*-
"""导出三目录下全部短字段到 temp/short_dump.json（含原文）。"""
import json, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"

def lim_for(p):
    last = p.split(".")[-1]
    if last == "text": return 20
    if last == "visual_cue": return 8
    if last == "tip": return 5
    base = p.split("[")[0]
    if base in ("tips", "common_mistakes", "variations", "serving_suggestion", "storage", "food_safety_notes"):
        return 15
    return None

def collect(o):
    out = []
    for st in o.get("steps", []):
        for k in ("text", "visual_cue", "tip"):
            v = st.get(k); L = lim_for(k)
            if isinstance(v, str) and L and 0 < len(v) < L:
                out.append({"path": f"steps[{st['n']}].{k}", "cur": v, "len": len(v), "lim": L})
    for base in ("tips", "common_mistakes", "variations", "food_safety_notes"):
        for i, v in enumerate(o.get(base) or []):
            if isinstance(v, str) and 0 < len(v) < 15:
                out.append({"path": f"{base}[{i}]", "cur": v, "len": len(v), "lim": 15})
    for base in ("serving_suggestion", "storage"):
        v = o.get(base)
        if isinstance(v, str) and 0 < len(v) < 15:
            out.append({"path": base, "cur": v, "len": len(v), "lim": 15})
    return out

res = []
for d in ("fujian", "jiangsu", "beijing"):
    p = os.path.join(ROOT, d)
    for f in sorted(os.listdir(p)):
        if not f.endswith(".json"): continue
        o = json.load(open(os.path.join(p, f), encoding="utf-8"))
        for s in collect(o):
            s["file"] = f"{d}/{f}"
            s["name"] = o.get("name")
            s["ings"] = [i if isinstance(i, str) else (i.get("name") or i.get("item") or "") for i in o.get("ingredients", [])]
            res.append(s)
json.dump(res, open(r"E:\ai_project\marvis_project\caipu\temp\short_dump.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("items", len(res))
