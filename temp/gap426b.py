# -*- coding: utf-8 -*-
import json, io, os
root = r"E:\ai_project\marvis_project\caipu"
prog = json.load(io.open(os.path.join(root, "tasks", "progress.json"), encoding="utf-8"))
gaps = []
for region, lst in prog["regions"].items():
    for c in lst:
        for cell in c["cells"]:
            d = cell["target"] - cell["actual"]
            if d > 0:
                gaps.append((region, c["slug"], c["tier"], cell["category"], cell["kind"], cell["actual"], cell["target"], d))
gaps.sort(key=lambda x: -x[7])
print("gap cells", len(gaps), "total", sum(g[7] for g in gaps))
for g in gaps:
    print(g)
