import json, os, re, sys

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
TAILS = r"E:\ai_project\marvis_project\caipu\temp_tails.json"
dirs = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
tails = json.load(open(TAILS, encoding="utf-8"))
if isinstance(tails, dict):
    tails = tails.get("tails") or tails.get("items") or list(tails.values())[0]
tails = [t for t in tails if isinstance(t, str)]
tails.sort(key=len, reverse=True)

def texts(doc):
    out = []
    for i, s in enumerate(doc.get("steps", [])):
        out.append(("steps[%d].text" % i, s.get("text", "")))
        out.append(("steps[%d].visual_cue" % i, s.get("visual_cue", "")))
        if s.get("tip"):
            out.append(("steps[%d].tip" % i, s["tip"]))
    for k in ("tips", "common_mistakes", "variations", "substitutions"):
        for i, s in enumerate(doc.get(k, []) or []):
            if isinstance(s, str):
                out.append(("%s[%d]" % (k, i), s))
    for k in ("serving_suggestion", "storage"):
        v = doc.get(k)
        if isinstance(v, str):
            out.append((k, v))
    return out

hits = []
files = 0
for d in dirs:
    p = os.path.join(ROOT, d)
    for n in sorted(os.listdir(p)):
        if not n.endswith(".json"):
            continue
        files += 1
        doc = json.load(open(os.path.join(p, n), encoding="utf-8"))
        for path, t in texts(doc):
            if not t:
                continue
            for tail in tails:
                if tail and tail in t:
                    hits.append((d + "/" + n, path, "TAIL:" + tail, t))
                    break
            else:
                if "。，" in t or "，。" in t or "。。" in t:
                    hits.append((d + "/" + n, path, "BROKEN_PUNC", t))

print("files", files, "hits", len(hits))
json.dump(hits, open(r"E:\ai_project\marvis_project\caipu\temp\hits5.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
cnt = {}
for h in hits:
    cnt[h[0].split("/")[0]] = cnt.get(h[0].split("/")[0], 0) + 1
print(cnt)
print("files affected", len(set(h[0] for h in hits)))
