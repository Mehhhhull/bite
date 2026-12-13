import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Only public marketing pages. Feed, saved and restaurant pages need a login,
// so they stay out. When you add public restaurant pages, list them here.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 }];
}
