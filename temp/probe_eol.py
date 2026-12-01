import json, os, glob

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
def probe(p):
    b = open(p, "rb").read()
    return b.count(b"\r\n"), b.count(b"\n")

samples = [
    os.path.join(ROOT, "hunan", "hunan-suanrou.json"),
    os.path.join(ROOT, "sichuan"),
]
print("hunan file crlf/lf", probe(samples[0]))

for d in ("sichuan", "guangdong"):
    fs = glob.glob(os.path.join(ROOT, d, "*.json"))[:3]
    for f in fs:
        print(d, os.path.basename(f), probe(f))

for d in ("fujian", "jiangsu", "beijing"):
    fs = glob.glob(os.path.join(ROOT, d, "*.json"))[:3]
    for f in fs:
        print("TOUCHED?", d, os.path.basename(f), probe(f))
