import { createDb } from './apps/api/src/db.ts';
import { listRecipes } from './apps/api/src/query.ts';

const db = createDb();
const r = listRecipes(db, { q: '豆腐', pageSize: 100 });
console.log('total=', r.total);
const idx = r.items.findIndex((x) => x.id === 'mapo-doufu');
console.log('mapo-doufu index in first100 =', idx);
console.log(r.items.slice(0, 25).map((x, i) => `${i}:${x.id}:${x.name.zh}`).join('\n'));
const mains = ['豆腐', '嫩豆腐', '北豆腐', '老豆腐', '内酯豆腐'];
for (const m of mains) {
  const r2 = listRecipes(db, { ingredient: m, pageSize: 100 });
  console.log(`ingredient=${m} total=${r2.total} hasMapo=${r2.items.some((x) => x.id === 'mapo-doufu')}`);
}
