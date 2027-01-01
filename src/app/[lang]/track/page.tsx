import { Credit } from '@/components/Credit.tsx';
import { JsonLd } from '@/components/pieces.tsx';
import { Road } from '@/components/Road.tsx';
import { Shell } from '@/components/Shell.tsx';
import { STAGES, STAGE_SAY, TEXT, pick, t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import { allow } from '@/lib/limit.ts';
import { partsText } from '@/lib/parts.ts';
import { crumbsLd, meta } from '@/lib/seo.ts';
import { href } from '@/lib/site.ts';
import { track } from '@/lib/store.ts';

type Props = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ plate?: string | string[] }> };
const read = async (q: Props['searchParams']) => { const { plate } = await q; return typeof plate === 'string' ? plate.trim().slice(0, 30) : ''; };

export async function generateMetadata({ params, searchParams }: Props) {
  // Results for one plate stay out of search engines.
  return meta({ lang: (await params).lang, path: '/track', title: ['Track your vehicle repair in Pokhara', 'गाडी मर्मतको अवस्था हेर्नुहोस्'], index: !await read(searchParams),
    desc: ['Enter your number plate to see how the repair is going at Best Auto Craft, Pokhara: booked, checking, repairing, test drive or ready.', 'नम्बर प्लेट लेखेर बेस्ट अटो क्राफ्ट, पोखरामा गाडीको मर्मत कहाँ पुग्यो हेर्नुहोस्: दर्ता, जाँच, मर्मत, रोड टेस्ट वा तयार।'] });
}

export default async function Track({ params, searchParams }: Props) {
  const { lang } = await params, plate = await read(searchParams);
  const busy = !!plate && !await allow('track', 20, 60);
  const v = plate && !busy ? await track(plate) : null;
  return (
    <Shell lang={lang} path="/track">
      <JsonLd data={crumbsLd(lang, [['/', TEXT.home], ['/track', TEXT.navTrack]])} />
      <section className="top track"><div className="wrap">
        <div className="tracktop"><div><h1>{t(lang, 'trackH')}</h1><p>{t(lang, 'trackP')}</p></div>
          <form id="trackform" action={href(lang, '/track')}><label htmlFor="jobno">{t(lang, 'plate')}</label><div><input id="jobno" name="plate" defaultValue={plate} placeholder="GA 1 KHA 1234" maxLength={30} autoComplete="off" required /><button className="btn">{t(lang, 'find')}</button></div></form></div>
        {(!plate || v?.state === 'found') && <Road type={v?.state === 'found' ? v.type : undefined} parts={v?.state === 'found' ? v.parts : []} stage={v?.state === 'found' ? v.stage : 0} />}
        <div id="result" aria-live="polite">
          {busy && <p className="missing">{t(lang, 'busy')}</p>}
          {v?.state === 'none' && <p className="missing">{t(lang, 'notFound')}</p>}
          {v?.state === 'pending' && <p className="missing">{t(lang, 'pending')}</p>}
          {v?.state === 'found' && <>
            <ol className="steps">{STAGES.map((s, i) => <li key={s[0]} className={i < v.stage ? 'past' : i === v.stage ? 'now' : undefined} aria-current={i === v.stage ? 'step' : undefined}>{pick(lang, s)}</li>)}</ol>
            <div className="status"><p className="jobline"><b className="tag">{v.plate}</b> {partsText(v.parts, lang)}</p><p className="say">{pick(lang, STAGE_SAY[v.stage])}</p></div>
          </>}
          {!plate && <ol className="steps">{STAGES.map(s => <li key={s[0]}>{pick(lang, s)}</li>)}</ol>}
        </div>
        <Credit lang={lang} />
      </div></section>
    </Shell>
  );
}
