import json, os, glob, re

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
TEMP = r"E:\ai_project\marvis_project\caipu\temp"
keys = {}
for pf in sorted(glob.glob(os.path.join(TEMP, "patch[0-9].json"))):
    keys.update(json.load(open(pf, encoding="utf-8")))


def get(doc, path):
    head = path.split(".")[0]
    name = head.split("[")[0]
    idx = int(head.split("[")[1].rstrip("]")) if "[" in head else None
    if name == "steps":
        obj = doc["steps"][idx]
    elif idx is None:
        return doc[name]
    else:
        obj = doc[name][idx]
    if isinstance(obj, dict):
        return obj[path.split(".")[-1]]
    return obj


def need(path):
    if path.endswith("visual_cue"):
        return 8
    if path.endswith(".tip"):
        return 5
    if path.startswith("steps"):
        return 20
    return 15


bad = []
BROKEN = ["。，", "，，", "。。", "，。", "、。", "。、"]
for k, v in keys.items():
    rel, path = k.split("|")
    p = os.path.join(ROOT, rel)
    doc = json.load(open(p, encoding="utf-8"))
    cur = get(doc, path)
    n = need(path)
    if len(cur) < n:
        bad.append(f"SHORT {rel} | {path} | {len(cur)}{n} | {cur}")
    for b in BROKEN:
        if b in cur:
            bad.append(f"BROKEN {rel} | {path} | {cur}")
print("checked", len(keys), "bad", len(bad))
for b in bad:
    print(" ", b)
