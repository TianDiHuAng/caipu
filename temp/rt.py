import json, os, glob
p = r"E:\ai_project\marvis_project\caipu\data\recipes\cn\zhejiang\zhejiang-cai-fan-gao.json"
raw = open(p, "rb").read()
print("CRLF", b"\r\n" in raw, "endnl", raw[-2:], "len", len(raw))
doc = json.loads(raw.decode("utf-8"))
out = json.dumps(doc, ensure_ascii=False, indent=2)
if b"\r\n" in raw:
    out = out.replace("\n", "\r\n")
if raw.endswith(b"\r\n"):
    out += "\r\n"
elif raw.endswith(b"\n"):
    out += "\n"
print("roundtrip identical:", out.encode("utf-8") == raw)
if out.encode("utf-8") != raw:
    a = out.encode("utf-8")
    for i in range(min(len(a), len(raw))):
        if a[i] != raw[i]:
            print("first diff at", i, raw[max(0,i-60):i+60], "|||", a[max(0,i-60):i+60])
            break
