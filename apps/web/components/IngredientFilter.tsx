'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { IngredientDictItem } from '@/lib/client-data';
import { useLocale } from '@/lib/locale-client';

/** 食材反查首页的客户端过滤（列表本身在构建期已完整输出为静态 HTML） */
export function IngredientFilter({ items }: { items: IngredientDictItem[] }) {
  const en = useLocale() === 'en';
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(
      (it) =>
        it.key.includes(needle) ||
        it.zh.toLowerCase().includes(needle) ||
        it.en.toLowerCase().includes(needle) ||
        it.aliases.some((a) => a.toLowerCase().includes(needle))
    );
  }, [items, q]);

  const shown = filtered.slice(0, 300);

  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={en ? 'Filter ingredients, e.g. tomato' : '筛选食材，如：番茄'}
        aria-label={en ? 'Filter ingredients' : '筛选食材'}
        className="w-full rounded border border-slate-300 px-3 py-2 text-sm sm:max-w-sm"
      />
      <p className="mt-2 text-xs text-slate-500">
        {en ? `${filtered.length} ingredients` : `共 ${filtered.length} 种食材`}
        {filtered.length > shown.length ? (en ? `（showing first ${shown.length}）` : `（显示前 ${shown.length} 个）`) : ''}
      </p>
      <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((it) => (
          <li key={it.key}>
            <Link href={`/ingredients/${it.key}`} className="text-slate-700 hover:text-brand-600">
              <span className="i18n-zh">{it.zh}</span>
              <span className="i18n-en">{it.en || it.zh}</span>
              <span className="ml-1 text-xs text-slate-400">({it.recipeCount})</span>
            </Link>
          </li>
        ))}
      </ul>
      {!filtered.length ? <p className="mt-3 text-sm text-slate-500">{en ? 'No match.' : '没有匹配的食材。'}</p> : null}
    </div>
  );
}
