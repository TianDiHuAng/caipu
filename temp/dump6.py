import json, os
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
pairs = [
    ("zhejiang/congyou-xia.json", "steps[4].tip"),
    ("zhejiang/zhejiang-caixin-shao-doufu.json", "steps[6].text"),
    ("zhejiang/zhejiang-congyou-bamian.json", "steps[1].text"),
    ("zhejiang/zhejiang-dongsun-doufu-tang.json", "tips[3]"),
    ("zhejiang/zhejiang-dongyang-womian.json", "steps[3].text"),
    ("zhejiang/zhejiang-ganjian-daiyu.json", "steps[0].tip"),
    ("zhejiang/zhejiang-ganjian-daiyu.json", "steps[3].tip"),
    ("zhejiang/zhejiang-hongtang-fagao.json", "steps[4].tip"),
    ("zhejiang/zhejiang-hongtang-fagao.json", "steps[8].text"),
    ("zhejiang/zhejiang-hongzao-nuomifan.json", "steps[2].tip"),
    ("zhejiang/zhejiang-shaoxing-zui-xia.json", "steps[5].tip"),
    ("zhejiang/zhejiang-xianggu-chaodan.json", "steps[5].text"),
    ("zhejiang/zhejiang-xianrou-donggua-geng.json", "steps[7].text"),
    ("zhejiang/zhejiang-xiaocong-bandoufu.json", "steps[5].text"),
    ("zhejiang/zhejiang-xuecai-chaodan.json", "steps[5].tip"),
    ("zhejiang/zhejiang-yucao-geng.json", "steps[2].tip"),
    ("zhejiang/zhejiang-yucao-geng.json", "steps[9].text"),
    ("shanghai/shanghai-youmen-chunsun.json", "steps[1].tip"),
    ("chaoshan/chaoshan-caipu-zhou.json", "steps[4].tip"),
    ("chaoshan/chaoshan-caipu-zhou.json", "steps[5].tip"),
    ("chaoshan/chaoshan-caipu-zhou.json", "steps[6].tip"),
    ("chaoshan/chaoshan-caipudan.json", "steps[7].text"),
    ("chaoshan/chaoshan-doujiang-chao-jielan.json", "steps[4].tip"),
    ("chaoshan/chaoshan-doujiang-chao-jielan.json", "steps[5].tip"),
    ("chaoshan/chaoshan-doujiang-chao-jielan.json", "steps[6].tip"),
    ("chaoshan/chaoshan-fanshu-zhou.json", "steps[1].tip"),
    ("chaoshan/chaoshan-jisi-zhou.json", "steps[6].tip"),
    ("chaoshan/chaoshan-jisi-zhou.json", "steps[7].tip"),
    ("chaoshan/chaoshan-kugua-paigu-tang.json", "steps[5].tip"),
    ("chaoshan/chaoshan-nanjiang-ji.json", "tips[2]"),
    ("chaoshan/chaoshan-qincai-niurou-tang.json", "steps[3].tip"),
    ("chaoshan/chaoshan-qincai-niurou-tang.json", "steps[4].tip"),
    ("chaoshan/chaoshan-qincai-niurou-tang.json", "steps[5].tip"),
    ("chaoshan/chaoshan-xianxia-zhengdan.json", "steps[3].tip"),
    ("chaoshan/chaoshan-yupian-zhou.json", "steps[0].tip"),
    ("chaoshan/chaoshan-yupian-zhou.json", "steps[4].tip"),
    ("chaoshan/chaoshan-yupian-zhou.json", "steps[5].tip"),
    ("chaoshan/chaoshan-yupian-zhou.json", "steps[6].tip"),
    ("hongkong/hongkong-dan-tsat.json", "steps[3].tip"),
    ("hongkong/hongkong-salt-pepper-squid.json", "tips[1]"),
    ("hongkong/hongkong-xiandan-roubing-fan.json", "steps[3].tip"),
    ("taiwan/taiwan-jinsha-kugua.json", "steps[1].tip"),
    ("taiwan/taiwan-yuyuan.json", "steps[6].tip"),
]


def get(doc, path):
    head = path.split(".")[0]
    name = head.split("[")[0]
    idx = int(head.split("[")[1].rstrip("]")) if "[" in head else None
    if name == "steps":
        return doc["steps"][idx]
    return doc[name][idx]


for rel, path in pairs:
    p = os.path.join(ROOT, rel)
    d = json.load(open(p, encoding="utf-8"))
    v = get(d, path)
    if isinstance(v, dict):
        key = path.split(".")[-1]
        print(rel, "|", path, "|", len(v[key]), "|", v[key])
    else:
        print(rel, "|", path, "|", len(v), "|", v)
    print("  name:", d.get("name"), "| ing:", "、".join(i.get("name", "") for i in d.get("ingredients", [])))
