import os, glob, json

cwd = r"E:\ai_project\marvis_project\caipu"
for d in ["zhejiang", "shanghai", "chaoshan", "hongkong", "taiwan"]:
    fs = glob.glob(os.path.join(cwd, "data", "recipes", "cn", d, "*.json"))
    print(d, len(fs))
print("--- temp scripts")
for f in sorted(os.listdir(os.path.join(cwd, "temp"))):
    if f.endswith((".py", ".json", ".mjs")):
        print(f, os.path.getsize(os.path.join(cwd, "temp", f)))
