# -*- coding: utf-8 -*-
import json
ing = json.load(open(r"E:\ai_project\marvis_project\caipu\data\ingredients.json", encoding="utf-8"))["items"]
keys = ["奶酪", "干酪", "芝士", "白兰地", "雪莉", "葡萄酒"]
for i in ing:
    if any(k in i["zh"] for k in keys):
        print(i["id"], i["zh"], i.get("aliases"))
