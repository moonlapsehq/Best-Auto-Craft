import { Icon } from '@/components/icons.tsx';
import { JsonLd } from '@/components/pieces.tsx';
import { MoreLines, Shell } from '@/components/Shell.tsx';
import { TEXT, t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import { businessLd, crumbsLd, meta } from '@/lib/seo.ts';
import { DIRECTIONS, EMAIL, MAP_EMBED, TEL } from '@/lib/site.ts';

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  return meta({ lang: (await params).lang, path: '/contact', title: TEXT.findH,
    desc: ['Best Auto Craft is next to the Transport Office, Prithvi Chowk, Pokhara-9. Open 7 AM to 11 PM daily. Call 985-6063877.', 'बेस्ट अटो क्राफ्ट पोखरा-९, पृथ्वीचोकमा यातायात कार्यालयसँगै छ। हरेक दिन बिहान ७ देखि राति ११ बजेसम्म खुला। 985-6063877 मा फोन गर्नुहोस्।'] });
}

export default async function Contact({ params }: Props) {
  const { lang } = await params;
  return (
    <Shell lang={lang} path="/contact">
      <JsonLd data={businessLd(lang)} />
      <JsonLd data={crumbsLd(lang, [['/', TEXT.home], ['/contact', TEXT.navContact]])} />
      <section className="find">
        <div className="findtext"><h1>{t(lang, 'findH')}</h1><p className="addr">{t(lang, 'addr')}</p><p>{t(lang, 'findP')}</p>
          <ul className="reach"><li><Icon name="phone" /><a href={TEL}>985-6063877</a></li><li className="more"><MoreLines /></li><li><Icon name="mail" /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li><li><Icon name="clock" /><span>{t(lang, 'open')}</span></li></ul>
          <div className="actions"><a className="btn" href={DIRECTIONS} target="_blank" rel="noopener">{t(lang, 'directions')}</a><a className="btn ghost" href={TEL}>{t(lang, 'callNow')}</a></div>
        </div>
        <iframe title="Map: Best Auto Craft at Prithvi Chowk, Pokhara-9" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </section>
    </Shell>
  );
}
