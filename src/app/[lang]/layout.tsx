import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/site.ts';
import { anek } from '../font.ts';
import '../site.css';

export const metadata = { metadataBase: new URL(SITE_URL), icons: '/photos/logo.jpg' };
export const viewport: Viewport = { themeColor: '#1d1417', viewportFit: 'cover' };
export const generateStaticParams = () => [{ lang: 'en' }, { lang: 'ne' }];

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'ne') notFound();
  return <html lang={lang} className={anek.variable}><body>{children}</body></html>;
}
