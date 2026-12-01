'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { DICT } from '@/lib/i18n';
import { LANG_COOKIE, useLocale } from '@/lib/locale-client';

/**
 * 静态导出模式的语言切换：只改 URL 上的 ?lang=，不改路由。
 * 同时写 cookie，便于用户下次直接访问首页时保持语言（不参与服务端渲染）。
 */
export function LanguageSwitchLive() {
  const locale = useLocale();
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const target = locale === 'en' ? 'zh' : 'en';

  const params = new URLSearchParams(searchParams?.toString() ?? '');
  if (target === 'en') {
    params.set('lang', 'en');
  } else {
    params.delete('lang');
  }
  const qs = params.toString();

  return (
    <Link
      href={qs ? `${pathname}?${qs}` : pathname}
      onClick={() => {
        document.cookie = `${LANG_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
      }}
      className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
      hrefLang={target === 'en' ? 'en' : 'zh-CN'}
    >
      {target === 'en' ? DICT.langSwitch.en : DICT.langSwitch.zh}
    </Link>
  );
}
