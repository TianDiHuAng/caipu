import json, glob, os, io, sys
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
DIRS = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]

d = json.load(open(os.path.join(ROOT, "zhejiang", "congyou-xia.json"), encoding="utf-8"))
print("SAMPLE substitutions:", json.dumps(d.get("substitutions"), ensure_ascii=False))

def L(s):
    return len(s)

rows = []
for dd in DIRS:
    for p in sorted(glob.glob(os.path.join(ROOT, dd, "*.json"))):
        doc = json.load(open(p, encoding="utf-8"))
        rel = dd + "/" + os.path.basename(p)
        for i, it in enumerate(doc.get("substitutions") or []):
            note = it.get("note", "") if isinstance(it, dict) else it
            if L(note) < 15:
                rows.append((rel, i, L(note), note, (it.get("use") if isinstance(it, dict) else ""), (it.get("reason") if isinstance(it, dict) else "")))
print("total short substitutions:", len(rows))
from collections import Counter
print("by dir:", Counter(r[0].split("/")[0] for r in rows))
with open(r"E:\ai_project\marvis_project\caipu\temp\subs_short.txt", "w", encoding="utf-8") as f:
    for r in rows:
        f.write(f"{r[0]}|substitutions[{r[1]}]|{r[2]}|use={r[4]}|note={r[3]}\n")
print("written")
