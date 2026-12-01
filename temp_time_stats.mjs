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

let over = 0;
let total = 0;
let noteShort = 0;
let noEn = 0;
const samples = [];
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  total++;
  const stepSum = (d.steps || []).reduce((a, s) => a + (s.time_min || 0), 0);
  const t = d.time || {};
  if (stepSum > (t.total_min || 0)) {
    over++;
    if (samples.length < 5) samples.push({ id: d.id, stepSum, total: t.total_min, prep: t.prep_min, cook: t.cook_min });
  }
  if (!d.origin_note || d.origin_note.length < 15) noteShort++;
  if (!d.name?.en) noEn++;
}
console.log(JSON.stringify({ total, stepSumOverTotal: over, ratio: +(over / total).toFixed(3), noteShort, noEn, samples }, null, 2));
