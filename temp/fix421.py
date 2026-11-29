# -*- coding: utf-8 -*-
import json, io

BASE = r"E:\ai_project\marvis_project\caipu\data\recipes\intl"


def load(p):
    return json.load(open(p, encoding="utf-8"))


def save(p, d):
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)


# 1. 早餐三明治 variations[1]
p = BASE + r"\american\american-breakfast-sandwich.json"
d = load(p)
d["variations"][1] = "把煎蛋换成松软的黄油炒蛋，口感更柔更润。"
save(p, d)

# 2. 胡萝卜蛋糕 variations[0]
p = BASE + r"\american\american-carrot-cake.json"
d = load(p)
d["variations"][0] = "面糊里加一小勺姜粉，香料层次更暖更足。"
save(p, d)

# 3. 菠菜培根沙拉 variations[0]
p = BASE + r"\american\american-spinach-bacon-salad.json"
d = load(p)
d["variations"][0] = "加几片煎香的蘑菇，口感更厚实也更饱腹。"
save(p, d)

# 4. 蒜香四季豆 variations[1]
p = BASE + r"\spanish\spanish-judias-verdes-ajillo.json"
d = load(p)
d["variations"][1] = "加两片咸肉一起煸炒，荤香更足更下饭。"
save(p, d)

# 5. 南瓜面包：避免「面包」「吐司」裸词
p = BASE + r"\american\american-pumpkin-bread.json"
d = load(p)
d["steps"][1]["tip"] = "水分多了面糊变稀，烤出的成品心会发黏发沉。"
d["steps"][2]["t"] = d["steps"][2]["t"].replace("吐司模", "长条模")
d["steps"][2]["tip"] = d["steps"][2]["tip"].replace("吐司模", "长条模")
d["steps"][6]["t"] = d["steps"][6]["t"].replace("吐司模", "长条模")
d["steps"][8]["t"] = d["steps"][8]["t"].replace("面包", "切片")
for s in d["steps"]:
    s["t"] = s["t"].replace("吐司", "长条")
    s["tip"] = s["tip"].replace("吐司", "长条")
d["tips"] = [t.replace("面包", "成品") for t in d["tips"]]
d["mistakes"] = [m.replace("面包", "成品") for m in d["mistakes"]]
save(p, d)

# 6. 鳕鱼油量
p = BASE + r"\spanish\spanish-pilpil-cod.json"
d = load(p)
for g in d["ingredients"]:
    for it in g["items"]:
        if it["name"] == "橄榄油":
            it["amount"] = 85
save(p, d)

# 7. 洋葱酱：避免「生粉」误匹配
p = BASE + r"\spanish\spanish-salsa-de-cebolla.json"
d = load(p)
for s in d["steps"]:
    s["text"] = s["text"].replace("生粉疙瘩", "面疙瘩")
    s["tip"] = s["tip"].replace("生粉疙瘩", "面疙瘩")
d["tips"] = [t.replace("生粉疙瘩", "面疙瘩") for t in d["tips"]]
d["mistakes"] = [m.replace("白疙瘩", "面疙瘩") for m in d["mistakes"]]
save(p, d)
print("fixed 7")
