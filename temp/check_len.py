import json, os

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
dirs = ["fujian", "jiangsu", "beijing"]

def items(doc):
    out = []
    for i, s in enumerate(doc.get("steps", [])):
        out.append(("steps[%d].text" % i, s.get("text", ""), 20))
        out.append(("steps[%d].visual_cue" % i, s.get("visual_cue", ""), 8))
        if s.get("tip"):
            out.append(("steps[%d].tip" % i, s["tip"], 5))
    for k in ("tips", "common_mistakes", "variations", "substitutions"):
        for i, s in enumerate(doc.get(k, []) or []):
            if isinstance(s, str):
                out.append(("%s[%d]" % (k, i), s, 15))
    for k in ("serving_suggestion", "storage"):
        v = doc.get(k)
        if isinstance(v, str):
            out.append((k, v, 15))
    return out

bad = []
n = 0
for d in dirs:
    p = os.path.join(ROOT, d)
    for name in sorted(os.listdir(p)):
        if not name.endswith(".json"):
            continue
        n += 1
        doc = json.load(open(os.path.join(p, name), encoding="utf-8"))
        for path, t, lim in items(doc):
            if len(t) < lim:
                bad.append((d + "/" + name, path, len(t), t))
print("files", n, "below_min", len(bad))
for b in bad:
    print("%s|%s|%d|%s" % b)
