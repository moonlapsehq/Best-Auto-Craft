// The only file that touches storage: Postgres for the tables, and an uploads folder for photos and videos.
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { SERVICES, type ServiceId } from '../content/services.ts';
import type { Pair, Ride } from '../content/types.ts';
import type { BookingInput } from './booking.ts';
import { CAPACITY } from './dates.ts';
import { connect, dataDir, type Arg, type Db, type Query, type Row } from './db.ts';
import { plateKey, tidyPlate } from './plate.ts';

export const MAX_PHOTOS = 6; // per service, the cover included
export const LAST_STAGE = 4;
const HOME_VIDEOS: (ServiceId | '')[] = ['gearbox', 'paint', 'glass', '']; // shown on the home page until staff choose

export interface Photo { id: number; src: string; width: number; height: number; alt: string; caption: Pair; y: number; cover: boolean }
export interface Video { src: string; poster: string | null; width: number; height: number; alt: string; caption: Pair; added: string }
export interface ServiceContent { id: ServiceId; lead: Pair; time: Pair; cover: Photo | null; gallery: Photo[]; video: Video | null; updated: string }
export interface Vehicle { id: number; plate: string; type: Ride; parts: string[]; stage: number; name: string; phone: string; note: string; day: string; updated: string }
export type BookingStatus = 'new' | 'approved' | 'rejected';
export interface Booking extends BookingInput { id: number; status: BookingStatus; whatsapp: string; created: string }
export type VehicleInput = Pick<Vehicle, 'plate' | 'type' | 'parts' | 'stage' | 'name' | 'phone' | 'note'>;

/** A rule was broken in a way the admin should be told about. */
export class StoreError extends Error {}

export const uploadPath = (file: string) => path.join(dataDir(), 'uploads', path.basename(file));
const now = () => new Date().toISOString();

// Every statement is safe to repeat: they run each time the site starts.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY, lead_en TEXT NOT NULL, lead_ne TEXT NOT NULL,
    video_src TEXT, video_poster TEXT, video_width INTEGER, video_height INTEGER, video_alt TEXT, video_en TEXT, video_ne TEXT, video_added TEXT,
    updated TEXT NOT NULL
  )`,
  'ALTER TABLE services ADD COLUMN IF NOT EXISTS time_en TEXT, ADD COLUMN IF NOT EXISTS time_ne TEXT',
  `CREATE TABLE IF NOT EXISTS photos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, service TEXT NOT NULL REFERENCES services(id), src TEXT NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL,
    alt TEXT NOT NULL, caption_en TEXT NOT NULL, caption_ne TEXT NOT NULL, y INTEGER NOT NULL DEFAULT 50, cover BOOLEAN NOT NULL DEFAULT false
  )`,
  'CREATE UNIQUE INDEX IF NOT EXISTS one_cover ON photos(service) WHERE cover',
  `CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, plate_key TEXT NOT NULL UNIQUE, plate TEXT NOT NULL, type TEXT NOT NULL, parts TEXT NOT NULL, stage INTEGER NOT NULL,
    name TEXT NOT NULL, phone TEXT NOT NULL, note TEXT NOT NULL, day TEXT NOT NULL, active BOOLEAN NOT NULL DEFAULT true, updated TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, plate_key TEXT NOT NULL, plate TEXT NOT NULL, type TEXT NOT NULL, parts TEXT NOT NULL, day TEXT NOT NULL, slot TEXT NOT NULL,
    name TEXT NOT NULL, phone TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', whatsapp TEXT NOT NULL DEFAULT '', created TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS bookings_slot ON bookings(day, slot)',
  'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)'
];

const shared = globalThis as unknown as { bacDb?: Promise<Db> };

/** Connects once and makes the tables. A failed start is tried again on the next call. */
function db(): Promise<Db> {
  return shared.bacDb ??= (async () => {
    const d = await connect();
    await locked(d, async q => { for (const sql of SCHEMA) await q(sql); await seed(q); });
    return d;
  })().catch(e => { shared.bacDb = undefined; throw e; });
}

