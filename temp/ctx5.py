import json, os
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
out = json.load(open(r"E:\ai_project\marvis_project\caipu\temp\clean5_out.json", encoding="utf-8"))
shorts = out["shorts"]
files = {}
for name, label, lim, ln, val in shorts:
    files.setdefault(name, []).append((label, lim, ln, val))

lines = []
for fn, items in files.items():
    doc = json.load(open(os.path.join(ROOT, fn), encoding="utf-8"))
    lines.append("=== " + fn)
    lines.append("name: %s | category: %s | heat:%s" % (doc.get("name"), doc.get("category"), doc.get("heat")))
    ing = ", ".join("%s%s" % (i.get("name"), i.get("amount") or "") for i in doc.get("ingredients", []))
    lines.append("ingredients: " + ing)
    need = set(l for l, _, _, _ in items)
    for idx, s in enumerate(doc.get("steps", [])):
        lines.append("  s%d [heat=%s time=%s] text=%s || cue=%s || tip=%s" % (
            idx, s.get("heat"), s.get("time_min"), s.get("text"), s.get("visual_cue"), s.get("tip")))
    for k in ("tips", "common_mistakes", "variations", "substitutions"):
        arr = doc.get(k) or []
        if arr:
            lines.append("  %s: %s" % (k, " | ".join(str(x) for x in arr)))
    for k in ("serving_suggestion", "storage"):
        if doc.get(k):
            lines.append("  %s: %s" % (k, doc.get(k)))
    lines.append("")
open(r"E:\ai_project\marvis_project\caipu\temp\ctx5.txt", "w", encoding="utf-8").write("\n".join(lines))
print("files", len(files), "items", len(shorts))
