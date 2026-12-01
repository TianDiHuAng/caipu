import Link from 'next/link';
import type { Metadata } from 'next';
import { allCategories } from '@/lib/static-data';
import { categoryZh } from '@/lib/labels';
import { Dual } from '@/components/Dual';

export const metadata: Metadata = {
  title: '品类总览',
  description: '按餐桌上的位置浏览：前菜、汤、主菜、主食、小吃、甜点、饮品、酱汁等品类。',
  alternates: { canonical: '/categories/' }
};

export default function CategoriesPage() {
  const items = allCategories();
  return (
    <>
      <h1 className="text-2xl font-bold">
        <Dual zh="品类总览" en="Categories" />
      </h1>
      <p className="mt-2 text-slate-600">
        <Dual zh={`共 ${items.length} 个品类。`} en={`${items.length} categories.`} />
      </p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-3">
        {items.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/categories/${c.slug}`}
              className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 no-underline hover:border-brand-500"
            >
              <span className="text-slate-800">{categoryZh[c.slug] ?? c.zh}</span>
              <span className="text-xs text-slate-500">
                {c.count} <Dual zh="道" en="dishes" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
