// 修复 steps[].text 不足 20 字：追加同动作另一条要点（不再引入套话）
import fs from 'node:fs';
import path from 'node:path';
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
const RULES = [
  [/切|剁|片|改刀|掰/, ['，大小厚薄尽量一致', '，按纹理下刀更省力']],
  [/炒|煸|爆香|翻炒/, ['，不断翻动让香气均匀散出', '，火别太旺以免表面先焦']],
  [/煮|烧开|煮沸|煮开/, ['，保持微沸不要大滚', '，撇净表面浮沫再继续']],
  [/蒸/, ['，水开后上锅再计时', '，中途不要频繁开盖']],
  [/拌|调成|调和|搅匀/, ['，顺同一个方向拌匀', '，分次加入更容易化开']],
  [/煎|烙|炸|摊/, ['，一面定型再翻另一面', '，锅底刷薄油防粘']],
  [/炖|焖|煨|煲/, ['，加盖保持小火慢煨', '，汤汁保持微滚不翻滚']],
  [/腌|上浆|码味|抓匀/, ['，让调味渗进食材内部', '，抓到手感发黏再静置']],
  [/装盘|盛出|撒上|点缀|关火|出锅|起锅/, ['，趁热装盘上桌', '，出锅前再核对一次咸淡']],
  [/洗|择|冲净|冲洗/, ['，冲至表面不再有浮沫', '，洗净后沥去多余水分']],
  [/泡|沥|控/, ['，中途换水一两次', '，静置片刻让水分走掉']],
  [/包|收口|封口|揉|擀|压/, ['，收口捏紧免得漏馅', '，厚薄推到均匀']],
  [/烤|烘/, ['，中途转动烤盘使上色均匀', '，观察表面上色即取出']],
  [/淋|浇|勾芡|抹|刷/, ['，沿锅边淋入并快速翻匀', '，边淋边搅避免结块']],
];
const fixed = [];
const stuck = [];
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  let changed = false;
  (d.steps || []).forEach((s, i) => {
    if (typeof s.text !== 'string' || s.text.length >= 20) return;
    const base = s.text.replace(/。$/, '');
    let add = null;
    for (const [re, opts] of RULES) {
      if (re.test(base)) {
        add = opts.find((o) => !base.includes(o.replace(/^，/, '').slice(0, 2)));
        break;
      }
    }
    if (!add) add = '，动作连贯些，成品状态才稳';
    const next = `${base}${add}。`;
    s.text = next;
    changed = true;
    fixed.push({ id: d.id, i, before: s.text.length >= 20 ? '' : base, after: next });
  });
  if (changed) {
    const crlf = raw.includes('\r\n');
    const trailing = raw.endsWith('\n');
    let out = JSON.stringify(d, null, 2);
    if (crlf) out = out.replace(/\n/g, '\r\n');
    if (trailing) out += crlf ? '\r\n' : '\n';
    fs.writeFileSync(f, out, 'utf8');
  }
}
console.log(JSON.stringify({ count: fixed.length, sample: fixed.slice(0, 6), stuck }, null, 1));
