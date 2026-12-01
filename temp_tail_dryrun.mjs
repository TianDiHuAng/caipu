// 导出高频模板尾巴清单，并 dry-run 评估删除后各字段是否仍满足 schema 最小长度
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MIN_N = 20;
const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.json')) files.push(p);
  }
}
walk(path.join(ROOT, 'data', 'recipes'));

const counter = new Map();
function tally(s) {
  if (typeof s !== 'string') return;
  const parts = s.split(/(?<=[。！？；])/).filter((x) => x.trim());
  if (parts.length < 2) return;
  const last = parts[parts.length - 1].trim();
  if (last.length < 4 || last.length > 18) return;
  counter.set(last, (counter.get(last) || 0) + 1);
}

const docs = [];
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
  docs.push(d);
  for (const s of d.steps || []) {
    tally(s.text);
    tally(s.tip);
    tally(s.visual_cue);
  }
  for (const t of d.tips || []) tally(t);
  for (const t of d.common_mistakes || []) tally(t);
  tally(d.origin_note);
}

const tails = [...counter.entries()].filter(([, n]) => n >= MIN_N).map(([k]) => k);
fs.writeFileSync(path.join(ROOT, 'temp_tails.json'), JSON.stringify(tails, null, 1), 'utf8');

// 统一为「可剥离片段」：去掉开头标点，允许前置 ，/。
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
  return out;
};

const lens = { stepShort: 0, cueShort: 0, tipShort: 0, tipsShort: 0, originShort: 0 };
const samples = [];
let touched = 0;
for (const d of docs) {
  let t = false;
  for (const s of d.steps || []) {
    if (typeof s.text === 'string') {
      const ns = strip(s.text);
      if (ns !== s.text) {
        t = true;
        const len = ns.length;
        if (len < 20) {
          lens.stepShort++;
          if (samples.length < 5) samples.push({ id: d.id, kind: 'step', before: s.text, after: ns, len });
        }
      }
    }
    if (typeof s.visual_cue === 'string') {
      const ns = strip(s.visual_cue);
      if (ns !== s.visual_cue) {
        t = true;
        const zh = (ns.match(/[\u4e00-\u9fa5]/g) || []).length;
        if (zh < 8) lens.cueShort++;
      }
    }
    if (typeof s.tip === 'string' && strip(s.tip) !== s.tip) t = true;
  }
  for (const k of ['tips', 'common_mistakes']) {
    for (const x of d[k] || []) if (typeof x === 'string' && strip(x) !== x) t = true;
  }
  if (typeof d.origin_note === 'string' && strip(d.origin_note) !== d.origin_note) t = true;
  if (t) touched++;
}
console.log(JSON.stringify({ tailsCount: tails.length, touchedDocs: touched, lens, samples }, null, 1));
