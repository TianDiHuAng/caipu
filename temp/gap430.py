# -*- coding: utf-8 -*-
import json
p = json.load(open(r"E:\ai_project\marvis_project\caipu\data\progress.json", encoding="utf-8"))
rows = []
def walk(node, path):
    if isinstance(node, dict):
        if "target" in node and "actual" in node:
            gaps = node.get("cells") or {}
            if isinstance(gaps, dict):
                for cat, v in gaps.items():
                    if isinstance(v, dict):
                        t = v.get("target", 0); a = v.get("actual", 0)
                        if t > a:
                            rows.append((t - a, path, cat, a, t))
            else:
                t = node["target"]; a = node["actual"]
                if t > a:
                    rows.append((t - a, path, "-", a, t))
        else:
            for k, v in node.items():
                walk(v, path + [k] if k not in ("regions","cuisines","data") else [k])
    elif isinstance(node, list):
        for v in node: walk(v, path)
walk(p, [])
rows.sort(reverse=True)
print("缺口格:", len(rows), "总差:", sum(r[0] for r in rows))
for r in rows[:40]:
    print(r[0], "/".join(str(x) for x in r[1]), r[2], f"{r[3]}/{r[4]}")
print("--- cn 侧缺口 ---")
for r in rows:
    s = "/".join(str(x) for x in r[1])
    if "cn" in r[1] or "chinese" in r[1]:
        print(r[0], s, r[2], f"{r[3]}/{r[4]}")
