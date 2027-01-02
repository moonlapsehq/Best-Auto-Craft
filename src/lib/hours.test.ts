import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serviceById } from '../content/services.ts';
import { businessLd } from './seo.ts';
import { SLOTS } from './dates.ts';

delete process.env.DATABASE_URL; // never the real database
process.env.DATA_DIR = mkdtempSync(path.join(os.tmpdir(), 'bac-hours-'));

test('search engines are told 7 AM to 11 PM, every day', () => {
  const hours = (businessLd('en')['@graph'][0] as { openingHoursSpecification: { dayOfWeek: string[]; opens: string; closes: string } }).openingHoursSpecification;
  assert.deepEqual([hours.opens, hours.closes, hours.dayOfWeek.length], ['07:00', '23:00', 7]);
  for (const s of SLOTS) assert.ok(s >= hours.opens && s < hours.closes, `${s} is outside opening hours`);
});

test('no page still says it is open day and night', () => {
  const old = /24 hours|day or night|all night|day and night|चौबीसै|दिनरात|रातभर|दिन होस् वा रात/;
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(f => /\.tsx?$/.test(f) && !/\.test\.ts$|store\.ts$/.test(f));
  assert.deepEqual(files.filter(f => old.test(readFileSync(path.join('src', f), 'utf8'))), []);
});

test('the saved car wash text follows the new hours, unless staff changed it', async () => {
  const store = await import('./store.ts');
  const shared = globalThis as unknown as { bacDb?: unknown };
  await store.getServices();
  const db = await (shared.bacDb as ReturnType<typeof import('./db.ts').connect>);
  const restart = async () => { const { seed } = store; await db.transaction(q => seed(q)); return (await store.getServices()).wash.lead; };
  await db.query('UPDATE services SET lead_en = $1, lead_ne = $2 WHERE id = $3', 'We wash your vehicle by hand, from the roof to the wheels, at any time of day or night.', 'हाम्रो आफ्नै लेख', 'wash');
  assert.deepEqual(await restart(), [serviceById('wash')!.lead[0], 'हाम्रो आफ्नै लेख']);
});

test('the TikTok, YouTube and Facebook pages are all listed for search engines', () => {
  const { sameAs } = businessLd('en')['@graph'][0] as { sameAs: string[] };
  assert.ok(sameAs.includes('https://www.tiktok.com/@best.auto.craft.a'));
  assert.ok(sameAs.includes('https://www.youtube.com/@BestAutoCraftautomobile'));
  assert.ok(sameAs.some(u => u.startsWith('https://www.facebook.com/')));
});
