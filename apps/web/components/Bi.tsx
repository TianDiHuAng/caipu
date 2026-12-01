import type { ReactNode } from 'react';

/**
 * 双语内联渲染（服务端组件）。
 * 中英文同时输出到 HTML，由 html[data-loc] 控制显隐（见 app/globals.css）：
 * 静态导出的同一份文件因此可同时满足 ?lang=zh 与 ?lang=en，无需构建两套页面。
 */
export function Bi({ zh, en, inline = true }: { zh: ReactNode; en: ReactNode; inline?: boolean }) {
  return (
    <span>
      <span className="i18n-zh">{zh}</span>
      {inline ? ' ' : null}
      <span className="i18n-en">{en}</span>
    </span>
  );
}
