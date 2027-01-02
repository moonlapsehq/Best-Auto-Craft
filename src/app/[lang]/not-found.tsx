import { Shell } from '@/components/Shell.tsx';
import { t } from '@/content/text.ts';

export default function NotFound() {
  return <Shell lang="en" path="/" lost><section className="top track"><div className="wrap">
    <h1>{t('en', 'lost')}</h1><p lang="ne">{t('ne', 'lost')}</p><div className="actions" style={{ marginTop: 28 }}><a className="btn" href="/">{t('en', 'home')}</a><a className="btn ghost" href="/services">{t('en', 'allServices')}</a></div>
  </div></section></Shell>;
}
