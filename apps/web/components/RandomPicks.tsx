'use client';

import { useCallback, useEffect, useState } from 'react';
import { loadIndex, pickRandom, type IndexRecipe } from '@/lib/client-data';
import { useLocale } from '@/lib/locale-client';
import { ClientRecipeGrid } from './RecipeBrowser';

/** 静态导出模式的随机推荐：数据取构建期索引，随机发生在浏览器 */
export function RandomPicks({ size = 6 }: { size?: number }) {
  const en = useLocale() === 'en';
  const [items, setItems] = useState<IndexRecipe[] | null>(null);
  const [all, setAll] = useState<IndexRecipe[]>([]);

  const roll = useCallback((pool: IndexRecipe[]) => setItems(pickRandom(pool, size)), [size]);

  useEffect(() => {
    let alive = true;
    loadIndex().then((list) => {
      if (!alive) return;
      setAll(list);
      roll(list);
    });
    return () => {
      alive = false;
    };
  }, [roll]);

  if (!items) {
    return <p className="py-4 text-sm text-slate-500">{en ? 'Picking recipes…' : '正在挑选菜谱…'}</p>;
  }

  return (
    <div>
      <ClientRecipeGrid items={items} />
      <button
        type="button"
        onClick={() => roll(all)}
        className="mt-3 rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
      >
        {en ? 'Shuffle again' : '换一批'}
      </button>
    </div>
  );
}
