import sys

path = r"E:\ai_project\marvis_project\caipu\temp\ns3.txt"
rows = []
for ln in open(path, encoding="utf-8", errors="ignore"):
    p = ln.rstrip("\n").split("\t")
    if len(p) >= 3:
        try:
            rows.append((int(p[0]), int(p[1]), p[2]))
        except ValueError:
            pass
rows.sort(reverse=True)
print("files", len(rows), "add", sum(r[0] for r in rows), "del", sum(r[1] for r in rows))
for r in rows[:5]:
    print(r[0] + r[1], r[2])
print("avg_lines", round(sum(r[0] + r[1] for r in rows) / max(1, len(rows)), 1))
