import json, os, subprocess

cwd = r"E:\ai_project\marvis_project\caipu"
files = [ln.split("\t")[2].strip() for ln in open(os.path.join(cwd, "temp", "ns3.txt"), encoding="utf-8", errors="ignore") if len(ln.split("\t")) >= 3]
FROZEN = ["id", "ingredients", "time", "heat", "flavor", "category", "schema_version", "content_version", "cuisine", "name", "difficulty"]
bad = []
for f in files:
    head = json.loads(subprocess.run(["git", "show", "HEAD:" + f], cwd=cwd, capture_output=True).stdout.decode("utf-8"))
    cur = json.load(open(os.path.join(cwd, f.replace("/", os.sep)), encoding="utf-8"))
    for k in FROZEN:
        if json.dumps(head.get(k), ensure_ascii=False, sort_keys=True) != json.dumps(cur.get(k), ensure_ascii=False, sort_keys=True):
            bad.append((f, k))
print("frozen_field_violations", len(bad))
for b in bad[:20]:
    print(b)

# 同时确认 steps 数量未变
stepbad = [(f,) for f in files if len(json.loads(subprocess.run(["git","show","HEAD:"+f],cwd=cwd,capture_output=True).stdout.decode("utf-8")).get("steps",[])) != len(json.load(open(os.path.join(cwd,f.replace("/",os.sep)),encoding="utf-8")).get("steps",[]))]
print("step_count_changed", len(stepbad))
