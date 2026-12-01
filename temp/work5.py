import json, os
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
dirs = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
LIM = {"text": 20, "cue": 8, "tip": 5, "arr": 15, "str": 15}
work = []
for d in dirs:
    for n in sorted(os.listdir(os.path.join(ROOT, d))):
        if not n.endswith(".json"):
            continue
        doc = json.load(open(os.path.join(ROOT, d, n), encoding="utf-8"))
        fn = d + "/" + n
        for i, s in enumerate(doc.get("steps", [])):
            if isinstance(s.get("text"), str) and len(s["text"]) < 20:
                work.append((fn, "steps[%d].text" % i, 20, s["text"]))
            if isinstance(s.get("visual_cue"), str) and len(s["visual_cue"]) < 8:
                work.append((fn, "steps[%d].cue" % i, 8, s["visual_cue"]))
            if isinstance(s.get("tip"), str) and len(s["tip"]) < 5:
                work.append((fn, "steps[%d].tip" % i, 5, s["tip"]))
        for k in ("tips", "common_mistakes", "variations", "substitutions"):
            for i, it in enumerate(doc.get(k) or []):
                if isinstance(it, str) and len(it) < 15:
                    work.append((fn, "%s[%d]" % (k, i), 15, it))
        for k in ("serving_suggestion", "storage"):
            if isinstance(doc.get(k), str) and len(doc[k]) < 15:
                work.append((fn, k, 15, doc[k]))
by = {}
for w in work:
    by.setdefault(w[0], []).append(w[1:])
lines = []
for fn, items in by.items():
    lines.append("## " + fn + " (%d)" % len(items))
    for lab, lim, val in items:
        lines.append("  %s [%d] %s" % (lab, lim, val))
open(r"E:\ai_project\marvis_project\caipu\temp\work5.txt", "w", encoding="utf-8").write("\n".join(lines))
print("work", len(work), "files", len(by))
