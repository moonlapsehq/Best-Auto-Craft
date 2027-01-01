// The only file that touches storage. Phase 1 keeps everything in one SQLite file and an uploads folder.
// Phase 2: write the same exported functions against Supabase. They are already async, so nothing else changes.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { SERVICES, type ServiceId } from '../content/services.ts';
import { CLIP, PHOTO, SEED_MEDIA } from '../content/media.ts';
import type { Pair, Ride } from '../content/types.ts';
import type { BookingInput } from './booking.ts';
import { CAPACITY } from './dates.ts';
import { plateKey, tidyPlate } from './plate.ts';

export const MAX_PHOTOS = 6; // per service, the cover included
export const LAST_STAGE = 4;

export interface Photo { id: number; src: string; width: number; height: number; alt: string; caption: Pair; y: number; cover: boolean }
export interface Video { src: string; poster: string | null; width: number; height: number; alt: string; caption: Pair; added: string }
export interface ServiceContent { id: ServiceId; lead: Pair; cover: Photo; gallery: Photo[]; video: Video | null; updated: string }
export interface Vehicle { id: number; plate: string; type: Ride; parts: string[]; stage: number; name: string; phone: string; note: string; day: string; updated: string }
export type BookingStatus = 'new' | 'approved' | 'rejected';
export interface Booking extends BookingInput { id: number; status: BookingStatus; whatsapp: string; created: string }
export type VehicleInput = Pick<Vehicle, 'plate' | 'type' | 'parts' | 'stage' | 'name' | 'phone' | 'note'>;

/** A rule was broken in a way the admin should be told about. */
export class StoreError extends Error {}

const dir = () => path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || 'data');
export const uploadPath = (file: string) => path.join(dir(), 'uploads', path.basename(file));
const now = () => new Date().toISOString();

const SCHEMA = `
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY, lead_en TEXT NOT NULL, lead_ne TEXT NOT NULL,
  video_src TEXT, video_poster TEXT, video_width INTEGER, video_height INTEGER, video_alt TEXT, video_en TEXT, video_ne TEXT, video_added TEXT,
  updated TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY, service TEXT NOT NULL REFERENCES services(id), src TEXT NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL,
  alt TEXT NOT NULL, caption_en TEXT NOT NULL, caption_ne TEXT NOT NULL, y INTEGER NOT NULL DEFAULT 50, cover INTEGER NOT NULL DEFAULT 0
) STRICT;
CREATE UNIQUE INDEX IF NOT EXISTS one_cover ON photos(service) WHERE cover = 1;
CREATE TABLE IF NOT EXISTS vehicles (
  id INTEGER PRIMARY KEY, plate_key TEXT NOT NULL UNIQUE, plate TEXT NOT NULL, type TEXT NOT NULL, parts TEXT NOT NULL, stage INTEGER NOT NULL,
  name TEXT NOT NULL, phone TEXT NOT NULL, note TEXT NOT NULL, day TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, updated TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT, plate_key TEXT NOT NULL, plate TEXT NOT NULL, type TEXT NOT NULL, parts TEXT NOT NULL, day TEXT NOT NULL, slot TEXT NOT NULL,
  name TEXT NOT NULL, phone TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', whatsapp TEXT NOT NULL DEFAULT '', created TEXT NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS bookings_slot ON bookings(day, slot);
`;

const shared = globalThis as unknown as { bacDb?: DatabaseSync };

function db(): DatabaseSync {
  if (shared.bacDb) return shared.bacDb;
  mkdirSync(path.join(dir(), 'uploads'), { recursive: true });
  const d = new DatabaseSync(path.join(dir(), 'bac.db'), { timeout: 5000 });
  d.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  d.exec(SCHEMA);
  inTransaction(d, () => seed(d));
  return shared.bacDb = d;
}

function inTransaction<T>(d: DatabaseSync, work: () => T): T {
  d.exec('BEGIN IMMEDIATE');
  try { const out = work(); d.exec('COMMIT'); return out; } catch (e) { d.exec('ROLLBACK'); throw e; }
}

