# -*- coding: utf-8 -*-
import json

P = r"E:\ai_project\marvis_project\caipu\temp\drafts\part421.json"
D = json.load(open(P, encoding="utf-8"))
idx = {r["id"]: r for r in D}

STEP = {
 "spanish-pilpil-cod": {2: ("tip", "蒜片留到最后再回锅，久煮就散成糊了。"),
                        3: ("tip", "全程小火慢煎，鱼肉缓慢定型才不散不柴。")},
 "spanish-pestinos": {1: ("cue", "蜂蜜顺滑流动，表面没有明显气泡"),
                      3: ("tip", "粉料先拌匀再下油，成品香料分布才均匀。"),
                      4: ("tip", "面团偏硬才好擀开，太软下锅会吸油发腻。"),
                      5: ("tip", "静置够了擀开才不缩边，厚薄也均匀。"),
                      6: ("tip", "切得大小一致，下锅受热才同步熟透。")},
 "spanish-salsa-de-cebolla": {0: ("tip", "切得越细越容易炒成甜软的酱体，口感也更顺。"),
                              2: ("tip", "蒜末要后放，早放容易炒焦带出糊味。"),
                              3: ("tip", "面粉要炒匀匀，不然酱汁会有生粉疙瘩。"),
                              4: ("tip", "酒先单独炒掉，酱汁才不冲不酸更顺口。"),
                              5: ("tip", "高汤分次加，酱体才顺滑不结块不起坨。")},
 "spanish-judias-verdes-ajillo": {0: ("tip", "老筋一定撕干净，不撕嚼起来满口是渣。"),
                                  2: ("tip", "水没沥干下锅会溅油，人容易被烫到。"),
                                  3: ("tip", "蒜片小火煸到浅金黄，香味才浓而不发苦。"),
                                  4: ("tip", "火要大动作要快，豆段才脆不出水塌软。"),
                                  5: ("tip", "欧芹最后放，久炒会变黄失掉清新香气。")},
 "american-carrot-cake": {1: ("tip", "一定要用细孔刨丝，粗丝烤完会有硬芯。"),
                          3: ("tip", "油要细线慢倒，倒快了糊体就会油水分离。")},
 "american-spinach-bacon-salad": {0: ("cue", "叶片干爽挺立，摸上去没有水汽"),
                                 1: ("tip", "冷水下锅煮起，蛋黄才居中不发青圈。"),
                                 2: ("tip", "冷锅下培根慢煎，油逼得干净也煎得更脆。"),
                                 5: ("tip", "用手从底下翻匀，别把嫩叶压塌出水。")},
 "american-pumpkin-bread": {0: ("tip", "蒸到筷子一插就透，压泥才够细腻顺滑。"),
                            0.1: ("cue", "南瓜块软塌，筷子一压即烂"),
                            1: ("tip", "水分多了面糊变稀，成面包心会发黏发沉。"),
                            2: ("tip", "铺纸留出两边提手，脱模一拉就能完整出来。"),
                            3: ("tip", "这一步不用打发，把糖打化就行别过度搅拌。"),
                            3.1: ("cue", "蛋糊浅褐顺滑，碗底没有糖粒"),
                            6: ("tip", "表面抹平烤出来顶才整齐，不会裂出山脊。"),
                            7: ("cue", "表面深橙褐，裂纹细密均匀"),
                            8: ("tip", "彻底凉透再切，热切会拉断面筋发黏糊刀。")},
 "american-breakfast-sandwich": {0: ("tip", "先剖开再下锅煎，切面接触锅才够焦香。"),
                                 3: ("tip", "蛋白定住以后才撒盐，蛋黄才不容易破。"),
                                 4: ("tip", "戳个小孔让热气散出来，奶酪才不会鼓包。"),
                                 5: ("cue", "层次分明，配料不往外溢出")},
}

LIST = {
 "spanish-salsa-de-cebolla": {"tips1": "蒜末后放，早放容易炒焦带出苦味。",
                              "mistakes3": "月桂叶留在锅里，酱汁发苦还带涩味。"},
 "spanish-judias-verdes-ajillo": {"tips2": "蒜片小火煸到浅金黄，香而不焦不苦。"},
 "american-breakfast-sandwich": {"mistakes2": "生菜铺在最上面，一压就全滑出去了。"},
}

for rid, m in STEP.items():
    r = idx[rid]
    for k, (field, txt) in m.items():
        if isinstance(k, float):
            i = int(k)
            if field == "cue":
                r["steps"][i]["cue"] = txt
            continue
        r["steps"][k][field] = txt

for rid, m in LIST.items():
    r = idx[rid]
    for key, txt in m.items():
        if key.startswith("tips"):
            r["tips"][int(key[4:])] = txt
        else:
            r["mistakes"][int(key[8:])] = txt

# 时长修正
for r in D:
    tot = sum(s["time"] for s in r["steps"])
    if tot > r["prep"] + r["cook"]:
        over = tot - (r["prep"] + r["cook"])
        r["prep"] += over + 3
        print("fix time", r["id"], tot, r["prep"], r["cook"])

json.dump(D, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("patched")
