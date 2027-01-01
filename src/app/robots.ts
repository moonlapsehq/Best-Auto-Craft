import type { MetadataRoute } from 'next';
import { LIVE, SITE_URL } from '@/lib/site.ts';

// "*" includes the AI search crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended): all are welcome.
export default function robots(): MetadataRoute.Robots {
  if (!LIVE) return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: '/admin' }, sitemap: `${SITE_URL}/sitemap.xml` };
}
