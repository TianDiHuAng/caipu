import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { allCuisines, cuisineBySlug } from '@/lib/static-data';
import { RecipeBrowser } from '@/components/RecipeBrowser';
import { Dual } from '@/components/Dual';

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return allCuisines().map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const info = cuisineBySlug(params.slug);
  const label = info?.zh ?? params.slug;
  return {
    title: `${label}菜谱`,
    description: `${label}经典菜谱合集：分步做法、火候时间、判断熟度的线索与家庭简化版。`,
    alternates: { canonical: `/cuisines/${params.slug}/` }
  };
}

export default function CuisineDetail({ params }: Props) {
  const info = cuisineBySlug(params.slug);
  if (!info) notFound();

  return (
    <>
      <nav aria-label="面包屑" className="text-sm text-slate-500">
        <Link href="/cuisines">
          <Dual zh="菜系" en="Cuisines" />
        </Link>{' '}
        / <span>{info.zh}</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold">
        <Dual zh={`${info.zh}菜谱`} en={`${info.en || info.zh} recipes`} />
      </h1>
      <p className="mt-2 text-slate-600">
        <Dual
          zh={`共 ${info.count} 道。列表在浏览器内按构建索引分页，可按难度、时长在搜索页进一步筛选。`}
          en={`${info.count} dishes. Paging runs in the browser over the build-time index.`}
        />
      </p>
      {info.intro ? <p className="mt-2 text-sm text-slate-600">{info.intro}</p> : null}
      <div className="mt-4">
        <RecipeBrowser fixed={{ cuisine: params.slug }} />
      </div>
    </>
  );
}
