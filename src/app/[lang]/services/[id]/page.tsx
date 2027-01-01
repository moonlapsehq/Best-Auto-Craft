import { notFound } from 'next/navigation';
import { Clip } from '@/components/Clip.tsx';
import { Card, Cover, Faq, JsonLd, Pic, Unsure, bookHref } from '@/components/pieces.tsx';
import { Scan } from '@/components/Scan.tsx';
import { Shell } from '@/components/Shell.tsx';
import { serviceById } from '@/content/services.ts';
import { TEXT, pick, t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import { SERVICE_TITLE, serviceFaq } from '@/lib/faq.ts';
import { abs, crumbsLd, meta, provider } from '@/lib/seo.ts';
import { TEL, href } from '@/lib/site.ts';
import { getServices } from '@/lib/store.ts';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ lang: Lang; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang, id } = await params, s = serviceById(id);
  if (!s) return {};
  const c = (await getServices())[s.id];
  return meta({ lang, path: `/services/${id}`, title: [`${SERVICE_TITLE[s.id]} in Pokhara`, `पोखरामा ${s.name[1]} सेवा`], desc: c.lead, image: c.cover?.src });
}

export default async function ServicePage({ params }: Props) {
  const { lang, id } = await params, s = serviceById(id);
  if (!s) notFound();
  const all = await getServices(), { lead, time, cover, gallery, video } = all[s.id], path = `/services/${id}`;
  const pictures = [cover, ...gallery].flatMap(p => p ? [abs(p.src)] : []);
  // Without a video, the first photo takes its place.
  const [first, shots] = video ? [null, gallery] : [gallery[0] ?? cover, gallery.slice(1)];
  return (
    <Shell lang={lang} path={path}>
      <JsonLd data={crumbsLd(lang, [['/', TEXT.home], ['/services', TEXT.navServices], [path, s.name]])} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Service', name: pick(lang, s.name), serviceType: s.name[0], description: pick(lang, lead), url: abs(href(lang, path)), image: pictures.length ? pictures : undefined, areaServed: { '@type': 'City', name: 'Pokhara' }, provider }} />
      {video && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'VideoObject', name: pick(lang, video.caption) || video.alt, description: video.alt, thumbnailUrl: abs(video.poster ?? cover?.src ?? '/photos/yard.jpg'), contentUrl: abs(video.src), uploadDate: video.added }} />}
      <article>
        <header className="top job"><div className="wrap">
          <div className="jobtext">
            <a className="up" href={href(lang, '/services')}>{t(lang, 'allServices')}</a>
            <h1>{pick(lang, s.name)}</h1>
            <p>{pick(lang, lead)}</p>
            <p className="takes">{t(lang, 'takes')} <b>{pick(lang, time)}</b></p>
            <div className="actions"><a className="btn" href={bookHref(lang, s)}>{t(lang, 'book')}</a><a className="btn ghost" href={TEL}>{t(lang, 'callNow')}</a></div>
          </div>
          <Scan part={s.id} lang={lang} />
        </div></header>
        <div className="wrap detail">
          <figure>{video ? <><Clip video={video} auto playLabel={t(lang, 'playClip')} /><figcaption>{pick(lang, video.caption)}</figcaption></> : first ? <><Pic photo={first} sizes="(max-width: 700px) 100vw, 340px" eager /><figcaption>{pick(lang, first.caption)}</figcaption></> : <Cover photo={null} />}</figure>
          <div>
            <section><h2>{pick(lang, s.signsH ?? TEXT.signsH)}</h2><ul className="signs">{s.signs.map(x => <li key={x[0]}>{pick(lang, x)}</li>)}</ul></section>
            {s.warn && <p className="warn">{pick(lang, s.warn)}</p>}
            <section><h2>{t(lang, 'doH')}</h2><ul className="does">{s.work.map(x => <li key={x[0]}>{pick(lang, x)}</li>)}</ul></section>
          </div>
        </div>
        {shots.length > 0 && <section className="shots"><div className="wrap"><h2>{t(lang, 'jobsH')}</h2><div className={`shotrow n${shots.length}`}>
          {shots.map(p => <figure key={p.id}><Pic photo={p} sizes="(max-width: 700px) 50vw, 33vw" /><figcaption>{pick(lang, p.caption)}</figcaption></figure>)}</div></div></section>}
      </article>
      <Faq lang={lang} list={serviceFaq(lang, s, time)} />
      <section className="wrap also"><h2>{t(lang, 'alsoSee')}</h2><div className="cards">{s.also.map(x => <Card key={x} lang={lang} s={serviceById(x)!} content={all[x]} />)}</div></section>
      <Unsure lang={lang} />
    </Shell>
  );
}
