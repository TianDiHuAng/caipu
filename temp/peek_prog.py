# -*- coding: utf-8 -*-
import json, io
root = r"E:\ai_project\marvis_project\caipu"
p = json.load(io.open(root+r"\data\progress.json", encoding="utf-8"))
print("keys:", list(p.keys())[:8])
