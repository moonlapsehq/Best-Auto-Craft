import { LEGAL, LEGAL_UPDATED, type LegalPath } from '@/content/legal.ts';
import { TEXT, pick, t } from '@/content/text.ts';
import type { Lang, Pair } from '@/content/types.ts';
import { dayParts, num } from '@/lib/dates.ts';
import { crumbsLd, meta } from '@/lib/seo.ts';
import { EMAIL, TEL, href } from '@/lib/site.ts';
import { JsonLd } from './pieces.tsx';
import { Shell } from './Shell.tsx';

export const legalMeta = (lang: Lang, path: LegalPath) => meta({ lang, path, title: LEGAL[path].title, desc: LEGAL[path].desc });

const isList = (b: Pair | Pair[]): b is Pair[] => Array.isArray(b[0]);

/** The privacy policy or the terms: the same page around different words. */
export function LegalPage({ lang, path }: { lang: Lang; path: LegalPath }) {
  const d = LEGAL[path], other = path === '/privacy' ? '/terms' : '/privacy';
  return (
    <Shell lang={lang} path={path}>
      <JsonLd data={crumbsLd(lang, [['/', TEXT.home], [path, d.title]])} />
      <header className="top"><div className="wrap"><h1>{pick(lang, d.title)}</h1><p>{pick(lang, d.intro)}</p></div></header>
      <article className="doc"><div className="wrap">
        <p>{t(lang, 'updated')} <time dateTime={LEGAL_UPDATED}>{dayParts(LEGAL_UPDATED, lang).date} {num(LEGAL_UPDATED.slice(0, 4), lang)}</time></p>
        {d.sections.map(s => <section key={s.h[0]}><h2>{pick(lang, s.h)}</h2>
          {s.body.map((b, i) => isList(b) ? <ul key={i}>{b.map(x => <li key={x[0]}>{pick(lang, x)}</li>)}</ul> : <p key={i}>{pick(lang, b)}</p>)}</section>)}
        <section><h2>{t(lang, 'contactH')}</h2><p>Best Auto Craft, {t(lang, 'addr')}</p><p><a href={TEL}>985-6063877</a></p><p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p></section>
        <p><a className="textlink" href={href(lang, other)}>{pick(lang, LEGAL[other].title)}</a></p>
      </div></article>
    </Shell>
  );
}
