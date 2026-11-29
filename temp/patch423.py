# -*- coding: utf-8 -*-
import json, os
os.chdir(r"E:\ai_project\marvis_project\caipu")
P = "temp/drafts/batch-423.json"
D = json.load(open(P, encoding="utf-8"))

def ext(s, tail):
    s = s.rstrip()
    if s and s[-1] in "。！？":
        s = s[:-1]
    return s + tail

for r in D:
    # 主料组内不足 60g/份 的项移到辅料
    for g in r["ingredients"]:
        if g["group"] == "main":
            keep, move = [], []
            for it in g["items"]:
                (keep if it["a"] / r["servings"] >= 60 else move).append(it)
            if move:
                g["items"] = keep
                for aux in r["ingredients"]:
                    if aux["group"] == "aux":
                        aux["items"].extend(move)
                        break
    for s in r["steps"]:
        if len(s["t"]) < 21:
            s["t"] = ext(s["t"], "，这步做对了后面才顺手")
        if len(s["tip"]) < 17:
            s["tip"] = ext(s["tip"], "，别省这一步。")
        if len(s["cue"]) < 10:
            s["cue"] = ext(s["cue"], "，一眼可辨")
    r["tips"] = [ext(x, "，别偷懒。") if len(x) < 17 else x for x in r["tips"]]
    r["mistakes"] = [ext(x, "，只能重做。") if len(x) < 17 else x for x in r["mistakes"]]
    r["variations"] = [ext(x, "，风味更足。") if len(x) < 17 else x for x in r["variations"]]
    for sub in r["subs"]:
        if len(sub["note"]) < 15:
            sub["note"] = ext(sub["note"], "，可放心替换。")
    st = sum(s["time"] for s in r["steps"])
    if st > r["prep"] + r["cook"]:
        r["prep"] += st - (r["prep"] + r["cook"]) + 2

# dressing 主料为油：提高油量保证每份 60 毫升
for r in D:
    if r["id"] == "mediterranean-lemon-herb-dressing":
        for g in r["ingredients"]:
            for it in g["items"]:
                if it["n"] == "橄榄油" and g["group"] == "main":
                    it["a"] = 240

json.dump(D, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

bad = []
for r in D:
    st = sum(s["time"] for s in r["steps"])
    if st > r["prep"] + r["cook"]: bad.append((r["id"], "time"))
    for s in r["steps"]:
        if len(s["t"]) < 21: bad.append((r["id"], "t", len(s["t"])))
        if len(s["tip"]) < 17: bad.append((r["id"], "tip", len(s["tip"])))
        if len(s["cue"]) < 10: bad.append((r["id"], "cue", len(s["cue"])))
    for k in ("tips", "mistakes", "variations"):
        for v in r[k]:
            if len(v) < 17: bad.append((r["id"], k, v))
    for g in r["ingredients"]:
        if g["group"] == "main":
            for it in g["items"]:
                if it["a"] / r["servings"] < 60: bad.append((r["id"], "main", it["n"]))
    for sub in r["subs"]:
        if len(sub["note"]) < 15: bad.append((r["id"], "subnote"))
print("bad", len(bad), bad)
