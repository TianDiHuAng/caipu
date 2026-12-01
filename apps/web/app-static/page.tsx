import Link from 'next/link';
import { SITE } from '@/lib/api';
import { HOME_STATS } from '@/lib/generated/home';
import { CUISINES, CATEGORIES } from '@/lib/generated/taxonomy';
import { readIndex } from '@/lib/static-data';
import { withBase } from '@/lib/site-config';
import { categoryZh } from '@/lib/labels';
import { Dual } from '@/components/Dual';
import { StaticRecipeGrid } from '@/components/StaticRecipeCard';
import { RandomPicks } from '@/components/RandomPicks';

export default function HomePage() {
  const latest = readIndex().items.slice(0, 9);
  const cuisineItems = CUISINES.slice(0, 24);
  const categoryItems = CATEGORIES.slice(0, 16);

  return (
    <>
      <section className="rounded-xl bg-brand-50 px-5 py-8">
        <h1 className="text-2xl font-bold text-brand-700 sm:text-3xl">
          <Dual zh={SITE.name} en={SITE.name} />
        </h1>
        <p className="mt-2 max-w-2xl text-slate-700">
          <Dual zh={SITE.tagline} en="A bilingual canon of Chinese and world recipes, structured for real cooking." />
        </p>
        <form action={withBase('/search')} method="get" className="mt-4 flex max-w-xl gap-2">
          <label htmlFor="q" className="sr-only">
            搜索菜名、食材或菜系
          </label>
          <input
            id="q"
            name="q"
            placeholder="搜索菜名、食材或菜系 / Search by dish, ingredient or cuisine"
            className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2"
          />
          <button type="submit" className="rounded-md bg-brand-600 px-4 py-2 text-white hover:bg-brand-700">
            <Dual zh="搜索" en="Search" />
          </button>
        </form>
        <p className="mt-3 text-sm text-slate-600">
          <Dual zh="共收录" en="Total" /> {HOME_STATS.total.toLocaleString('zh-CN')}{' '}
          <Dual zh="道菜谱" en="recipes" /> · <Link href="/cuisines"><Dual zh="按菜系" en="by cuisine" /></Link> ·{' '}
          <Link href="/categories"><Dual zh="按品类" en="by category" /></Link> ·{' '}
          <Link href="/ingredients"><Dual zh="按食材" en="by ingredient" /></Link>
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          <Dual zh="菜系导航" en="Browse by cuisine" />
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          <Dual zh="按地域与流派浏览中国八大菜系与世界各国菜系。" en="Chinese regional schools and world cuisines." />
        </p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {cuisineItems.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/cuisines/${c.slug}`}
                className="block rounded border border-slate-200 px-3 py-2 no-underline hover:border-brand-500"
              >
                <span className="font-medium text-slate-800">{c.zh}</span>
                <span className="ml-1 text-xs text-slate-500">({c.count})</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          <Dual zh="按品类" en="Browse by category" />
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {categoryItems.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/categories/${c.slug}`}
                className="rounded-full border border-slate-200 px-3 py-1 text-sm no-underline hover:border-brand-500"
              >
                {categoryZh[c.slug] ?? c.zh}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          <Dual zh="最新菜谱" en="Latest recipes" />
        </h2>
        <div className="mt-3">
          <StaticRecipeGrid items={latest} />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          <Dual zh="随机推荐" en="Random picks" />
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          <Dual zh="每次打开或点击“换一批”都会换一组菜谱。" en="A fresh set every visit — hit shuffle for more." />
        </p>
        <div className="mt-3">
          <RandomPicks size={6} />
        </div>
      </section>
    </>
  );
}
