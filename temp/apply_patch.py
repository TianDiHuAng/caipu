# -*- coding: utf-8 -*-
"""应用补写补丁。用法: python temp/apply_patch.py temp/patch_b1.json"""
import json, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
ROOT = r"E:\ai_project\marvis_project\caipu"

def set_path(o, path, new, expect_old=None):
    if path.startswith("steps["):
        n = int(path[len("steps["):path.index("]")])
        key = path.split("].")[1]
        for st in o["steps"]:
            if st.get("n") == n:
                if expect_old is not None and st.get(key) != expect_old:
                    raise SystemExit(f"old mismatch {path}: {st.get(key)!r} != {expect_old!r}")
                st[key] = new
                return
        raise SystemExit(f"step {n} not found")
    if "[" in path:
        base = path[:path.index("[")]
        i = int(path[path.index("[") + 1:path.index("]")])
        arr = o[base]
        if expect_old is not None and arr[i] != expect_old:
            raise SystemExit(f"old mismatch {path}")
        arr[i] = new
        return
    if expect_old is not None and o.get(path) != expect_old:
        raise SystemExit(f"old mismatch {path}")
    o[path] = new

def main(pf):
    items = json.load(open(pf, encoding="utf-8"))
    byfile = {}
    for it in items:
        byfile.setdefault(it["file"], []).append(it)
    total = 0
    for rel, its in byfile.items():
        p = os.path.join(ROOT, "data", "recipes", "cn", rel)
        o = json.load(open(p, encoding="utf-8"))
        for it in its:
            set_path(o, it["path"], it["new"], it.get("old"))
            total += 1
        with open(p, "w", encoding="utf-8", newline="\n") as f:
            json.dump(o, f, ensure_ascii=False, indent=1)
            f.write("\n")
        print("ok", rel, len(its))
    print("total", total)

if __name__ == "__main__":
    main(sys.argv[1])
