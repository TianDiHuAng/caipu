import json, os

cwd = r"E:\ai_project\marvis_project\caipu"
files = [ln.split("\t")[2].strip() for ln in open(os.path.join(cwd, "temp", "ns2.txt"), encoding="utf-8", errors="ignore") if len(ln.split("\t")) >= 3]

bad = []
for f in files:
    p = os.path.join(cwd, f.replace("/", os.sep))
    raw = open(p, "rb").read().decode("utf-8")
    lines = raw.splitlines()
    indent_ok = lines[1].startswith('  "') if len(lines) > 1 else False
    ascii_esc = "\\u" in raw
    if (not indent_ok) or ascii_esc:
        bad.append((f, indent_ok, ascii_esc))
print("total", len(files), "bad", len(bad))
for b in bad:
    print(b)
