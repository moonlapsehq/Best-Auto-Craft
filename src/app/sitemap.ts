import type { MetadataRoute } from 'next';
import { abs, languages } from '@/lib/seo.ts';
import { href } from '@/lib/site.ts';
import { getServices } from '@/lib/store.ts';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = Object.values(await getServices());
  const pages: { path: string; lastModified?: string; images?: string[] }[] = [
    ...['/', '/services', '/workshop', '/book', '/track', '/contact', '/privacy', '/terms'].map(path => ({ path })),
    ...services.map(s => ({ path: `/services/${s.id}`, lastModified: s.updated, images: [s.cover, ...s.gallery].flatMap(p => p ? [abs(p.src)] : []) }))
  ];
  return pages.flatMap(({ path, ...rest }) => (['en', 'ne'] as const).map(lang => ({ url: abs(href(lang, path)), alternates: { languages: languages(path) }, ...rest })));
}
