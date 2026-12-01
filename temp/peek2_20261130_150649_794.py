import json
p = r"E:\ai_project\marvis_project\caipu\data\recipes\cn\zhejiang\zhejiang-meigan-cai-kourou-wan.json"
d = json.load(open(p, encoding="utf-8"))
print("ING:", json.dumps([i.get("name") for i in d.get("ingredients", [])], ensure_ascii=False))
for i, s in enumerate(d.get("steps", [])):
    for k in ["text", "visual_cue", "tip"]:
        v = s.get(k) or ""
        if "猪肉末" in v or "肉末" in v:
            print(i, k, v)
for k in ["tips", "common_mistakes", "variations", "substitutions", "serving_suggestion", "storage"]:
    v = d.get(k)
    s = json.dumps(v, ensure_ascii=False)
    if "猪肉末" in s:
        print(k, s)
