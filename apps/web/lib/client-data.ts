'use client';

/**
 * 静态导出模式下的数据访问层。
 *
 * 数据全部来自构建期生成的 JSON（apps/web/public/data/*），由浏览器按需加载并在本地过滤：
 *   /data/index.json         菜谱精简索引（默认已按“最新在前”排序）
 *   /data/search-index.json  检索文本（只在搜索页按需加载）
 *   /data/by-ingredient.json 食材 key → 菜谱 id 列表（只在食材反查页加载）
 *   /data/ingredients.json   食材词典
 *
 * 非静态部署（Docker standalone / dev）若未生成索引文件，自动回退到运行时 API，
 * 保证默认运行方式的功能不变。
 */
import { assetUrl } from './site-config';

export type IndexRecipe = {
  id: string;
  zh: string;
  en: string;
  cuisine: string;
  region: string;
  categories: string[];
  difficulty: number | null;
  total_min: number | null;
  flavor: string[];
  diet: string[];
  allergens: string[];
};

export type IngredientDictItem = {
  key: string;
  zh: string;
  en: string;
  aliases: string[];
  allergens: string[];
  category: string;
  recipeCount: number;
};

export type SearchQuery = {
  q?: string;
  ingredient?: string;
  cuisine?: string;
  region?: string;
  category?: string;
  difficulty?: string;
  flavor?: string;
  diet?: string;
  maxTime?: string;
  sort?: string;
};

type IndexFile = { generatedAt: string; total: number; items: IndexRecipe[] };
type SearchFile = { generatedAt: string; total: number; items: Array<[string, string]> };
type ByIngredientFile = { generatedAt: string; keys: Record<string, string[]> };
type IngredientsFile = { generatedAt: string; total: number; items: IngredientDictItem[] };

const jsonCache = new Map<string, Promise<unknown>>();

function loadJson<T>(path: string): Promise<T | null> {
  let hit = jsonCache.get(path);
  if (!hit) {
    hit = (async () => {
      try {
        const res = await fetch(assetUrl(path), { cache: 'force-cache' });
        if (!res.ok) return null;
        return (await res.json()) as T;
      } catch {
        return null;
      }
    })();
    jsonCache.set(path, hit);
  }
  return hit as Promise<T | null>;
}

let indexPromise: Promise<IndexRecipe[]> | null = null;

/** 菜谱索引；索引文件缺失时回退到运行时 API 分页拉取（Docker/开发模式） */
export function loadIndex(): Promise<IndexRecipe[]> {
  if (!indexPromise) {
    indexPromise = (async () => {
      const file = await loadJson<IndexFile>('/data/index.json');
      if (file?.items?.length) return file.items;
      return loadIndexFromApi();
    })();
  }
  return indexPromise;
}

async function loadIndexFromApi(): Promise<IndexRecipe[]> {
  const out: IndexRecipe[] = [];
  const pageSize = 100;
  let total = Infinity;
  for (let page = 1; page <= 40 && out.length < total; page++) {
    try {
      const res = await fetch(`/api/v1/recipes?page=${page}&pageSize=${pageSize}`);
      if (!res.ok) break;
      const json = (await res.json()) as { items?: RecipeSummaryLike[]; total?: number };
      total = json.total ?? 0;
      const items = json.items ?? [];
      if (!items.length) break;
      for (const it of items) {
        out.push({
          id: it.id,
          zh: it.name?.zh ?? it.id,
          en: it.name?.en ?? '',
          cuisine: it.cuisine?.style ?? '',
          region: it.cuisine?.region ?? '',
          categories: it.category ?? [],
          difficulty: typeof it.difficulty === 'number' ? it.difficulty : null,
          total_min: it.total_min ?? it.time?.total_min ?? null,
          flavor: it.flavor ?? [],
          diet: it.diet_tags ?? [],
          allergens: it.allergens ?? []
        });
      }
      if (items.length < pageSize) break;
    } catch {
      break;
    }
  }
  return out;
}

type RecipeSummaryLike = {
  id: string;
  name?: { zh?: string; en?: string };
  cuisine?: { style?: string; region?: string };
  category?: string[];
  difficulty?: number;
  total_min?: number;
  time?: { total_min?: number };
  flavor?: string[];
  diet_tags?: string[];
  allergens?: string[];
};

let indexMapPromise: Promise<Map<string, IndexRecipe>> | null = null;

