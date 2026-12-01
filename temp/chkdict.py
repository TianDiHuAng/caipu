import json, glob, os
p = r"E:\ai_project\marvis_project\caipu\data\ingredients.json"
if not os.path.exists(p):
    cands = glob.glob(r"E:\ai_project\marvis_project\caipu\data\**\*ingredient*", recursive=True)
    print("cands", cands)
else:
    d = json.load(open(p, encoding="utf-8"))
    items = d.get("items") or d
    for it in items:
        if it.get("zh") == "猪肉末" or "猪肉末" in json.dumps(it, ensure_ascii=False):
            print(json.dumps(it, ensure_ascii=False))
