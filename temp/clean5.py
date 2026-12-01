import json, os, re, sys

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
TAILS = r"E:\ai_project\marvis_project\caipu\temp_tails.json"
dirs = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
tails = json.load(open(TAILS, encoding="utf-8"))
if isinstance(tails, dict):
    tails = tails.get("tails") or tails.get("items") or list(tails.values())[0]
tails = [t for t in tails if isinstance(t, str)]
tails.sort(key=len, reverse=True)

# 额外同类套话（清单外）
EXTRA = ["，效果更稳定。", "，状态稳定。", "，效果稳定。", "效果更稳定。"]

def clean(t):
    orig = t
    changed = True
    while changed:
        changed = False
        for tail in tails + EXTRA:
            if tail and tail in t:
                t = t.replace(tail, "")
                changed = True
    # 修正断裂标点
    for a, b in (("。，", "。"), ("，。", "。"), ("。。", "。"), ("，，", "，"),
                 ("。；", "。"), ("；。", "。")):
        while a in t:
            t = t.replace(a, b)
    t = t.strip()
    while t.endswith("，") or t.endswith("、") or t.endswith("；"):
        t = t[:-1].rstrip()
    return t

LIM = {"step.text": 20, "visual_cue": 8, "tip": 5, "arr": 15, "long": 15}

shorts = []
report = []
files_changed = 0
tot = 0
for d in dirs:
    p = os.path.join(ROOT, d)
    for n in sorted(os.listdir(p)):
        if not n.endswith(".json"):
            continue
        fp = os.path.join(p, n)
        raw = open(fp, "rb").read()
        doc = json.loads(raw.decode("utf-8"))
        ch = False

        def apply(container, key, lim, label):
            global ch, tot
            v = container.get(key)
            if not isinstance(v, str) or not v:
                return
            nv = clean(v)
            if nv != v:
                container[key] = nv
                ch = True
                tot += 1
                report.append((d + "/" + n, label, v, nv))
            if len(nv) < lim:
                shorts.append((d + "/" + n, label, lim, len(nv), nv))

        for i, s in enumerate(doc.get("steps", [])):
            apply(s, "text", 20, "steps[%d].text" % i)
            apply(s, "visual_cue", 8, "steps[%d].visual_cue" % i)
            if s.get("tip"):
                apply(s, "tip", 5, "steps[%d].tip" % i)
        for k in ("tips", "common_mistakes", "variations", "substitutions"):
            arr = doc.get(k) or []
            for i in range(len(arr)):
                if isinstance(arr[i], str):
                    v = arr[i]
                    nv = clean(v)
                    if nv != v:
                        arr[i] = nv
                        ch = True
                        tot += 1
                        report.append((d + "/" + n, "%s[%d]" % (k, i), v, nv))
                    if len(nv) < 15:
                        shorts.append((d + "/" + n, "%s[%d]" % (k, i), 15, len(nv), nv))
        for k in ("serving_suggestion", "storage"):
            v = doc.get(k)
            if isinstance(v, str):
                nv = clean(v)
                if nv != v:
                    doc[k] = nv
                    ch = True
                    tot += 1
                    report.append((d + "/" + n, k, v, nv))
                if len(nv) < 15:
                    shorts.append((d + "/" + n, k, 15, len(nv), nv))

        if ch:
            files_changed += 1
            # 保持原始换行符与缩进
            text = json.dumps(doc, ensure_ascii=False, indent=2)
            crlf = b"\r\n" in raw
            if crlf:
                text = text.replace("\n", "\r\n")
            tail_nl = raw.endswith(b"\r\n") or raw.endswith(b"\n")
            if tail_nl:
                text += "\r\n" if crlf else "\n"
            open(fp, "wb").write(text.encode("utf-8"))

print("files_changed", files_changed, "fields_changed", tot)
print("shorts", len(shorts))
for s in shorts:
    print(s)
json.dump({"report": report, "shorts": shorts}, open(r"E:\ai_project\marvis_project\caipu\temp\clean5_out.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
