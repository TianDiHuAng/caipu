# -*- coding: utf-8 -*-
import json, os
os.chdir(r"E:\ai_project\marvis_project\caipu")

A = json.load(open("temp/drafts/part417a.json", encoding="utf-8"))
B = json.load(open("temp/drafts/part417b.json", encoding="utf-8"))
M = {d["id"]: d for d in A + B}

# claypot
d = M["singaporean-claypot-chicken-rice"]
d["steps"][2]["tip"] = "砂锅要慢慢升温，骤热容易炸裂，先用小火烘两分钟。"
d["prep"], d["cook"] = 20, 34

# pineapple
d = M["singaporean-pineapple-fried-rice"]
d["steps"][2]["cue"] = "虾仁表面干爽，摸起来微微黏手"
d["steps"][6]["tip"] = "菠萝要最后下，久炒会出水把饭泡软。"
d["steps"][7]["tip"] = "鱼露本身很咸，补盐之前一定要先尝一口。"

# salted fish
d = M["singaporean-salted-fish-fried-rice"]
d["steps"][1]["cue"] = "米粒松散分开，盘底没有积水"
d["steps"][4]["cue"] = "米粒在锅内跳动，颗颗分开"
d["mistakes"][0] = "大火猛煸咸鱼丁，三十秒就焦黑发苦。"
d["mistakes"][3] = "豆芽一开始就下锅，最后软塌塌还出水。"

# prawn rice
d = M["singaporean-garlic-prawn-rice"]
d["steps"][1]["cue"] = "虾仁表面干爽，摸起来微微黏手"
d["steps"][3]["tip"] = "米粒炒到边缘半透明，焖出来才不会夹生。"
d["prep"], d["cook"] = 18, 30

# teh tarik
d = M["singaporean-teh-tarik"]
d["steps"][3]["cue"] = "杯口覆着一层绵密的茶沫"
d["prep"], d["cook"] = 6, 8

# lemon tea
d = M["singaporean-lemon-tea"]
d["steps"][0]["cue"] = "茶汤红亮透彻，香气清扬"
d["steps"][1]["cue"] = "茶汤清亮见底，没有颗粒感"
d["prep"], d["cook"] = 7, 11
d["variations"][0] = "加两片薄荷叶同泡，尾韵更清凉解腻。"
d["variations"][2] = "加一小勺柠檬皮屑，香气更立体清爽。"

# lime juice
d = M["singaporean-lime-juice"]
d["prep"], d["cook"] = 10, 9
d["mistakes"][3] = "青柠汁挤完不滤，喝起来满口都是碎渣。"
d["variations"][2] = "加一勺话梅水，酸甜里多出一层咸香。"

json.dump(A, open("temp/drafts/part417a.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
json.dump(B, open("temp/drafts/part417b.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("patched", len(A), len(B))
