/**
 * 站点部署参数（默认模式与静态导出模式共用）。
 *
 * 默认模式（Docker standalone / dev）：BASE_PATH、ASSET_PREFIX 均为空，行为与改造前完全一致。
 * 静态导出模式（STATIC_EXPORT=1，部署到 GitHub Pages 项目页）：
 *   BASE_PATH=/caipu      站内路由前缀（basePath 由 Next 自动加到 <Link> 上）
 *   ASSET_PREFIX=/caipu   next/image、public 目录静态资源的访问前缀（由构建脚本注入 NEXT_PUBLIC_ASSET_PREFIX）
 */
import type { Locale } from './i18n';

export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');
const ASSET_PREFIX = (process.env.NEXT_PUBLIC_ASSET_PREFIX || '').replace(/\/+$/, '');

/** 给站内 pathname 加 basePath（用于 fetch 与拼链接，不依赖 Next 的 Link 自动处理） */
export function withBase(pathname: string): string {
  if (!pathname.startsWith('/')) return pathname;
  if (!BASE_PATH) return pathname;
  if (pathname === BASE_PATH || pathname.startsWith(`${BASE_PATH}/`)) return pathname;
  return `${BASE_PATH}${pathname}`;
}

/** public 目录下静态资源（如 /data/index.json）的最终访问地址 */
export function assetUrl(pathname: string): string {
  return `${ASSET_PREFIX}${withBase(pathname)}`;
}

/** 语言通过查询参数携带：中文为默认语言（不带参数），英文为 ?lang=en */
export function withLang(href: string, locale: Locale): string {
  if (locale !== 'en') return href;
  const [path, hash = ''] = href.split('#');
  const [pathname, search = ''] = path.split('?');
  const params = new URLSearchParams(search);
  params.set('lang', 'en');
  return `${pathname}?${params.toString()}${hash ? `#${hash}` : ''}`;
}
