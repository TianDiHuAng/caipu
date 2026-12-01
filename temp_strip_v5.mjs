// 清理模板套话 v5：剥离高频套话；不足长度时按最靠后动作补客观要点（备选多、同菜避让、跨菜均摊）
// 用法：node temp_strip_v5.mjs [--apply] [--show <id>]
import fs from 'node:fs';
import path from 'node:path';

const APPLY = process.argv.includes('--apply');
const SHOW = process.argv.includes('--show') ? process.argv[process.argv.indexOf('--show') + 1] : '';
const ROOT = process.cwd();
const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.json')) files.push(p);
  }
}
walk(path.join(ROOT, 'data', 'recipes'));
const tails = JSON.parse(fs.readFileSync(path.join(ROOT, 'temp_tails.json'), 'utf8'));

const strip = (s) => {
  let out = s;
  for (const t of tails) {
    const core = t.replace(/^[，,。；;]/, '');
    const idx = out.lastIndexOf(core);
    if (idx > 0 && idx + core.length >= out.length - 1) {
      let cut = idx;
      while (cut > 0 && /[，,。；;、\s]/.test(out[cut - 1])) cut--;
      out = out.slice(0, cut);
      if (!/[。！？]$/.test(out)) out += '。';
      break;
    }
  }
  return out.replace(/。，/g, '，').replace(/，，+/g, '，').replace(/，。/g, '。').replace(/。+$/, '。');
};

// [匹配, 步骤补语候选, 避让字]
const STEP_RULES = [
  [/冷水下锅/, ['，随水温升高慢慢逼出血沫', '，水沸前把浮沫撇掉', '，锅边别加盖让它散味'], ['水']],
  [/冲净|冲洗|冲一下|冲去/, ['，冲至表面不再有浮沫', '，边冲边轻搓表面', '，水滤一遍就停手'], ['冲']],
  [/浸泡|泡软|泡发|泡开/, ['，中途换水一两次', '，泡到中心没有硬芯', '，水面要没过食材'], ['泡']],
  [/沥干|控干|沥去|沥净/, ['，摊开晾到表面不见水光', '，静置片刻让水分走掉', '，装进漏盆里控着'], ['沥', '晾']],
  [/焯|汆/, ['，水开后撇净浮沫再捞出', '，断生立刻捞出过凉', '，锅里水要多一些'], ['焯', '捞']],
  [/腌|上浆|码味|抓匀/, ['，让调味渗进食材内部', '，抓到手感发黏再静置', '，盖好放一旁等着'], ['抓']],
  [/切|剁|片|改刀|掰/, ['，大小厚薄尽量一致', '，按纹理下刀更省力', '，刀口利落别来回拉'], ['切', '厚']],
  [/煎|烙|摊/, ['，一面定型再翻另一面', '，锅底刷薄油防粘', '，下锅后先别挪动'], ['煎', '翻']],
  [/炸/, ['，分批下锅保持油温', '，下锅后先别急着翻动', '，油面冒小泡就够热'], ['炸', '翻']],
  [/炒|煸|爆香|翻炒/, ['，不断翻动让香气均匀散出', '，火别太旺以免表面先焦', '，炒到边缘微微透明', '，锅气上来就快翻两下'], ['炒', '翻']],
  [/炖|焖|煨|煲/, ['，加盖保持小火慢煨', '，汤汁保持微滚不翻滚', '，中途只翻一两次'], []],
  [/煮|烧开|煮沸|煮开/, ['，保持微沸不要大滚', '，撇净表面浮沫再继续', '，水位不够补点热水'], ['煮']],
  [/蒸/, ['，水开后上锅再计时', '，中途不要频繁开盖', '，盘底垫高让蒸汽走通'], ['蒸']],
  [/拌|调成|调和|搅匀/, ['，顺同一个方向拌匀', '，分次加入更容易化开', '，先干后湿更顺手'], ['拌']],
  [/淋|浇|勾芡/, ['，沿锅边淋入并快速翻匀', '，边淋边搅避免结块', '，分两次淋更匀'], ['淋']],
  [/揉|搓/, ['，揉到表面光滑不粘手', '，力道均匀慢慢整形', '，面团回软再继续'], ['揉']],
  [/冷藏|静置|醒发|松弛/, ['，让食材充分松弛', '，盖好避免表面风干', '，时间到再看状态'], ['静置']],
  [/烤|烘/, ['，中途转动烤盘使上色均匀', '，观察表面上色即取出', '，炉温先预热到位'], ['烤']],
  [/调味|加盐|补盐/, ['，尝味后按需补足咸淡', '，少量多次调整更稳妥', '，先淡后咸好收口'], ['调']],
  [/关火|出锅|起锅|盛出|装盘|撒上|点缀/, ['，趁热装盘上桌', '，出锅前再核对一次咸淡', '，摆好再端走'], ['装盘', '出锅']],
  [/洗|择/, ['，逐片冲洗掉泥沙', '，洗净后沥去多余水分', '，老叶黄叶顺手摘掉'], ['洗']],
  [/搅拌|打散/, ['，搅到质地完全均匀', '，速度放慢避免起泡', '，边搅边刮盆边'], ['搅']],
  [/刮|削|去皮/, ['，刮到表面见白', '，削掉的厚度尽量均匀', '，皮下的白膜也去掉'], ['刮', '削']],
  [/抹|刷/, ['，抹匀不留死角', '，薄薄一层即可', '，边角也要带到'], ['抹', '刷']],
  [/擀|压扁|压成|按扁/, ['，厚薄推到均匀', '，边缘不要留太厚', '，中途撒点干粉防粘'], ['擀', '压']],
  [/包|收口|封口/, ['，收口捏紧免得漏馅', '，边上不要沾到油水', '，馅量别装太满'], ['包', '收口']],
  [/翻松|翻拌|摊开/, ['，从底部翻起免得压碎', '，动作放轻保持形状', '，翻完再整平表面'], ['翻']],
  [/收汁|收浓|收干/, ['，收到汤汁挂在食材上', '，中途翻动免得糊底', '，火调到中小档'], ['收']],
  [/过筛|筛/, ['，筛到没有结块', '，边筛边拌匀', '，筛网上剩的粗粒弃掉'], ['筛']],
  [/晾|吹干|风干/, ['，晾到表面不粘手', '，翻面让水分走匀', '，通风处放一会儿'], ['晾', '翻']],
  [/挤|攥|压出/, ['，挤到不再滴水', '，力道均匀别挤散', '，分两次挤更彻底'], ['挤', '压']],
  [/铺|摊平|码放|码入/, ['，铺平让受热一致', '，留出缝隙不要叠压', '，一层铺完再铺下一层'], ['铺']],
  [/倒进|转入|移入/, ['，刮净锅底的汤汁一起倒', '，沿着容器边慢慢倒', '，倒完晃一晃让它铺匀'], ['倒']],
];