// Changes that first check a rule run one at a time, so two visitors can never both take the last place in a slot.
const locked = <T>(d: Db, work: (q: Query) => Promise<T>) =>
  d.transaction(async q => { await q('SELECT pg_advisory_xact_lock(1)'); return work(q); });
const change = async <T>(work: (q: Query) => Promise<T>) => locked(await db(), work);

const all = async (sql: string, ...args: Arg[]) => (await db()).query(sql, ...args);
const one = async (sql: string, ...args: Arg[]): Promise<Row | undefined> => (await all(sql, ...args))[0];

export async function ping() { await all('SELECT 1'); }

// Gives each service its starting description and usual time. Photos and videos are added in the dashboard.
export async function seed(q: Query) {
  for (const s of SERVICES) {
    await q('INSERT INTO services (id, lead_en, lead_ne, updated) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING', s.id, ...s.lead, now());
    await q('UPDATE services SET time_en = $1, time_ne = $2 WHERE id = $3 AND (time_en IS NULL OR time_ne IS NULL)', ...s.time, s.id);
  }
  // The workshop used to be open day and night. The car wash text said so; where staff have not rewritten it, it follows the new hours.
  const wash = SERVICES.find(s => s.id === 'wash')!.lead;
  await q("UPDATE services SET lead_en = $1 WHERE id = 'wash' AND lead_en = $2", wash[0], 'We wash your vehicle by hand, from the roof to the wheels, at any time of day or night.');
  await q("UPDATE services SET lead_ne = $1 WHERE id = 'wash' AND lead_ne = $2", wash[1], 'छतदेखि पाङ्ग्रासम्म हातैले, दिन होस् वा रात। अन्तिम यात्रापछि ल्याउनुहोस्, पहिलो यात्रामा सफा गाडी लैजानुहोस्।');
  // The first version listed sample pictures that came with the code. Those files are gone, so their entries go too.
  await q("DELETE FROM photos WHERE src LIKE '/photos/%'");
  await q(`UPDATE services SET video_src=NULL, video_poster=NULL, video_width=NULL, video_height=NULL, video_alt=NULL, video_en=NULL, video_ne=NULL, video_added=NULL
    WHERE video_src LIKE '/clips/%'`);
}

/* ---- services ---- */

const toPhoto = (r: Row): Photo => ({ id: r.id, src: r.src, width: r.width, height: r.height, alt: r.alt, caption: [r.caption_en, r.caption_ne], y: r.y, cover: !!r.cover });

export async function getServices(): Promise<Record<ServiceId, ServiceContent>> {
  const photos = Map.groupBy(await all('SELECT * FROM photos ORDER BY cover DESC, id'), r => r.service as string);
  return Object.fromEntries((await all('SELECT * FROM services')).map(r => {
    const mine = (photos.get(r.id) ?? []).map(toPhoto), cover = mine.find(p => p.cover) ?? null, gallery = mine.filter(p => !p.cover);
    const video: Video | null = r.video_src ? { src: r.video_src, poster: r.video_poster, width: r.video_width, height: r.video_height, alt: r.video_alt, caption: [r.video_en, r.video_ne], added: r.video_added } : null;
    return [r.id, { id: r.id, lead: [r.lead_en, r.lead_ne], time: [r.time_en, r.time_ne], cover, gallery, video, updated: r.updated }];
  })) as unknown as Record<ServiceId, ServiceContent>;
}

const touch = (q: Query, id: string) => q('UPDATE services SET updated = $1 WHERE id = $2', now(), id);

export async function setDetails(id: ServiceId, lead: Pair, time: Pair) {
  if (!lead[0] || !lead[1]) throw new StoreError('Please fill in the description in both languages.');
  if (!time[0] || !time[1]) throw new StoreError('Please fill in the usual time in both languages.');
  await all('UPDATE services SET lead_en = $1, lead_ne = $2, time_en = $3, time_ne = $4, updated = $5 WHERE id = $6', ...lead, ...time, now(), id);
}

