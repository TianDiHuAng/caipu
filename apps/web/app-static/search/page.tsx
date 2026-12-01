import { Suspense } from 'react';
import type { Metadata } from 'next';
import { allCategories, allCuisines } from '@/lib/static-data';
import { categoryZh } from '@/lib/labels';
import { SearchClient } from '@/components/SearchClient';
import { Dual } from '@/components/Dual';

export const metadata: Metadata = {
  title: '搜索',
  description: '按关键词、主料、菜系、品类、难度、口味、饮食限制与时长筛选菜谱。',
  alternates: { canonical: '/search/' }
};

export default function SearchPage() {
  const cuisines = allCuisines().map((c) => ({ slug: c.slug, zh: c.zh, en: c.en || c.zh }));
  const categories = allCategories().map((c) => ({ slug: c.slug, zh: categoryZh[c.slug] ?? c.zh, en: c.en || c.zh }));

  return (
    <>
      <h1 className="text-2xl font-bold">
        <Dual zh="搜索菜谱" en="Search recipes" />
      </h1>
      <p className="mt-2 text-slate-600">
        <Dual
          zh="全部筛选在浏览器内完成，读取的是构建时生成的搜索索引，响应无需等待服务器。"
          en="All filtering happens in your browser against the build-time index."
        />
      </p>
      <div className="mt-4">
        <Suspense fallback={null}>
          <SearchClient cuisines={cuisines} categories={categories} />
        </Suspense>
      </div>
    </>
  );
}
