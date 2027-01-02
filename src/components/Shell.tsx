import Image from 'next/image';
import type { ReactNode } from 'react';
import { LEGAL } from '@/content/legal.ts';
import { SERVICES } from '@/content/services.ts';
import { pick, t, type TextKey } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import { num } from '@/lib/dates.ts';
import { DIRECTIONS, EMAIL, FACEBOOK, MORE_LINES, TEL, TIKTOK, YOUTUBE, href } from '@/lib/site.ts';
import { Icon } from './icons.tsx';
import { Header } from './Menu.tsx';

const NAV: [string, TextKey][] = [['/', 'home'], ['/services', 'navServices'], ['/workshop', 'navWorkshop'], ['/track', 'navTrack'], ['/contact', 'navContact']];
// Fetch a page when its link is pointed at.
const PREFETCH = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/admin*' } }, { not: { href_matches: '/admin/*' } }] }, eagerness: 'moderate' }] });

export const MoreLines = () => MORE_LINES.map(n => <a key={n} href={`tel:+977${n.replace('-', '')}`}>{n}</a>);

/** Header, footer and phone bar around every public page. `path` is the page's address without the language; `lost` is for the page that was not found. */
export function Shell({ lang, path, bar = true, lost = false, children }: { lang: Lang; path: string; bar?: boolean; lost?: boolean; children: ReactNode }) {
  const to = (p: string) => href(lang, p), nav = lost ? null : path.startsWith('/services') ? '/services' : path;
  return (
    <>
      <a className="skip" href="#main">{t(lang, 'skip')}</a>
      <Header menuLabel={t(lang, 'menu')}>
        <a className="brand" href={to('/')}><Image src="/photos/logo.webp" alt="" width={52} height={52} loading="eager" />Best Auto Craft</a>
        <nav aria-label="Main" id="menu">{NAV.map(([p, k]) => <a key={p} href={to(p)} aria-current={nav === p ? 'page' : undefined}>{t(lang, k)}</a>)}</nav>
        <div className="lang" role="group" aria-label="Language">
          <a href={href('en', path)} lang="en" hrefLang="en" aria-current={lang === 'en' ? 'true' : undefined}>English</a>
          <a href={href('ne', path)} lang="ne" hrefLang="ne" aria-current={lang === 'ne' ? 'true' : undefined}>नेपाली</a>
        </div>
        <a className="headcall" href={TEL}><Icon name="phone" />985-6063877</a>
        <a className="btn headbook" href={to('/book')}>{t(lang, 'book')}</a>
      </Header>
      <main id="main">{children}</main>
      <footer className="foot">
        <div className="footcall"><p>{t(lang, 'open')}</p><div><a className="main" href={TEL}>985-6063877</a><p className="more"><MoreLines /></p></div></div>
        <div className="footgrid">
          <address><h2>{t(lang, 'contactH')}</h2>
            <p>{t(lang, 'addr')}</p>
            <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            <p><a className="way" href={DIRECTIONS} target="_blank" rel="noopener"><Icon name="pin" />{t(lang, 'directions')}</a></p>
          </address>
          <nav aria-labelledby="f1"><h2 id="f1">{t(lang, 'navServices')}</h2><ul className="two">{SERVICES.map(s => <li key={s.id}><a href={to(`/services/${s.id}`)}>{pick(lang, s.name)}</a></li>)}</ul></nav>
          <nav aria-labelledby="f2"><h2 id="f2">{t(lang, 'customers')}</h2><ul>
            <li><a href={to('/')}>{t(lang, 'home')}</a></li>
            <li className="short"><a href={to('/services')}>{t(lang, 'navServices')}</a></li>
            <li><a href={to('/book')}>{t(lang, 'book')}</a></li><li><a href={to('/track')}>{t(lang, 'navTrack')}</a></li><li><a href={to('/workshop')}>{t(lang, 'navWorkshop')}</a></li>
          </ul></nav>
          <nav aria-labelledby="f3"><h2 id="f3">{t(lang, 'follow')}</h2><ul>
            <li><a href={FACEBOOK} target="_blank" rel="noopener">{t(lang, 'facebook')}</a></li><li><a href={TIKTOK} target="_blank" rel="noopener">{t(lang, 'tiktok')}</a></li><li><a href={YOUTUBE} target="_blank" rel="noopener">{t(lang, 'youtube')}</a></li>
          </ul></nav>
        </div>
        <div className="legal"><p>© {num(new Date().getFullYear(), lang)} Best Auto Craft</p><p className="about">{t(lang, 'about')}</p>{(['/privacy', '/terms'] as const).map(p => <a key={p} className="rule" href={to(p)}>{pick(lang, LEGAL[p].title)}</a>)}<p className="made">{t(lang, 'madeBy')} <a href="https://www.moonlapse.tech/" target="_blank" rel="noopener">Moonlapse</a></p><a className="staff" href="/admin" rel="nofollow">{t(lang, 'staff')}</a></div>
      </footer>
      {bar && <div className="mobilebar"><a href={TEL}><Icon name="phone" /><span>{t(lang, 'callShort')}</span></a><a href={to('/book')}><Icon name="cal" /><span>{t(lang, 'book')}</span></a></div>}
      <script type="speculationrules" dangerouslySetInnerHTML={{ __html: PREFETCH }} />
    </>
  );
}
