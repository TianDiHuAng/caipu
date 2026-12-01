// 修复 P6 抽检发现的时间口径问题：步骤时长合计超出 total 容差（15%+10min）的菜谱，
// 按 DECISIONS 口径（total = prep + cook）上调 total，并把增量加到 prep（含等待工序）或 cook（连续烹调）。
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

const WAIT = /腌|浸泡|泡发|泡软|冷藏|冷冻|静置|醒发|发酵|晾|冷却|放凉|解冻/;
const fixed = [];
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  const steps = d.steps || [];
  const stepSum = steps.reduce((a, s) => a + (s.time_min || 0), 0);
  const t = d.time || {};
  const total = t.total_min || 0;
  if (!total) continue;
  const tolerance = Math.max(10, Math.round(total * 0.15));
  if (stepSum <= total + tolerance) continue;

  const newTotal = Math.max(total, Math.ceil(stepSum / 5) * 5);
  const delta = newTotal - total;
  const hasWait = steps.some((s) => WAIT.test(s.text || ''));
  let prep = t.prep_min || 0;
  let cook = t.cook_min || 0;
  if (hasWait && prep + delta <= 1440) prep += delta;
  else cook += delta;

  d.time = { ...t, prep_min: prep, cook_min: cook, total_min: newTotal };
  // 保留原文件换行风格：104/3021 个文件为 CRLF，其余 LF
  const crlf = raw.includes('\r\n');
  const trailing = raw.endsWith('\n');
  let out = JSON.stringify(d, null, 2);
  if (crlf) out = out.replace(/\n/g, '\r\n');
  if (trailing) out += crlf ? '\r\n' : '\n';
  fs.writeFileSync(f, out, 'utf8');
  fixed.push({ id: d.id, before: { prep: t.prep_min, cook: t.cook_min, total }, after: { prep, cook, total: newTotal }, stepSum, to: hasWait ? 'prep' : 'cook' });
}
console.log(JSON.stringify({ fixedCount: fixed.length, sample: fixed.slice(0, 8) }, null, 2));
