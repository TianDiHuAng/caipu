// dry-run：检查 JSON.stringify(d, null, 2) 是否与原文件格式一致（避免重写引入全文件 diff）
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

let same = 0;
const diffs = [];
for (const f of files.slice(0, 300)) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  const out = JSON.stringify(d, null, 2) + '\n';
  if (out === raw) same++;
  else if (diffs.length < 2) {
    const a = raw.split('\n');
    const b = out.split('\n');
    let i = 0;
    while (i < Math.max(a.length, b.length) && a[i] === b[i]) i++;
    diffs.push({ file: path.basename(f), rawLine: a[i], newLine: b[i], rawLen: raw.length, newLen: out.length });
  }
}
console.log(JSON.stringify({ checked: Math.min(300, files.length), identical: same, diffs }, null, 2));
