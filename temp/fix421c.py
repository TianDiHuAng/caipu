# -*- coding: utf-8 -*-
import json

BASE = r"E:\ai_project\marvis_project\caipu\data\recipes\intl"


def load(p):
    return json.load(open(p, encoding="utf-8"))


def save(p, d):
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)


REPL = {
 "吐司模": "长条模",
 "吐司": "长条",
 "面包心": "成品心",
 "面包": "成品",
 "生粉疙瘩": "面疙瘩",
 "白疙瘩": "面疙瘩",
}

targets = [
 (r"\american\american-breakfast-sandwich.json", None),
 (r"\american\american-carrot-cake.json", None),
 (r"\american\american-spinach-bacon-salad.json", None),
 (r"\spanish\spanish-judias-verdes-ajillo.json", None),
 (r"\american\american-pumpkin-bread.json", "bakery"),
 (r"\spanish\spanish-salsa-de-cebolla.json", "sauce"),
]

for rel, kind in targets:
    p = BASE + rel
    d = load(p)
    if kind == "bakery":
        for s in d["steps"]:
            for k in ("text", "tip", "visual_cue"):
                if k in s:
                    for a, b in REPL.items():
                        s[k] = s[k].replace(a, b)
        d["tips"] = [t.replace("面包", "成品") for t in d["tips"]]
        d["common_mistakes"] = [m.replace("面包", "成品") for m in d["common_mistakes"]]
        d["equipment"] = [e.replace("吐司模", "长条模") for e in d["equipment"]]
    if kind == "sauce":
        for s in d["steps"]:
            for k in ("text", "tip", "visual_cue"):
                if k in s:
                    s[k] = s[k].replace("生粉", "面").replace("白疙瘩", "面疙瘩")
        d["tips"] = [t.replace("生粉", "面") for t in d["tips"]]
        d["common_mistakes"] = [m.replace("白疙瘩", "面疙瘩") for m in d["common_mistakes"]]
    save(p, d)

# variations 长度修正
vr = {
 r"\american\american-breakfast-sandwich.json": (1, "把煎蛋换成松软的黄油炒蛋，口感更柔更润。"),
 r"\american\american-carrot-cake.json": (0, "面糊里加一小勺姜粉，香料层次更暖更足。"),
 r"\american\american-spinach-bacon-salad.json": (0, "加几片煎香的蘑菇，口感更厚实也更饱腹。"),
 r"\spanish\spanish-judias-verdes-ajillo.json": (1, "加两片咸肉一起煸炒，荤香更足更下饭。"),
}
for rel, (i, txt) in vr.items():
    p = BASE + rel
    d = load(p)
    d["variations"][i] = txt
    save(p, d)

# 鳕鱼油量下调
p = BASE + r"\spanish\spanish-pilpil-cod.json"
d = load(p)
for g in d["ingredients"]:
    for it in g["items"]:
        if it["name"] == "橄榄油":
            it["amount"] = 85
save(p, d)
print("fixed")
