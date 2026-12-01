// 语义复核抽样：输出指定菜谱的关键内容摘要，供 Agent 判断做法是否正宗、有无随意改良
import fs from 'node:fs';
import path from 'node:path';

const ids = process.argv.slice(2);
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
const index = new Map();
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
  index.set(d.id, d);
}
for (const id of ids) {
  const d = index.get(id);
  if (!d) {
    console.log(`### ${id} 未找到`);
    continue;
  }
  console.log(`### ${id} / ${d.name.zh} (${d.name.en}) | ${d.cuisine.region}/${d.cuisine.style} | ${d.category.join(',')} | ${d.time.total_min}min | 难度${d.difficulty}`);
  console.log(`origin_note: ${d.origin_note}`);
  console.log(`配料: ${d.ingredients.map((g) => `${g.group}[${g.items.map((i) => `${i.name}${i.amount}${i.unit}`).join(' ')}]`).join(' ')}`);
  console.log(`步骤: ${d.steps.map((s) => `${s.n}.${s.text}(${s.time_min}min,${s.heat})`).join(' | ')}`);
  console.log(`风味: ${d.flavor.join(',')} | 安全: ${(d.food_safety_notes || []).join(' / ')}`);
  console.log('');
}
