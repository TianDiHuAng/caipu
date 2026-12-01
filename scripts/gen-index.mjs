#!/usr/bin/env node
/**
 * 构建期索引生成器（默认模式与静态导出模式共用）。
 *
 * 产物：
 *  - apps/web/public/data/index.json          菜谱精简索引（列表/筛选/随机推荐用）
 *  - apps/web/public/data/search-index.json   检索文本（搜索页按需加载）
 *  - apps/web/public/data/by-ingredient.json  食材 key → 菜谱 id 列表（食材反查页按需加载）
 *  - apps/web/public/data/ingredients.json    食材词典（反查页用）
 *  - apps/web/lib/generated/taxonomy.ts       菜系/品类节点（构建期直接 import，含计数）
 *  - apps/web/lib/generated/recipe-ids.ts     全量菜谱 id（generateStaticParams 用）
 *  - apps/web/lib/generated/ingredient-keys.ts 全量食材 key（generateStaticParams 用）
 *  - apps/web/lib/generated/home.ts           首页最新 9 道 + 站点统计（首页零接口依赖）
 *
 * 直接读 data/recipes 下的 JSON 文件，不经过 API：避免 API 的 pageSize 上限（100）
 * 与数据库依赖，保证 CI 只需 checkout 代码即可生成索引。
 */
import { promises as fs, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pinyin } from 'pinyin-pro';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dataDir = process.env.CAIPU_DATA_DIR ? path.resolve(process.env.CAIPU_DATA_DIR) : path.join(root, 'data');
const webDir = path.join(root, 'apps', 'web');
const publicOut = path.join(webDir, 'public', 'data');
const genOut = path.join(webDir, 'lib', 'generated');
const recipesDir = path.join(dataDir, 'recipes');

async function walkJson(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await walkJson(full)));
    } else if (e.isFile() && e.name.endsWith('.json')) {
      out.push(full);
    }
  }
  return out;
}

/** 与 scripts/import.ts 的 buildSearchText 保持一致，保证静态检索与 API 检索同源 */
function buildSearchText(d, cuisineZh, catZh) {
  const parts = [];
  parts.push(d.name?.zh ?? '', d.name?.en ?? '', d.name?.original ?? '');
  const zhName = String(d.name?.zh ?? '');
  if (zhName) {
    try {
      parts.push(pinyin(zhName, { toneType: 'none', type: 'array' }).join(''));
      parts.push(pinyin(zhName, { pattern: 'first', toneType: 'none', type: 'array' }).join(''));
    } catch {
      /* 拼音库异常不影响主流程 */
    }
  }
  parts.push(cuisineZh.get(d.cuisine?.style) ?? d.cuisine?.style ?? '');
  for (const c of d.category ?? []) parts.push(catZh.get(c) ?? c, c);
  parts.push(...(d.flavor ?? []), ...(d.diet_tags ?? []), ...(d.tags ?? []));
  for (const g of d.ingredients ?? []) {
    for (const it of g.items ?? []) parts.push(it.name ?? '', it.name_en ?? '');
  }
  parts.push(d.serving_suggestion ?? '', d.origin_note ?? '');
  return parts.join(' ').toLowerCase().replace(/\s+/g, ' ').trim();
}

function toLiteral(value, indent = 0) {
  return JSON.stringify(value, null, 2).replace(/\n/g, '\n' + ' '.repeat(indent));
}

async function writeTs(file, banner, body) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, `// ${banner}\n// 本文件由 scripts/gen-index.mjs 自动生成，请勿手工编辑。\n${body}`, 'utf8');
}

