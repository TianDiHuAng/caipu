/**
 * 静态导出模式的服务端数据层。
 *
 * 只在 `output: 'export'` 的构建期使用：直接读取仓库内的菜谱 JSON 与
 * `public/data/*` 构建索引，完全不依赖运行中的 API 服务，
 * 因此 CI（GitHub Actions）里无需启动 Fastify 也能完成预渲染。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { IngredientGroup, Recipe } from './api';
import type { IndexRecipe, IngredientDictItem } from './client-data';
import { RECIPE_IDS } from './generated/recipe-ids';
import { INGREDIENT_KEYS } from './generated/ingredient-keys';
import { CUISINES, CATEGORIES } from './generated/taxonomy';

const WEB_ROOT = process.cwd();
const REPO_ROOT = path.resolve(WEB_ROOT, '..', '..');
const PUBLIC_DATA = path.join(WEB_ROOT, 'public', 'data');
const RECIPES_DIR = path.join(REPO_ROOT, 'data', 'recipes');

/** GitHub Pages 站点根地址（含 basePath），可用 NEXT_PUBLIC_SITE_URL 覆盖 */
export const STATIC_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tiandihuang.github.io/caipu').replace(/\/$/, '');

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
}

function assertIndex(file: string) {
  if (!fs.existsSync(file)) {
    throw new Error(`缺少构建索引 ${file}，请先执行 node scripts/gen-index.mjs`);
  }
}

/* ---------------------------------- 菜谱 ---------------------------------- */

let recipePaths: Map<string, string> | null = null;

function recipePathIndex(): Map<string, string> {
  if (recipePaths) return recipePaths;
  const map = new Map<string, string>();
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.json')) map.set(entry.name.slice(0, -5), full);
    }
  };
  if (fs.existsSync(RECIPES_DIR)) walk(RECIPES_DIR);
  recipePaths = map;
  return map;
}

const recipeCache = new Map<string, Recipe | null>();

export function allRecipeIds(): string[] {
  return RECIPE_IDS;
}

export function readRecipe(id: string): Recipe | null {
  if (recipeCache.has(id)) return recipeCache.get(id) ?? null;
  const file = recipePathIndex().get(id);
  const recipe = file ? readJson<Recipe>(file) : null;
  recipeCache.set(id, recipe);
  return recipe;
}

/** 配料表数据兼容「数组」与「{main,aux,seasoning}」两种历史结构 */
export function recipeGroups(recipe: Recipe): IngredientGroup[] {
  const raw = (recipe.ingredients ?? null) as unknown;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw as IngredientGroup[];
  const obj = raw as Record<string, any[]>;
  const order = ['main', 'aux', 'seasoning'];
  const keys = [...order.filter((k) => obj[k]), ...Object.keys(obj).filter((k) => !order.includes(k))];
  return keys.map((group) => ({ group, items: (obj[group] ?? []) as any })).filter((g) => g.items.length > 0);
}

/* --------------------------------- 构建索引 -------------------------------- */

type IndexBundle = { items: IndexRecipe[]; byId: Map<string, IndexRecipe> };
let indexBundle: IndexBundle | null = null;

export function readIndex(): IndexBundle {
  if (indexBundle) return indexBundle;
  const file = path.join(PUBLIC_DATA, 'index.json');
  assertIndex(file);
  const data = readJson<{ items: IndexRecipe[] }>(file);
  const byId = new Map<string, IndexRecipe>(data.items.map((i) => [i.id, i]));
  indexBundle = { items: data.items, byId };
  return indexBundle;
}

let ingredientDict: IngredientDictItem[] | null = null;

export function readIngredientDict(): IngredientDictItem[] {
  if (ingredientDict) return ingredientDict;
  const file = path.join(PUBLIC_DATA, 'ingredients.json');
  assertIndex(file);
  const data = readJson<{ items: IngredientDictItem[] }>(file);
  ingredientDict = data.items;
  return ingredientDict;
}

let byIngredient: Record<string, string[]> | null = null;

export function readByIngredient(): Record<string, string[]> {
  if (byIngredient) return byIngredient;
  const file = path.join(PUBLIC_DATA, 'by-ingredient.json');
  assertIndex(file);
  const data = readJson<{ keys: Record<string, string[]> }>(file);
  byIngredient = data.keys;
  return byIngredient;
}

export function ingredientOf(key: string): IngredientDictItem | undefined {
  return readIngredientDict().find((i) => i.key === key);
}

export function recipeIdsOfIngredient(key: string): string[] {
  return readByIngredient()[key] ?? [];
}

/* --------------------------------- 相关菜谱 -------------------------------- */

export function relatedRecipes(recipe: Recipe, limit = 6): IndexRecipe[] {
  const { items, byId } = readIndex();
  const picked: IndexRecipe[] = [];
  const seen = new Set<string>([recipe.id]);

  for (const id of (recipe.related_ids ?? []) as string[]) {
    const hit = byId.get(id);
    if (hit && !seen.has(id)) {
      seen.add(id);
      picked.push(hit);
      if (picked.length >= limit) return picked;
    }
  }

  const style = recipe.cuisine?.style;
  for (const item of items) {
    if (picked.length >= limit) break;
    if (seen.has(item.id)) continue;
    if (style && item.cuisine === style) {
      seen.add(item.id);
      picked.push(item);
    }
  }
  return picked;
}

/* --------------------------------- 分类数据 -------------------------------- */

export function allCuisines() {
  return CUISINES;
}

export function allCategories() {
  return CATEGORIES;
}

export function cuisineBySlug(slug: string) {
  return CUISINES.find((c) => c.slug === slug);
}

export function categoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function allIngredientKeys(): string[] {
  return INGREDIENT_KEYS;
}
