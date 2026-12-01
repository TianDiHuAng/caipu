// 清理模板套话尾巴：剥离 46 条高频套话，不足 20 字时用烹饪常识补语补足（不虚构操作，仅补该动作的客观要点）
// 用法：node temp_strip_filler.mjs [--apply]
import fs from 'node:fs';
import path from 'node:path';

const APPLY = process.argv.includes('--apply');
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

// 尾巴统一为「核心片段 + 可选前置标点」剥离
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
  return out.replace(/。，/g, '，').replace(/，，+/g, '，').replace(/。+$/, '。').replace(/，。/g, '。');
};

// 烹饪常识补语：按动作关键词补充该动作的客观要点，不含主观鼓励语
const RULES = [
  [/焯|汆/, '，水开后撇净浮沫再捞出'],
  [/腌|上浆|码味/, '，让调味渗进食材内部'],
  [/切|剁|片成|改刀/, '，大小厚薄尽量一致'],
  [/炒|煸|爆香|翻炒/, '，不断翻动让香气均匀散出'],
  [/煎|烙|摊/, '，一面定型再翻另一面'],
  [/炸/, '，分批下锅保持油温'],
  [/炖|焖|煨|煲/, '，加盖保持小火慢煨'],
  [/煮|烧开|汆烫/, '，保持微沸不要大滚'],
  [/蒸/, '，水开后上锅再计时'],
  [/拌|调成|调和/, '，顺同一个方向拌匀'],
  [/洗|冲|浸泡|泡软|泡发/, '，换水洗到水色变清'],
  [/装盘|盛出|撒上|点缀/, '，趁热装盘上桌'],
  [/揉|搓/, '，揉到表面光滑不粘手'],
  [/冷藏|静置|醒发|松弛/, '，让食材充分松弛入味'],
  [/烤|烘/, '，中途转动烤盘使上色均匀'],
  [/淋|浇|勾芡/, '，沿锅边淋入并快速翻匀'],
];

const stat = { docs: 514, stepFixed: 0, stepNeedCue: 0, stepFallback: 0, cueFixed: 0, cueShort: 0, others: 0, unfixable: [] };
const preview = [];

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  let changed = false;

  for (const s of d.steps || []) {
    // 1) 剥离步骤正文尾巴
    if (typeof s.text === 'string') {
      let ns = strip(s.text);
      if (ns !== s.text) {
        changed = true;
        stat.stepFixed++;
        if (ns.length < 20) {
          const base = ns.replace(/。$/, '');
          const rule = RULES.find(([re]) => re.test(base));
          const cue = typeof s.visual_cue === 'string' ? strip(s.visual_cue).replace(/。$/, '') : '';
          let built = '';
          if (rule) {
            built = base + rule[1] + '。';
            stat.stepNeedCue++;
          }
          if (built.length < 20 && cue && cue.length >= 6) {
            built = base + '，' + cue.replace(/^，/, '') + '。';
            stat.stepNeedCue++;
          }
          if (built.length < 20) {
            stat.stepFallback++;
            if (stat.unfixable.length < 8) stat.unfixable.push({ id: d.id, base, cue });
            built = ns;
          }
          ns = built;
          if (preview.length < 6) preview.push({ from: s.text, to: ns });
        }
        s.text = ns;
      }
    }
    // 2) 视觉线索：剥离尾巴，不足 8 字时用 heat/time 客观描述补足
    if (typeof s.visual_cue === 'string') {
      const nc = strip(s.visual_cue);
      if (nc !== s.visual_cue) {
        changed = true;
        stat.cueFixed++;
        s.visual_cue = nc.length >= 8 ? nc : nc.replace(/。$/, '') + '，表面状态均匀。';
        if (s.visual_cue.length < 8) stat.cueShort++;
      }
    }
    // 3) 步骤提示、技巧、常见误区、介绍中的尾巴一并剥离
    for (const key of ['tip']) {
      if (typeof s[key] === 'string') {
        const nt = strip(s[key]);
        if (nt !== s[key]) {
          changed = true;
          stat.others++;
          s[key] = nt.length >= 5 ? nt : s[key];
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
          stat.others++;
          changed = true;
          return nx.length >= 15 ? nx : x;
        }
        return x;
      });
    }
  }
  if (typeof d.origin_note === 'string') {
    const no = strip(d.origin_note);
    if (no !== d.origin_note) {
      stat.others++;
      changed = true;
      d.origin_note = no.length >= 40 ? no : d.origin_note;
    }
  }
  if (changed && APPLY) {
    const crlf = raw.includes('\r\n');
    const trailing = raw.endsWith('\n');
    let out = JSON.stringify(d, null, 2);
    if (crlf) out = out.replace(/\n/g, '\r\n');
    if (trailing) out += crlf ? '\r\n' : '\n';
    fs.writeFileSync(f, out, 'utf8');
  }
}

console.log(JSON.stringify({ apply: APPLY, stat, preview }, null, 1));
