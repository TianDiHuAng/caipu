import json, os, re, sys

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
items = [
("fujian/fujian-suan-tian-luo-bo.json","steps[2].text"),
("fujian/fujian-zha-wu-xiang.json","common_mistakes[1]"),
("fujian/fujian-zha-wu-xiang.json","variations[0]"),
("jiangsu/jiangsu-baoyu-hongshao.json","variations[1]"),
("jiangsu/jiangsu-meigui-gao.json","steps[6].text"),
("jiangsu/jiangsu-songhua-dangao.json","steps[5].text"),
("jiangsu/jiangsu-tangchao-luosi.json","variations[0]"),
("jiangsu/jiangsu-xiaohun-tun.json","steps[3].text"),
("jiangsu/jiangsu-xiaohun-tun.json","steps[4].text"),
("jiangsu/jiangsu-xiaohun-tun.json","steps[5].text"),
("jiangsu/jiangsu-xiaohun-tun.json","steps[6].text"),
("jiangsu/jiangsu-xiaohun-tun.json","variations[1]"),
("jiangsu/jiangsu-yexiang-qiezi.json","steps[3].text"),
("jiangsu/jiangsu-yexiang-qiezi.json","steps[7].text"),
("beijing/beijing-chaogeda.json","steps[1].text"),
("beijing/beijing-chaogeda.json","steps[4].text"),
("beijing/beijing-cu-liu-baicai.json","steps[4].text"),
("beijing/beijing-cu-liu-baicai.json","common_mistakes[3]"),
("beijing/beijing-cu-liu-baicai.json","variations[0]"),
("beijing/beijing-cu-liu-baicai.json","variations[2]"),
("beijing/beijing-hongdou-gao.json","variations[1]"),
("beijing/beijing-hongshao-donggua.json","common_mistakes[3]"),
("beijing/beijing-hongshao-donggua.json","variations[1]"),
("beijing/beijing-naiyou-zhagao.json","common_mistakes[3]"),
("beijing/beijing-sanbuzhan.json","steps[4].text"),
("beijing/beijing-sanbuzhan.json","steps[7].text"),
("beijing/beijing-sanbuzhan.json","common_mistakes[0]"),
("beijing/beijing-zhima-liangmian.json","tips[3]"),
("beijing/beijing-zhima-shaobing.json","steps[1].text"),
("beijing/beijing-zhima-shaobing.json","steps[3].text"),
("beijing/beijing-zhima-shaobing.json","steps[7].text"),
("beijing/beijing-zhima-shaobing.json","common_mistakes[2]"),
]

def get(doc, path):
    m = re.match(r"^(\w+)\[(\d+)\]\.(\w+)$", path)
    if m:
        return doc[m.group(1)][int(m.group(2))][m.group(3)]
    m = re.match(r"^(\w+)\[(\d+)\]$", path)
    if m:
        return doc[m.group(1)][int(m.group(2))]
    return doc[path]

for f, p in items:
    doc = json.load(open(os.path.join(ROOT, f.replace("/", os.sep)), encoding="utf-8"))
    t = get(doc, p)
    print("%s|%s|%d|%s" % (f, p, len(t), t))
