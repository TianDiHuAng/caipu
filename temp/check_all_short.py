# -*- coding: utf-8 -*-
"""统计三目录下仍有短字段的文件及数量。"""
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
                out.append((f"steps[{st['n']}].{k}", v))
    for base in ("tips", "common_mistakes", "variations", "food_safety_notes"):
        for i, v in enumerate(o.get(base) or []):
            if isinstance(v, str) and 0 < len(v) < 15:
                out.append((f"{base}[{i}]", v))
    for base in ("serving_suggestion", "storage"):
        v = o.get(base)
        if isinstance(v, str) and 0 < len(v) < 15:
            out.append((base, v))
    return out

total = 0; bad = 0
for d in ("fujian", "jiangsu", "beijing"):
    p = os.path.join(ROOT, d)
    for f in sorted(os.listdir(p)):
        if not f.endswith(".json"): continue
        total += 1
        o = json.load(open(os.path.join(p, f), encoding="utf-8"))
        s = collect(o)
        if s:
            bad += 1
            print(f"{d}/{f}: {len(s)} -> " + "; ".join(f"{k}[{len(v)}]" for k, v in s))
print(f"files={total} still_short={bad}")
