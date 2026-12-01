import json, re
p = r"E:\ai_project\marvis_project\caipu\data\recipes\cn\zhejiang\zhejiang-meigan-cai-kourou-wan.json"
d = json.load(open(p, encoding="utf-8"))
for i, st in enumerate(d["steps"]):
    print(i, "|", st.get("text"))
    print("   cue:", st.get("visual_cue"), "| tip:", st.get("tip"))
s = json.dumps(d, ensure_ascii=False)
for kw in ["肉末", "猪肉"]:
    for m in re.finditer(kw, s):
        print(kw, "->", s[max(0, m.start()-50):m.start()+30])
