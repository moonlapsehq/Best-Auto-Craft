import type { NextConfig } from 'next';

// English lives at the root and Nepali under /ne. Inside the app both are app/[lang].
const PAGES = ['', '/services', '/services/:id', '/workshop', '/book', '/track', '/contact', '/privacy', '/terms'];

const config: NextConfig = {
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  serverExternalPackages: ['pg', '@electric-sql/pglite', 'ffmpeg-static'],
  images: { qualities: [60, 75, 90], localPatterns: [{ pathname: '/photos/**', search: '' }, { pathname: '/media/**', search: '' }], minimumCacheTTL: 2_678_400 },
  rewrites: async () => ({ beforeFiles: PAGES.map(p => ({ source: p || '/', destination: '/en' + p })), afterFiles: [], fallback: [] }),
  redirects: async () => [
    { source: '/en', destination: '/', permanent: true },
    { source: '/en/:path*', destination: '/:path*', permanent: true },
    // Addresses of the old static site
    { source: '/index.html', destination: '/', permanent: true },
    { source: '/board.html', destination: '/admin', permanent: true },
    { source: '/:page(services|workshop|book|track|contact).html', destination: '/:page', permanent: true },
    { source: '/services/:id.html', destination: '/services/:id', permanent: true }
  ],
  headers: async () => [
    { source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }
    ] },
    { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    { source: '/:dir(photos|clips)/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] }
  ]
};
export default config;
