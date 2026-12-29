import { BookForm } from '@/components/BookForm.tsx';
import { JsonLd } from '@/components/pieces.tsx';
import { Shell } from '@/components/Shell.tsx';
import { TEXT } from '@/content/text.ts';
import type { Lang, Ride } from '@/content/types.ts';
import { bookingDays } from '@/lib/dates.ts';
import { PARTS } from '@/lib/parts.ts';
import { crumbsLd, meta } from '@/lib/seo.ts';
import { fullSlots } from '@/lib/store.ts';

type Props = { params: Promise<{ lang: Lang }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  return meta({ lang: (await params).lang, path: '/book', title: ['Book a vehicle repair in Pokhara', 'पोखरामा गाडी मर्मतको समय बुक गर्नुहोस्'],
    desc: ['Book a time for your Toyota HiAce, car or electric vehicle at Best Auto Craft, Pokhara-9.', 'पोखरा-९ को बेस्ट अटो क्राफ्टमा टोयोटा हाइएस, कार वा विद्युतीय गाडीका लागि समय बुक गर्नुहोस्।'] });
}

export default async function Book({ params, searchParams }: Props) {
  // /book?work=clutch or ?van=ev arrives with the right vehicle and job already chosen.
  const { lang } = await params, { work, van } = await searchParams, days = bookingDays();
  const start: Ride | undefined = van === 'ev' ? 'ev' : undefined;
  const parts = typeof work === 'string' && Object.hasOwn(PARTS, work) ? [work] : [];
  return (
    <Shell lang={lang} path="/book" bar={false}>
      <JsonLd data={crumbsLd(lang, [['/', TEXT.home], ['/book', TEXT.book]])} />
      <BookForm lang={lang} days={days} full={await fullSlots(days)} start={start} parts={parts} />
    </Shell>
  );
}
