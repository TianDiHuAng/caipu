import json, os, subprocess

cwd = r"E:\ai_project\marvis_project\caipu"
out = subprocess.run(["git", "status", "--porcelain"], cwd=cwd, capture_output=True).stdout.decode("utf-8", errors="ignore")
files = [ln[3:].strip() for ln in out.splitlines() if ln.strip().endswith(".json")]
mine = set(ln.split("\t")[2].strip() for ln in open(os.path.join(cwd, "temp", "ns3.txt"), encoding="utf-8", errors="ignore") if len(ln.split("\t")) >= 3)

time_diff_all = []
for f in files:
    try:
        head = json.loads(subprocess.run(["git", "show", "HEAD:" + f], cwd=cwd, capture_output=True).stdout.decode("utf-8"))
        cur = json.load(open(os.path.join(cwd, f.replace("/", os.sep)), encoding="utf-8"))
    except Exception:
        continue
    if json.dumps(head.get("time"), sort_keys=True) != json.dumps(cur.get("time"), sort_keys=True):
        time_diff_all.append(f)

print("repo_modified_json", len(files), "my_files", len(mine))
print("time_diff_total", len(time_diff_all), "in_my_files", sum(1 for f in time_diff_all if f in mine), "outside_my_files", sum(1 for f in time_diff_all if f not in mine))
for f in time_diff_all:
    if f not in mine:
        print("  outside:", f)
