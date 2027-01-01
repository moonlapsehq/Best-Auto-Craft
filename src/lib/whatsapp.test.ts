import test from 'node:test';
import assert from 'node:assert/strict';
import type { Booking } from './store.ts';

Object.assign(process.env, { WHATSAPP_TOKEN: 'token', WHATSAPP_PHONE_ID: '111', WHATSAPP_TEMPLATE: 'new_booking', WHATSAPP_ADMIN_NUMBER: '9779800000009', SITE_URL: 'https://site.test' });
const wa = await import('./whatsapp.ts');
const b: Booking = { id: 7, plate: 'GA 1 KHA 42', type: 'car', parts: [], day: '2026-12-30', slot: '13:00', name: 'Ram\n  Test & Co', phone: '9800000000', status: 'new', whatsapp: '', created: '' };

test('a booking is sent as a template message', async t => {
  const call = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  assert.equal(await wa.sendToAdmin(b), 'sent');
  const [url, init] = call.mock.calls[0].arguments as unknown as [string, { body: string; headers: Record<string, string> }];
  assert.match(url, /^https:\/\/graph\.facebook\.com\/v\d+\.0\/111\/messages$/);
  assert.equal(init.headers.authorization, 'Bearer token');
  const body = JSON.parse(init.body);
  assert.equal(body.to, '9779800000009');
  assert.deepEqual(body.template.components[0].parameters.map((p: { text: string }) => p.text),
    ['7', 'GA 1 KHA 42 (Car)', 'Full check-up', 'Wed, 30 Dec, 1:00 PM', 'Ram Test & Co, 9800000000', 'https://site.test/admin/bookings']);
});

test('a WhatsApp failure is reported, not thrown', async t => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async () => new Response('no', { status: 401 }));
  assert.equal(await wa.sendToAdmin(b), 'failed');
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
  assert.equal(await wa.sendToAdmin(b), 'failed');
});

test('links keep the whole message', () => {
  assert.match(decodeURIComponent(wa.bookingLink(b)), /Customer: Ram\n {2}Test & Co, 9800000000$/);
  assert.ok(wa.bookingLink(b).includes('%26'));
});
