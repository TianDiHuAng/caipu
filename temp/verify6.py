import json, os, io, re

ROOT = r"E:\ai_project\marvis_project\caipu\data\recipes\cn"
DIRS = ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]
BROKEN = ["。，", "，，", "。。", "，。", "、。", "。、", "，、"]
BAD_TAILS = ["别省", "看准状态", "动作要轻一点", "动作轻一点", "别心急", "经验就是", "这一步不要着急",
             "注意火候", "值得留意", "效果更稳定", "状态稳定", "别弄破", "往下走", "往下做", "这一点别省",
             "别省略", "千万别省", "切记", "记住"]

viol = []
tails = []
fmt = []
total = 0

def chk(path, cond, msg):
    if not cond:
        viol.append(f"{path} | {msg}")

for d in DIRS:
    base = os.path.join(ROOT, d)
    for fn in sorted(os.listdir(base)):
        if not fn.endswith(".json"):
            continue
        total += 1
        p = os.path.join(base, fn)
        raw = open(p, "rb").read()
        crlf = b"\r\n" in raw
        txt = raw.decode("utf-8-sig")
        doc = json.loads(txt)
        rel = f"{d}/{fn}"

        # format check: 2-space indent roundtrip
        nl = "\r\n" if crlf else "\n"
        dump = json.dumps(doc, ensure_ascii=False, indent=2).replace("\n", nl)
        if not txt.rstrip("\r\n") == dump.rstrip("\r\n"):
            fmt.append(rel)

        for i, s in enumerate(doc.get("steps", [])):
            t = s.get("text", "")
            chk(f"{rel} steps[{i}].text", len(t) >= 20, f"len={len(t)} {t}")
            if "visual_cue" in s:
                chk(f"{rel} steps[{i}].visual_cue", len(s["visual_cue"]) >= 8, f"len={len(s['visual_cue'])} {s['visual_cue']}")
            if "tip" in s:
                chk(f"{rel} steps[{i}].tip", len(s["tip"]) >= 5, f"len={len(s['tip'])} {s['tip']}")
            for k in ("text", "visual_cue", "tip"):
                v = s.get(k, "")
                for b in BROKEN:
                    if b in v:
                        viol.append(f"{rel} steps[{i}].{k} BROKEN {b} :: {v}")
                for bt in BAD_TAILS:
                    if bt in v:
                        tails.append(f"{rel} steps[{i}].{k} <{bt}> {v}")
        for k in ("tips", "common_mistakes", "variations", "substitutions"):
            for i, it in enumerate(doc.get(k, []) or []):
                if isinstance(it, dict):
                    it = it.get("note", "")
                chk(f"{rel} {k}[{i}]", len(it) >= 15, f"len={len(it)} {it}")
                for b in BROKEN:
                    if b in it:
                        viol.append(f"{rel} {k}[{i}] BROKEN {b} :: {it}")
                for bt in BAD_TAILS:
                    if bt in it:
                        tails.append(f"{rel} {k}[{i}] <{bt}> {it}")
        for k in ("serving_suggestion", "storage"):
            v = doc.get(k)
            if isinstance(v, str):
                chk(f"{rel} {k}", len(v) >= 15, f"len={len(v)} {v}")
                for b in BROKEN:
                    if b in v:
                        viol.append(f"{rel} {k} BROKEN {b} :: {v}")
                for bt in BAD_TAILS:
                    if bt in v:
                        tails.append(f"{rel} {k} <{bt}> {v}")

print("files", total)
print("len/broken violations", len(viol))
for v in viol[:60]:
    print(" V", v)
print("boilerplate hits", len(tails))
for t in tails[:60]:
    print(" T", t)
print("format mismatch", len(fmt))
for f in fmt[:20]:
    print(" F", f)
