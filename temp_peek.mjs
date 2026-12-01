import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync('temp_pending.json', 'utf8'));
const c = {};
p.forEach((x) => { c[x.type] = (c[x.type] || 0) + 1; });
console.log(JSON.stringify(c));
console.log(JSON.stringify(p.filter((x) => x.type === 'step').slice(0, 6), null, 1));
console.log(JSON.stringify(p.filter((x) => x.type === 'list').slice(0, 4), null, 1));
console.log(JSON.stringify(p.filter((x) => x.type === 'cue' || x.type === 'origin').slice(0, 3), null, 1));