// Fill in each service once, from the photos and clips that ship with the site.
function seed(d: DatabaseSync) {
  const added = '2026-12-26T00:00:00.000Z';
  const service = d.prepare(`INSERT OR IGNORE INTO services VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
  const photo = d.prepare(`INSERT INTO photos (service, src, width, height, alt, caption_en, caption_ne, y, cover) VALUES (?,?,?,?,?,?,?,?,?)`);
  for (const s of SERVICES) {
    const { photos, video } = SEED_MEDIA[s.id], c = video ? CLIP[video] : null;
    const made = service.run(s.id, ...s.lead,
      ...(c ? [`/clips/${video}.mp4`, `/clips/${video}.webp`, c.width, c.height, c.alt, ...c.caption, added] : [null, null, null, null, null, null, null, null]), added);
    if (!made.changes) continue;
    photo.run(s.id, `/photos/cover-${s.id}.webp`, 720, 540, `${s.name[0]} work at Best Auto Craft, Pokhara`, '', '', 50, 1);
    for (const k of photos) photo.run(s.id, `/photos/${k}.webp`, 720, 1280, PHOTO[k].alt, ...PHOTO[k].caption, PHOTO[k].y, 0);
  }
}

type Row = Record<string, never>;
const all = (sql: string, ...args: (string | number | null)[]) => db().prepare(sql).all(...args) as Row[];
const one = (sql: string, ...args: (string | number | null)[]) => db().prepare(sql).get(...args) as Row | undefined;
const run = (sql: string, ...args: (string | number | null)[]) => db().prepare(sql).run(...args);

/* ---- services ---- */

const toPhoto = (r: Row): Photo => ({ id: r.id, src: r.src, width: r.width, height: r.height, alt: r.alt, caption: [r.caption_en, r.caption_ne], y: r.y, cover: !!r.cover });

export async function getServices(): Promise<Record<ServiceId, ServiceContent>> {
  const photos = Map.groupBy(all('SELECT * FROM photos ORDER BY cover DESC, id'), r => r.service as string);
  return Object.fromEntries(all('SELECT * FROM services').map(r => {
    const [cover, ...gallery] = photos.get(r.id)!.map(toPhoto);
    const video: Video | null = r.video_src ? { src: r.video_src, poster: r.video_poster, width: r.video_width, height: r.video_height, alt: r.video_alt, caption: [r.video_en, r.video_ne], added: r.video_added } : null;
    return [r.id, { id: r.id, lead: [r.lead_en, r.lead_ne], cover, gallery, video, updated: r.updated }];
  })) as unknown as Record<ServiceId, ServiceContent>;
}

const touch = (id: string) => run('UPDATE services SET updated = ? WHERE id = ?', now(), id);

export async function setLead(id: ServiceId, lead: Pair) {
  if (!lead[0] || !lead[1]) throw new StoreError('Please fill in the description in both languages.');
  run('UPDATE services SET lead_en = ?, lead_ne = ?, updated = ? WHERE id = ?', ...lead, now(), id);
}

export async function addPhoto(id: ServiceId, p: { src: string; width: number; height: number; alt: string; caption: Pair }) {
  inTransaction(db(), () => {
    if ((one('SELECT count(*) AS n FROM photos WHERE service = ?', id)!.n as number) >= MAX_PHOTOS)
      throw new StoreError(`This service already has ${MAX_PHOTOS} photos. Delete one first.`);
    run('INSERT INTO photos (service, src, width, height, alt, caption_en, caption_ne) VALUES (?,?,?,?,?,?,?)', id, p.src, p.width, p.height, p.alt, ...p.caption);
    touch(id);
  });
}

export async function editPhoto(photoId: number, alt: string, caption: Pair) {
  const p = one('SELECT service FROM photos WHERE id = ?', photoId);
  if (!p) throw new StoreError('That photo no longer exists.');
  run('UPDATE photos SET alt = ?, caption_en = ?, caption_ne = ? WHERE id = ?', alt, ...caption, photoId);
  touch(p.service);
}

export async function setCover(photoId: number) {
  inTransaction(db(), () => {
    const p = one('SELECT service FROM photos WHERE id = ?', photoId);
    if (!p) throw new StoreError('That photo no longer exists.');
    run('UPDATE photos SET cover = 0 WHERE service = ?', p.service);
    run('UPDATE photos SET cover = 1 WHERE id = ?', photoId);
    touch(p.service);
  });
}

export async function deletePhoto(photoId: number) {
  const p = one('SELECT * FROM photos WHERE id = ?', photoId);
  if (!p) return;
  if (p.cover) throw new StoreError('This is the cover. Choose another cover first, then delete this photo.');
  run('DELETE FROM photos WHERE id = ?', photoId);
  touch(p.service);
  await removeFile(p.src);
}

/** Replaces the service's one video, or removes it when given null. */
export async function setVideo(id: ServiceId, v: Omit<Video, 'added'> | null) {
  const old = one('SELECT video_src, video_poster FROM services WHERE id = ?', id)!;
  run(`UPDATE services SET video_src=?, video_poster=?, video_width=?, video_height=?, video_alt=?, video_en=?, video_ne=?, video_added=?, updated=? WHERE id=?`,
    ...(v ? [v.src, v.poster, v.width, v.height, v.alt, ...v.caption, now()] : [null, null, null, null, null, null, null, null]), now(), id);
  await removeFile(old.video_src);
  await removeFile(old.video_poster);
}

export async function editVideo(id: ServiceId, alt: string, caption: Pair) {
  run('UPDATE services SET video_alt = ?, video_en = ?, video_ne = ?, updated = ? WHERE id = ? AND video_src IS NOT NULL', alt, ...caption, now(), id);
}

export async function saveFile(data: Buffer, ext: 'webp' | 'mp4'): Promise<string> {
  db(); // makes the folder on first use
  const file = `${randomUUID()}.${ext}`;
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
  return all('SELECT * FROM vehicles WHERE active = 1 ORDER BY updated DESC').map(toVehicle);
}

export type Tracked = { state: 'found'; plate: string; type: Ride; parts: string[]; stage: number } | { state: 'pending' } | { state: 'none' };

/** What anyone who knows the plate may see. Never add the owner's name, phone or notes here. */
export async function track(plate: string): Promise<Tracked> {
  const key = plateKey(plate);
  const v = one('SELECT * FROM vehicles WHERE plate_key = ? AND active = 1', key);
  if (v) return { state: 'found', plate: v.plate, type: v.type, parts: JSON.parse(v.parts), stage: v.stage };
  return one(`SELECT id FROM bookings WHERE plate_key = ? AND status = 'new'`, key) ? { state: 'pending' } : { state: 'none' };
}

// A plate has one row for good. A vehicle that was collected and comes back uses its old row again.
function putVehicle(v: VehicleInput, day: string) {
  const key = plateKey(v.plate);
  if (one('SELECT id FROM vehicles WHERE plate_key = ? AND active = 1', key)) throw new StoreError(`${tidyPlate(v.plate)} is already on the workshop board.`);
  run(`INSERT INTO vehicles (plate_key, plate, type, parts, stage, name, phone, note, day, active, updated) VALUES (?,?,?,?,?,?,?,?,?,1,?)
    ON CONFLICT(plate_key) DO UPDATE SET plate=excluded.plate, type=excluded.type, parts=excluded.parts, stage=excluded.stage, name=excluded.name,
      phone=excluded.phone, note=excluded.note, day=excluded.day, active=1, updated=excluded.updated`,
    key, tidyPlate(v.plate), v.type, JSON.stringify(v.parts), v.stage, v.name, v.phone, v.note, day, now());
}

export async function addVehicle(v: VehicleInput) { inTransaction(db(), () => putVehicle(v, '')); }

export async function editVehicle(id: number, v: VehicleInput) {
  const key = plateKey(v.plate);
  if (one('SELECT id FROM vehicles WHERE plate_key = ? AND id <> ?', key, id)) throw new StoreError(`Another vehicle already uses the plate ${tidyPlate(v.plate)}.`);
  run('UPDATE vehicles SET plate_key=?, plate=?, type=?, parts=?, stage=?, name=?, phone=?, note=?, updated=? WHERE id=?',
    key, tidyPlate(v.plate), v.type, JSON.stringify(v.parts), v.stage, v.name, v.phone, v.note, now(), id);
}

export async function setStage(id: number, stage: number) {
  run('UPDATE vehicles SET stage = ?, updated = ? WHERE id = ?', Math.min(LAST_STAGE, Math.max(0, stage)), now(), id);
}

/** Collected: it leaves the board and the public tracking page. */
export async function collectVehicle(id: number) { run('UPDATE vehicles SET active = 0, updated = ? WHERE id = ?', now(), id); }
export async function deleteVehicle(id: number) { run('DELETE FROM vehicles WHERE id = ?', id); }

/* ---- bookings ---- */

const toBooking = (r: Row): Booking => ({ id: r.id, plate: r.plate, type: r.type, parts: JSON.parse(r.parts), day: r.day, slot: r.slot, name: r.name, phone: r.phone, status: r.status, whatsapp: r.whatsapp, created: r.created });

export async function listBookings(): Promise<Booking[]> {
  return all(`SELECT * FROM bookings ORDER BY status = 'new' DESC, id DESC LIMIT 200`).map(toBooking);
}
export async function countNewBookings(): Promise<number> { return one(`SELECT count(*) AS n FROM bookings WHERE status = 'new'`)!.n; }

const taken = (day: string, slot: string, except = 0) =>
  (one(`SELECT count(*) AS n FROM bookings WHERE day = ? AND slot = ? AND status <> 'rejected' AND id <> ?`, day, slot, except)!.n as number) >= CAPACITY;

/** The full time slots, as "YYYY-MM-DD HH:MM". */
export async function fullSlots(days: string[]): Promise<string[]> {
  return all(`SELECT day, slot FROM bookings WHERE status <> 'rejected' AND day >= ? GROUP BY day, slot HAVING count(*) >= ?`, days[0], CAPACITY).map(r => `${r.day} ${r.slot}`);
}

/** Null when the slot has just filled up. */
export async function addBooking(b: BookingInput): Promise<Booking | null> {
  return inTransaction(db(), () => {
    if (taken(b.day, b.slot)) return null;
    const { lastInsertRowid } = run('INSERT INTO bookings (plate_key, plate, type, parts, day, slot, name, phone, created) VALUES (?,?,?,?,?,?,?,?,?)',
      plateKey(b.plate), b.plate, b.type, JSON.stringify(b.parts), b.day, b.slot, b.name, b.phone, now());
    return toBooking(one('SELECT * FROM bookings WHERE id = ?', Number(lastInsertRowid))!);
  });
}

export async function noteWhatsapp(id: number, result: string) { run('UPDATE bookings SET whatsapp = ? WHERE id = ?', result, id); }

/** Saves the admin's changes. With a status, also approves or rejects; approving puts the vehicle on the board and on tracking. */
export async function saveBooking(id: number, b: BookingInput, status?: 'approved' | 'rejected') {
  inTransaction(db(), () => {
    const old = one('SELECT status FROM bookings WHERE id = ?', id);
    if (!old) throw new StoreError('That booking no longer exists.');
    if (old.status !== 'new') throw new StoreError('This booking was already handled.');
    if (status !== 'rejected' && taken(b.day, b.slot, id)) throw new StoreError('That time is already full. Choose another.');
    run('UPDATE bookings SET plate_key=?, plate=?, type=?, parts=?, day=?, slot=?, name=?, phone=?, status=? WHERE id=?',
      plateKey(b.plate), b.plate, b.type, JSON.stringify(b.parts), b.day, b.slot, b.name, b.phone, status ?? 'new', id);
    if (status === 'approved') putVehicle({ ...b, stage: 0, note: '' }, `${b.day} ${b.slot}`);
  });
}

export async function deleteBooking(id: number) { run('DELETE FROM bookings WHERE id = ?', id); }
