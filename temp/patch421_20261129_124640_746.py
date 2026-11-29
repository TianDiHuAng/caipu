# -*- coding: utf-8 -*-
import json

P = r"E:\ai_project\marvis_project\caipu\temp\drafts\part421.json"
D = json.load(open(P, encoding="utf-8"))
idx = {r["id"]: r for r in D}

TIP = {
 "spanish-pilpil-cod": {2: "蒜片留着最后回锅，久煮就会散成糊状。",
                        3: "全程小火慢煎，鱼肉缓慢定型才不散不柴。"},
 "spanish-pestinos": {3: "静置够了擀开才不缩边，厚薄也更均匀。",
                      4: "切得大小一致，下锅受热才同步熟透起发。",
                      5: "油温别高，温油慢炸才酥透且不上焦壳。",
                      6: "一定趁热裹蜜，凉了蜜就挂不住整片。"},
 "spanish-salsa-de-cebolla": {0: "切得越细越容易炒成甜软的酱体，口感也顺。",
                              2: "蒜末后放，早放容易炒焦带出苦糊味。",
                              3: "面粉要炒均匀，不然酱汁里会有生粉疙瘩。",
                              4: "酒先单独炒掉，酱汁才不冲不酸更顺口。",
                              5: "高汤分次加入，酱体才顺滑不结块不起坨。"},
 "spanish-judias-verdes-ajillo": {0: "老筋一定撕干净，不撕嚼起来满口是渣。",
                                  2: "水没沥干下锅会溅油，人容易被烫伤。",
                                  3: "蒜片小火煸到浅金黄，香味才浓而不焦苦。",
                                  4: "火要大动作要快，豆段才脆不出水塌软。",
                                  5: "欧芹最后放，久炒会变黄失掉清新香气。"},
 "american-carrot-cake": {1: "一定要用细孔刨丝，粗丝烤完会有硬芯。",
                          3: "油要细线慢倒，倒快了糊体就油水分离。"},
 "american-spinach-bacon-salad": {1: "冷水下锅煮起，蛋黄才居中不发青圈。",
                                  2: "冷锅下培根慢煎，油逼得干净也更焦脆。",
                                  5: "用手从底下翻匀，别把嫩叶压塌出水。"},
 "american-pumpkin-bread": {0: "蒸到筷子一插就透，压泥才够细腻顺滑。",
                            1: "水多了面糊变稀，成面包心会发黏发沉。",
                            2: "铺纸留出两边提手，脱模一拉就完整出来。",
                            3: "这一步不用打发，把糖打化就行别过度搅拌。",
                            6: "表面抹平烤出来顶才整齐，不会裂成山脊。",
                            8: "彻底凉透再切，热切会拉断面筋发黏粘刀。"},
 "american-breakfast-sandwich": {0: "先剖开再下锅煎，切面接触锅才够焦香。",
                                 3: "蛋白定住以后才撒盐，蛋黄才不容易破。",
                                 5: "生菜垫底隔一层，面包才不会被汁泡软。"},
}

CUE = {
 "spanish-pestinos": {1: "粉料颜色一致，看不到结块"},
 "american-spinach-bacon-salad": {0: "叶片干爽挺立，没有泥沙"},
 "american-pumpkin-bread": {0: "南瓜块软塌，筷子一压即烂",
                            3: "蛋糊浅褐顺滑，碗底没有糖粒",
                            7: "表面深橙褐，裂纹细密均匀"},
 "american-breakfast-sandwich": {5: "层次分明，配料不往外溢出"},
}

LIST = {
 "spanish-salsa-de-cebolla": {"tips": {1: "蒜末后放，早放容易炒焦带出苦味。"},
                              "mistakes": {3: "月桂叶留在锅里，酱汁发苦还带涩味。"}},
 "spanish-judias-verdes-ajillo": {"tips": {2: "蒜片小火煸到浅金黄，香而不焦苦。"}},
 "american-breakfast-sandwich": {"mistakes": {2: "生菜铺在最上面，一压就全滑出去。"}},
}

for rid, m in TIP.items():
    for i, t in m.items():
        idx[rid]["steps"][i]["tip"] = t
for rid, m in CUE.items():
    for i, t in m.items():
        idx[rid]["steps"][i]["cue"] = t
for rid, m in LIST.items():
    for k, sub in m.items():
        for i, t in sub.items():
            idx[rid][k][i] = t

for r in D:
    tot = sum(s["time"] for s in r["steps"])
    if tot > r["prep"] + r["cook"]:
        r["prep"] += tot - (r["prep"] + r["cook"]) + 1
        print("time fixed", r["id"], "sum", tot, "prep", r["prep"], "cook", r["cook"])

json.dump(D, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("patched", len(D))
