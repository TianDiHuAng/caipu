import re, io
p = r"E:\ai_project\marvis_project\caipu\scripts\lib\rules.mjs"
src = open(p, encoding="utf-8").read()
idx = src.find("提到")
while idx != -1:
    print("----", idx)
    print(src[max(0, idx-700):idx+300])
    break
