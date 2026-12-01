'use client';

import Link from 'next/link';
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
import { flavorZh, categoryZh } from '@/lib/labels';
import { useLocale } from '@/lib/locale-client';

function Highlight({ text, q }: { text: string; q?: string }) {
  const term = (q ?? '').trim();
  if (!term || !text) return <>{text}</>;
  const lower = text.toLowerCase();
  const needle = term.toLowerCase();
  const out: React.ReactNode[] = [];
  let from = 0;
  let hit = lower.indexOf(needle);
  while (hit !== -1) {
    if (hit > from) out.push(text.slice(from, hit));
    out.push(
      <mark key={`${hit}-${out.length}`} className="bg-yellow-200 px-0.5">
        {text.slice(hit, hit + needle.length)}
      </mark>
    );
    from = hit + needle.length;
    hit = lower.indexOf(needle, from);
  }
  if (from < text.length) out.push(text.slice(from));
  return <>{out}</>;
}

/** 客户端菜谱卡片（单一语言渲染，语言来自 ?lang=） */
export function ClientRecipeCard({ r, q }: { r: IndexRecipe; q?: string }) {
  const en = useLocale() === 'en';
  const name = en ? r.en || r.zh : r.zh;
  const sub = en ? r.zh : r.en;
  return (
    <article className="rounded-lg border border-slate-200 p-4 transition hover:border-brand-500 hover:shadow-sm">
      <h3 className="text-base font-semibold">
        <Link href={`/recipes/${r.id}`} className="no-underline text-slate-800 hover:text-brand-600">
          <Highlight text={name} q={q} />
        </Link>
      </h3>
      {sub ? <p className="mt-0.5 text-xs text-slate-500">{sub}</p> : null}
      <p className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
        {r.difficulty !== null ? (
          <span className="rounded bg-brand-50 px-1.5 py-0.5 text-brand-700">
            {en ? `Level ${r.difficulty}/5` : `难度 ${r.difficulty}/5`}
          </span>
        ) : null}
        {r.total_min ? (
          <span className="rounded bg-slate-100 px-1.5 py-0.5">
            {r.total_min} {en ? 'min' : '分钟'}
          </span>
        ) : null}
        {r.categories.slice(0, 2).map((c) => (
          <span key={c} className="rounded bg-slate-100 px-1.5 py-0.5">
            {en ? String(c).replace(/-/g, ' ') : categoryZh[c] ?? c}
          </span>
        ))}
      </p>
      {r.flavor.length ? (
        <p className="mt-1 text-xs text-slate-500">
          {en ? 'Flavor: ' : '口味：'}
          {r.flavor.map((f) => (en ? f : flavorZh[f] ?? f)).join(' / ')}
        </p>
      ) : null}
    </article>
  );
}

export function ClientRecipeGrid({
  items,
  q,
  emptyZh = '暂无菜谱。',
  emptyEn = 'No recipes yet.'
}: {
  items: IndexRecipe[];
  q?: string;
  emptyZh?: string;
  emptyEn?: string;
}) {
  const en = useLocale() === 'en';
  if (!items.length) return <p className="text-slate-500">{en ? emptyEn : emptyZh}</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((r) => (
        <ClientRecipeCard key={r.id} r={r} q={q} />
      ))}
    </div>
  );
}

/**
 * 静态模式下的列表浏览器：构建期索引 + 客户端过滤/排序/分页。
 * ids 用于“食材反查”这类由映射文件给出的确定性列表。
 */
export function RecipeBrowser({
  fixed,
  ids,
  pageSize = PAGE_SIZE,
  showSort = true,
  highlightQ,
  emptyZh,
  emptyEn
}: {
  fixed?: SearchQuery;
  ids?: string[];
  pageSize?: number;
  showSort?: boolean;
  highlightQ?: string;
  emptyZh?: string;
  emptyEn?: string;
}) {
  const en = useLocale() === 'en';
  const [all, setAll] = useState<IndexRecipe[] | null>(null);
  const [texts, setTexts] = useState<Map<string, string> | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('');

  const needsText = Boolean(fixed?.q || fixed?.ingredient);

  useEffect(() => {
    let alive = true;
    loadIndex().then((items) => {
      if (alive) setAll(items);
    });
    if (needsText) {
      loadSearchTexts().then((m) => {
        if (alive) setTexts(m);
      });
    }
    return () => {
      alive = false;
    };
  }, [needsText]);

  const filtered = useMemo(() => {
    if (!all) return [];
    let base = all;
    if (ids) {
      const allow = new Set(ids);
      base = base.filter((r) => allow.has(r.id));
    }
    if (fixed) base = filterRecipes(base, fixed, texts);
    return sortRecipes(base, sort);
  }, [all, ids, fixed, texts, sort]);

  const view = paginate(filtered, page, pageSize);

  if (!all) {
    return (
      <p className="py-6 text-center text-sm text-slate-500">
        {en ? 'Loading recipes…' : '菜谱加载中…'}
      </p>
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <span>
          {en ? `${view.total} recipes` : `共 ${view.total} 道菜谱`}
        </span>
        {showSort ? (
          <label className="flex items-center gap-1 text-xs text-slate-500">
            <span>{en ? 'Sort' : '排序'}</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            >
              <option value="">{en ? 'Default (newest)' : '默认（最新在前）'}</option>
              <option value="time-asc">{en ? 'Shortest time' : '耗时最短'}</option>
              <option value="difficulty-asc">{en ? 'Easiest first' : '难度最低'}</option>
            </select>
          </label>
        ) : null}
      </div>

      <ClientRecipeGrid items={view.items} q={highlightQ ?? fixed?.q} emptyZh={emptyZh} emptyEn={emptyEn} />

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
            {view.page} / {view.totalPages} {en ? 'page' : '页'} · {view.total}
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
    </div>
  );
}
