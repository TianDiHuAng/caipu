import json
p = r"E:\ai_project\marvis_project\caipu\data\recipes\cn\zhejiang\zhejiang-meigan-cai-kourou-wan.json"
d = json.load(open(p, encoding="utf-8"))
print(json.dumps(list(d.keys()), ensure_ascii=False))
print(json.dumps(d.get("ingredients"), ensure_ascii=False)[:800])
s = json.dumps(d, ensure_ascii=False)
import re
for m in re.finditer("猪肉末", s):
    print(s[max(0, m.start()-60):m.start()+20])
