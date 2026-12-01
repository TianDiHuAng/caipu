# -*- coding: utf-8 -*-
"""清理 fujian/jiangsu/beijing 三目录菜谱模板套话尾巴。"""
import json, os, re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

ROOT = r"E:\ai_project\marvis_project\caipu"
DIRS = ["fujian", "jiangsu", "beijing"]

# 句级尾巴（不含前导标点，自带句号）
SENT_TAILS = [
    "注意不要着急，稳一点更好。", "注意不要着急，稳一点。", "注意火候，不要着急。",
    "火候与时间都要盯紧，宁可略短也别过头。",
    "这几步照顺序来，味道才会一层层叠上去。",
    "锅和案板保持干爽，成菜口感差别很大。",
    "做之前把料备齐，下锅后就没空切配了。",
    "很多人就在这里翻车，出菜后才发现。",
    "这道菜之所以失败，多半栽在这一步上。",
    "账面上看是小疏忽，入口立刻能尝出来。",
    "结果往往一锅好料全被这一步毁掉。",
    "调味宁少勿多，出锅前尝一口再补。",
    "口味会更厚一些，适合重口的人。",
    "风味走向变了，但步骤基本不用改。",
    "做法不复杂，家常灶台就能完成。",
    "这一步别着急。", "这一步不要着急。", "这一步别图省事。", "这一步别图快。",
    "别急着省时间。", "别急着翻动。", "趁热操作更顺手。",
    "份量要称准。", "量要称准。", "手上动作要稳。", "手快也要稳。",
    "水汽要控住。", "时间别硬压。", "这一点要留意。", "次序不能颠倒。",
    "顺序别颠倒。", "细节决定成败。", "多练两次就熟。", "火候宁小勿大。",
    "火候要盯住。", "这一步别省。", "别偷懒。",
]
# 逗号级尾巴（以「，」开头，以「。」结尾）
COMMA_TAILS = [
    "，值得留意。", "，这一点很关键。", "，看准状态再往下做。", "，看准状态再往下走。",
    "，效果更稳定。", "，趁热吃最香。", "，注意火候。", "，火候和顺序都要留神。",
    "，这两个环节都不能松。",
]
# 片段级尾巴（无句号，形如「，状态稳定」）
FRAG_TAILS = ["，状态稳定", "，顺序不能反", "，这点很关键", "，这一步别省"]

TAILS_FILE = os.path.join(ROOT, "temp_tails.json")
if os.path.exists(TAILS_FILE):
    for t in json.load(open(TAILS_FILE, encoding="utf-8")):
        t = t.strip()
        if not t:
            continue
        if t.startswith("，"):
            if t not in COMMA_TAILS:
                COMMA_TAILS.append(t)
        elif t not in SENT_TAILS:
            SENT_TAILS.append(t)

SENT_TAILS.sort(key=len, reverse=True)
COMMA_TAILS.sort(key=len, reverse=True)

FULLWIDTH = "。！？；"

def tidy(s):
    s = s.replace("。。", "。").replace("。。", "。")
    s = re.sub(r"[，、；：]+。", "。", s)
    s = re.sub(r"。。+", "。", s)
    s = re.sub(r"^[，、；：。\s]+", "", s)
    s = s.rstrip()
    return s

def strip_sent(s, tail):
    if "。" + tail in s:
        s = s.replace("。" + tail, "。")
    s = s.replace(tail, "")
    return s

def strip_comma(s, tail):
    core = tail[1:-1]
    # 「。，xxx。」断裂句式 -> 「。」
    s = re.sub(r"(?<=[" + FULLWIDTH + r"])" + re.escape(tail), "", s)
    # 「xxx，yyy。」-> 「xxx。」
    s = re.sub(r"(?<![，、；：。！？\s])" + re.escape(tail), "。", s)
    s = s.replace(tail, "。")
    return s

def clean(s):
    for t in COMMA_TAILS:
        if t in s:
            s = strip_comma(s, t)
    for t in SENT_TAILS:
        if t in s:
            s = strip_sent(s, t)
    for t in FRAG_TAILS:
        if t in s:
            s = s.replace(t, "")
    s = tidy(s)
    return s

ARRAY_KEYS = ("tips", "common_mistakes", "variations", "substitutions", "food_safety_notes")

def process(o, log, fn):
    changed = 0
    for st in o.get("steps", []):
        for key in ("text", "visual_cue", "tip"):
            v = st.get(key)
            if isinstance(v, str) and v:
                nv = clean(v)
                if nv != v:
                    log.append((fn, f"steps[{st.get('n')}].{key}", v, nv))
                    st[key] = nv
                    changed += 1
    for k in ARRAY_KEYS:
        arr = o.get(k) or []
        for i, v in enumerate(arr):
            if isinstance(v, str) and v:
                nv = clean(v)
                if nv != v:
                    log.append((fn, f"{k}[{i}]", v, nv))
                    arr[i] = nv
                    changed += 1
            elif isinstance(v, dict):
                for kk, vv in list(v.items()):
                    if isinstance(vv, str) and kk in ("note", "substitute"):
                        nv = clean(vv)
                        if nv != vv:
                            log.append((fn, f"{k}[{i}].{kk}", vv, nv))
                            v[kk] = nv
                            changed += 1
    for k in ("serving_suggestion", "storage"):
        v = o.get(k)
        if isinstance(v, str) and v:
            nv = clean(v)
            if nv != v:
                log.append((fn, k, v, nv))
                o[k] = nv
                changed += 1
    return changed

def main(write=False):
    log = []
    files = 0
    total = 0
    short = []
    for cn in DIRS:
        d = os.path.join(ROOT, "data", "recipes", "cn", cn)
        for fn in sorted(os.listdir(d)):
            if not fn.endswith(".json"):
                continue
            p = os.path.join(d, fn)
            o = json.load(open(p, encoding="utf-8"))
            c = process(o, log, f"{cn}/{fn}")
            if c:
                files += 1
                total += c
                if write:
                    with open(p, "w", encoding="utf-8", newline="\n") as f:
                        json.dump(o, f, ensure_ascii=False, indent=1)
                        f.write("\n")
            # 长度下限检查
            for st in o.get("steps", []):
                for key, lim in (("text", 20), ("visual_cue", 8), ("tip", 5)):
                    v = st.get(key)
                    if isinstance(v, str) and 0 < len(v) < lim:
                        short.append((f"{cn}/{fn}", f"steps[{st.get('n')}].{key}", lim, v))
            for k in ARRAY_KEYS:
                for i, v in enumerate(o.get(k) or []):
                    if isinstance(v, str) and 0 < len(v) < 15:
                        short.append((f"{cn}/{fn}", f"{k}[{i}]", 15, v))
            for k in ("serving_suggestion", "storage"):
                v = o.get(k)
                if isinstance(v, str) and 0 < len(v) < 15:
                    short.append((f"{cn}/{fn}", k, 15, v))
    json.dump([{"f": a, "p": b, "old": c, "new": d} for a, b, c, d in log],
              open(os.path.join(ROOT, "temp", "clean_log.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print("files", files, "changes", total, "short", len(short))
    for s in short[:40]:
        print("SHORT", s)

if __name__ == "__main__":
    main("--write" in sys.argv)
