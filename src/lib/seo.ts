import type { Metadata } from 'next';
import type { Lang, Pair } from '../content/types.ts';
import { pick } from '../content/text.ts';
import { EMAIL, FACEBOOK, GEO, LISTING, LIVE, SITE_URL, TIKTOK, YOUTUBE, href } from './site.ts';

export const abs = (path: string) => SITE_URL + (path === '/' ? '' : path);

/** The same page in each language, for hreflang and the sitemap. */
export const languages = (path: string) => ({ en: abs(href('en', path)), ne: abs(href('ne', path)), 'x-default': abs(href('en', path)) });

const short = (s: string, max = 160) => s.length <= max ? s : s.slice(0, s.lastIndexOf(' ', max - 1)) + '…';

export function meta({ lang, path, title, desc, image = '/photos/yard.jpg', index = true }: { lang: Lang; path: string; title: Pair; desc: Pair; image?: string; index?: boolean }): Metadata {
  const full = `${pick(lang, title)} | Best Auto Craft`, description = short(pick(lang, desc)), url = abs(href(lang, path));
  return {
    title: full, description,
    alternates: { canonical: url, languages: languages(path) },
    openGraph: { type: 'website', siteName: 'Best Auto Craft', title: full, description, url, images: [abs(image)], locale: lang === 'ne' ? 'ne_NP' : 'en_US', alternateLocale: lang === 'ne' ? 'en_US' : 'ne_NP' },
    twitter: { card: 'summary_large_image' },
    ...(LIVE && index ? { robots: { index: true, follow: true, 'max-image-preview': 'large' } } : { robots: { index: false, follow: LIVE } })
  };
}

const BUSINESS = abs('/') + '/#business';

/** The workshop itself. Every other piece of structured data points here by @id. */
export const businessLd = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AutoRepair', '@id': BUSINESS, name: 'Best Auto Craft', url: abs('/'), logo: abs('/photos/logo.jpg'), image: [abs('/photos/yard.jpg'), abs('/photos/crew.webp')],
      description: pick(lang, ['Toyota HiAce, car and electric vehicle repair workshop in Pokhara-9, Nepal. Open 7 AM to 11 PM daily.', 'पोखरा-९ मा रहेको टोयोटा हाइएस, कार र विद्युतीय गाडी मर्मत गर्ने वर्कशप। हरेक दिन बिहान ७ देखि राति ११ बजेसम्म खुला।']),
      telephone: ['+977-9856063877', '+977-9856063873', '+977-9856063874', '+977-9856063875'], email: EMAIL,
      address: { '@type': 'PostalAddress', streetAddress: 'Prithvi Chowk, next to the Transport Office, Pokhara-9', addressLocality: 'Pokhara', addressRegion: 'Kaski', postalCode: '33700', addressCountry: 'NP' },
      geo: { '@type': 'GeoCoordinates', latitude: GEO.lat, longitude: GEO.lng }, hasMap: LISTING,
      openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '07:00', closes: '23:00' },
      areaServed: { '@type': 'City', name: 'Pokhara' }, sameAs: [FACEBOOK, TIKTOK, YOUTUBE, LISTING]
    },
    { '@type': 'WebSite', '@id': abs('/') + '/#website', url: abs('/'), name: 'Best Auto Craft', inLanguage: ['en', 'ne'], publisher: { '@id': BUSINESS } }
  ]
});

export const crumbsLd = (lang: Lang, trail: [string, Pair][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: trail.map(([path, name], i) => ({ '@type': 'ListItem', position: i + 1, name: pick(lang, name), item: abs(href(lang, path)) }))
});

export const provider = { '@type': 'AutoRepair', '@id': BUSINESS, name: 'Best Auto Craft' };
