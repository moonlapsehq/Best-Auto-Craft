import Image from 'next/image';
import { Clip } from '@/components/Clip.tsx';
import { Crew, JsonLd } from '@/components/pieces.tsx';
import { Shell } from '@/components/Shell.tsx';
import { CLIP } from '@/content/media.ts';
import { TEXT, pick, t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import { crumbsLd, meta } from '@/lib/seo.ts';
import { TEL, TIKTOK } from '@/lib/site.ts';

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  return meta({ lang: (await params).lang, path: '/workshop', title: ['The workshop in Pokhara-9', 'पोखरा-९ को वर्कशप'],
    desc: ['See our workshop, steel ramp and team at Prithvi Chowk, Pokhara-9. Open 7 AM to 11 PM daily.', 'पृथ्वीचोक, पोखरा-९ मा रहेको हाम्रो वर्कशप, फलामे र्‍याम्प र टोली हेर्नुहोस्। हरेक दिन बिहान ७ देखि राति ११ बजेसम्म खुला।'] });
}

export default async function Workshop({ params }: Props) {
  const { lang } = await params;
  return (
    <Shell lang={lang} path="/workshop">
      <JsonLd data={crumbsLd(lang, [['/', TEXT.home], ['/workshop', TEXT.navWorkshop]])} />
      <header className="top yard"><div className="wrap"><div><h1>{t(lang, 'workshopH')}</h1><p>{t(lang, 'workshopP')}</p></div>
        <Image src="/photos/yard.webp" alt="A row of Toyota HiAce vans parked under the workshop roof" width={960} height={432} sizes="(max-width: 1240px) 100vw, 1240px" loading="eager" /></div></header>
      <section className="recent"><div className="wrap">
        <div><h2>{t(lang, 'videosH')}</h2><a className="textlink" href={TIKTOK} target="_blank" rel="noopener">{t(lang, 'seeAll')}</a></div>
        <div className="reel">{['yard', 'underneath', 'wash-bay'].map(k => <figure key={k}><Clip video={{ src: `/clips/${k}.mp4`, poster: `/clips/${k}.webp`, ...CLIP[k] }} playLabel={t(lang, 'playClip')} /><figcaption><span>{pick(lang, CLIP[k].caption)}</span></figcaption></figure>)}</div>
      </div></section>
      <Crew lang={lang} />
      <section className="hero night"><Image src="/photos/yard-night.webp" alt="Two vans in the yard at night" width={1080} height={1920} sizes="(max-width: 700px) 100vw, 54vw" /><div className="wrap"><div className="herotext"><h2>{t(lang, 'nightH')}</h2><p>{t(lang, 'nightP')}</p><div className="actions"><a className="btn" href={TEL}>{t(lang, 'callNow')}</a></div></div></div></section>
    </Shell>
  );
}
