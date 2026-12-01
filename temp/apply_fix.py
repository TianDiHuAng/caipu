import json, sys, io, os, re

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"

def lim_for(path):
    if re.match(r"steps\[\d+\]\.text$", path):
        return 20
    if re.match(r"steps\[\d+\]\.visual_cue$", path):
        return 8
    return 15

def get_node(doc, path):
    m = re.match(r"^(\w+)\[(\d+)\]$", path)
    if m:
        return doc[m.group(1)][int(m.group(2))], None, m.group(1), int(m.group(2))
    m = re.match(r"^(\w+)\[(\d+)\]\.text$", path)
    if m:
        return doc[m.group(1)][int(m.group(2))], "text", m.group(1), int(m.group(2))
    return doc, path, None, None

def set_value(doc, path, new):
    m = re.match(r"^(\w+)\[(\d+)\]$", path)
    if m:
        doc[m.group(1)][int(m.group(2))] = new
        return
    m = re.match(r"^(\w+)\[(\d+)\]\.text$", path)
    if m:
        doc[m.group(1)][int(m.group(2))]["text"] = new
        return
    doc[path] = new

def get_value(doc, path):
    m = re.match(r"^(\w+)\[(\d+)\]$", path)
    if m:
        return doc[m.group(1)][int(m.group(2))]
    m = re.match(r"^(\w+)\[(\d+)\]\.text$", path)
    if m:
        return doc[m.group(1)][int(m.group(2))]["text"]
    return doc[path]

def main(patch_file):
    items = json.load(open(patch_file, encoding="utf-8"))
    cache = {}
    ok, problems = 0, []
    for it in items:
        f, p, old, new = it["file"], it["path"], it["old"], it["new"]
        fp = os.path.join(ROOT, f.replace("/", os.sep))
        if fp not in cache:
            cache[fp] = json.load(open(fp, encoding="utf-8"))
        doc = cache[fp]
        cur = get_value(doc, p)
        if cur != old:
            problems.append(("MISMATCH", f, p, cur, old))
            continue
        lim = lim_for(p)
        if len(new) < lim + 1:
            problems.append(("SHORT", f, p, str(len(new)) + "/" + str(lim), new))
            continue
        set_value(doc, p, new)
        ok += 1
    for fp, doc in cache.items():
        json.dump(doc, open(fp, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("applied:", ok, "problems:", len(problems))
    for pr in problems:
        print(pr)

if __name__ == "__main__":
    main(sys.argv[1])
