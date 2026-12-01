import json, os, re, sys

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"

def lim_for(path):
    if re.match(r"steps\[\d+\]\.text$", path):
        return 20
    if re.match(r"steps\[\d+\]\.visual_cue$", path):
        return 8
    return 15

def get(doc, path):
    m = re.match(r"^(\w+)\[(\d+)\]\.(\w+)$", path)
    if m:
        return doc[m.group(1)][int(m.group(2))][m.group(3)]
    m = re.match(r"^(\w+)\[(\d+)\]$", path)
    if m:
        return doc[m.group(1)][int(m.group(2))]
    return doc[path]

def put(doc, path, val):
    m = re.match(r"^(\w+)\[(\d+)\]\.(\w+)$", path)
    if m:
        doc[m.group(1)][int(m.group(2))][m.group(3)] = val
        return
    m = re.match(r"^(\w+)\[(\d+)\]$", path)
    if m:
        doc[m.group(1)][int(m.group(2))] = val
        return
    doc[path] = val

patch = json.load(open(sys.argv[1], encoding="utf-8"))
cache, ok, bad = {}, [], []
for it in patch:
    fp = os.path.join(ROOT, it["file"].replace("/", os.sep))
    if fp not in cache:
        cache[fp] = json.load(open(fp, encoding="utf-8"))
    doc = cache[fp]
    cur = get(doc, it["path"])
    lim = lim_for(it["path"])
    if cur != it["old"]:
        bad.append((it["file"], it["path"], "OLD_MISMATCH: " + cur[:30]))
        continue
    if len(it["new"]) <= lim:
        bad.append((it["file"], it["path"], "TOO_SHORT %d<=%d" % (len(it["new"]), lim)))
        continue
    put(doc, it["path"], it["new"])
    ok.append((it["file"], it["path"]))

for fp, doc in cache.items():
    with open(fp, "w", encoding="utf-8", newline="\n") as f:
        json.dump(doc, f, ensure_ascii=False, indent=2)
        f.write("\n")

print("applied", len(ok), "failed", len(bad))
for b in bad:
    print("FAIL", b)
