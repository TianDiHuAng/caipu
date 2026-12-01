import subprocess, json, os, glob
ROOT = r"E:\ai_project\marvis_project\caipu"
files = ["data/recipes/cn/chaoshan/chaoshan-niurou-wan.json",
         "data/recipes/cn/chaoshan/chaoshan-xianxia-zhengdan.json",
         "data/recipes/cn/chaoshan/chaoshan-yusheng.json",
         "data/recipes/cn/hongkong/hongkong-garlic-shrimp.json",
         "data/recipes/cn/hongkong/yuntun-mian.json",
         "data/recipes/cn/shanghai/congyou-banmian.json",
         "data/recipes/cn/shanghai/shanghai-jiang-ya.json",
         "data/recipes/cn/shanghai/sikai-kaofu.json",
         "data/recipes/cn/shanghai/xieke-huang.json",
         "data/recipes/cn/shanghai/yandu-xian.json"]

def git(*a):
    return subprocess.run(["git"] + list(a), cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")

for p in files:
    old = json.loads(git("show", "HEAD:" + p).stdout)
    new = json.load(open(os.path.join(ROOT, p.replace("/", os.sep)), encoding="utf-8"))
    diffs = [k for k in old if k != "time" and json.dumps(old[k], ensure_ascii=False, sort_keys=True) != json.dumps(new.get(k), ensure_ascii=False, sort_keys=True)]
    print(os.path.basename(p), "| time old:", json.dumps(old.get("time"), ensure_ascii=False), "new:", json.dumps(new.get("time"), ensure_ascii=False), "| other diffs:", diffs)
