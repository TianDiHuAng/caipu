import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import './globals.css';
import { SITE } from '@/lib/api';
import { STATIC_SITE_URL } from '@/lib/static-data';
import { Dual } from '@/components/Dual';
import { LanguageSwitchLive } from '@/components/LanguageSwitchLive';

export const metadata: Metadata = {
  metadataBase: new URL(`${STATIC_SITE_URL}/`),
  title: { default: `${SITE.name} · ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description:
    '收录中国八大菜系与世界各地菜谱，含分步做法、火候时间、感官判断线索、替代方案、过敏原与食品安全提示。',
  keywords: ['菜谱', '食谱', '中国菜', '外国菜', '做法', 'recipe'],
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.tagline
  },
  robots: { index: true, follow: true },
  alternates: { canonical: '/', languages: { 'zh-CN': '/', en: '/?lang=en' } }
};

/** 静态 HTML 先按中文输出，首帧前用 ?lang= 校正，避免英文用户看到中文闪一下 */
const LOCALE_BOOT = `(function(){try{var m=/[?&]lang=([^&]*)/.exec(window.location.search);var v=m?decodeURIComponent(m[1]):'';var l=v==='en'?'en':'zh';document.documentElement.setAttribute('data-loc',l);document.documentElement.setAttribute('lang',l==='en'?'en':'zh-CN');}catch(e){}})();`;

const NAV = [
  { href: '/', zh: '首页', en: 'Home' },
  { href: '/cuisines', zh: '菜系', en: 'Cuisines' },
  { href: '/categories', zh: '品类', en: 'Categories' },
  { href: '/ingredients', zh: '食材', en: 'Ingredients' },
  { href: '/search', zh: '搜索', en: 'Search' }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOCALE_BOOT }} />
      </head>
      <body>
        <header className="border-b border-slate-200 bg-brand-50/60">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="text-lg font-bold text-brand-700 no-underline">
              {SITE.name}
            </Link>
            <nav aria-label="主导航" className="flex flex-wrap gap-4 text-sm">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="text-slate-700 no-underline hover:text-brand-600">
                  <Dual zh={n.zh} en={n.en} />
                </Link>
              ))}
            </nav>
            <div className="ml-auto">
              <Suspense fallback={null}>
                <LanguageSwitchLive />
              </Suspense>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 py-8 text-sm text-slate-500">
          <p>
            {SITE.name} · <Dual zh="共收录中外菜谱，结构化做法与安全提示。" en="Structured recipes with safety notes." />
          </p>
          <p className="mt-1">
            <Dual
              zh="本站内容为家庭烹饪参考，涉及生食、过敏原与特殊人群饮食时请结合自身情况判断。"
              en="For home cooking reference only. Judge raw-food, allergen and special-diet cases for yourself."
            />
          </p>
        </footer>
      </body>
    </html>
  );
}
