import json, glob, os
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
for dd in ["fujian", "jiangsu", "beijing"]:
    tot = short = 0
    ex = []
    for p in sorted(glob.glob(os.path.join(ROOT, dd, "*.json"))):
        doc = json.load(open(p, encoding="utf-8"))
        for i, it in enumerate(doc.get("substitutions") or []):
            tot += 1
            n = it.get("note", "") if isinstance(it, dict) else it
            if len(n) < 15:
                short += 1
                if len(ex) < 3:
                    ex.append(os.path.basename(p) + ":" + n)
    print(dd, "subs", tot, "short", short, ex)
