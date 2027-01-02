import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

delete process.env.DATABASE_URL; // never the real database
process.env.DATA_DIR = mkdtempSync(path.join(os.tmpdir(), 'bac-home-'));
const store = await import('./store.ts');

test('the home page keeps its first three videos until staff choose', async () => {
  assert.deepEqual(await store.getHomeVideos(), ['gearbox', 'paint', 'glass', '']);
});

test('staff choose the videos and their order, and may leave places empty', async () => {
  await store.setHomeVideos(['wash', 'clutch', 'gearbox', 'paint']);
  assert.deepEqual(await store.getHomeVideos(), ['wash', 'clutch', 'gearbox', 'paint']);
  await store.setHomeVideos(['', 'brakes', '', '']);
  assert.deepEqual(await store.getHomeVideos(), ['', 'brakes', '', '']);
  await store.setHomeVideos(['', '', '', '']);
  assert.deepEqual(await store.getHomeVideos(), ['', '', '', ''], 'an empty choice is kept, not replaced by the first three');
});

test('a choice that cannot be shown is refused and changes nothing', async () => {
  await store.setHomeVideos(['wash', '', '', '']);
  await assert.rejects(store.setHomeVideos(['clutch', 'clutch', '', '']), store.StoreError);
  await assert.rejects(store.setHomeVideos(['nothing', '', '', '']), store.StoreError);
  await assert.rejects(store.setHomeVideos(['clutch']), store.StoreError);
  assert.deepEqual(await store.getHomeVideos(), ['wash', '', '', '']);
});

test('a choice saved when there were three places still works', async () => {
  const db = await (globalThis as unknown as { bacDb: ReturnType<typeof import('./db.ts').connect> }).bacDb;
  await db.query("UPDATE settings SET value = $1 WHERE key = 'home_videos'", '["wash","clutch","gearbox"]');
  assert.deepEqual(await store.getHomeVideos(), ['wash', 'clutch', 'gearbox', '']);
});
