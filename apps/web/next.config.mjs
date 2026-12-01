/** @type {import('next').NextConfig} */
const apiBase = process.env.API_BASE_URL || 'http://127.0.0.1:4000';

/**
 * 静态导出开关：STATIC_EXPORT=1 时产出纯静态站点（GitHub Pages 用），
 * 默认（不设置）保持原样：output: 'standalone' + rewrites 到 Fastify API，
 * Docker 部署行为完全不变。
 */
const STATIC_EXPORT = process.env.STATIC_EXPORT === '1';
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || (STATIC_EXPORT ? '/caipu' : '')).replace(/\/+$/, '');

const staticConfig = {
  reactStrictMode: true,
  output: 'export',
  // GitHub Pages 项目站点部署在 /caipu 子路径下
  basePath: BASE_PATH,
  assetPrefix: BASE_PATH || undefined,
  // 静态产物按目录形式输出（cuisines/index.html），便于 Pages 直接命中
  trailingSlash: true,
  images: { unoptimized: true },
  compress: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_API_BASE: apiBase,
    NEXT_PUBLIC_BASE_PATH: BASE_PATH,
    NEXT_PUBLIC_ASSET_PREFIX: BASE_PATH
  }
};

const serverConfig = {
  reactStrictMode: true,
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_API_BASE: apiBase },
  async headers() {
    return [
      {
        // 静态资源长缓存，HTML 走 CDN/浏览器短缓存
        source: '/_next/static/:path*',
        headers: [{ key: 'cache-control', value: 'public, max-age=31536000, immutable' }]
      },
      {
        source: '/:path*',
        headers: [
          { key: 'x-content-type-options', value: 'nosniff' },
          { key: 'referrer-policy', value: 'strict-origin-when-cross-origin' }
        ]
      }
    ];
  },
  async rewrites() {
    // 浏览器端同源访问 /api/v1/*，服务端直接走 API_BASE_URL
    return [{ source: '/api/v1/:path*', destination: `${apiBase}/api/v1/:path*` }];
  }
};

export default STATIC_EXPORT ? staticConfig : serverConfig;
