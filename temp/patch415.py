# -*- coding: utf-8 -*-
import json

p = "temp/drafts/batch-415.json"
D = json.load(open(p, encoding="utf-8"))
by = {r["id"]: r for r in D}

# (id, kind, idx, field) -> 新文本
S = {
 ("portuguese-sopa-de-legumes", "step", 2, "tip"): "先让每块都裹上油再加水，汤体才白，不会发浑。",
 ("portuguese-sopa-de-legumes", "step", 5, "tip"): "菜丝和豆角最后再放，才有嚼头也不容易发黄。",
 ("portuguese-sopa-de-grao", "step", 2, "tip"): "洋葱一定要炒透汤才够甜，这一步别想着省时间。",
 ("portuguese-sopa-de-grao", "step", 4, "tip"): "煮豆水本身带胶质，是这锅汤天然的浓稠剂。",
 ("portuguese-sopa-de-grao", "step", 4, "cue"): "汤体渐渐变稠，豆香明显散出",
 ("portuguese-sopa-de-abobora", "step", 0, "tip"): "块切得厚一点，煮完之后甜味才留得住不流失。",
 ("portuguese-sopa-de-abobora", "step", 1, "tip"): "洋葱彻底炒甜，是南瓜汤不寡淡的关键一步。",
 ("portuguese-sopa-de-abobora", "step", 2, "cue"): "块面油亮发亮，边缘已经变软",
 ("portuguese-sopa-de-abobora", "step", 6, "tip"): "生油一定要最后淋，香气才不会被热气煮散。",
 ("portuguese-sopa-de-abobora", "mistake", 0): "南瓜切成小块猛火煮，甜味全跑进水里，汤变淡。",
 ("portuguese-sopa-de-abobora", "mistake", 2): "打两下就停手，汤里到处是没打碎的纤维疙瘩。",
 ("portuguese-omelete-queijo", "step", 1, "cue"): "蛋液匀滑细腻，颜色完全一致",
 ("portuguese-omelete-queijo", "step", 3, "tip"): "黄油掺上橄榄油，香气足又不容易烧焦发苦。",
 ("portuguese-omelete-queijo", "step", 5, "cue"): "蛋皮对折整齐，边缘贴合成型",
 ("portuguese-ovos-mexidos-tomate", "step", 1, "tip"): "蛋液打到均匀无蛋筋，炒出来才细嫩不结块。",
 ("portuguese-ovos-mexidos-tomate", "step", 2, "tip"): "洋葱炒透再下番茄，整锅的底味才有甜度支撑。",
 ("portuguese-ovos-mexidos-tomate", "step", 3, "tip"): "白糖只放一点点，用来压住番茄的尖酸味。",
 ("portuguese-ovos-mexidos-tomate", "step", 5, "tip"): "用锅铲推着炒，比来回翻炒更容易炒出大块嫩蛋。",
 ("portuguese-eggs-spinach", "step", 0, "cue"): "叶片干爽不带水，切成段长度一致",
 ("portuguese-eggs-spinach", "step", 1, "cue"): "蛋液匀滑顺口，看不到蛋筋",
 ("portuguese-eggs-spinach", "step", 2, "tip"): "蒜片千万别炒到发黄，一变黄整盘就会带苦味。",
 ("portuguese-eggs-spinach", "step", 4, "tip"): "锅底的水不倒掉，蛋液会被稀释成一锅绿汤。",
 ("portuguese-eggs-spinach", "step", 6, "t"): "加剩下的盐和黑胡椒，翻两下立刻离火装盘上桌。",
 ("portuguese-eggs-spinach", "step", 6, "tip"): "离火后余温还在继续凝固，千万别炒到发干发柴。",
 ("portuguese-eggs-spinach", "variation", 0): "最后加一勺酸奶油拌开，口感更圆润也不那么干。",
 ("portuguese-potato-egg-hash", "step", 2, "tip"): "表面干爽了再下锅，才煎得金黄也不会溅油。",
 ("portuguese-potato-egg-hash", "step", 3, "tip"): "别急着频繁翻动，定型之后再翻才煎得出脆壳。",
 ("portuguese-potato-egg-hash", "step", 4, "tip"): "直接用煎土豆的油炒洋葱，味道融合得更好。",
 ("portuguese-potato-egg-hash", "step", 5, "tip"): "红椒粉最后撒，颜色才鲜亮，也不会炒黑发苦。",
 ("portuguese-potato-egg-hash", "mistake", 1): "煮到全熟再下锅煎，一翻就散成一摊土豆泥。",
 ("portuguese-potato-egg-hash", "mistake", 3): "蛋液用大火炒到全干，口感又老又柴，毫无嫩感。",
 ("portuguese-couve-refogada", "step", 1, "tip"): "蒜片要用小火慢慢逼香，火一大立刻焦苦。",
 ("portuguese-couve-refogada", "step", 3, "tip"): "只加少量水再盖锅盖，靠蒸汽把菜丝慢慢焖软。",
 ("portuguese-couve-refogada", "step", 4, "tip"): "最后把水汽收干，菜丝才油亮不发水不发稀。",
 ("portuguese-couve-refogada", "step", 5, "tip"): "生油最后再淋，蒜香和油香会明显更清楚。",
 ("portuguese-couve-refogada", "tip", 1): "蒜片一定要用小火逼香，火一大马上就变苦。",
 ("portuguese-couve-refogada", "mistake", 1): "蒜片用大火炒到焦黄，整锅菜都带着一股苦味。",
}

for k, v in S.items():
    r = by[k[0]]
    kind = k[1]
    if kind == "step":
        r["steps"][k[2]][k[3]] = v
    elif kind == "tip":
        r["tips"][k[2]] = v
    elif kind == "mistake":
        r["mistakes"][k[2]] = v
    elif kind == "variation":
        r["variations"][k[2]] = v

# 时长校准
FIX = {
 "portuguese-sopa-de-legumes": (14, 44),
 "portuguese-sopa-de-grao": (18, 70),
 "portuguese-sopa-de-abobora": (14, 46),
 "portuguese-omelete-queijo": (10, 16),
 "portuguese-ovos-mexidos-tomate": (10, 19),
 "portuguese-eggs-spinach": (9, 16),
 "portuguese-potato-egg-hash": (12, 27),
 "portuguese-couve-refogada": (16, 24),
}
for rid, (prep, cook) in FIX.items():
    by[rid]["prep"] = prep
    by[rid]["cook"] = cook

json.dump(D, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

bad = 0
for r in D:
    for i, s in enumerate(r["steps"]):
        for k, mk in (("t", 21), ("tip", 17), ("cue", 10)):
            if len(s[k]) < mk:
                bad += 1
                print("SHORT", r["id"], i, k, len(s[k]), s[k])
    for f, mk in (("tips", 17), ("mistakes", 17), ("variations", 17)):
        for t in r[f]:
            if len(t) < mk:
                bad += 1
                print("SHORT", r["id"], f, len(t), t)
    st = sum(s["time"] for s in r["steps"])
    if st > r["prep"] + r["cook"]:
        print("TIME", r["id"], st, r["prep"] + r["cook"])
print("bad", bad)
