import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { allCategories, categoryBySlug } from '@/lib/static-data';
import { categoryZh } from '@/lib/labels';
import { RecipeBrowser } from '@/components/RecipeBrowser';
import { Dual } from '@/components/Dual';

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return allCategories().map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const label = categoryZh[params.slug] ?? categoryBySlug(params.slug)?.zh ?? params.slug;
  return {
    title: `${label}菜谱`,
    description: `${label}类菜谱合集，含分步做法、火候与时间、感官判断线索。`,
    alternates: { canonical: `/categories/${params.slug}/` }
  };
}

export default function CategoryDetail({ params }: Props) {
  const info = categoryBySlug(params.slug);
  if (!info) notFound();
  const label = categoryZh[params.slug] ?? info.zh;

  return (
    <>
      <nav aria-label="面包屑" className="text-sm text-slate-500">
        <Link href="/categories">
          <Dual zh="品类" en="Categories" />
        </Link>{' '}
        / <span>{label}</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold">
        <Dual zh={label} en={info.en || label} />
      </h1>
      <p className="mt-2 text-slate-600">
        <Dual zh={`共 ${info.count} 道。`} en={`${info.count} dishes.`} />
      </p>
      <div className="mt-3">
        <RecipeBrowser fixed={{ category: params.slug }} />
      </div>
    </>
  );
}
