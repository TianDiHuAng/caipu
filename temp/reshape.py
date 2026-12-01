import json, os, subprocess

cwd = r"E:\ai_project\marvis_project\caipu"
targets = """data/recipes/cn/beijing/beijing-hongshao-huangyu.json
data/recipes/cn/fujian/fujian-baizhan-hetian-ji.json
data/recipes/cn/fujian/fujian-binlangyu-kourou.json
data/recipes/cn/fujian/fujian-caipu-jiandan.json
data/recipes/cn/fujian/fujian-chao-shuangdong.json
data/recipes/cn/fujian/fujian-douchi-kugua.json
data/recipes/cn/fujian/fujian-furu-kongxincai.json
data/recipes/cn/fujian/fujian-nanjian-gan.json
data/recipes/cn/fujian/fujian-niang-doufu.json
data/recipes/cn/fujian/fujian-qingchao-jielan.json
data/recipes/cn/fujian/fujian-roumo-zhengdan.json
data/recipes/cn/fujian/fujian-sanse-zhengdan.json
data/recipes/cn/fujian/fujian-shacha-chao-niurou.json
data/recipes/cn/fujian/fujian-shacha-doufu.json
data/recipes/cn/fujian/fujian-shaguo-doufu-bao.json
data/recipes/cn/fujian/fujian-tangcu-hebaodan.json
data/recipes/cn/fujian/fujian-wuxiang-ludan.json
data/recipes/cn/fujian/fujian-xiang-jian-doufu.json
data/recipes/cn/fujian/fujian-yanjiu-ji.json
data/recipes/cn/fujian/fujian-younmen-jiaobai.json
data/recipes/cn/fujian/fujian-zaoxiang-chunsun.json
data/recipes/cn/fujian/fujian-zaoxiang-doufu.json
data/recipes/cn/fujian/fujian-zhaza.json
data/recipes/cn/fujian/fuzhou-yuwan.json
data/recipes/cn/jiangsu/jiangsu-jiangzhi-ou.json
data/recipes/cn/jiangsu/jiangsu-liangban-oupian.json""".strip().splitlines()

fixed = []
for f in targets:
    p = os.path.join(cwd, f.replace("/", os.sep))
    head = subprocess.run(["git", "show", "HEAD:" + f], cwd=cwd, capture_output=True).stdout
    crlf = b"\r\n" in head
    trailing_nl = head.endswith(b"\n")
    data = json.load(open(p, encoding="utf-8"))
    text = json.dumps(data, ensure_ascii=False, indent=2)
    if trailing_nl:
        text += "\n"
    if crlf:
        text = text.replace("\n", "\r\n")
    open(p, "wb").write(text.encode("utf-8"))
    fixed.append(f)
print("reshaped", len(fixed))
