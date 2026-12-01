import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { allIngredientKeys, ingredientOf, recipeIdsOfIngredient } from '@/lib/static-data';
import { RecipeBrowser } from '@/components/RecipeBrowser';
import { Dual } from '@/components/Dual';

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return allIngredientKeys().map((slug) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const info = ingredientOf(params.slug);
  const label = info?.zh ?? params.slug;
  return {
    title: `用${label}做的菜`,
    description: `所有使用${label}的菜谱，含用量、处理方式与替代建议。`,
    alternates: { canonical: `/ingredients/${params.slug}/` }
  };
}

export default function IngredientDetail({ params }: Props) {
  const info = ingredientOf(params.slug);
  if (!info) notFound();
  const ids = recipeIdsOfIngredient(params.slug);

  return (
    <>
      <nav aria-label="面包屑" className="text-sm text-slate-500">
        <Link href="/ingredients">
          <Dual zh="食材" en="Ingredients" />
        </Link>{' '}
        / <span>{info.zh}</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold">
        <Dual zh={info.zh} en={info.en || info.zh} />
      </h1>
      <p className="mt-2 text-slate-600">
        <Dual zh={`共 ${ids.length} 道菜谱用到它。`} en={`${ids.length} recipes use it.`} />
        {info.allergens?.length ? (
          <span className="ml-3 text-sm text-amber-800">
            <Dual zh="过敏原提示" en="Allergen" />: {info.allergens.join('、')}
            {info.allergens.length ? <span className="ml-1 text-slate-500">（同源食材请自行核对）</span> : null}
          </span>
        ) : null}
      </p>
      <div className="mt-4">
        <RecipeBrowser ids={ids} emptyZh="暂无使用该食材的菜谱。" emptyEn="No recipes use this ingredient yet." />
      </div>
    </>
  );
}
