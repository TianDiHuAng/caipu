add = rm = files = 0
rows = []
for ln in open(r"E:\ai_project\marvis_project\caipu\temp\ns2.txt", encoding="utf-8", errors="ignore"):
    parts = ln.rstrip("\n").split("\t")
    if len(parts) >= 3:
        try:
            a, d = int(parts[0]), int(parts[1])
        except ValueError:
            continue
        files += 1
        add += a
        rm += d
        rows.append((a + d, parts[2]))
rows.sort(reverse=True)
print("files", files, "add", add, "del", rm)
for r in rows[:5]:
    print(r)
