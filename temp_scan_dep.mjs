import fs from 'node:fs';
import path from 'node:path';
const ROOT = process.cwd();
const tails = JSON.parse(fs.readFileSync(path.join(ROOT, 'temp_tails.json'), 'utf8'));
const patterns = tails.map((t) => t.replace(/^[，,。；;]/, ''));
const extra = ['状态稳定', '。，', '，。'];
const stat = {};
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.json')) {
      const txt = fs.readFileSync(p, 'utf8');
      let hit = 0;
      for (const k of patterns) if (txt.includes(k)) hit++;
      for (const k of extra) if (txt.includes(k)) hit++;
      const rel = path.relative(path.join(ROOT, 'data', 'recipes'), dir).replace(/\\/g, '/');
      stat[rel] = stat[rel] || { files: 0, hits: 0 };
      stat[rel].files++;
      if (hit) stat[rel].hits++;
    }
  }
};
walk(path.join(ROOT, 'data', 'recipes'));
const rows = Object.entries(stat).filter(([, v]) => v.hits > 0).sort((a, b) => b[1].hits - a[1].hits);
const totalFiles = Object.values(stat).reduce((s, v) => s + v.files, 0);
const totalHits = rows.reduce((s, [, v]) => s + v.hits, 0);
console.log(JSON.stringify({ totalFiles, dirsWithHit: rows.length, filesWithHit: totalHits, rows }, null, 1));
