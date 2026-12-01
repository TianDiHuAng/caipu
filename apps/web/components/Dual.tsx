/**
 * 双语并排输出组件（服务端可用）。
 *
 * 静态导出下没有服务端请求上下文可读 cookie，因此中英文同时写进 HTML，
 * 由 `html[data-loc]` 配合 CSS 控制显隐，语言切换只改 URL 的 `?lang=`。
 */
const TAGS = ['span', 'div', 'p', 'h1', 'h2', 'h3', 'li', 'strong'] as const;

export function Dual({
  zh,
  en,
  as = 'span',
  className = ''
}: {
  zh: React.ReactNode;
  en: React.ReactNode;
  as?: (typeof TAGS)[number];
  className?: string;
}) {
  const Tag = as as 'span';
  const cls = className ? ` ${className}` : '';
  return (
    <>
      <Tag className={`i18n-zh${cls}`}>{zh}</Tag>
      <Tag className={`i18n-en${cls}`}>{en}</Tag>
    </>
  );
}
