# -*- coding: utf-8 -*-
import json, io, re
root = r"E:\ai_project\marvis_project\caipu"
src = io.open(root+r"\temp\gen436.py",encoding="utf-8").read()
ns={}
exec(compile(src,"gen436","exec"),ns)
R=ns["R"]
d={x["id"]:x for x in R}

# ---- anhui-xiazi-noodle 修正 ----
x=d["anhui-xiazi-noodle"]
x["cook"]=15
x["steps"][5]["tip"]="香油要关火之后再淋，高温会把芝麻的香气烧跑，只剩一股油味。"
x["mistakes"][2]="虾米煸的时间过长，颜色转黑发焦，整碗面都带着苦味。"
x["serving"]="趁热拌开吃，配一小碟腌萝卜或一筷子清炒青菜，解腻又爽口。"
x["steps"][5]["tip"]=x["steps"][5]["tip"]

# ---- dongbei 修正 ----
x=d["dongbei-suan-cai-bai-rou"]
x["cook"]=66
x["steps"][4]["tip"]="汤要一次加足量，中途添冷水会冲淡酸香，肉也会紧住发柴。"
x["steps"][5]["tip"]="粉丝最后五分钟才放，煮久了会糊成一段一段的，夹都夹不起来。"

# ---- hakka 修正 ----
d["hakka-egg-dumpling"]["cook"]=28
d["hakka-egg-dumpling"]["ingredients"][2]["items"][3]["n"]="白胡椒"

# ---- korean 修正 ----
x=d["korean-tofu-jorim"]
x["cook"]=18
x["tips"][2]="剩下的酱汁不要倒掉，拌饭或者拌面条都很香，冷藏可放两天。"

# ---- indian 修正 ----
x=d["indian-anda-masala"]
x["cook"]=30
x["steps"][5]["tip"]="香菜一定关火后再撒，靠余温一烫，香气最清亮，久煮就发黄发闷。"
x["tips"][2]="配印度烤饼或者白米饭吃，酱汁别收太干，留一点拌饭最香。"

