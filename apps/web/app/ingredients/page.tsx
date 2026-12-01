import type { Metadata } from 'next';
import { readIngredientDict } from '@/lib/static-data';
import { IngredientFilter } from '@/components/IngredientFilter';
import { Dual } from '@/components/Dual';

export const metadata: Metadata = {
  title: '食材反查',
  description: '按食材反查菜谱：输入食材名称，列出所有用到它的菜谱。',
  alternates: { canonical: '/ingredients/' }
};

export default function IngredientsPage() {
  const items = readIngredientDict();
  return (
    <>
      <h1 className="text-2xl font-bold">
        <Dual zh="食材反查" en="Find recipes by ingredient" />
      </h1>
      <p className="mt-2 text-slate-600">
        <Dual
          zh={`食材词典共 ${items.length} 项，输入名称或别名即可在浏览器内过滤。`}
          en={`${items.length} ingredients in the dictionary. Filtering runs in the browser.`}
        />
      </p>
      <div className="mt-4">
        <IngredientFilter items={items} />
      </div>
    </>
  );
}
