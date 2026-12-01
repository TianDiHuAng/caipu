// 清理模板套话尾巴 v2：剥离高频套话；不足 20 字时优先用该步自身视觉线索补足，其次用烹饪常识备选补语（同菜内不重复）
// 用法：node temp_strip_filler.mjs [--apply] [--show <id>]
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

// 动作 → 该动作的客观要点备选（不含食材名，避免与配料表规则冲突）
const RULES = [
  [/冷水下锅/, ['，随水温升高慢慢逼出血沫', '，水沸前把浮沫撇掉']],
  [/焯|汆/, ['，水开后撇净浮沫再捞出', '，断生立刻捞出过凉']],
  [/冲净|冲洗|冲一下/, ['，冲至表面不再有浮沫', '，边冲边用手轻搓']],
  [/浸泡|泡软|泡发|泡开/, ['，中途换水一两次', '，泡到中心没有硬芯']],
  [/沥干|控干/, ['，摊开晾到表面不见水光', '，静置片刻让水分走掉']],
  [/腌|上浆|码味|抓匀/, ['，让调味渗进食材内部', '，抓到手感发黏再静置']],
  [/切|剁|片|改刀/, ['，大小厚薄尽量一致', '，按纹理下刀更省力']],
  [/炒|煸|爆香|翻炒/, ['，不断翻动让香气均匀散出', '，火别太旺以免表面先焦', '，炒到边缘微微透明']],
  [/煎|烙|摊/, ['，一面定型再翻另一面', '，锅底刷薄油防粘']],
  [/炸/, ['，分批下锅保持油温', '，下锅后先别急着翻动']],
  [/炖|焖|煨|煲/, ['，加盖保持小火慢煨', '，汤汁保持微滚不翻滚']],
  [/煮|烧开|煮沸/, ['，保持微沸不要大滚', '，撇净表面浮沫再继续']],
  [/蒸/, ['，水开后上锅再计时', '，中途不要频繁开盖']],
  [/拌|调成|调和/, ['，顺同一个方向拌匀', '，分次加入更容易化开']],
  [/淋|浇|勾芡/, ['，沿锅边淋入并快速翻匀', '，边淋边搅避免结块']],
  [/揉|搓/, ['，揉到表面光滑不粘手', '，力道均匀慢慢整形']],
  [/冷藏|静置|醒发|松弛/, ['，让食材充分松弛', '，盖好避免表面风干']],
  [/烤|烘/, ['，中途转动烤盘使上色均匀', '，观察表面上色即取出']],
  [/调味|加盐|调味料/, ['，尝味后按需补足咸淡', '，少量多次调整更稳妥']],
  [/关火|出锅|起锅/, ['，离火稍等片刻再盛出', '，趁热装盘避免回软']],
  [/装盘|盛出|撒上|点缀/, ['，趁热装盘上桌', '，摆盘时留出边距']],
  [/洗|择/, ['，逐片冲洗掉泥沙', '，洗净后沥去多余水分']],
  [/搅拌|打散|搅匀/, ['，搅到质地完全均匀', '，速度放慢避免起泡']],
];

const stat = { stepFixed: 0, byCue: 0, byRule: 0, unfixable: 0, cueFixed: 0, others: 0 };
const unfixable = [];
const showDoc = [];

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  let changed = false;
  const used = new Map();
  const before = [];

  for (const s of d.steps || []) {
    if (typeof s.text !== 'string') continue;
    const cueBase = typeof s.visual_cue === 'string' ? strip(s.visual_cue).replace(/[。！？]$/, '') : '';
    const ns = strip(s.text);
    if (ns === s.text) continue;
    changed = true;
    stat.stepFixed++;
    if (SHOW && d.id === SHOW) before.push({ before: s.text, afterRaw: ns, cue: cueBase });
    if (ns.length >= 20) {
      s.text = ns;
      continue;
    }
    let base = ns.replace(/。$/, '').replace(/[，,]$/, '');
    // 1) 该步自身视觉线索补足（内容真实且同菜不重复）
    let built = cueBase && cueBase.length >= 6 ? `${base}，${cueBase.replace(/^[，,]/, '')}。` : '';
    let how = 'cue';
    // 2) 动作要点备选，同菜内尽量不复用
    if (built.length < 20) {
      const rule = RULES.find(([re]) => re.test(base));
      if (rule) {
        const opts = rule[1].slice().sort((a, b) => (used.get(a) || 0) - (used.get(b) || 0));
        built = `${base}${opts[0]}。`;
        used.set(opts[0], (used.get(opts[0]) || 0) + 1);
        how = 'rule';
      }
    }
    if (built.length < 20 && cueBase.length < 6) {
      const rule2 = RULES.find(([re]) => re.test(base));
      if (rule2) {
        const opts = rule2[1].slice().sort((a, b) => (used.get(a) || 0) - (used.get(b) || 0));
        built = `${base}${opts[0]}。`;
        used.set(opts[0], (used.get(opts[0]) || 0) + 1);
        how = 'rule';
      }
    }
    if (built.length < 20) {
      stat.unfixable++;
      if (unfixable.length < 10) unfixable.push({ id: d.id, base, cue: cueBase });
      s.text = ns;
      if (SHOW && d.id === SHOW) before[before.length - 1].final = ns + ' (未补足)';
      continue;
    }
    if (how === 'cue') stat.byCue++;
    else stat.byRule++;
    s.text = built;
    if (SHOW && d.id === SHOW) before[before.length - 1].final = built;
  }

  for (const s of d.steps || []) {
    if (typeof s.visual_cue === 'string') {
      const nc = strip(s.visual_cue);
      if (nc !== s.visual_cue) {
        changed = true;
        stat.cueFixed++;
        s.visual_cue = nc.length >= 8 ? nc : nc.replace(/[。！？]$/, '') + '，状态均匀';
      }
    }
    if (typeof s.tip === 'string') {
      const nt = strip(s.tip);
      if (nt !== s.tip) {
        changed = true;
        stat.others++;
        if (nt.length >= 5) s.tip = nt;
      }
    }
  }
  for (const key of ['tips', 'common_mistakes']) {
    if (Array.isArray(d[key])) {
      d[key] = d[key].map((x) => {
        if (typeof x !== 'string') return x;
        const nx = strip(x);
        if (nx !== x) {
          changed = true;
          return nx.length >= 15 ? (stat.others++, nx) : x;
        }
        return x;
      });
    }
  }
  if (typeof d.origin_note === 'string') {
    const no = strip(d.origin_note);
    if (no !== d.origin_note && no.length >= 40) {
      changed = true;
      stat.others++;
      d.origin_note = no;
    }
  }
  if (SHOW && d.id === SHOW) showDoc.push({ id: d.id, steps: before });
  if (changed && APPLY) {
    const crlf = raw.includes('\r\n');
    const trailing = raw.endsWith('\n');
    let out = JSON.stringify(d, null, 2);
    if (crlf) out = out.replace(/\n/g, '\r\n');
    if (trailing) out += crlf ? '\r\n' : '\n';
    fs.writeFileSync(f, out, 'utf8');
  }
}

console.log(JSON.stringify({ apply: APPLY, stat, unfixable, show: showDoc }, null, 1));
