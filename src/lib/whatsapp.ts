import { dayText, timeText } from './dates.ts';
import { partsText } from './parts.ts';
import { TEXT } from '../content/text.ts';
import type { Booking } from './store.ts';
import type { BookingInput } from './booking.ts';
import { SITE_URL } from './site.ts';

const { WHATSAPP_TOKEN: token, WHATSAPP_PHONE_ID: phoneId, WHATSAPP_TEMPLATE: template } = process.env;
const ADMIN = process.env.WHATSAPP_ADMIN_NUMBER || '9779856063877';

/** With the API set up, bookings reach the admin by themselves. Without it, the visitor is given a button that sends them. */
export const whatsappOn = !!(token && phoneId && template);

const line = (b: BookingInput) => ({ vehicle: `${b.plate} (${TEXT[b.type][0]})`, work: partsText(b.parts, 'en'), when: `${dayText(b.day, 'en')}, ${timeText(b.slot, 'en')}`, who: `${b.name}, ${b.phone}` });

export const waLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** For the visitor's "send on WhatsApp" button. */
export function bookingLink(b: Booking) {
  const l = line(b);
  return waLink(ADMIN, `Booking #${b.id}\nVehicle: ${l.vehicle}\nWork: ${l.work}\nTime: ${l.when}\nCustomer: ${l.who}`);
}

/** For the admin's "message the customer" button. */
export const confirmLink = (b: Booking) => waLink('977' + b.phone,
  `Namaste ${b.name}, your booking at Best Auto Craft for ${b.plate} on ${dayText(b.day, 'en')} at ${timeText(b.slot, 'en')} is confirmed. Track it here: ${SITE_URL}/track`);

/** Sends the booking through the WhatsApp Cloud API. Returns what to show in the dashboard; never throws. */
export async function sendToAdmin(b: Booking): Promise<'sent' | 'failed'> {
  const l = line(b);
  try {
    const res = await fetch(`https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || 'v24.0'}/${phoneId}/messages`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        messaging_product: 'whatsapp', to: ADMIN, type: 'template',
        template: {
          name: template, language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
          // Template values may not hold line breaks or runs of spaces.
          components: [{ type: 'body', parameters: [String(b.id), l.vehicle, l.work, l.when, l.who, `${SITE_URL}/admin/bookings`].map(text => ({ type: 'text', text: text.replace(/\s+/g, ' ') })) }]
        }
      })
    });
    if (res.ok) return 'sent';
    console.error('WhatsApp refused booking', b.id, res.status, await res.text());
  } catch (e) { console.error('WhatsApp could not be reached for booking', b.id, e); }
  return 'failed';
}
