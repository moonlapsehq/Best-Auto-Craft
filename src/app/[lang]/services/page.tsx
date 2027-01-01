import { Card, JsonLd, Unsure } from '@/components/pieces.tsx';
import { Scan } from '@/components/Scan.tsx';
import { Shell } from '@/components/Shell.tsx';
import { GROUPS, SERVICES, type GroupId } from '@/content/services.ts';
import { TEXT, pick, t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import { abs, crumbsLd, meta } from '@/lib/seo.ts';
import { href } from '@/lib/site.ts';
import { getServices } from '@/lib/store.ts';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  return meta({ lang: (await params).lang, path: '/services', title: ['Van and car repair services in Pokhara', 'पोखरामा भ्यान र कार मर्मत सेवा'],
    desc: ['Clutch, gearbox, brakes, tyres, engine, AC, electrical, body, paint, glass and car wash for Toyota HiAce, cars and electric vehicles in Pokhara.', 'पोखरामा टोयोटा हाइएस, कार र विद्युतीय गाडीको क्लच, गियरबक्स, ब्रेक, टायर, इन्जिन, एसी, बिजुली, बडी, रङ, सिसा र कार वास।'] });
}

export default async function Services({ params }: Props) {
  const { lang } = await params, content = await getServices();
  return (
    <Shell lang={lang} path="/services">
      <JsonLd data={crumbsLd(lang, [['/', TEXT.home], ['/services', TEXT.navServices]])} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: pick(lang, s.name), url: abs(href(lang, `/services/${s.id}`)) })) }} />
      <header className="top job"><div className="wrap"><div className="jobtext"><h1>{t(lang, 'servicesH')}</h1><p>{t(lang, 'servicesP')}</p></div><Scan lang={lang} /></div></header>
      <div className="wrap groups">{(Object.keys(GROUPS) as GroupId[]).map(g => <section key={g}><h2>{pick(lang, GROUPS[g])}</h2><div className="cards">
        {SERVICES.filter(s => s.group === g).map(s => <Card key={s.id} lang={lang} s={s} cover={content[s.id].cover} />)}</div></section>)}</div>
      <Unsure lang={lang} />
    </Shell>
  );
}