# ---- 替换 italian 菜：意式蔬菜烘蛋 ----
R=[r for r in R if r["id"]!="italian-tofu-parmigiana"]
R.append({
 "id":"italian-frittata-vegetables","zh":"意式蔬菜烘蛋","en":"Italian Vegetable Frittata",
 "cuisine":"italian","category":["main-egg"],"difficulty":2,"servings":3,
 "flavor":["salty","fragrant","rich"],
 "equipment":["烤箱","铸铁锅","打蛋碗","刀","砧板"],
 "related":["italian-spinach-frittata","italian-parmigiana","caprese-salad"],
 "ingredients":[
  {"group":"main","items":[{"a":6,"n":"鸡蛋","u":"piece","note":"约三百克，室温回温"}]},
  {"group":"aux","items":[
   {"a":200,"n":"西葫芦","u":"g","note":"切三毫米薄片"},
   {"a":120,"n":"洋葱","u":"g","note":"切细丝"},
   {"a":60,"n":"奶酪","u":"g","note":"擦丝，帕玛森风味更佳"},
   {"a":15,"n":"欧芹","u":"g","note":"切碎"}]},
  {"group":"seasoning","items":[
   {"a":35,"n":"橄榄油","u":"ml","note":"分两次"},
   {"a":4,"n":"盐","u":"g","note":"分两次"},
   {"a":2,"n":"黑胡椒","u":"g","note":"现磨"}]}],
 "steps":[
  {"t":"鸡蛋磕进大碗，加两克盐与黑胡椒，用叉子搅打到蛋液完全均匀无蛋筋。","time":4,"heat":"无火",
   "tip":"用叉子比打蛋器好用，不容易打进太多空气，成品才紧实不蜂窝。","cue":"蛋液顺滑统一、挑起不挂丝"},
  {"t":"铸铁锅中火倒二十毫升橄榄油，下洋葱丝炒四分钟到透明发软带甜香。","time":5,"heat":"中火",
   "tip":"洋葱炒到透明就够，炒上色会抢掉西葫芦的清甜。","cue":"洋葱变透明、体积缩一半"},
  {"t":"放入西葫芦片，撒剩下的盐，翻炒五分钟到软塌出水，摊平在锅底。","time":6,"heat":"中火",
   "tip":"西葫芦先炒软再倒蛋液，否则烤时出水，蛋饼底下会积一层汤。","cue":"西葫芦软塌微透、锅底略见水"},
  {"t":"把蛋液沿锅边均匀倒入，轻晃锅让蛋液铺平，中低火烘三分钟定型边缘。","time":4,"heat":"中小火",
   "tip":"倒蛋液后别急着搅，等边缘定型再动，底才不会被搅破。","cue":"边缘凝固成圈、中心仍轻微流动"},
  {"t":"表面撒满奶酪丝与欧芹碎，整锅送入二百度烤箱烤十分钟到鼓起定型。","time":12,"heat":"大火",
   "tip":"奶酪撒到边缘外一厘米，烤出来有一圈焦脆的边，最香。","cue":"表面金黄起泡、轻晃不流动"},
  {"t":"出炉静置五分钟，用刮刀沿锅边划一圈，滑到砧板上切成六块。","time":6,"heat":"无火",
   "tip":"静置这五分钟别省，蛋饼内部靠余温定住，切的时候才不散。","cue":"切面细密无流蛋、底面金黄"}],
 "tips":["西葫芦换成蘑菇或菠菜同样好吃，蔬菜需先炒去水分。",
  "没有烤箱就盖锅盖小火焖八分钟，底面脆、上面嫩。",
  "想让口感更厚，加五十毫升淡奶油进蛋液。"],
 "mistakes":["蔬菜不炒直接拌进蛋液，烤完底下全是水，蛋饼成糊。",
  "全程大火烘，底面焦黑上面还稀，翻都翻不动。",
  "出炉立刻切块，蛋还没定住，一刀下去全散开。"],
 "subs":[{"orig":"西葫芦","sub":"茄子","ratio":"200克对200克","note":"同样切薄片，炒的时间加两分钟。"},
  {"orig":"奶酪","sub":"马苏里拉奶酪","ratio":"60克对60克","note":"拉丝更强，咸度更低。"},
  {"orig":"欧芹","sub":"罗勒","ratio":"15克对15克","note":"香气更浓，适合配番茄吃。"}],
 "variations":["番茄版：表面铺一层番茄片再烤，酸甜更突出。",
  "小份版：倒进马芬模烤成小蛋杯，适合做早餐。",
  "加肉版：先炒意式香肠碎再混入蛋液，做成荤版烘蛋。"],
 "serving":"切块后温热吃，配一份芝麻菜沙拉和烤面包片，就是一顿完整的意式午餐。",
 "storage":"冷藏可存两天，复热用烤箱一百八十度八分钟，微波会让口感发韧。",
 "nutrition":{"basis":"按三份估算","kcal":342,"protein":21,"fat":26,"carbs":8,"sodium":620},
 "diet":["vegetarian","gluten-free"],
 "tags":["意大利菜","鸡蛋","西葫芦","奶酪","烘烤"],
 "safety":["鸡蛋须完全凝固，中心温度达到七十一摄氏度，避免沙门氏菌。",
  "铸铁锅从烤箱取出时连柄都是烫的，务必戴厚隔热手套，并提醒同桌人。",
  "含奶制品，乳糖不耐者应减量或换用低乳糖奶酪。"],
 "origin":"Frittata 是意大利人对付剩菜的办法：把蔬菜炒软，倒进蛋液，用平底锅烘定型再进烤箱收面。意北家庭常在周末做一大锅，凉了切块当午餐或野餐带出门。关键在蔬菜先炒去水，蛋液不掺奶，成品才紧实有嚼劲，切面干净利落。",
 "prep":15,"cook":22
})

