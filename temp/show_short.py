# -*- coding: utf-8 -*-
"""显示指定菜谱文件的短字段（低于下限），供人工补写。
用法: python temp/show_short.py fujian/fujian-xxx.json beijing/beijing-yyy.json
"""
import json, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

ROOT = r"E:\ai_project\marvis_project\caipu"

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
            v = st.get(k)
            L = lim_for(k)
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

for rel in sys.argv[1:]:
    p = os.path.join(ROOT, "data", "recipes", "cn", rel)
    o = json.load(open(p, encoding="utf-8"))
    ings = []
    for g in o.get("ingredients", []):
        for it in g.get("items", []):
            ings.append(it["name"])
    print("###", rel, "|", o["name"]["zh"], "|", "/".join(ings))
    for pth, v in collect(o):
        L = lim_for(pth.split(".")[-1] if "[" not in pth else pth.split("[")[0])
        print(f"  {pth} [{len(v)}/{L}] {v}")
