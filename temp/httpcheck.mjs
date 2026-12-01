const urls = ["http://127.0.0.1:4000/api/v1/meta","http://127.0.0.1:4000/api/v1/recipes?limit=1","http://127.0.0.1:3000/","http://127.0.0.1:3000/cuisines","http://127.0.0.1:3000/categories","http://127.0.0.1:3000/recipes/baiqie-ji","http://127.0.0.1:3000/recipes/baiqie-ji/print","http://127.0.0.1:3000/sitemap.xml","http://127.0.0.1:3000/robots.txt"];
for (const u of urls) {
  try {
    const r = await fetch(u);
    const t = await r.text();
    console.log(`${u} -> ${r.status} (${t.length} bytes)` + (u.includes('/recipes/baiqie-ji') && !u.includes('print') ? (t.includes('schema.org') ? ' [含JSON-LD]' : ' [无JSON-LD]') : ''));
  } catch (e) { console.log(`${u} -> ERROR ${e.message}`); }
}