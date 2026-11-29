# -*- coding: utf-8 -*-
import json, glob, io, sys
ids = {}
for f in glob.glob('data/recipes/**/*.json', recursive=True):
    d = json.load(io.open(f, encoding='utf-8')); ids[d['id']] = d['zh']
cand = ['sichuan-dandan-noodle','dandan-mian','sichuan-tianshui-mian','sichuan-suanla-fen',
        'cantonese-wonton-noodle','wonton-noodle','cantonese-yunti-mian','cantonese-char-siu-rice',
        'jiangsu-yanshui-ya','nanjing-yanshui-ya','jiangsu-yinsi-juan',
        'zhejiang-dongpo-rou','zhejiang-jiaxing-zongzi','zhejiang-xihu-cuyu',
        'hunan-duojiao','hunan-zhaduojiao','hunan-leicha',
        'anhui-huizhou-shaobing','anhui-maodoufu',
        'shanghai-babaofan','shanghai-babao-fan','shanghai-youdunzi',
        'dongbei-suancai-baorou','xibei-yangza-tang','xinjiang-naicha','tibetan-sweet-tea',
        'mongolian-milk-tea','taiwan-sanbeiji','taiwan-fengli-subei','hongkong-mango-pudding']
out = []
for c in cand:
    out.append("%s => %s" % (c, ids.get(c, 'FREE')))
out.append("总菜谱 %d" % len(ids))
io.open('temp/dup431.txt', 'w', encoding='utf-8').write("\n".join(out))
print("\n".join(out))
