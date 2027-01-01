import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Service } from '@/content/services.ts';
import { pick, t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import type { Photo, ServiceContent } from '@/lib/store.ts';
import { TEL, href } from '@/lib/site.ts';
import type { Question } from '@/lib/faq.ts';

/** Structured data for search and answer engines. */
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;

export const Pic = ({ photo, sizes, eager }: { photo: Photo; sizes: string; eager?: boolean }) => (
  <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes={sizes} loading={eager ? 'eager' : 'lazy'} style={{ '--y': `${photo.y}%` } as CSSProperties} />
);

/** Covers are 4:3 and always shown whole. Until a service has photos, the logo stands in. */
export const Cover = ({ photo }: { photo: Photo | null }) => !photo ? <div className="nophoto"><Image src="/photos/logo.webp" alt="" width={120} height={120} /></div> : <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 700px) 100vw, 45vw" />;

export const Card = ({ lang, s, content }: { lang: Lang; s: Service; content: ServiceContent }) => (
  <a className="card" href={href(lang, `/services/${s.id}`)}><Cover photo={content.cover} /><span><b>{pick(lang, s.name)}</b><small>{pick(lang, content.time)}</small></span></a>
);

export const bookHref = (lang: Lang, s: Service) => href(lang, '/book') + (s.parts ? '?van=ev' : `?work=${s.id}`);

export const Unsure = ({ lang }: { lang: Lang }) => (
  <section className="ask"><div className="wrap"><div><h2>{t(lang, 'unsureH')}</h2><p>{t(lang, 'unsureP')}</p></div><div className="actions"><a className="btn" href={href(lang, '/book')}>{t(lang, 'bookInspect')}</a><a className="btn ghost" href={TEL}>{t(lang, 'callNow')}</a></div></div></section>
);

export const Crew = ({ lang, more }: { lang: Lang; more?: boolean }) => (
  <section className="crew"><div className="wrap"><div><h2>{t(lang, 'crewH')}</h2><p>{t(lang, 'crewP')}</p></div>{more && <a className="textlink" href={href(lang, '/workshop')}>{t(lang, 'knowMore')}</a>}</div>
    <Image src="/photos/crew.webp" alt="Nine of the workshop team in Best Auto Craft shirts, standing in the yard" width={1280} height={814} sizes="(max-width: 1240px) 100vw, 1240px" quality={90} /></section>
);

/** Questions and answers in plain sight, and the same ones as structured data. */
export const Faq = ({ lang, list }: { lang: Lang; list: Question[] }) => (
  <section className="faq"><div className="wrap"><h2>{t(lang, 'faqH')}</h2><div>{list.map(({ q, a }) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div></div>
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: list.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
  </section>
);
