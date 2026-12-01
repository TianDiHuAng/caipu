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

const buckets = { '0': 0, '1-10': 0, '11-30': 0, '31-60': 0, '61-120': 0, '>120': 0 };
const worst = [];
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  const stepSum = (d.steps || []).reduce((a, s) => a + (s.time_min || 0), 0);
  const total = d.time?.total_min || 0;
  const diff = stepSum - total;
  if (diff <= 0) buckets['0']++;
  else if (diff <= 10) buckets['1-10']++;
  else if (diff <= 30) buckets['11-30']++;
  else if (diff <= 60) buckets['31-60']++;
  else if (diff <= 120) buckets['61-120']++;
  else {
    buckets['>120']++;
    worst.push({ id: d.id, stepSum, total, prep: d.time.prep_min, cook: d.time.cook_min, diff });
  }
}
worst.sort((a, b) => b.diff - a.diff);
console.log(JSON.stringify({ buckets, worstCount: worst.length, worstTop: worst.slice(0, 10) }, null, 2));
