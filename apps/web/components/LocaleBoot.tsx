'use client';

import { useEffect } from 'react';
import { readLocaleFromUrl } from '@/lib/locale-client';

/**
 * 静态模式的语言引导：挂载后按 ?lang= 设置 <html data-loc>。
 * 为了首屏不闪，静态 layout 里还内联了一段同一逻辑的同步脚本（见 static-overlay/app/layout.tsx）。
 */
export function LocaleBoot() {
  useEffect(() => {
    const locale = readLocaleFromUrl();
    const root = document.documentElement;
    root.dataset.loc = locale;
    root.lang = locale === 'en' ? 'en' : 'zh-CN';
  }, []);
  return null;
}
