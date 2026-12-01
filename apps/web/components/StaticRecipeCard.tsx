import Link from 'next/link';
import type { IndexRecipe } from '@/lib/client-data';
import { flavorZh, categoryZh } from '@/lib/labels';

/**
 * 静态导出模式下的菜谱卡片（服务端组件，无请求上下文依赖）。
 * 中英文同时输出，靠 html[data-loc] 显隐，因此同一个 HTML 文件可服务 ?lang=zh / ?lang=en。
 */
function Highlight({ text, q }: { text: string; q?: string }) {
  const term = (q ?? '').trim();
  if (!term || !text) return <>{text}</>;
  const lower = text.toLowerCase();
  const needle = term.toLowerCase();
  const parts: React.ReactNode[] = [];
  let from = 0;
  let hit = lower.indexOf(needle);
  while (hit !== -1) {
    if (hit > from) parts.push(text.slice(from, hit));
    parts.push(
      <mark key={`${hit}-${parts.length}`} className="bg-yellow-200 px-0.5">
        {text.slice(hit, hit + needle.length)}
      </mark>
    );
    from = hit + needle.length;
    hit = lower.indexOf(needle, from);
  }
  if (from < text.length) parts.push(text.slice(from));
  return <>{parts}</>;
}

export function StaticRecipeCard({ r, q }: { r: IndexRecipe; q?: string }) {
  return (
    <article className="rounded-lg border border-slate-200 p-4 transition hover:border-brand-500 hover:shadow-sm">
      <h3 className="text-base font-semibold">
        <Link href={`/recipes/${r.id}`} className="no-underline text-slate-800 hover:text-brand-600">
          <span className="i18n-zh">
            <Highlight text={r.zh} q={q} />
          </span>
          <span className="i18n-en">
            <Highlight text={r.en || r.zh} q={q} />
          </span>
        </Link>
      </h3>
      <p className="mt-0.5 text-xs text-slate-500">
        <span className="i18n-zh">{r.en}</span>
        <span className="i18n-en">{r.zh}</span>
      </p>
      <p className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
        {r.difficulty !== null ? (
          <span className="rounded bg-brand-50 px-1.5 py-0.5 text-brand-700">
            <span className="i18n-zh">难度 {r.difficulty}/5</span>
            <span className="i18n-en">Level {r.difficulty}/5</span>
          </span>
        ) : null}
        {r.total_min ? (
          <span className="rounded bg-slate-100 px-1.5 py-0.5">
            <span className="i18n-zh">{r.total_min} 分钟</span>
            <span className="i18n-en">{r.total_min} min</span>
          </span>
        ) : null}
        {r.categories.slice(0, 2).map((c) => (
          <span key={c} className="rounded bg-slate-100 px-1.5 py-0.5">
            <span className="i18n-zh">{categoryZh[c] ?? c}</span>
            <span className="i18n-en">{String(c).replace(/-/g, ' ')}</span>
          </span>
        ))}
      </p>
      {r.flavor.length ? (
        <p className="mt-1 text-xs text-slate-500">
          <span className="i18n-zh">口味：{r.flavor.map((f) => flavorZh[f] ?? f).join(' / ')}</span>
          <span className="i18n-en">Flavor: {r.flavor.join(' / ')}</span>
        </p>
      ) : null}
    </article>
  );
}

export function StaticRecipeGrid({ items, q }: { items: IndexRecipe[]; q?: string }) {
  if (!items.length) {
    return (
      <p className="text-slate-500">
        <span className="i18n-zh">暂无菜谱。</span>
        <span className="i18n-en">No recipes yet.</span>
      </p>
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((r) => (
        <StaticRecipeCard key={r.id} r={r} q={q} />
      ))}
    </div>
  );
}
