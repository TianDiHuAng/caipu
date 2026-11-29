# -*- coding: utf-8 -*-
import json, io, os
root = r"E:\ai_project\marvis_project\caipu"
ing = json.load(io.open(os.path.join(root, "data", "ingredients.json"), encoding="utf-8"))["items"]
zh = {}
for it in ing:
    zh[it["zh"]] = it["id"]
    for a in it.get("aliases", []):
        zh.setdefault(a, it["id"])
print("total", len(ing))
words = ["豆腐", "胡萝卜", "洋葱", "土豆", "莳萝", "酸奶油", "奶油", "培根", "切达奶酪", "番茄", "孜然", "红椒粉",
         "橄榄油", "柠檬", "欧芹", "黑橄榄", "蜂蜜", "芥末", "黑麦面包", "黑麦", "白豆", "蒜", "大蒜", "橄榄",
         "酸奶", "鸡蛋", "白糖", "盐", "黑胡椒", "清水", "植物油", "面粉", "黄瓜", "彩椒", "茄子", "西葫芦",
         "蘑菇", "卷心菜", "香芹", "月桂叶", "白葡萄酒", "黄油", "牛奶", "羊肉", "牛肉", "猪肉", "鸡肉", "鱼",
         "香肠", "玉米饼", "香菜", "青椒", "红腰豆", "番茄酱", "辣椒", "芝麻", "酱油", "姜", "青柠"]
for w in words:
    print(w, "->", zh.get(w, "MISSING"))
