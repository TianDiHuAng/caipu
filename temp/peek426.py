# -*- coding: utf-8 -*-
import json, io, os, glob
root = r"E:\ai_project\marvis_project\caipu"
tax = json.load(io.open(os.path.join(root, "data", "taxonomy.json"), encoding="utf-8"))
c0 = tax["cuisines"][0]
print("core sample:", c0["core"], "unsupported:", c0["unsupported"])
prog = json.load(io.open(os.path.join(root, "tasks", "progress.json"), encoding="utf-8"))
print("progress rule:", json.dumps(prog.get("rule"), ensure_ascii=False)[:300])
print("totals:", json.dumps(prog.get("totals"), ensure_ascii=False)[:200])
