import type { MetadataRoute } from 'next';
import { STATIC_SITE_URL } from '@/lib/static-data';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${STATIC_SITE_URL}/sitemap.xml`
  };
}
