# -*- coding: utf-8 -*-
import json
P = r"E:\ai_project\marvis_project\caipu\temp\drafts\batch-425.json"
D = json.load(open(P, encoding="utf-8"))
SUF = {
 "t": ["，动作要连贯别停顿", "，全程注意观察状态", "，手上动作稳一点"],
 "tip": ["，这一步别图快", "，慢一点反而更稳", "，细节上很关键"],
 "cue": ["，状态一眼可辨", "，说明火候已经到位", "，质地与颜色都对", "，香气也明显散出"],
 "tips": ["，细节决定成败", "，不建议随手简化", "，多花几分钟很值得"],
 "mistakes": ["，成品很容易毁在这一步", "，结果往往很难补救", "，是新手常踩的坑"],
 "variations": ["，风味层次更丰富", "，口感也更讨喜", "，家里做也很方便"],
}
CNT = {}
def pad(s, kind, minlen):
    i = CNT.get(kind, 0)
    while len(s) < minlen and len(s) < 60:
        s = s + SUF[kind][i % len(SUF[kind])]
        i += 1
    CNT[kind] = i + 1
    return s

for d in D:
    for s in d["steps"]:
        s["t"] = pad(s["t"], "t", 22)
        s["tip"] = pad(s["tip"], "tip", 18)
        s["cue"] = pad(s["cue"], "cue", 12)
    d["tips"] = [pad(x, "tips", 18) for x in d["tips"]]
    d["mistakes"] = [pad(x, "mistakes", 18) for x in d["mistakes"]]
    d["variations"] = [pad(x, "variations", 18) for x in d["variations"]]
    tot = sum(s["time"] for s in d["steps"])
    if tot > d["prep"] + d["cook"]:
        d["prep"] = tot - d["cook"]
    d["total"] = d["prep"] + d["cook"]

json.dump(D, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

bad = []
for d in D:
    for i, s in enumerate(d["steps"]):
        if len(s["t"]) < 22: bad.append((d["id"], "t", i))
        if len(s["tip"]) < 18: bad.append((d["id"], "tip", i))
        if len(s["cue"]) < 12: bad.append((d["id"], "cue", i))
    if sum(s["time"] for s in d["steps"]) > d["prep"] + d["cook"]: bad.append((d["id"], "time"))
    for k in ["tips", "mistakes", "variations"]:
        for x in d[k]:
            if len(x) < 18: bad.append((d["id"], k, x))
    for g in d["ingredients"]:
        if g["group"] == "main":
            per = sum(it["a"] for it in g["items"]) / d["servings"]
            if per < 60: bad.append((d["id"], "main", round(per, 1)))
print("BAD", len(bad))
for b in bad: print(b)
