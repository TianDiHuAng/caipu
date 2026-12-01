import json, os
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
dirs = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
bad = 0
for d in dirs:
    for n in sorted(os.listdir(os.path.join(ROOT, d))):
        if not n.endswith(".json"):
            continue
        raw = open(os.path.join(ROOT, d, n), "rb").read()
        doc = json.loads(raw.decode("utf-8"))
        out = json.dumps(doc, ensure_ascii=False, indent=2)
        if b"\r\n" in raw:
            out = out.replace("\n", "\r\n")
        if raw.endswith(b"\r\n"):
            out += "\r\n"
        elif raw.endswith(b"\n"):
            out += "\n"
        if out.encode("utf-8") != raw:
            bad += 1
            print("DIFF", d, n, "crlf", b"\r\n" in raw, "end", raw[-2:])
print("bad", bad)
