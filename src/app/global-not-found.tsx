import type { Metadata } from 'next';
import { Shell } from '@/components/Shell.tsx';
import { t } from '@/content/text.ts';
import { anek } from './font.ts';
import './site.css';

export const metadata: Metadata = { title: 'Page not found | Best Auto Craft', robots: { index: false }, icons: '/photos/logo.jpg' };

export default function NotFound() {
  return <html lang="en" className={anek.variable}><body><Shell lang="en" path="/" lost><section className="top track"><div className="wrap">
    <h1>{t('en', 'lost')}</h1><p lang="ne">{t('ne', 'lost')}</p><div className="actions" style={{ marginTop: 28 }}><a className="btn" href="/">{t('en', 'home')}</a><a className="btn ghost" href="/services">{t('en', 'allServices')}</a></div>
  </div></section></Shell></body></html>;
}
