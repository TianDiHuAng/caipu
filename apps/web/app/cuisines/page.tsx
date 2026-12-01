import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allCuisines } from '@/lib/static-data';
import { Dual } from '@/components/Dual';

export const metadata: Metadata = {
  title: '菜系总览',
  description: '按地域与风格浏览中国八大菜系、地方菜与世界各国菜系。',
  alternates: { canonical: '/cuisines/' }
};

export default function CuisinesPage() {
  const items = allCuisines();
  const isCn = (slug: string, region: string) => region === 'cn' || slug.startsWith('cn-');
  const cn = items.filter((c) => isCn(c.slug, c.region));
  const world = items.filter((c) => !isCn(c.slug, c.region));

  const group = (list: typeof items, zh: string, en: string) =>
    list.length ? (
      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          <Dual zh={zh} en={en} />
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {list.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/cuisines/${c.slug}`}
                className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 no-underline hover:border-brand-500"
              >
                <span className="text-slate-800">{c.zh}</span>
                <span className="text-xs text-slate-500">
                  {c.count} <Dual zh="道" en="dishes" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ) : null;

  return (
    <>
      <h1 className="text-2xl font-bold">
        <Dual zh="菜系总览" en="Cuisines" />
      </h1>
      <p className="mt-2 text-slate-600">
        <Dual
          zh={`共 ${items.length} 个菜系。菜系用于描述地域与流派，品类用于描述在餐桌上的位置。`}
          en={`${items.length} cuisines. Cuisine describes regional school; category describes the dish's place at the table.`}
        />
      </p>
      {group(cn, '中国菜系', 'Chinese cuisines')}
      {group(world, '世界菜系', 'World cuisines')}
    </>
  );
}
