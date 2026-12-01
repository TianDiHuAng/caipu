'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  loadIndex,
  loadSearchTexts,
  filterRecipes,
  sortRecipes,
  paginate,
  PAGE_SIZE,
  type IndexRecipe,
  type SearchQuery
} from '@/lib/client-data';
import { flavorZh } from '@/lib/labels';
import { useLocale } from '@/lib/locale-client';
import { ClientRecipeGrid } from './RecipeBrowser';

type Option = { slug: string; zh: string; en: string };

const DIFFICULTIES = ['1', '2', '3', '4', '5'];
const MAX_TIMES = ['15', '30', '45', '60', '90', '120'];
const SORTS = [
  { value: '', zh: '默认（最新在前）', en: 'Default (newest)' },
  { value: 'time-asc', zh: '耗时最短', en: 'Shortest time' },
  { value: 'difficulty-asc', zh: '难度最低', en: 'Easiest first' }
];

/**
 * 静态导出模式的搜索页：检索文本来自构建期生成的 search-index.json，
 * 全部过滤在浏览器完成，因此不需要任何服务端接口。
 */
export function SearchClient({ cuisines, categories }: { cuisines: Option[]; categories: Option[] }) {
  const en = useLocale() === 'en';

  const [q, setQ] = useState('');
  const [ingredient, setIngredient] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [flavor, setFlavor] = useState('');
  const [diet, setDiet] = useState('');
  const [maxTime, setMaxTime] = useState('');
  const [sort, setSort] = useState('');

  const [applied, setApplied] = useState<SearchQuery | null>(null);
  const [all, setAll] = useState<IndexRecipe[] | null>(null);
  const [texts, setTexts] = useState<Map<string, string> | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    loadIndex().then(setAll).catch(() => setAll([]));
    loadSearchTexts().then(setTexts).catch(() => undefined);

    const sp = new URLSearchParams(window.location.search);
    const init: SearchQuery = {
      q: sp.get('q') ?? '',
      ingredient: sp.get('ingredient') ?? '',
      cuisine: sp.get('cuisine') ?? '',
      category: sp.get('category') ?? '',
      difficulty: sp.get('difficulty') ?? '',
      flavor: sp.get('flavor') ?? '',
      diet: sp.get('diet') ?? '',
      maxTime: sp.get('maxTime') ?? '',
      sort: sp.get('sort') ?? ''
    };
    setQ(init.q ?? '');
    setIngredient(init.ingredient ?? '');
    setCuisine(init.cuisine ?? '');
    setCategory(init.category ?? '');
    setDifficulty(init.difficulty ?? '');
    setFlavor(init.flavor ?? '');
    setDiet(init.diet ?? '');
    setMaxTime(init.maxTime ?? '');
    setSort(init.sort ?? '');
    const hasFilter = Object.entries(init).some(([k, v]) => k !== 'sort' && !!v);
    if (hasFilter) {
      setApplied(init);
      setPage(1);
    }
    setBooted(true);
  }, []);

  const flavorOptions = useMemo(() => {
    const set = new Set<string>();
    (all ?? []).forEach((r) => r.flavor.forEach((f) => set.add(f)));
    return [...set].sort();
  }, [all]);

  const dietOptions = useMemo(() => {
    const set = new Set<string>();
    (all ?? []).forEach((r) => r.diet.forEach((d) => set.add(d)));
    return [...set].sort();
  }, [all]);

  const results = useMemo(() => {
    if (!all || !applied) return [];
    return sortRecipes(filterRecipes(all, applied, texts), applied.sort);
  }, [all, applied, texts]);

  const view = paginate(results, page, PAGE_SIZE);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: SearchQuery = { q, ingredient, cuisine, category, difficulty, flavor, diet, maxTime, sort };
    setApplied(next);
    setPage(1);

    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v) sp.set(k, v);
    });
    const qs = sp.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }

  function reset() {
    setQ('');
    setIngredient('');
    setCuisine('');
    setCategory('');
    setDifficulty('');
    setFlavor('');
    setDiet('');
    setMaxTime('');
    setSort('');
    setApplied(null);
    setPage(1);
    window.history.replaceState(null, '', window.location.pathname);
  }

  return (
    <div>
      <form onSubmit={submit} className="rounded-lg border border-slate-200 p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={en ? 'Dish, ingredient or cuisine' : '菜名、食材或菜系，如：红烧肉 / 番茄 / 川菜'}
            aria-label={en ? 'Search' : '搜索'}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            {en ? 'Search' : '搜索'}
          </button>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <input
            value={ingredient}
            onChange={(e) => setIngredient(e.target.value)}
            placeholder={en ? 'Main ingredient, e.g. tomato' : '主料，如：番茄'}
            className="rounded border border-slate-300 px-2 py-1.5 text-sm"
          />
          <select value={cuisine} onChange={(e) => setCuisine(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">{en ? 'Any cuisine' : '全部菜系'}</option>
            {cuisines.map((c) => (
              <option key={c.slug} value={c.slug}>
                {en ? c.en : c.zh}
              </option>
            ))}
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">{en ? 'Any category' : '全部品类'}</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {en ? c.en : c.zh}
              </option>
            ))}
          </select>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">{en ? 'Any level' : '全部难度'}</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {en ? `Level ${d}` : `难度 ${d}`}
              </option>
            ))}
          </select>
          <select value={flavor} onChange={(e) => setFlavor(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">{en ? 'Any flavor' : '全部口味'}</option>
            {flavorOptions.map((f) => (
              <option key={f} value={f}>
                {en ? f : flavorZh[f] ?? f}
              </option>
            ))}
          </select>
          <select value={diet} onChange={(e) => setDiet(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">{en ? 'Any diet' : '全部饮食标签'}</option>
            {dietOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select value={maxTime} onChange={(e) => setMaxTime(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5 text-sm">
            <option value="">{en ? 'Any time' : '不限时长'}</option>
            {MAX_TIMES.map((t) => (
              <option key={t} value={t}>
                {en ? `<= ${t} min` : `${t} 分钟内`}
              </option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded border border-slate-300 px-2 py-1.5 text-sm">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {en ? s.en : s.zh}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex gap-3 text-sm">
          <button type="button" onClick={reset} className="text-slate-500 hover:underline">
            {en ? 'Reset' : '重置'}
          </button>
        </div>
      </form>

      <div className="mt-5">
        {!booted || !all ? (
          <p className="py-6 text-center text-sm text-slate-500">{en ? 'Loading index…' : '索引加载中…'}</p>
        ) : !applied ? (
          <p className="text-sm text-slate-500">
            {en ? 'Enter a keyword to start searching.' : '输入关键词后开始搜索。'}
          </p>
        ) : (
          <>
            <p className="mb-3 text-sm text-slate-600">
              {en ? `${view.total} recipes matched` : `共找到 ${view.total} 道菜谱`}
            </p>
            <ClientRecipeGrid items={view.items} q={applied.q} />
            {view.totalPages > 1 ? (
              <nav aria-label="pagination" className="mt-6 flex items-center gap-3 text-sm">
                {view.page > 1 ? (
                  <button type="button" onClick={() => setPage(view.page - 1)} className="text-brand-600 hover:underline">
                    {en ? 'Prev' : '上一页'}
                  </button>
                ) : (
                  <span className="text-slate-400">{en ? 'Prev' : '上一页'}</span>
                )}
                <span className="text-slate-600">
                  {view.page} / {view.totalPages} {en ? 'page' : '页'}
                </span>
                {view.page < view.totalPages ? (
                  <button type="button" onClick={() => setPage(view.page + 1)} className="text-brand-600 hover:underline">
                    {en ? 'Next' : '下一页'}
                  </button>
                ) : (
                  <span className="text-slate-400">{en ? 'Next' : '下一页'}</span>
                )}
              </nav>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
