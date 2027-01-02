import { getImageProps } from 'next/image';
import { Clip } from '@/components/Clip.tsx';
import { Finder } from '@/components/Finder.tsx';
import { Icon } from '@/components/icons.tsx';
import { Crew, Faq, JsonLd } from '@/components/pieces.tsx';
import { Shell } from '@/components/Shell.tsx';
import { serviceById } from '@/content/services.ts';
import { TEXT, pick, t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import { homeFaq } from '@/lib/faq.ts';
import { businessLd, meta } from '@/lib/seo.ts';
import { DIRECTIONS, TEL, TIKTOK, href } from '@/lib/site.ts';
import { getHomeVideos, getServices } from '@/lib/store.ts';

export const dynamic = 'force-dynamic'; // photos, videos and descriptions come from the dashboard

// Phones get a smaller cut of the same picture: the part they would show anyway.
const RAMP = { alt: 'A Toyota HiAce up on the blue steel ramp at Best Auto Craft', sizes: '(max-width: 700px) 100vw, 54vw' };
const { props: { srcSet: rampPhone } } = getImageProps({ ...RAMP, src: '/photos/ramp-phone.webp', width: 720, height: 920, quality: 60 });
const { props: ramp } = getImageProps({ ...RAMP, src: '/photos/ramp.webp', width: 720, height: 1280, loading: 'eager', fetchPriority: 'high' });

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  return meta({ lang: (await params).lang, path: '/', title: TEXT.h1,
    desc: ['Toyota HiAce, car and electric vehicle repair in Pokhara-9, Kaski. Open 7 AM to 11 PM daily. Call 985-6063877 or book a visit.', 'पोखरा-९, कास्कीमा टोयोटा हाइएस, कार र विद्युतीय गाडी मर्मत। हरेक दिन बिहान ७ देखि राति ११ बजेसम्म खुला। 985-6063877 मा फोन गर्नुहोस् वा समय बुक गर्नुहोस्।'] });
}

export default async function Home({ params }: Props) {
  const { lang } = await params, [services, chosen] = await Promise.all([getServices(), getHomeVideos()]);
  const reel = chosen.flatMap(id => id && services[id].video ? [services[id]] : []);
  return (
    <Shell lang={lang} path="/">
      <JsonLd data={businessLd(lang)} />
      <section className="hero">
        <picture><source media="(max-width: 700px)" srcSet={rampPhone} sizes={RAMP.sizes} /><img {...ramp} alt={RAMP.alt} /></picture>
        <div className="wrap"><div className="herotext"><h1>{t(lang, 'h1')}</h1><p>{t(lang, 'lead')}</p>
          <div className="actions"><a className="btn" href={href(lang, '/book')}>{t(lang, 'book')}</a><a className="btn ghost" href={TEL}>{t(lang, 'callNow')}</a></div>
          <ul className="where"><li><Icon name="pin" /><span>{t(lang, 'place')}</span></li><li><Icon name="clock" /><span>{t(lang, 'open')}</span></li></ul>
        </div></div>
      </section>
      <Finder lang={lang} content={Object.fromEntries(Object.values(services).map(s => [s.id, { lead: pick(lang, s.lead), time: pick(lang, s.time), cover: s.cover }]))} />
      {reel.length > 0 && <section className="recent" id="inside"><div className="wrap">
        <div><h2>{t(lang, 'recentH')}</h2><p>{t(lang, 'recentP')}</p><a className="textlink" href={TIKTOK} target="_blank" rel="noopener">{t(lang, 'seeAll')}</a></div>
        <div className="reel">{reel.map(s => <figure key={s.id}><Clip video={s.video!} playLabel={t(lang, 'playClip')} /><figcaption><a href={href(lang, `/services/${s.id}`)}>{pick(lang, serviceById(s.id)!.name)}</a><span>{pick(lang, s.video!.caption)}</span></figcaption></figure>)}</div>
      </div></section>}
      <Crew lang={lang} more />
      <Faq lang={lang} list={homeFaq(lang)} />
      <section className="ask"><div className="wrap"><div><h2>{t(lang, 'haveH')}</h2><p>{t(lang, 'haveP')}</p></div><div className="actions"><a className="btn" href={href(lang, '/track')}>{t(lang, 'navTrack')}</a><a className="btn ghost" href={DIRECTIONS} target="_blank" rel="noopener">{t(lang, 'directions')}</a></div></div></section>
    </Shell>
  );
}
