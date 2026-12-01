import subprocess, json, os, collections
ROOT = r"E:\ai_project\marvis_project\caipu"
five = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
FROZEN = ["id", "ingredients", "time", "heat", "flavor", "category"]

def git(*a):
    return subprocess.run(["git"] + list(a), cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")

st = git("status", "--porcelain").stdout.splitlines()
targets = []
for l in st:
    p = l[3:].strip()
    parts = p.split("/")
    if len(parts) >= 5 and parts[2] == "cn" and parts[3] in five:
        targets.append(p)

bad = []
changed_fields = collections.Counter()
for p in targets:
    old = git("show", "HEAD:" + p).stdout
    if not old:
        bad.append((p, "no HEAD version"))
        continue
    try:
        o = json.loads(old)
    except Exception as e:
        bad.append((p, "old parse " + str(e)))
        continue
    n = json.load(open(os.path.join(ROOT, p.replace("/", os.sep)), encoding="utf-8"))
    for k in FROZEN:
        if json.dumps(o.get(k), ensure_ascii=False, sort_keys=True) != json.dumps(n.get(k), ensure_ascii=False, sort_keys=True):
            bad.append((p, "frozen field changed: " + k))
    for k in set(list(o.keys()) + list(n.keys())):
        if k in FROZEN:
            continue
        if json.dumps(o.get(k), ensure_ascii=False, sort_keys=True) != json.dumps(n.get(k), ensure_ascii=False, sort_keys=True):
            changed_fields[k] += 1

print("changed files in five dirs:", len(targets))
print("frozen violations:", len(bad))
for b in bad[:30]:
    print("  ", b)
print("changed field distribution:", dict(changed_fields))