export async function addPhoto(id: ServiceId, p: { src: string; width: number; height: number; alt: string; caption: Pair; y?: number }) {
  await change(async q => {
    const [{ n }] = await q('SELECT count(*)::int AS n FROM photos WHERE service = $1', id);
    if (n >= MAX_PHOTOS) throw new StoreError(`This service already has ${MAX_PHOTOS} photos. Delete one first.`);
    const [{ covers }] = await q('SELECT count(*)::int AS covers FROM photos WHERE service = $1 AND cover', id);
    // The first photo becomes the cover.
    await q('INSERT INTO photos (service, src, width, height, alt, caption_en, caption_ne, cover, y) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)', id, p.src, p.width, p.height, p.alt, ...p.caption, !covers, p.y ?? 50);
    await touch(q, id);
  });
}

export async function editPhoto(photoId: number, alt: string, caption: Pair) {
  await change(async q => {
    const [p] = await q('UPDATE photos SET alt = $1, caption_en = $2, caption_ne = $3 WHERE id = $4 RETURNING service', alt, ...caption, photoId);
    if (!p) throw new StoreError('That photo no longer exists.');
    await touch(q, p.service);
  });
}

/** Swaps the picture itself. Its captions, place and cover setting stay. */
export async function replacePhoto(id: ServiceId, photoId: number, p: { src: string; width: number; height: number }) {
  await removeFile(await change(async q => {
    const [old] = await q('SELECT src FROM photos WHERE id = $1 AND service = $2', photoId, id);
    if (!old) throw new StoreError('That photo no longer exists.');
    await q('UPDATE photos SET src = $1, width = $2, height = $3, y = 50 WHERE id = $4', p.src, p.width, p.height, photoId);
    await touch(q, id);
    return old.src;
  }));
}

export async function setCover(photoId: number) {
  await change(async q => {
    const [p] = await q('SELECT service FROM photos WHERE id = $1', photoId);
    if (!p) throw new StoreError('That photo no longer exists.');
    await q('UPDATE photos SET cover = false WHERE service = $1', p.service);
    await q('UPDATE photos SET cover = true WHERE id = $1', photoId);
    await touch(q, p.service);
  });
}

export async function deletePhoto(photoId: number) {
  await removeFile(await change(async q => {
    const [p] = await q('SELECT * FROM photos WHERE id = $1', photoId);
    if (!p) return null;
    const [{ n }] = await q('SELECT count(*)::int AS n FROM photos WHERE service = $1', p.service);
    if (p.cover && n > 1) throw new StoreError('This is the cover. Choose another cover first, then delete this photo.');
    await q('DELETE FROM photos WHERE id = $1', photoId);
    await touch(q, p.service);
    return p.src;
  }));
}

/** Replaces the service's one video, or removes it when given null. */
export async function setVideo(id: ServiceId, v: Omit<Video, 'added'> | null) {
  const old = await change(async q => {
    const [was] = await q('SELECT video_src, video_poster FROM services WHERE id = $1', id);
    await q(`UPDATE services SET video_src=$1, video_poster=$2, video_width=$3, video_height=$4, video_alt=$5, video_en=$6, video_ne=$7, video_added=$8, updated=$9 WHERE id=$10`,
      ...(v ? [v.src, v.poster, v.width, v.height, v.alt, ...v.caption, now()] : [null, null, null, null, null, null, null, null]), now(), id);
    return was;
  });
  await removeFile(old.video_src);
  await removeFile(old.video_poster);
}

export async function editVideo(id: ServiceId, alt: string, caption: Pair) {
  await all('UPDATE services SET video_alt = $1, video_en = $2, video_ne = $3, updated = $4 WHERE id = $5 AND video_src IS NOT NULL', alt, ...caption, now(), id);
}

