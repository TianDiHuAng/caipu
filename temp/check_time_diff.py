import json, os, subprocess

cwd = r"E:\ai_project\marvis_project\caipu"
files = ["data/recipes/cn/beijing/wandou-huang.json",
"data/recipes/cn/fujian/xianggu-rougeng.json",
"data/recipes/cn/jiangsu/guihua-tangou.json",
"data/recipes/cn/jiangsu/guotie.json",
"data/recipes/cn/jiangsu/jiangsu-liangban-wosun.json",
"data/recipes/cn/jiangsu/shengjian-bao.json",
"data/recipes/cn/jiangsu/xiehuang-tangbao.json",
"data/recipes/cn/jiangsu/yaxue-fensi-tang.json"]
for f in files:
    head = json.loads(subprocess.run(["git", "show", "HEAD:" + f], cwd=cwd, capture_output=True).stdout.decode("utf-8"))
    cur = json.load(open(os.path.join(cwd, f.replace("/", os.sep)), encoding="utf-8"))
    hs = [s.get("duration_min") for s in head.get("steps", [])]
    cs = [s.get("duration_min") for s in cur.get("steps", [])]
    print(os.path.basename(f))
    print("  head time", head.get("time"), "cur time", cur.get("time"))
    print("  steps diff", [(i, a, b) for i, (a, b) in enumerate(zip(hs, cs)) if a != b])
