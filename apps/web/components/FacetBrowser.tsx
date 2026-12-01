'use client';

import { useMemo, useState } from 'react';
import { RecipeBrowser } from './RecipeBrowser';
import { useLocale } from '@/lib/locale-client';
import type { SearchQuery } from '@/lib/client-data';

/**
 * 品类详情页的客户端筛选 + 列表。
 * 难度、最长用时都在浏览器内基于构建索引过滤，翻页/排序由 RecipeBrowser 负责。
 */
export function FacetBrowser({ category, pageSize }: { category: string; pageSize?: number }) {
  const en = useLocale() === 'en';
  const [difficulty, setDifficulty] = useState('');
  const [maxTime, setMaxTime] = useState('');

  const fixed = useMemo<SearchQuery>(
    () => ({
      category,
      difficulty: difficulty || undefined,
      maxTime: maxTime.trim() || undefined
    }),
    [category, difficulty, maxTime]
  );

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-600">{en ? 'Difficulty' : '难度'}</span>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="rounded border border-slate-300 px-2 py-1"
          >
            <option value="">{en ? 'Any' : '不限'}</option>
            {[1, 2, 3, 4, 5].map((d) => (
              <option key={d} value={String(d)}>
                {en ? `Level ${d}` : `${d} 级`}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-600">{en ? 'Max minutes' : '最长用时（分钟）'}</span>
          <input
            value={maxTime}
            onChange={(e) => setMaxTime(e.target.value)}
            inputMode="numeric"
            placeholder={en ? 'e.g. 30' : '如 30'}
            className="w-28 rounded border border-slate-300 px-2 py-1"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setDifficulty('');
            setMaxTime('');
          }}
          className="rounded border border-slate-300 px-3 py-1.5 text-slate-700 hover:border-brand-500"
        >
          {en ? 'Reset' : '重置'}
        </button>
      </div>
      <RecipeBrowser fixed={fixed} pageSize={pageSize} />
    </div>
  );
}