/** id → 索引条目（详情页/相关推荐用） */
export function loadIndexMap(): Promise<Map<string, IndexRecipe>> {
  if (!indexMapPromise) {
    indexMapPromise = loadIndex().then((items) => new Map(items.map((it) => [it.id, it])));
  }
  return indexMapPromise;
}

let searchTextsPromise: Promise<Map<string, string>> | null = null;

/** id → 检索文本；文件缺失时用索引字段拼一个等价文本 */
export function loadSearchTexts(): Promise<Map<string, string>> {
  if (!searchTextsPromise) {
    searchTextsPromise = (async () => {
      const file = await loadJson<SearchFile>('/data/search-index.json');
      if (file?.items?.length) return new Map(file.items);
      const items = await loadIndex();
      return new Map(items.map((r) => [r.id, fallbackText(r)]));
    })();
  }
  return searchTextsPromise;
}

function fallbackText(r: IndexRecipe): string {
  return [r.zh, r.en, r.id, r.cuisine, r.region, ...r.categories, ...r.flavor, ...r.diet, ...r.allergens]
    .join(' ')
    .toLowerCase();
}

let byIngredientPromise: Promise<Record<string, string[]>> | null = null;

export function loadByIngredient(): Promise<Record<string, string[]>> {
  if (!byIngredientPromise) {
    byIngredientPromise = (async () => {
      const file = await loadJson<ByIngredientFile>('/data/by-ingredient.json');
      return file?.keys ?? {};
    })();
  }
  return byIngredientPromise;
}

let ingredientsPromise: Promise<IngredientDictItem[]> | null = null;

export function loadIngredients(): Promise<IngredientDictItem[]> {
  if (!ingredientsPromise) {
    ingredientsPromise = (async () => {
      const file = await loadJson<IngredientsFile>('/data/ingredients.json');
      return file?.items ?? [];
    })();
  }
  return ingredientsPromise;
}

function toNum(v: string | undefined): number | null {
  if (v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** 按查询条件过滤；q 走检索文本，多关键词取“全部命中” */
export function filterRecipes(items: IndexRecipe[], query: SearchQuery, texts?: Map<string, string>): IndexRecipe[] {
  const difficulty = toNum(query.difficulty);
  const maxTime = toNum(query.maxTime);
  const tokens = (query.q ?? '')
    .toLowerCase()
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const ingredientNeedle = (query.ingredient ?? '').trim().toLowerCase();

  return items.filter((r) => {
    if (query.cuisine && r.cuisine !== query.cuisine) return false;
    if (query.region && r.region !== query.region) return false;
    if (query.category && !r.categories.includes(query.category)) return false;
    if (difficulty !== null && r.difficulty !== difficulty) return false;
    if (query.flavor && !r.flavor.includes(query.flavor)) return false;
    if (query.diet && !r.diet.includes(query.diet)) return false;
    if (maxTime !== null && (r.total_min === null || r.total_min > maxTime)) return false;

    if (tokens.length || ingredientNeedle) {
      const haystack = texts?.get(r.id) ?? fallbackText(r);
      for (const token of tokens) if (!haystack.includes(token)) return false;
      if (ingredientNeedle && !haystack.includes(ingredientNeedle) && !r.zh.toLowerCase().includes(ingredientNeedle)) {
        return false;
      }
    }
    return true;
  });
}

/** 排序：默认沿用索引顺序（最新在前） */
export function sortRecipes(items: IndexRecipe[], sort?: string): IndexRecipe[] {
  const list = [...items];
  if (sort === 'time-asc') {
    list.sort((a, b) => (a.total_min ?? 1e9) - (b.total_min ?? 1e9));
  } else if (sort === 'difficulty-asc') {
    list.sort((a, b) => (a.difficulty ?? 9) - (b.difficulty ?? 9));
  }
  return list;
}

export const PAGE_SIZE = 24;

export function paginate<T>(list: T[], page: number, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  return {
    items: list.slice((safePage - 1) * pageSize, safePage * pageSize),
    page: safePage,
    totalPages,
    total: list.length
  };
}

/** 从 0..n-1 里随机取 k 个不重复下标（Fisher–Yates 前 k 项） */
export function pickRandom<T>(list: T[], k: number): T[] {
  const pool = [...list];
  const n = Math.min(k, pool.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
