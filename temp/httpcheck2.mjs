const r1 = await fetch("http://127.0.0.1:3000/?lang=en");
const t1 = await r1.text();
console.log("home?lang=en ->", r1.status, t1.includes("Cuisines") ? "[含英文导航]" : "[英文未生效]");
const r2 = await fetch("http://127.0.0.1:3000/recipes/baiqie-ji");
const t2 = await r2.text();
console.log("recipe zh ->", r2.status, t2.includes("份量") ? "[含份量换算控件]" : "[未找到份量控件]", t2.includes("人份") ? "[人份标注]" : "");