/** The services whose videos are on the home page, in order. An empty place is ''. */
export async function getHomeVideos(): Promise<(ServiceId | '')[]> {
  const r = await one("SELECT value FROM settings WHERE key = 'home_videos'");
  if (!r) return HOME_VIDEOS;
  const saved = JSON.parse(r.value);
  return HOME_VIDEOS.map((_, i) => saved[i] ?? ''); // an older choice had three places
}

export async function setHomeVideos(ids: string[]) {
  const chosen = ids.filter(Boolean);
  if (ids.length !== HOME_VIDEOS.length || !chosen.every(id => SERVICES.some(s => s.id === id))) throw new StoreError('Please choose the videos from the list.');
  if (new Set(chosen).size < chosen.length) throw new StoreError('The same video is chosen twice. Please choose a different one.');
  await all("INSERT INTO settings (key, value) VALUES ('home_videos', $1) ON CONFLICT (key) DO UPDATE SET value = excluded.value", JSON.stringify(ids));
}

export async function saveFile(data: Buffer, ext: 'webp' | 'mp4'): Promise<string> {
  const file = `${randomUUID()}.${ext}`;
  await mkdir(path.dirname(uploadPath(file)), { recursive: true });
  await writeFile(uploadPath(file), data);
  return `/media/${file}`;
}

// Only uploads are deleted: the files that ship with the site stay in public/.
export async function removeFile(src: string | null) {
  if (src?.startsWith('/media/')) await unlink(uploadPath(src)).catch(() => {});
}

/* ---- vehicles ---- */

const toVehicle = (r: Row): Vehicle => ({ id: r.id, plate: r.plate, type: r.type, parts: JSON.parse(r.parts), stage: r.stage, name: r.name, phone: r.phone, note: r.note, day: r.day, updated: r.updated });

export async function listVehicles(): Promise<Vehicle[]> {
  return (await all('SELECT * FROM vehicles WHERE active ORDER BY updated DESC')).map(toVehicle);
}

export type Tracked = { state: 'found'; plate: string; type: Ride; parts: string[]; stage: number } | { state: 'pending' } | { state: 'none' };

/** What anyone who knows the plate may see. Never add the owner's name, phone or notes here. */
export async function track(plate: string): Promise<Tracked> {
  const key = plateKey(plate);
  const v = await one('SELECT * FROM vehicles WHERE plate_key = $1 AND active', key);
  if (v) return { state: 'found', plate: v.plate, type: v.type, parts: JSON.parse(v.parts), stage: v.stage };
  return await one(`SELECT id FROM bookings WHERE plate_key = $1 AND status = 'new'`, key) ? { state: 'pending' } : { state: 'none' };
}

// A plate has one row for good. A vehicle that was collected and comes back uses its old row again.
async function putVehicle(q: Query, v: VehicleInput, day: string) {
  const key = plateKey(v.plate);
  if ((await q('SELECT id FROM vehicles WHERE plate_key = $1 AND active', key)).length) throw new StoreError(`${tidyPlate(v.plate)} is already on the workshop board.`);
  await q(`INSERT INTO vehicles (plate_key, plate, type, parts, stage, name, phone, note, day, active, updated) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10)
    ON CONFLICT(plate_key) DO UPDATE SET plate=excluded.plate, type=excluded.type, parts=excluded.parts, stage=excluded.stage, name=excluded.name,
      phone=excluded.phone, note=excluded.note, day=excluded.day, active=true, updated=excluded.updated`,
    key, tidyPlate(v.plate), v.type, JSON.stringify(v.parts), v.stage, v.name, v.phone, v.note, day, now());
}

export async function addVehicle(v: VehicleInput) { await change(q => putVehicle(q, v, '')); }

export async function editVehicle(id: number, v: VehicleInput) {
  const key = plateKey(v.plate);
  await change(async q => {
    if ((await q('SELECT id FROM vehicles WHERE plate_key = $1 AND id <> $2', key, id)).length) throw new StoreError(`Another vehicle already uses the plate ${tidyPlate(v.plate)}.`);
    await q('UPDATE vehicles SET plate_key=$1, plate=$2, type=$3, parts=$4, stage=$5, name=$6, phone=$7, note=$8, updated=$9 WHERE id=$10',
      key, tidyPlate(v.plate), v.type, JSON.stringify(v.parts), v.stage, v.name, v.phone, v.note, now(), id);
  });
}

