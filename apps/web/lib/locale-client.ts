'use client';

/**
 * 静态导出模式下的语言读取：只认 URL 查询参数 ?lang=en，中文为默认。
 *
 * 静态模式没有 middleware / request headers / cookies，语言必须完全由 URL 决定，
 * 这样同一份 HTML 才能在两种语言下复用（页面里中英文文案都渲染，由 CSS 按
 * html[data-loc] 显隐，见 app/globals.css）。
 */
import { useEffect, useState } from 'react';
import type { Locale } from './i18n';

export const LANG_COOKIE = 'caipu-theme';

export function readLocaleFromUrl(): Locale {
  if (typeof window === 'undefined') return 'zh';
  const v = new URLSearchParams(window.location.search).get('lang');
  return v === 'en' ? 'en' : 'zh';
}

/** 客户端读取当前语言（首次渲染返回 zh 以保证与静态 HTML 一致，挂载后校正） */
export function useLocale(): Locale {
  const [locale, setLocale] = useState<Locale>('zh');
  useEffect(() => {
    const sync = () => setLocale(readLocaleFromUrl());
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  return locale;
}
