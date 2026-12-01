import type { MetadataRoute } from 'next';
import { allCategories, allCuisines, allIngredientKeys, allRecipeIds, STATIC_SITE_URL } from '@/lib/static-data';

const abs = (pathname: string) => `${STATIC_SITE_URL}${pathname}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: abs('/'), lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: abs('/cuisines/'), lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: abs('/categories/'), lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: abs('/ingredients/'), lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: abs('/search/'), lastModified: now, changeFrequency: 'monthly', priority: 0.4 }
  ];

  for (const c of allCuisines()) {
    entries.push({ url: abs(`/cuisines/${c.slug}/`), lastModified: now, changeFrequency: 'weekly', priority: 0.7 });
  }
  for (const c of allCategories()) {
    entries.push({ url: abs(`/categories/${c.slug}/`), lastModified: now, changeFrequency: 'weekly', priority: 0.7 });
  }
  for (const key of allIngredientKeys()) {
    entries.push({ url: abs(`/ingredients/${key}/`), lastModified: now, changeFrequency: 'monthly', priority: 0.5 });
  }
  for (const id of allRecipeIds()) {
    entries.push({ url: abs(`/recipes/${id}/`), lastModified: now, changeFrequency: 'monthly', priority: 0.6 });
  }
  return entries;
}
