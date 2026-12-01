from collections import Counter
c = Counter()
lines = 0
add = 0
rm = 0
for ln in open(r"E:\ai_project\marvis_project\caipu\temp\st1.txt", encoding="utf-8", errors="ignore"):
    ln = ln.strip()
    if not ln:
        continue
    p = ln.split()[-1].replace("\\", "/")
    if "cn/fujian/" in p:
        c["fujian"] += 1
    elif "cn/jiangsu/" in p:
        c["jiangsu"] += 1
    elif "cn/beijing/" in p:
        c["beijing"] += 1
    else:
        c["other:" + p] += 1

for ln in open(r"E:\ai_project\marvis_project\caipu\temp\ns1.txt", encoding="utf-8", errors="ignore"):
    parts = ln.split("\t")
    if len(parts) >= 3:
        try:
            add += int(parts[0])
            rm += int(parts[1])
        except ValueError:
            pass
        lines += 1

print("per_dir", dict(c), "total_files", sum(v for k, v in c.items() if k in ("fujian", "jiangsu", "beijing")))
print("numstat_files", lines, "add", add, "del", rm)
