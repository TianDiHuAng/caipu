import io, subprocess, collections
out = subprocess.run(["git", "status", "--porcelain"], cwd=r"E:\ai_project\marvis_project\caipu",
                     capture_output=True, text=True, encoding="utf-8", errors="replace")
lines = [l for l in out.stdout.splitlines() if l.strip()]
print("total changed:", len(lines))
cnt = collections.Counter()
five = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
fiveFiles = []
for l in lines:
    parts = l[3:].strip().split("/")
    if len(parts) >= 5 and parts[2] == "cn" and parts[3] in five:
        cnt[parts[3]] += 1
        fiveFiles.append(l[3:].strip())
print("five dirs:", dict(cnt), "sum", len(fiveFiles))
other = [l[3:].strip() for l in lines if l[3:].strip() not in fiveFiles]
print("other files:", len(other))
for o in other[:25]:
    print("  ", o)
