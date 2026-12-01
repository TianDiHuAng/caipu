// 统计模板填充语与标点断裂（"。，"）在步骤/介绍/提示中的分布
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

const FILL = /(下手别慌|注意别烧干|起锅前尝味|盖盖焖一会儿|时间掐准|份量心里有数|分量心里有数|慢慢来别急|翻动放轻|食材才不糊|口感才不发柴|味道才不闷|形状才完整|火候才均匀|风味才干净|表面才漂亮|细节才到位)/;
const BROKEN = /。，/;

let hitFiles = 0;
let brokenFiles = 0;
let fields = { step: 0, origin: 0, tip: 0, tips: 0, other: 0 };
const byCuisine = {};
const samples = [];
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const d = JSON.parse(raw.replace(/^\uFEFF/, ''));
  let hit = false;
  let broken = false;
  const check = (s) => typeof s === 'string' && (FILL.test(s) || BROKEN.test(s));
  for (const s of d.steps || []) {
    if (check(s.text)) { hit = true; fields.step++; }
    if (BROKEN.test(s.text || '')) broken = true;
    if (check(s.tip)) fields.tip++;
    if (check(s.visual_cue)) fields.other++;
  }
  if (check(d.origin_note)) { hit = true; fields.origin++; if (BROKEN.test(d.origin_note || '')) broken = true; }
  for (const t of d.tips || []) if (check(t)) { hit = true; fields.tips++; }
  for (const t of d.common_mistakes || []) if (check(t)) { hit = true; fields.other++; }
  if (hit) {
    hitFiles++;
    byCuisine[d.cuisine?.style] = (byCuisine[d.cuisine?.style] || 0) + 1;
    if (samples.length < 3) samples.push({ id: d.id, origin: (d.origin_note || '').slice(-30), step1: (d.steps?.[0]?.text || '').slice(-30) });
  }
  if (broken) brokenFiles++;
}
console.log(JSON.stringify({ total: files.length, hitFiles, brokenFiles, fields, cuisineCount: Object.keys(byCuisine).length, byCuisine, samples }, null, 2));
