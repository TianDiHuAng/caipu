// 自动挖掘模板填充尾巴：统计各文本字段最后一句短句的高频重复模式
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

const counter = new Map();
const examples = new Map();
function record(s, kind, id) {
  if (typeof s !== 'string') return;
  const parts = s.split(/(?<=[。！？；])/).filter((x) => x.trim());
  if (parts.length < 2) return;
  const last = parts[parts.length - 1].trim();
  if (last.length < 4 || last.length > 18) return;
  const key = last;
  counter.set(key, (counter.get(key) || 0) + 1);
  if (!examples.has(key)) examples.set(key, `${kind}:${id}`);
}

let total = 0;
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
  for (const s of d.steps || []) {
    record(s.text, 'step', d.id);
    total++;
    for (const t of [s.tip, s.visual_cue].filter(Boolean)) record(t, 'steptip', d.id);
  }
  for (const t of d.tips || []) record(t, 'tips', d.id);
  for (const t of d.common_mistakes || []) record(t, 'mistake', d.id);
  record(d.origin_note, 'origin', d.id);
}

const top = [...counter.entries()].filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]).slice(0, 40);
console.log(JSON.stringify({ files: files.length, distinctTails: counter.size, top: top.map(([k, n]) => ({ tail: k, n, eg: examples.get(k) })) }, null, 1));
