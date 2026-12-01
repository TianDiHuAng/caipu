// 清理模板套话 v4：剥离高频套话；不足 20 字时按「最靠后的动作」补客观要点，避开与 base 重复的动词
// 用法：node temp_strip_v4.mjs [--apply] [--show <id>]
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

const RULES = [
  [/冷水下锅/, ['，随水温升高慢慢逼出血沫', '，水沸前把浮沫撇掉'], ['水']],
  [/冲净|冲洗|冲一下|冲去/, ['，冲至表面不再有浮沫', '，边冲边轻搓表面'], ['冲']],
  [/浸泡|泡软|泡发|泡开/, ['，中途换水一两次', '，泡到中心没有硬芯'], ['泡']],
  [/沥干|控干|沥去|沥净/, ['，摊开晾到表面不见水光', '，静置片刻让水分走掉'], ['沥', '晾']],
  [/焯|汆/, ['，水开后撇净浮沫再捞出', '，断生立刻捞出过凉'], ['焯', '捞']],
  [/腌|上浆|码味|抓匀/, ['，让调味渗进食材内部', '，抓到手感发黏再静置'], ['抓']],
  [/切|剁|片|改刀|掰/, ['，大小厚薄尽量一致', '，按纹理下刀更省力'], ['切', '厚']],
  [/煎|烙|摊/, ['，一面定型再翻另一面', '，锅底刷薄油防粘'], ['煎', '翻']],
  [/炸/, ['，分批下锅保持油温', '，下锅后先别急着翻动'], ['炸', '翻']],
  [/炒|煸|爆香|翻炒/, ['，不断翻动让香气均匀散出', '，火别太旺以免表面先焦', '，炒到边缘微微透明'], ['炒', '翻']],
  [/炖|焖|煨|煲/, ['，加盖保持小火慢煨', '，汤汁保持微滚不翻滚'], []],
  [/煮|烧开|煮沸|煮开/, ['，保持微沸不要大滚', '，撇净表面浮沫再继续'], ['煮']],
  [/蒸/, ['，水开后上锅再计时', '，中途不要频繁开盖'], ['蒸']],
  [/拌|调成|调和|搅匀/, ['，顺同一个方向拌匀', '，分次加入更容易化开'], ['拌']],
  [/淋|浇|勾芡/, ['，沿锅边淋入并快速翻匀', '，边淋边搅避免结块'], ['淋']],
  [/揉|搓/, ['，揉到表面光滑不粘手', '，力道均匀慢慢整形'], ['揉']],
  [/冷藏|静置|醒发|松弛/, ['，让食材充分松弛', '，盖好避免表面风干'], ['静置']],
  [/烤|烘/, ['，中途转动烤盘使上色均匀', '，观察表面上色即取出'], ['烤']],
  [/调味|加盐|补盐/, ['，尝味后按需补足咸淡', '，少量多次调整更稳妥'], ['调']],
  [/关火|出锅|起锅|盛出|装盘|撒上|点缀/, ['，趁热装盘上桌', '，出锅前再核对一次咸淡'], ['装盘', '出锅']],
  [/洗|择/, ['，逐片冲洗掉泥沙', '，洗净后沥去多余水分'], ['洗']],
  [/搅拌|打散/, ['，搅到质地完全均匀', '，速度放慢避免起泡'], ['搅']],
  [/刮|削|去皮/, ['，刮到表面见白', '，削掉的厚度尽量均匀'], ['刮', '削']],
  [/抹|刷/, ['，抹匀不留死角', '，薄薄一层即可'], ['抹', '刷']],
  [/擀|压扁|压成|按扁/, ['，厚薄推到均匀', '，边缘不要留太厚'], ['擀', '压']],
  [/包|收口|封口/, ['，收口捏紧免得漏馅', '，边上不要沾到油水'], ['包', '收口']],
  [/翻松|翻拌|摊开/, ['，从底部翻起免得压碎', '，动作放轻保持形状'], ['翻']],
  [/收汁|收浓|收干/, ['，收到汤汁挂在食材上', '，中途翻动免得糊底'], ['收']],
  [/过筛|筛/, ['，筛到没有结块', '，边筛边拌匀'], ['筛']],
  [/晾|吹干|风干/, ['，晾到表面不粘手', '，翻面让水分走匀'], ['晾', '翻']],
  [/挤|攥|压出/, ['，挤到不再滴水', '，力道均匀别挤散'], ['挤', '压']],
  [/铺|摊平|码放|码入/, ['，铺平让受热一致', '，留出缝隙不要叠压'], ['铺']],
  [/倒进|转入|移入/, ['，刮净锅底的汤汁一起倒', '，沿着容器边慢慢倒'], ['倒']],
];

const stat = { docs: 0, stepFixed: 0, byRule: 0, keptOld: 0, cueFixed: 0, cueKept: 0, tipFixed: 0, tipKept: 0, originFixed: 0 };
const keptList = [];
const showDoc = [];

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
          let best = null;
          for (const [re, opts, avoid] of RULES) {
            const m = [...base.matchAll(new RegExp(re.source, 'g'))];
            if (m.length) {
              const pos = m[m.length - 1].index;
              if (!best || pos > best.pos) best = { pos, opts, avoid };
            }
          }
          let opts = [];
          if (best) {
            const safe = best.opts.filter((o) => !best.avoid.some((ch) => base.includes(ch) && o.includes(ch)));
            opts = safe.slice().sort((a, b) => (used.get(a) || 0) - (used.get(b) || 0));
          }
          if (opts.length) {
            final = base + opts[0] + '。';
            used.set(opts[0], (used.get(opts[0]) || 0) + 1);
            stat.byRule++;
          } else {
            stat.keptOld++;
            if (keptList.length < 400) keptList.push({ id: d.id, idx: i, text: ns });
            final = s.text;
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
          if (SHOW && d.id === SHOW) log.push({ cueShort: nc });
        }
      }
    }
    if (typeof s.tip === 'string') {
      const nt = strip(s.tip);
      if (nt !== s.tip) {
        changed = true;
        if (nt.length >= 5) {
          s.tip = nt;
          stat.tipFixed++;
        } else {
          stat.tipKept++;
        }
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
          if (nx.length >= 15) {
            stat.tipFixed++;
            return nx;
          }
          stat.tipKept++;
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

if (!APPLY) fs.writeFileSync(path.join(ROOT, 'temp_kept.json'), JSON.stringify(keptList, null, 1), 'utf8');
console.log(JSON.stringify({ apply: APPLY, stat, keptSample: keptList.slice(0, 8), show: showDoc }, null, 1));