// tip 短语补足（5~15 字区间）
const TIP_RULES = [
  [/切|剁|片|改刀|掰/, ['刀工尽量一致，受热才均匀', '逆着纹理下刀，口感更嫩', '切好泡水防氧化变黑']],
  [/焯|汆|冷水下锅/, ['焯水别过久，断生就捞出', '冷水下锅才逼得出浮沫', '焯完别用冷水猛冲']],
  [/炒|煸|爆香|翻炒/, ['锅要够热再下料，免得出水', '分批下锅比一次堆满更香', '闻到香味就进下一步']],
  [/煮|烧开|煮沸|炖|焖|煨|煲/, ['保持微沸，汤色才清亮', '水量一次加足，中途别添冷水', '小火慢走，味道才厚']],
  [/蒸/, ['水开再上锅，冒气开始计时', '中途别开盖，免得塌陷', '盘底垫高受热更匀']],
  [/腌|上浆|码味|抓匀/, ['腌够时间再下锅，入味才透', '抓匀后静置一会儿更嫩', '腌料别一次全倒进去']],
  [/拌|调成|调和|搅匀|淋|浇|勾芡/, ['先液体后固体，更容易拌匀', '调味分次加，咸淡好收', '边拌边尝，差一点就补']],
  [/煎|烙|炸|摊/, ['下锅前擦干表面，油才不溅', '油温不够就先别下锅', '定型前别去挪动它']],
  [/烤|烘/, ['炉温先预热到位再进盘', '上色过快就盖锡纸', '出炉先晾一会儿再切']],
  [/装盘|盛出|撒上|点缀|关火|出锅|起锅/, ['出锅前再调一次咸淡', '趁热装盘，香气更足', '摆盘留出边距更好看']],
  [/洗|择|浸泡|泡软|泡发|泡开|沥干|控干/, ['洗净后沥水，免得下锅炸油', '泡发中途换水更干净', '水分控干再下锅']],
  [/揉|搓|擀|压扁|压成|包|收口|封口/, ['面团松弛到位再整形', '收口捏紧，蒸时才不漏', '厚度均匀熟得才一致']],
  [/冷藏|静置|醒发|松弛/, ['时间到再看状态，别提前动它', '盖好保湿，表面才不干', '低温静置风味更融合']],
  [/过筛|筛|抹|刷|刮|削|去皮/, ['过筛后口感更细', '薄薄一层就够，别堆太厚', '处理干净杂质再去皮']],
];

