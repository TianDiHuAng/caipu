# -*- coding: utf-8 -*-
import json, os, glob, collections
os.chdir(r"E:\ai_project\marvis_project\caipu")
p = json.load(open("tasks/progress.json", encoding="utf-8"))
rows = []
for region in p["regions"]:
    for cu in region.get("cuisines", []):
        for cat in cu.get("categories", []):
            t, a = cat.get("target", 0), cat.get("actual", 0)
            if a < t:
                rows.append((t - a, cu["slug"], cat["slug"], a, t))
rows.sort(reverse=True)
print("总缺口格数", len(rows), "总缺", sum(r[0] for r in rows))
agg = collections.Counter()
for g, cu, cat, a, t in rows:
    agg[cu] += g
print("缺口最大菜系:", agg.most_common(8))
for r in rows[:20]:
    print(r)
