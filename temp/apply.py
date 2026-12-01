import json, os, sys, glob, re
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
patches = {}
for pf in sorted(glob.glob(r"E:\ai_project\marvis_project\caipu\temp\patch[0-9].json")):
    d = json.load(open(pf, encoding="utf-8"))
    for k, v in d.items():
        if k in patches and patches[k] != v:
            print("CONFLICT", k)
        patches[k] = v
files = {}
for k in patches:
    files.setdefault(k.split("|")[0], []).append(k.split("|")[1])

def parse(doc, path):
    m = re.match(r"^([a-z_]+)(?:\[(\d+)\])?(?:\.(\w+))?$", path)
    head, idx, sub = m.group(1), m.group(2), m.group(3)
    if idx is None:
        return doc, head, None
    return doc[head][int(idx)], sub, None

applied = 0
missing = []
for fn, paths in files.items():
    p = os.path.join(ROOT, fn.replace("/", os.sep))
    raw = open(p, "rb").read()
    nl = "\r\n" if b"\r\n" in raw else "\n"
    doc = json.loads(raw.decode("utf-8"))
    for path in paths:
        m = re.match(r"^([a-z_]+)(?:\[(\d+)\])?(?:\.(\w+))?$", path)
        head, idx, sub = m.group(1), m.group(2), m.group(3)
        if idx is None:
            target, key = doc, head
        else:
            obj = doc[head][int(idx)]
            if sub:
                target, key = obj, sub
            else:
                doc[head][int(idx)] = patches[fn + "|" + path]
                applied += 1
                continue
        old = target.get(key)
        if old is None:
            missing.append(fn + "|" + path)
            continue
        target[key] = patches[fn + "|" + path]
        applied += 1
    out = json.dumps(doc, ensure_ascii=False, indent=2)
    if nl == "\r\n":
        out = out.replace("\n", "\r\n")
    out = out + nl
    open(p, "wb").write(out.encode("utf-8"))
print("applied", applied, "missing", missing)
