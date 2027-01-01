import type { Lang } from '../content/types.ts';

export const SLOTS = ['07:00', '10:00', '13:00', '16:00'];
export const CAPACITY = 2; // vehicles per time slot

// The workshop's own date, wherever the server runs.
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu', year: 'numeric', month: '2-digit', day: '2-digit' });

/** The next seven days, starting tomorrow, as YYYY-MM-DD. */
export function bookingDays(now = new Date()): string[] {
  const start = Date.parse(today.format(now) + 'T00:00:00Z');
  return [1, 2, 3, 4, 5, 6, 7].map(n => new Date(start + n * 86_400_000).toISOString().slice(0, 10));
}

// Browsers often lack Nepali locale data, so Nepali digits, days and times are written out here.
export const num = (n: string | number, lang: Lang) => lang === 'ne' ? String(n).replace(/\d/g, d => '०१२३४५६७८९'[+d]) : String(n);

const WEEK = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ne: ['आइत', 'सोम', 'मंगल', 'बुध', 'बिही', 'शुक्र', 'शनि'] };
const MONTH = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'],
  ne: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर']
};

export function dayParts(iso: string, lang: Lang) {
  const d = new Date(iso + 'T00:00:00Z');
  return { week: WEEK[lang][d.getUTCDay()], date: `${num(d.getUTCDate(), lang)} ${MONTH[lang][d.getUTCMonth()]}` };
}
export const dayText = (iso: string, lang: Lang) => { const p = dayParts(iso, lang); return `${p.week}, ${p.date}`; };

export function timeText(slot: string, lang: Lang) {
  const h = +slot.slice(0, 2), h12 = h % 12 || 12;
  return lang === 'ne' ? `${h < 12 ? 'बिहान' : h < 16 ? 'दिउँसो' : 'साँझ'} ${num(h12, lang)} बजे` : `${h12}:00 ${h < 12 ? 'AM' : 'PM'}`;
}
