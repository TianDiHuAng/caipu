import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Recipe } from '@/lib/api';
import { allRecipeIds, readRecipe, relatedRecipes, STATIC_SITE_URL } from '@/lib/static-data';
import { flavorZh, categoryZh } from '@/lib/labels';
import { IngredientTable } from '@/components/IngredientTable';
import { StaticRecipeGrid } from '@/components/StaticRecipeCard';
import { Dual } from '@/components/Dual';

type Props = { params: { id: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return allRecipeIds().map((id) => ({ id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const r = readRecipe(params.id);
  if (!r) return { title: '菜谱未找到' };
  const name = r.name?.zh ?? r.id;
  const desc = `${name} 的做法：${r.steps?.length ?? 0} 个步骤、${r.tips?.length ?? 0} 条要点，含火候、时间与判断熟度的线索。`;
  return {
    title: name,
    description: desc,
    alternates: { canonical: `/recipes/${r.id}/` },
    openGraph: { title: name, description: desc, type: 'article', url: `${STATIC_SITE_URL}/recipes/${r.id}/` }
  };
}

function jsonLd(r: Recipe) {
  const total = r.time?.total_min;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: r.name?.zh,
    alternateName: r.name?.en,
    description: `${r.name?.zh ?? ''} 的做法与要点`,
    recipeCategory: (r.category ?? []).map((c) => categoryZh[c] ?? c),
    recipeCuisine: r.cuisine?.style,
    keywords: (r.tags ?? []).join(','),
    totalTime: total ? `PT${total}M` : undefined,
    prepTime: r.time?.prep_min ? `PT${r.time.prep_min}M` : undefined,
    cookTime: r.time?.cook_min ? `PT${r.time.cook_min}M` : undefined,
    recipeYield: r.servings ? `${r.servings} 人份` : undefined,
    recipeIngredient: (r.ingredients ?? []).flatMap((g) =>
      (g.items ?? []).map((i: any) => `${i.name} ${i.amount ?? ''}${i.unit ?? ''}`.trim())
    ),
    recipeInstructions: (r.steps ?? []).map((s) => ({ '@type': 'HowToStep', position: s.n, text: s.text })),
    datePublished: r.created_at,
    dateModified: r.updated_at,
    inLanguage: 'zh-CN'
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export default function RecipeDetail({ params }: Props) {
  const r = readRecipe(params.id);
  if (!r) notFound();
  const related = relatedRecipes(r, 6);

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(r) }} />
      <nav aria-label="面包屑" className="text-sm text-slate-500">
        <Link href="/">
          <Dual zh="首页" en="Home" />
        </Link>{' '}
        /{' '}
        <Link href={`/cuisines/${r.cuisine?.style}`}>
          <Dual zh={r.cuisine?.style ?? ''} en={r.cuisine?.region ?? ''} />
        </Link>{' '}
        / <span>{r.name?.zh}</span>
      </nav>

      <header className="mt-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{r.name?.zh}</h1>
        {r.name?.en ? <p className="mt-1 text-slate-500">{r.name.en}</p> : null}
        <ul className="mt-3 flex flex-wrap gap-2 text-xs text-slate-700">
          <li className="rounded bg-brand-50 px-2 py-1 text-brand-700">
            <Dual zh={`难度 ${r.difficulty}/5`} en={`Difficulty ${r.difficulty}/5`} />
          </li>
          {r.time?.prep_min ? (
            <li className="rounded bg-slate-100 px-2 py-1">
              <Dual zh={`准备 ${r.time.prep_min} 分钟`} en={`Prep ${r.time.prep_min} min`} />
            </li>
          ) : null}
          {r.time?.cook_min ? (
            <li className="rounded bg-slate-100 px-2 py-1">
              <Dual zh={`加热 ${r.time.cook_min} 分钟`} en={`Cook ${r.time.cook_min} min`} />
            </li>
          ) : null}
          {r.time?.total_min ? (
            <li className="rounded bg-slate-100 px-2 py-1">
              <Dual zh={`总计 ${r.time.total_min} 分钟`} en={`Total ${r.time.total_min} min`} />
            </li>
          ) : null}
          {r.servings ? (
            <li className="rounded bg-slate-100 px-2 py-1">
              <Dual zh={`${r.servings} 人份`} en={`Serves ${r.servings}`} />
            </li>
          ) : null}
          {(r.flavor ?? []).map((f) => (
            <li key={f} className="rounded bg-slate-100 px-2 py-1">{flavorZh[f] ?? f}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm">
          <Link href={`/recipes/${r.id}/print`} className="no-print">
            <Dual zh="打印视图" en="Print view" />
          </Link>
          {r.allergens?.length ? (
            <span className="ml-4 text-slate-600">
              <Dual zh={`过敏原：${r.allergens.join('、')}`} en={`Allergens: ${r.allergens.join(', ')}`} />
            </span>
          ) : null}
        </p>
      </header>

      <section className="mt-6">
        <h2 className="text-xl font-semibold">
          <Dual zh="配料" en="Ingredients" />
        </h2>
        <div className="mt-2">
          <IngredientTable groups={r.ingredients ?? {}} baseServings={r.servings ?? 2} />
        </div>
        {r.equipment?.length ? (
          <p className="mt-2 text-sm text-slate-600">
            <Dual zh={`器具：${r.equipment.join('、')}`} en={`Equipment: ${r.equipment.join(', ')}`} />
          </p>
        ) : null}
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          <Dual zh="做法" en="Method" />
        </h2>
        <ol className="mt-2 space-y-4">
          {(r.steps ?? []).map((s) => (
            <li key={s.n} className="rounded border border-slate-200 p-3">
              <p className="font-medium">
                <Dual zh={`第 ${s.n} 步`} en={`Step ${s.n}`} />
                {s.time_min ? (
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    <Dual zh={`${s.time_min} 分钟`} en={`${s.time_min} min`} />
                  </span>
                ) : null}
                {s.heat ? <span className="ml-2 text-xs font-normal text-slate-500">{s.heat}</span> : null}
              </p>
              <p className="mt-1 text-slate-700">{s.text}</p>
              {s.tip ? (
                <p className="mt-1 text-sm text-brand-700">
                  <Dual zh={`要点：${s.tip}`} en={`Tip: ${s.tip}`} />
                </p>
              ) : null}
              {s.visual_cue ? (
                <p className="mt-1 text-sm text-slate-600">
                  <Dual zh={`判断完成：${s.visual_cue}`} en={`Done when: ${s.visual_cue}`} />
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      {r.tips?.length ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">
            <Dual zh="关键要点" en="Key points" />
          </h2>
          <ul className="mt-2 list-disc pl-5 text-slate-700">
            {r.tips.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </section>
      ) : null}

      {r.common_mistakes?.length ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">
            <Dual zh="常见失误" en="Common mistakes" />
          </h2>
          <ul className="mt-2 list-disc pl-5 text-slate-700">
            {r.common_mistakes.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </section>
      ) : null}

      {r.substitutions?.length ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">
            <Dual zh="食材替代" en="Substitutions" />
          </h2>
          <table className="mt-2 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-1">
                  <Dual zh="原食材" en="From" />
                </th>
                <th className="py-1">
                  <Dual zh="替代" en="To" />
                </th>
                <th className="py-1">
                  <Dual zh="比例" en="Ratio" />
                </th>
                <th className="py-1">
                  <Dual zh="说明" en="Note" />
                </th>
              </tr>
            </thead>
            <tbody>
              {(r.substitutions as any[]).map((s, i) => {
                const row = Array.isArray(s) ? s : [s.from, s.to, s.ratio, s.note];
                return (
                  <tr key={i} className="border-b border-slate-100 align-top">
                    <td className="py-1.5 pr-2">{row[0]}</td>
                    <td className="py-1.5 pr-2">{row[1]}</td>
                    <td className="py-1.5 pr-2">{row[2]}</td>
                    <td className="py-1.5 text-slate-600">{row[3]}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ) : null}

      {r.variations?.length ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">
            <Dual zh="做法变化" en="Variations" />
          </h2>
          <ul className="mt-2 list-disc pl-5 text-slate-700">
            {r.variations.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </section>
      ) : null}

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        {r.serving_suggestion ? (
          <div className="rounded border border-slate-200 p-3">
            <h2 className="font-semibold">
              <Dual zh="上桌建议" en="Serving" />
            </h2>
            <p className="mt-1 text-sm text-slate-700">{r.serving_suggestion}</p>
          </div>
        ) : null}
        {r.storage ? (
          <div className="rounded border border-slate-200 p-3">
            <h2 className="font-semibold">
              <Dual zh="保存与复热" en="Storage" />
            </h2>
            <p className="mt-1 text-sm text-slate-700">{r.storage}</p>
          </div>
        ) : null}
      </section>

      {r.food_safety_notes?.length ? (
        <section className="mt-8 rounded border border-amber-300 bg-amber-50 p-3">
          <h2 className="font-semibold text-amber-900">
            <Dual zh="食品安全提示" en="Food safety" />
          </h2>
          <ul className="mt-1 list-disc pl-5 text-sm text-amber-900">
            {r.food_safety_notes.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </section>
      ) : null}

      {r.nutrition_estimate ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">
            <Dual zh="营养估算" en="Nutrition estimate" />
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {(r.nutrition_estimate as any).basis}：<Dual zh="热量约" en="about" />{' '}
            {(r.nutrition_estimate as any).calories_kcal} kcal，<Dual zh="蛋白质" en="protein" />{' '}
            {(r.nutrition_estimate as any).protein_g} g，<Dual zh="脂肪" en="fat" />{' '}
            {(r.nutrition_estimate as any).fat_g} g，<Dual zh="碳水" en="carbs" />{' '}
            {(r.nutrition_estimate as any).carbs_g} g，<Dual zh="钠" en="sodium" />{' '}
            {(r.nutrition_estimate as any).sodium_mg} mg。
          </p>
          <p className="mt-1 text-xs text-slate-500">
            <Dual
              zh={`以上为估算值，不构成营养或医疗建议。${(r.nutrition_estimate as any).disclaimer ?? ''}`}
              en="Estimates only, not nutritional or medical advice."
            />
          </p>
        </section>
      ) : null}

      {r.origin_note ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">
            <Dual zh="来历与背景" en="Origin" />
          </h2>
          <p className="mt-1 text-sm text-slate-700">{r.origin_note}</p>
        </section>
      ) : null}

      {related.length ? (
        <section className="mt-10 no-print">
          <h2 className="text-xl font-semibold">
            <Dual zh="相关菜谱" en="Related recipes" />
          </h2>
          <div className="mt-3">
            <StaticRecipeGrid items={related} />
          </div>
        </section>
      ) : null}
    </article>
  );
}
