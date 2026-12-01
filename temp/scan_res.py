import json, os, re
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
dirs = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
KW = ["看准状态", "别着急", "动作轻一点", "动作要轻", "经验就是", "值得留意", "效果更稳", "很关键",
      "这一点", "别省", "按部就班", "照做", "记住这", "掌握好", "多练", "熟能生巧", "稳住", "别心急",
      "就对了", "不会错", "没错的", "照着做", "记住", "注意火候", "状态稳定", "一步一步", "慢慢来"]
hits = []
for d in dirs:
    for n in sorted(os.listdir(os.path.join(ROOT, d))):
        if not n.endswith(".json"):
            continue
        doc = json.load(open(os.path.join(ROOT, d, n), encoding="utf-8"))
        def chk(v, label):
            if isinstance(v, str):
                for k in KW:
                    if k in v:
                        hits.append((d + "/" + n, label, k, v))
        for i, s in enumerate(doc.get("steps", [])):
            chk(s.get("text"), "steps[%d].text" % i)
            chk(s.get("visual_cue"), "steps[%d].cue" % i)
            chk(s.get("tip"), "steps[%d].tip" % i)
        for k in ("tips", "common_mistakes", "variations", "substitutions"):
            for i, it in enumerate(doc.get(k) or []):
                if isinstance(it, str):
                    chk(it, "%s[%d]" % (k, i))
                elif isinstance(it, dict):
                    chk(it.get("note"), "%s[%d].note" % (k, i))
        for k in ("serving_suggestion", "storage"):
            chk(doc.get(k), k)
print("hits", len(hits))
for h in hits:
    print(h[0], h[1], "<" + h[2] + ">", h[3])