export async function setStage(id: number, stage: number) {
  await all('UPDATE vehicles SET stage = $1, updated = $2 WHERE id = $3', Math.min(LAST_STAGE, Math.max(0, stage)), now(), id);
}

/** Collected: it leaves the board and the public tracking page. */
export async function collectVehicle(id: number) { await all('UPDATE vehicles SET active = false, updated = $1 WHERE id = $2', now(), id); }
export async function deleteVehicle(id: number) { await all('DELETE FROM vehicles WHERE id = $1', id); }

/* ---- bookings ---- */

const toBooking = (r: Row): Booking => ({ id: r.id, plate: r.plate, type: r.type, parts: JSON.parse(r.parts), day: r.day, slot: r.slot, name: r.name, phone: r.phone, status: r.status, whatsapp: r.whatsapp, created: r.created });

export async function listBookings(): Promise<Booking[]> {
  return (await all(`SELECT * FROM bookings ORDER BY status = 'new' DESC, id DESC LIMIT 200`)).map(toBooking);
}
export async function countNewBookings(): Promise<number> { return (await one(`SELECT count(*)::int AS n FROM bookings WHERE status = 'new'`))!.n; }

const taken = async (q: Query, day: string, slot: string, except = 0) =>
  (await q(`SELECT count(*)::int AS n FROM bookings WHERE day = $1 AND slot = $2 AND status <> 'rejected' AND id <> $3`, day, slot, except))[0].n >= CAPACITY;

/** The full time slots, as "YYYY-MM-DD HH:MM". */
export async function fullSlots(days: string[]): Promise<string[]> {
  return (await all(`SELECT day, slot FROM bookings WHERE status <> 'rejected' AND day >= $1 GROUP BY day, slot HAVING count(*) >= $2`, days[0], CAPACITY)).map(r => `${r.day} ${r.slot}`);
}

/** Null when the slot has just filled up. */
export async function addBooking(b: BookingInput): Promise<Booking | null> {
  return change(async q => {
    if (await taken(q, b.day, b.slot)) return null;
    const [made] = await q('INSERT INTO bookings (plate_key, plate, type, parts, day, slot, name, phone, created) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',
      plateKey(b.plate), b.plate, b.type, JSON.stringify(b.parts), b.day, b.slot, b.name, b.phone, now());
    return toBooking(made);
  });
}

export async function noteWhatsapp(id: number, result: string) { await all('UPDATE bookings SET whatsapp = $1 WHERE id = $2', result, id); }

/** Saves the admin's changes. With a status, also approves or rejects; approving puts the vehicle on the board and on tracking. */
export async function saveBooking(id: number, b: BookingInput, status?: 'approved' | 'rejected') {
  await change(async q => {
    const [old] = await q('SELECT status FROM bookings WHERE id = $1', id);
    if (!old) throw new StoreError('That booking no longer exists.');
    if (old.status !== 'new') throw new StoreError('This booking was already handled.');
    if (status !== 'rejected' && await taken(q, b.day, b.slot, id)) throw new StoreError('That time is already full. Choose another.');
    await q('UPDATE bookings SET plate_key=$1, plate=$2, type=$3, parts=$4, day=$5, slot=$6, name=$7, phone=$8, status=$9 WHERE id=$10',
      plateKey(b.plate), b.plate, b.type, JSON.stringify(b.parts), b.day, b.slot, b.name, b.phone, status ?? 'new', id);
    if (status === 'approved') await putVehicle(q, { ...b, stage: 0, note: '' }, `${b.day} ${b.slot}`);
  });
}

export async function deleteBooking(id: number) { await all('DELETE FROM bookings WHERE id = $1', id); }
