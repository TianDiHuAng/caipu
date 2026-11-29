# -*- coding: utf-8 -*-
import json, io, os
root = r"E:\ai_project\marvis_project\caipu"
prog = json.load(io.open(os.path.join(root, "tasks", "progress.json"), encoding="utf-8"))
intl = prog["regions"]["intl"]
print("intl type", type(intl).__name__, "keys/len", list(intl)[:8] if isinstance(intl, dict) else len(intl))
s = json.dumps(intl, ensure_ascii=False)
print(s[:700])
