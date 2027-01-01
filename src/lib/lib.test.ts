import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { plateKey, validPlate } from './plate.ts';
import { bookingDays, dayText, timeText } from './dates.ts';
import { readBooking } from './booking.ts';

delete process.env.DATABASE_URL; // never the real database
process.env.DATA_DIR = mkdtempSync(path.join(os.tmpdir(), 'bac-test-'));
const store = await import('./store.ts');

const days = bookingDays();
const raw = (over = {}) => ({ plate: 'ga 1 kha 0042', type: 'hiace', parts: ['brakes'], day: days[0], slot: '10:00', name: 'Test', phone: '9800000000', ...over });
const booking = (over = {}) => readBooking(raw(over), days).input;

test('one plate, however it is written', () => {
  for (const p of ['GA 1 KHA 0042', 'ga-1-kha-42', 'ग १ ख ००४२', 'Ga1Kha 42']) assert.equal(plateKey(p), 'GA1KHA42');
  assert.equal(plateKey('बा २ च १२३४'), plateKey('BA 2 CHA 1234'));
  assert.equal(plateKey('लु १ प १०'), plateKey('LU 1 PA 10'));
  assert.notEqual(plateKey('GA 1 KHA 420'), plateKey('GA 1 KHA 42'));
  assert.equal(validPlate('van'), false);
  assert.equal(validPlate(''), false);
});

test('days follow the clock in Nepal', () => {
  assert.equal(bookingDays(new Date('2026-12-29T18:00:00Z'))[0], '2026-12-30'); // 23:45 in Pokhara
  assert.equal(bookingDays(new Date('2026-12-29T18:20:00Z'))[0], '2026-12-31'); // 00:05 the next day
  assert.equal(dayText('2026-12-30', 'en'), 'Wed, 30 Dec');
  assert.equal(timeText('13:00', 'ne'), 'दिउँसो १ बजे');
});

test('bad bookings are caught', () => {
  assert.deepEqual(readBooking(raw(), days).bad, []);
  assert.deepEqual(readBooking({}, days).bad, ['slot', 'plate', 'phone', 'name']);
  assert.deepEqual(readBooking(raw({ day: '2020-01-01' }), days).bad, ['slot']);
  assert.equal(booking({ phone: '+९७७ ९८०-००००००१' }).phone, '9800000001');
  assert.deepEqual(booking({ parts: ['battery', 'constructor', 'brakes', 7] }).parts, ['brakes']); // a battery is not on a diesel van
});

test('services start without photos or videos', async () => {
  const all = Object.values(await store.getServices());
  assert.equal(all.length, 14);
  for (const s of all) assert.ok(s.lead[0] && s.lead[1] && !s.cover && !s.gallery.length && !s.video, s.id);
});

test('the usual time is edited in both languages', async () => {
  const wash = async () => (await store.getServices()).wash;
  const { lead, time } = await wash();
  assert.deepEqual(time, ['About 1 hour', 'करिब १ घण्टा']); // the starting value
  await store.setDetails('wash', lead, ['30 minutes', '३० मिनेट']);
  assert.deepEqual((await wash()).time, ['30 minutes', '३० मिनेट']);
  await assert.rejects(() => store.setDetails('wash', lead, ['30 minutes', '']), /usual time in both languages/);
});

test('photo limit and cover rules', async () => {
  const add = (n: number) => store.addPhoto('brakes', { src: `/media/${n}.webp`, width: 10, height: 10, alt: 'x', caption: ['', ''] });
  const brakes = async () => (await store.getServices()).brakes;
  await add(1);
  assert.equal((await brakes()).cover?.src, '/media/1.webp'); // the first photo is the cover
  for (const n of [2, 3, 4, 5, 6]) await add(n);
  await assert.rejects(() => add(7), /already has 6 photos/);
  const before = await brakes();
  assert.equal(before.gallery.length, 5);
  await assert.rejects(() => store.deletePhoto(before.cover!.id), /This is the cover/);
  await store.setCover(before.gallery[0].id);
  const second = before.gallery[0];
  await store.replacePhoto('brakes', second.id, { src: '/media/new.webp', width: 20, height: 30 });
  const after = await brakes();
  assert.deepEqual(after.cover, { ...second, src: '/media/new.webp', width: 20, height: 30, cover: true }); // only the picture changed
  await assert.rejects(() => store.replacePhoto('clutch', second.id, { src: '/media/x.webp', width: 1, height: 1 }), /no longer exists/);
  assert.equal(after.cover!.id, before.gallery[0].id);
  for (const p of after.gallery) await store.deletePhoto(p.id);
  await store.deletePhoto(after.cover!.id); // the last one may go, cover or not
  assert.equal((await brakes()).cover, null);
});

test('a video is replaced, never added to', async () => {
  const video = { src: '/media/a.mp4', poster: null, width: 9, height: 16, alt: 'a', caption: ['', ''] as [string, string] };
  await store.setVideo('body', video);
  assert.equal((await store.getServices()).body.video?.src, '/media/a.mp4');
  await store.setVideo('body', null);
  assert.equal((await store.getServices()).body.video, null);
});

test('booking to approval to tracking to collection', async () => {
  const b = (await store.addBooking(booking()))!;
  assert.deepEqual(await store.track('GA-1-KHA-42'), { state: 'pending' });
  await store.saveBooking(b.id, booking({ parts: ['engine'] }), 'approved');
  assert.deepEqual(await store.track('ग १ ख ४२'), { state: 'found', plate: 'GA 1 KHA 0042', type: 'hiace', parts: ['engine'], stage: 0 });
  await assert.rejects(() => store.saveBooking(b.id, booking(), 'approved'), /already handled/);

  const [v] = await store.listVehicles();
  await store.setStage(v.id, 9);
  assert.equal((await store.listVehicles())[0].stage, 4);

  const again = (await store.addBooking(booking({ slot: '13:00' })))!;
  await assert.rejects(() => store.saveBooking(again.id, booking({ slot: '13:00' }), 'approved'), /already on the workshop board/);
  assert.equal((await store.listBookings()).find(x => x.id === again.id)?.status, 'new'); // rolled back

  await store.collectVehicle(v.id);
  await store.saveBooking(again.id, booking({ slot: '13:00' }), 'rejected');
  assert.deepEqual(await store.track('GA 1 KHA 42'), { state: 'none' });
  await store.addVehicle({ ...booking(), stage: 1, note: '' }); // the same van comes back
  assert.equal((await store.listVehicles()).length, 1);
});

test('two bookings at the same moment cannot share the last place', async () => {
  const at = { day: days[4], slot: '07:00' };
  const made = await Promise.all(['D 1', 'D 2', 'D 3', 'D 4'].map(plate => store.addBooking(booking({ ...at, plate }))));
  assert.equal(made.filter(Boolean).length, 2);
  for (const b of made) if (b) await store.deleteBooking(b.id);
});

test('a time slot fills up, and rejecting frees it', async () => {
  const at = { day: days[3], slot: '07:00' };
  const a = (await store.addBooking(booking({ ...at, plate: 'A 1' })))!;
  await store.addBooking(booking({ ...at, plate: 'B 2' }));
  assert.equal(await store.addBooking(booking({ ...at, plate: 'C 3' })), null);
  assert.deepEqual(await store.fullSlots(days), [`${days[3]} 07:00`]);
  await store.saveBooking(a.id, booking(at), 'rejected');
  assert.deepEqual(await store.fullSlots(days), []);
});
