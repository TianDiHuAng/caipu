import subprocess, os

files = [ln.split("\t")[2].strip() for ln in open(r"E:\ai_project\marvis_project\caipu\temp\ns2.txt", encoding="utf-8", errors="ignore") if len(ln.split("\t")) >= 3]
cwd = r"E:\ai_project\marvis_project\caipu"
changed = []
for f in files:
    head = subprocess.run(["git", "show", "HEAD:" + f], cwd=cwd, capture_output=True).stdout
    wp = os.path.join(cwd, f.replace("/", os.sep))
    cur = open(wp, "rb").read()
    if b"\r\n" in head and b"\r\n" not in cur:
        new = cur.replace(b"\r", b"").replace(b"\n", b"\r\n")
        open(wp, "wb").write(new)
        changed.append(f)
print("normalized_crlf", len(changed))
for c in changed:
    print(c)
