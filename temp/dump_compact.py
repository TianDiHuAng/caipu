import json, os, re

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
DIRS = ["fujian", "jiangsu", "beijing"]

def lim_for(path):
    if re.match(r"steps\[\d+\]\.text$", path):
        return 20
    if re.match(r"steps\[\d+\]\.visual_cue$", path):
        return 8
    return 15

out = []
for d in DIRS:
    base = os.path.join(ROOT, d)
    for fn in sorted(os.listdir(base)):
        if not fn.endswith(".json"):
            continue
        doc = json.load(open(os.path.join(base, fn), encoding="utf-8"))
        for k, v in doc.items():
            if k == "steps" and isinstance(v, list):
                for i, s in enumerate(v):
                    for fld in ("text", "visual_cue"):
                        t = s.get(fld, "")
                        lim = lim_for("steps[%d].%s" % (i, fld))
                        if len(t) < lim:
                            out.append("%s/%s|steps[%d].%s|%d/%d|%s" % (d, fn, i, fld, len(t), lim, t))
            elif k in ("tips", "common_mistakes", "variations", "substitutions") and isinstance(v, list):
                for i, t in enumerate(v):
                    if isinstance(t, str) and len(t) < 15:
                        out.append("%s/%s|%s[%d]|%d/15|%s" % (d, fn, k, i, len(t), t))
            elif k in ("serving_suggestion", "storage") and isinstance(v, str):
                if len(v) < 15:
                    out.append("%s/%s|%s|%d/15|%s" % (d, fn, k, len(v), v))

open(r"E:\ai_project\marvis_project\caipu\temp\short_compact.txt", "w", encoding="utf-8").write("\n".join(out))
print(len(out))