# ---- 替换 japanese 菜：日式煮茄子 ----
R=[r for r in R if r["id"]!="japanese-sesame-spinach"]
R.append({
 "id":"japanese-nasu-nimono","zh":"日式煮茄子","en":"Japanese Simmered Eggplant (Nasu Nimono)",
 "cuisine":"japanese","category":["main-vegetable"],"difficulty":1,"servings":2,
 "flavor":["salty","sweet","fragrant","light"],
 "equipment":["平底锅","小锅","刀","砧板","漏勺"],
 "related":["japanese-nasu-miso","japanese-kinpira-renkon","japanese-hiyayakko"],
 "ingredients":[
  {"group":"main","items":[{"a":400,"n":"茄子","u":"g","note":"长茄，切滚刀块"}]},
  {"group":"aux","items":[{"a":10,"n":"姜","u":"g","note":"切细丝"}]},
  {"group":"seasoning","items":[
   {"a":30,"n":"生抽","u":"ml","note":"底味"},
   {"a":20,"n":"味醂","u":"ml","note":"增甜增亮"},
   {"a":8,"n":"白糖","u":"g","note":"日式甜口"},
   {"a":40,"n":"植物油","u":"ml","note":"煎茄子用"},
   {"a":150,"n":"清水","u":"ml","note":"煮汁"}]}],
 "steps":[
  {"t":"茄子洗净去蒂，切四厘米滚刀块，泡进清水五分钟去掉表面涩味后沥干。","time":8,"heat":"无火",
   "tip":"泡水这步别省，茄子吸油厉害，泡透了煎的时候能少吃一半油。","cue":"茄肉断面泛白、表面湿润不滴水"},
  {"t":"小锅放生抽、味醂、白糖与清水，小火煮到糖化开，成琥珀色煮汁备用。","time":4,"heat":"小火",
   "tip":"煮汁先调好，茄子煎完直接倒，手忙脚乱最容易煎过头。","cue":"煮汁澄亮、糖粒完全消失"},
  {"t":"平底锅倒植物油中火烧热，茄子皮朝下排入，煎四分钟到皮色发亮起皱。","time":5,"heat":"中火",
   "tip":"皮朝下先煎，紫色才留得住，翻早了皮就褪成褐色。","cue":"茄皮紫亮、贴锅面微微焦黄"},
  {"t":"翻面再煎三分钟到茄肉软塌出油，用漏勺捞出沥掉多余的油。","time":4,"heat":"中火",
   "tip":"沥油这一步能让成品清爽，日本家庭做煮物都讲究去油。","cue":"茄肉软塌、按压能回弹"},
  {"t":"茄子放回干净的锅，倒入煮汁与姜丝，中小火煮八分钟，中途翻一次面。","time":9,"heat":"中小火",
   "tip":"煮的时候别盖严，留条缝让水汽走，汁才收得亮。","cue":"煮汁收至半量、茄子通体染上酱色"},
  {"t":"关火让茄子在汁里浸五分钟入味，装碗时把剩下的汁淋在上面。","time":5,"heat":"无火",
   "tip":"关火后浸这一会儿最要紧，热着盛出来味道还在表面。","cue":"茄子油亮饱满、碗底留少量浓汁"}],
 "tips":["长茄比圆茄更适合煮物，皮薄肉软，吸汁快。",
  "煮汁里加一小勺味噌，风味更厚，是名古屋一带的做法。",
  "想更清爽可先蒸五分钟再煎，用油能减掉一半。"],
 "mistakes":["茄子不泡水直接煎，颜色发黑还带涩味。",
  "油温不够就下锅，茄子像海绵一样把油全吸进去，吃着发腻。",
  "大火猛煮，煮汁烧干，茄子底下糊锅发苦。"],
 "subs":[{"orig":"茄子","sub":"西葫芦","ratio":"400克对400克","note":"切厚片，煮的时间减两分钟。"},
  {"orig":"味醂","sub":"料酒加白糖","ratio":"20毫升对15毫升加5克","note":"甜味略淡，需多煮一分钟。"},
  {"orig":"生抽","sub":"淡酱油","ratio":"30毫升对35毫升","note":"颜色更浅，风味更清。"}],
 "variations":["冷食版：煮好冷藏一夜，夏天当凉菜吃。",
  "芝麻版：出锅前拌入磨碎的芝麻，香气更足。",
  "肉末版：加五十克猪肉末同煮，做成更下饭的荤煮物。"],
 "serving":"装小深碗，淋上浓汁，撒几丝姜，作为定食里的一道主菜配白饭。",
 "storage":"冷藏可存两天，复热加一勺水小火煮三分钟，别用微波炉久打。",
 "nutrition":{"basis":"按两份估算","kcal":274,"protein":5,"fat":20,"carbs":18,"sodium":780},
 "diet":["vegetarian","vegan"],
 "tags":["日本菜","茄子","味醂","煮物","家常菜"],
 "safety":["煎茄子时含水会爆油，沥干水分后从锅边滑入，保持手臂距离。",
  "煮物含糖，收汁阶段容易溅起，用中小火并留缝透气。",
  "剩菜冷藏不超过两天，复热须彻底滚透。"],
 "origin":"Nasu nimono 是日本家庭料理里的基本煮物，茄子煎到皮亮肉软，再用生抽、味醂和一点糖的煮汁焖进去。日本主妇讲究先去油再煮，成品清爽不腻，冷了也好吃。夏天做成冷盘，冬天热着配饭，一年四季都能上桌。",
 "prep":10,"cook":22
})

# 排序保持稳定
order=["anhui-banmian","anhui-xiazi-noodle","dongbei-suan-cai-bai-rou","hakka-egg-dumpling","korean-tofu-jorim","italian-frittata-vegetables","indian-anda-masala","japanese-nasu-nimono"]
D={r["id"]:r for r in R}
out=[D[i] for i in order if i in D]
io.open(root+r"\temp\drafts\batch-436.json","w",encoding="utf-8").write(json.dumps(out,ensure_ascii=False,indent=1))
print(len(out),[r["id"] for r in out])
