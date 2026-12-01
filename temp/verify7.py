import json, glob, os, re
ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
DIRS = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
BAD = ["。，", "。、", "，。", "。。", "；。", "，,", "。；", "，；", "、。", "：。", "。 :"]
broken = []
nonsub_short = []
TAIL = ["这一步别着急", "注意火候", "值得留意", "效果更稳定", "状态稳定", "往下走", "别急", "稳住"]
tail_hits = []

def walk(prefix, val):
    if isinstance(val, str):
        yield prefix, val
    elif isinstance(val, list):
        for i, v in enumerate(val):
            yield from walk(f"{prefix}[{i}]", v)
    elif isinstance(val, dict):
        for k, v in val.items():
            yield from walk(f"{prefix}.{k}", v)

for dd in DIRS:
    for p in sorted(glob.glob(os.path.join(ROOT, dd, "*.json"))):
        rel = dd + "/" + os.path.basename(p)
        doc = json.load(open(p, encoding="utf-8"))
        for path, s in walk("", doc):
            if re.search(r"\d", path) or True:
                pass
        for path, s in list(walk("", doc))[0:0]:
            pass
        # 全文断裂标点与套话扫描
        for path, s in [x for x in walk("", doc)]:
            if not s:
                continue
            for b in BAD:
                if b in s:
                    broken.append(f"{rel}|{path}|{s[:40]}")
            for t in TAIL:
                if t in s and not path.startswith("id"):
                    tail_hits.append(f"{rel}|{path}|{s[:40]}")
        # 非 substitutions 字段的下限
        for i, st in enumerate(doc.get("steps") or []):
            if len(st.get("text", "")) < 20:
                nonsub_short.append(f"{rel}|steps[{i}].text|{len(st.get('text',''))}")
            if st.get("visual_cue") and len(st["visual_cue"]) < 8:
                nonsub_short.append(f"{rel}|steps[{i}].visual_cue|{len(st['visual_cue'])}")
            if st.get("tip") and len(st["tip"]) < 5:
                nonsub_short.append(f"{rel}|steps[{i}].tip|{len(st['tip'])}")
        for key in ["tips", "common_mistakes", "variations"]:
            for i, v in enumerate(doc.get(key) or []):
                if isinstance(v, str) and len(v) < 15:
                    nonsub_short.append(f"{rel}|{key}[{i}]|{len(v)}")
        for key in ["serving_suggestion", "storage"]:
            v = doc.get(key)
            if isinstance(v, str) and len(v) < 15:
                nonsub_short.append(f"{rel}|{key}|{len(v)}")

print("broken", len(broken), broken[:5])
print("tails", len(tail_hits), tail_hits[:5])
print("nonsub_short", len(nonsub_short), nonsub_short[:10])