async function main() {
  if (!existsSync(recipesDir)) {
    console.warn(`[gen-index] 未找到 ${recipesDir}，跳过索引生成（沿用仓库内已有索引文件）`);
    return;
  }

  const taxonomy = JSON.parse(await fs.readFile(path.join(dataDir, 'taxonomy.json'), 'utf8'));
  const dictRaw = JSON.parse(await fs.readFile(path.join(dataDir, 'ingredients.json'), 'utf8'));
  const cuisineZh = new Map(taxonomy.cuisines.map((c) => [c.slug, c.zh]));
  const catZh = new Map(taxonomy.categories.map((c) => [c.slug, c.zh]));

  const dictItems = Array.isArray(dictRaw) ? dictRaw : dictRaw.items ?? [];
  // 食材名（中文/英文/别名）→ 词典 key，用于把菜谱里的食材名归一化成 key
  const nameToKey = new Map();
  for (const it of dictItems) {
    nameToKey.set(String(it.zh), it.key);
    if (it.en) nameToKey.set(String(it.en).toLowerCase(), it.key);
    for (const a of it.aliases ?? []) nameToKey.set(String(a), it.key);
  }

  const files = (await walkJson(recipesDir)).sort();
  const items = [];
  const textPairs = [];
  const cuisineCount = new Map();
  const categoryCount = new Map();
  const ingredientCount = new Map();
  const byIngredient = new Map();
  let skipped = 0;

  for (const file of files) {
    let d;
    try {
      d = JSON.parse(await fs.readFile(file, 'utf8'));
    } catch (err) {
      throw new Error(`解析失败：${file} → ${err.message}`);
    }
    if (!d?.id) throw new Error(`缺少 id 字段：${file}`);
    if (d.status && d.status !== 'published') {
      skipped++;
      continue;
    }

    const cuisine = d.cuisine?.style ?? '';
    const region = d.cuisine?.region ?? '';
    const categories = Array.isArray(d.category) ? d.category : d.category ? [d.category] : [];
    const flavor = Array.isArray(d.flavor) ? d.flavor : [];
    const diet = Array.isArray(d.diet_tags) ? d.diet_tags : [];
    const allergens = Array.isArray(d.allergens) ? d.allergens : [];
    const totalMin = d.time?.total_min ?? null;

    // 食材 key 归一化（同一道菜内去重）
    const ingKeys = new Set();
    for (const g of d.ingredients ?? []) {
      for (const it of g.items ?? []) {
        const byZh = nameToKey.get(String(it.name ?? ''));
        const byEn = nameToKey.get(String(it.name_en ?? '').toLowerCase());
        const key = byZh ?? byEn;
        if (key) ingKeys.add(key);
      }
    }
    for (const k of ingKeys) ingredientCount.set(k, (ingredientCount.get(k) ?? 0) + 1);

    if (cuisine) cuisineCount.set(cuisine, (cuisineCount.get(cuisine) ?? 0) + 1);
    for (const c of categories) categoryCount.set(c, (categoryCount.get(c) ?? 0) + 1);

    items.push({
      id: d.id,
      zh: d.name?.zh ?? d.id,
      en: d.name?.en ?? '',
      cuisine,
      region,
      categories,
      difficulty: typeof d.difficulty === 'number' ? d.difficulty : null,
      total_min: totalMin,
      flavor,
      diet,
      allergens,
      _updated: d.updated_at ?? d.created_at ?? ''
    });
    for (const k of ingKeys) {
      const list = byIngredient.get(k) ?? [];
      list.push(d.id);
      byIngredient.set(k, list);
    }

    textPairs.push([d.id, buildSearchText(d, cuisineZh, catZh)]);
  }

  // 最新在前，同时间按 id 升序，保证构建产物稳定可复现；排序后去掉排序辅助字段，减小索引体积
  items.sort((a, b) => (a._updated === b._updated ? (a.id < b.id ? -1 : 1) : a._updated < b._updated ? 1 : -1));
  for (const it of items) delete it._updated;

  const generatedAt = new Date().toISOString();

  await fs.mkdir(publicOut, { recursive: true });
  await fs.writeFile(
    path.join(publicOut, 'index.json'),
    JSON.stringify({ generatedAt, total: items.length, items }),
    'utf8'
  );
  await fs.writeFile(
    path.join(publicOut, 'search-index.json'),
    JSON.stringify({ generatedAt, total: textPairs.length, items: textPairs }),
    'utf8'
  );
  await fs.writeFile(
    path.join(publicOut, 'ingredients.json'),
    JSON.stringify({
      generatedAt,
      total: dictItems.length,
      items: dictItems.map((it) => ({
        key: it.key,
        zh: it.zh,
        en: it.en ?? '',
        aliases: it.aliases ?? [],
        allergens: it.allergens ?? [],
        category: it.category ?? '',
        recipeCount: ingredientCount.get(it.key) ?? 0
      }))
    }),
    'utf8'
  );

  await fs.writeFile(
    path.join(publicOut, 'by-ingredient.json'),
    JSON.stringify({ generatedAt, keys: Object.fromEntries(byIngredient) }),
    'utf8'
  );

  const cuisineNodes = taxonomy.cuisines
    .map((c) => ({
      slug: c.slug,
      zh: c.zh,
      en: c.en ?? '',
      region: c.region ?? '',
      intro: c.intro ?? '',
      count: cuisineCount.get(c.slug) ?? 0
    }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
  const categoryNodes = taxonomy.categories
    .map((c) => ({
      slug: c.slug,
      zh: c.zh,
      en: c.en ?? '',
      desc: c.desc ?? '',
      count: categoryCount.get(c.slug) ?? 0
    }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
  const regionNodes = (taxonomy.regions ?? []).map((r) => ({ slug: r.slug, zh: r.zh, en: r.en ?? '' }));

  await writeTs(
    path.join(genOut, 'taxonomy.ts'),
    `菜系/品类/地区节点与计数（generatedAt: ${generatedAt}）`,
    [
      `export type CuisineNode = { slug: string; zh: string; en: string; region: string; intro: string; count: number };`,
      `export type CategoryNode = { slug: string; zh: string; en: string; desc: string; count: number };`,
      `export type RegionNode = { slug: string; zh: string; en: string };`,
      '',
      `export const CUISINES: CuisineNode[] = ${toLiteral(cuisineNodes)};`,
      '',
      `export const CATEGORIES: CategoryNode[] = ${toLiteral(categoryNodes)};`,
      '',
      `export const REGIONS: RegionNode[] = ${toLiteral(regionNodes)};`,
      ''
    ].join('\n')
  );

  await writeTs(
    path.join(genOut, 'recipe-ids.ts'),
    `全量菜谱 id（${items.length} 条，generatedAt: ${generatedAt}）`,
    `export const RECIPE_IDS: string[] = ${toLiteral(items.map((i) => i.id))};\n`
  );

  const ingredientKeys = dictItems
    .filter((it) => (ingredientCount.get(it.key) ?? 0) > 0)
    .map((it) => it.key)
    .sort();
  await writeTs(
    path.join(genOut, 'ingredient-keys.ts'),
    `有菜谱引用的食材 key（${ingredientKeys.length} 条，generatedAt: ${generatedAt}）`,
    `export const INGREDIENT_KEYS: string[] = ${toLiteral(ingredientKeys)};\n`
  );

  const latest = items.slice(0, 9).map((i) => ({
    id: i.id,
    name: { zh: i.zh, en: i.en },
    difficulty: i.difficulty,
    total_min: i.total_min,
    category: i.categories,
    flavor: i.flavor,
    cuisine: { style: i.cuisine, region: i.region }
  }));
  await writeTs(
    path.join(genOut, 'home.ts'),
    `首页最新菜谱与站点统计（generatedAt: ${generatedAt}）`,
    [
      `export const HOME_LATEST = ${toLiteral(latest)};`,
      '',
      `export const HOME_STATS = {`,
      `  total: ${items.length},`,
      `  cuisines: ${cuisineNodes.filter((c) => c.count > 0).length},`,
      `  categories: ${categoryNodes.filter((c) => c.count > 0).length},`,
      `  ingredients: ${ingredientKeys.length},`,
      `  generatedAt: ${JSON.stringify(generatedAt)}`,
      `};`,
      ''
    ].join('\n')
  );

  const bytes = (await fs.stat(path.join(publicOut, 'index.json'))).size;
  const textBytes = (await fs.stat(path.join(publicOut, 'search-index.json'))).size;
  console.log(
    `[gen-index] 菜谱 ${items.length} 道（跳过非 published ${skipped} 道）｜菜系 ${cuisineNodes.filter((c) => c.count > 0).length}｜` +
      `品类 ${categoryNodes.filter((c) => c.count > 0).length}｜食材 ${ingredientKeys.length}｜index.json ${(bytes / 1024).toFixed(0)}KB｜` +
      `search-index.json ${(textBytes / 1024).toFixed(0)}KB`
  );
}

main().catch((err) => {
  console.error('[gen-index] 生成失败：', err);
  process.exit(1);
});