const pick = (rule, base, used) => {
  if (!rule) return null;
  const opts = rule[1].filter((o) => !(rule[2] || []).some((ch) => base.includes(ch) && o.includes(ch)));
  if (!opts.length) return null;
  return opts.slice().sort((a, b) => (used.get(a) || 0) - (used.get(b) || 0))[0];
};
const findRule = (rules, base) => {
  let best = null;
  for (const r of rules) {
    const m = [...base.matchAll(new RegExp(r[0].source, 'g'))];
    if (m.length) {
      const pos = m[m.length - 1].index;
      if (!best || pos > best.pos) best = { pos, rule: r };
    }
  }
  return best ? best.rule : null;
};

const stat = { docs: 0, stepFixed: 0, stepByRule: 0, stepKept: 0, cueFixed: 0, cueKept: 0, tipFixed: 0, tipByRule: 0, tipKept: 0, listFixed: 0, listKept: 0, originFixed: 0 };
const keptList = [];
const showDoc = [];
const globalUsed = new Map();

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  let changed = false;
  const used = new Map();
  const log = [];
  let i = -1;

  for (const s of d.steps || []) {
    i++;
    if (typeof s.text === 'string') {
      const ns = strip(s.text);
      if (ns !== s.text) {
        changed = true;
        stat.stepFixed++;
        let final = ns;
        if (ns.length < 20) {
          const base = ns.replace(/。$/, '').replace(/[，,]$/, '');
          const add = pick(findRule(STEP_RULES, base), base, used);
          if (add) {
            final = base + add + '。';
            used.set(add, (used.get(add) || 0) + 1);
            globalUsed.set(add, (globalUsed.get(add) || 0) + 1);
            stat.stepByRule++;
          } else {
            stat.stepKept++;
            final = s.text;
            if (keptList.length < 600) keptList.push({ type: 'step', id: d.id, idx: i, text: ns });
          }
        }
        if (SHOW && d.id === SHOW) log.push({ before: s.text, after: final });
        s.text = final;
      }
    }
    if (typeof s.visual_cue === 'string') {
      const nc = strip(s.visual_cue);
      if (nc !== s.visual_cue) {
        changed = true;
        if (nc.length >= 8) {
          s.visual_cue = nc;
          stat.cueFixed++;
        } else {
          stat.cueKept++;
          if (keptList.length < 600) keptList.push({ type: 'cue', id: d.id, idx: i, text: nc });
        }
      }
    }
    if (typeof s.tip === 'string') {
      const nt = strip(s.tip);
      if (nt !== s.tip) {
        changed = true;
        stat.tipFixed++;
        if (nt.length >= 5) {
          s.tip = nt;
        } else {
          const base = typeof s.text === 'string' ? s.text : '';
          const add = pick(findRule(TIP_RULES, base), base, used);
          if (add && add.length >= 5) {
            s.tip = add + '。';
            used.set(add, (used.get(add) || 0) + 1);
            globalUsed.set(add, (globalUsed.get(add) || 0) + 1);
            stat.tipByRule++;
          } else {
            stat.tipKept++;
            s.tip = s.tip;
            if (keptList.length < 600) keptList.push({ type: 'tip', id: d.id, idx: i, text: nt || s.tip });
          }
        }
      }
    }
  }
  for (const key of ['tips', 'common_mistakes', 'variations', 'substitutions']) {
    if (Array.isArray(d[key])) {
      d[key] = d[key].map((x) => {
        if (typeof x !== 'string') return x;
        const nx = strip(x);
        if (nx !== x) {
          changed = true;
          if (nx.length >= 15) {
            stat.listFixed++;
            return nx;
          }
          stat.listKept++;
          if (keptList.length < 600) keptList.push({ type: key, id: d.id, text: nx });
        }
        return x;
      });
    }
  }
  if (typeof d.origin_note === 'string') {
    const no = strip(d.origin_note);
    if (no !== d.origin_note && no.length >= 40) {
      changed = true;
      stat.originFixed++;
      d.origin_note = no;
    }
  }
  if (SHOW && d.id === SHOW) showDoc.push({ id: d.id, log });
  if (changed && APPLY) {
    stat.docs++;
    const crlf = raw.includes('\r\n');
    const trailing = raw.endsWith('\n');
    let out = JSON.stringify(d, null, 2);
    if (crlf) out = out.replace(/\n/g, '\r\n');
    if (trailing) out += crlf ? '\r\n' : '\n';
    fs.writeFileSync(f, out, 'utf8');
  }
}

const top = [...globalUsed.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
if (!APPLY) fs.writeFileSync(path.join(ROOT, 'temp_kept.json'), JSON.stringify(keptList, null, 1), 'utf8');
console.log(JSON.stringify({ apply: APPLY, stat, top, keptSample: keptList.slice(0, 6), show: showDoc }, null, 1));
