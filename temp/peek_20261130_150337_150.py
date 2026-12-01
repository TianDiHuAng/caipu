import json
p = r"E:\ai_project\marvis_project\caipu\data\recipes\cn\chaoshan\chaoshan-chao-guotiao.json"
d = json.load(open(p, encoding="utf-8"))
print(repr(d.get("origin_note")))
