import Link from 'next/link';
import { Dual } from '@/components/Dual';

export default function NotFound() {
  return (
    <>
      <h1 className="text-2xl font-bold">
        <Dual zh="页面不存在" en="Page not found" />
      </h1>
      <p className="mt-2 text-slate-600">
        <Dual zh="链接可能已经变化，或这道菜谱不在收录范围内。" en="The link may have changed, or the recipe is not in the collection." />
      </p>
      <p className="mt-4 text-sm">
        <Link href="/">
          <Dual zh="返回首页" en="Back to home" />
        </Link>
      </p>
    </>
  );
}
