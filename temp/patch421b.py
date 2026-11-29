# -*- coding: utf-8 -*-
import json

P = r"E:\ai_project\marvis_project\caipu\temp\drafts\part421.json"
D = json.load(open(P, encoding="utf-8"))
idx = {r["id"]: r for r in D}

FIX = {
 "spanish-pestinos": (6, "一定趁热裹蜜，凉了蜜就挂不住整片表面。"),
 "spanish-salsa-de-cebolla": (2, "蒜末要后放，早放容易炒焦带出明显苦糊味。"),
 "spanish-judias-verdes-ajillo": (2, "水分没沥干就下锅会溅油，人容易被烫伤。"),
 "american-spinach-bacon-salad": (1, "冷水下锅一同煮起，蛋黄才居中不发青圈。"),
}
for rid, (i, t) in FIX.items():
    idx[rid]["steps"][i]["tip"] = t
idx["american-spinach-bacon-salad"]["steps"][5]["tip"] = "用手从底下轻轻翻匀，别把嫩叶压塌出水。"

json.dump(D, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("ok")
