import { SERVICES } from '@/content/services.ts';
import { homeFaq } from '@/lib/faq.ts';
import { abs } from '@/lib/seo.ts';
import { GEO, LISTING } from '@/lib/site.ts';
import { getServices } from '@/lib/store.ts';

export const dynamic = 'force-dynamic';

/** A plain summary of the site for AI assistants. */
export async function GET() {
  const content = await getServices();
  const text = `# Best Auto Craft

> Toyota HiAce, car and electric vehicle repair workshop in Pokhara, Nepal. Open 7 AM to 11 PM, every day.

- Address: Prithvi Chowk, next to the Transport Office, Pokhara-9, Kaski, Nepal (${GEO.lat}, ${GEO.lng})
- Google Maps: ${LISTING}
- Phone: +977 985-6063877 (also 985-6063873, 985-6063874, 985-6063875)
- Email: bestautocraftpokhara@gmail.com
- Languages: English (${abs('/')}) and Nepali (${abs('/ne')})

## Services

${SERVICES.map(s => `- [${s.name[0]}](${abs(`/services/${s.id}`)}): ${content[s.id].lead[0]} Usually takes: ${content[s.id].time[0]}.`).join('\n')}

## For customers

- [Book a visit](${abs('/book')}): choose a day and time online. If the vehicle cannot be driven, call instead.
- [Track your vehicle](${abs('/track')}): enter the number plate to see how the repair is going.
- [Contact and map](${abs('/contact')})
- [The workshop](${abs('/workshop')})
- [Privacy policy](${abs('/privacy')})
- [Terms and conditions](${abs('/terms')})

## Common questions

${homeFaq('en').map(x => `### ${x.q}\n\n${x.a}`).join('\n\n')}
`;
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
