'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { serviceById } from '@/content/services.ts';
import type { Pair } from '@/content/types.ts';
import { credentialsOk, requireAdmin, signIn, signOut } from '@/lib/auth.ts';
import { cleanPhone, readBooking, type BookingField } from '@/lib/booking.ts';
import { allow, forgive } from '@/lib/limit.ts';
import { validPlate } from '@/lib/plate.ts';
import * as store from '@/lib/store.ts';

export interface State { error?: string; ok?: string }

/* Every action below goes through here: it checks the sign-in first, then turns broken rules into a message. */
async function admin(work: () => Promise<string>): Promise<State> {
  await requireAdmin();
  try {
    const ok = await work();
    revalidatePath('/admin', 'layout');
    return { ok };
  } catch (e) {
    if (e instanceof store.StoreError) return { error: e.message };
    throw e;
  }
}
const str = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? '').trim().slice(0, max);
const id = (fd: FormData) => Number(fd.get('id'));
const pair = (fd: FormData, k: string, max?: number): Pair => [str(fd, k + '_en', max), str(fd, k + '_ne', max)];
const service = (fd: FormData) => { const s = serviceById(str(fd, 'service')); if (!s) throw new store.StoreError('Unknown service.'); return s; };

export async function login(_: State, fd: FormData): Promise<State> {
  if (!await allow('login', 8, 900)) return { error: 'Too many tries. Please wait 15 minutes.' };
  if (!credentialsOk(str(fd, 'email'), str(fd, 'password'))) return { error: 'Wrong email or password.' };
  await forgive('login');
  await signIn();
  redirect('/admin');
}
export async function logout() { await signOut(); redirect('/admin/login'); }

/* ---- vehicles ---- */

function readVehicle(fd: FormData): store.VehicleInput {
  // The booking rules clean the plate, vehicle and work. A walk-in needs no time slot, and its name and phone are optional.
  const { input } = readBooking({ ...Object.fromEntries(fd), parts: fd.getAll('parts') }, []);
  if (!validPlate(input.plate)) throw new store.StoreError('Please enter the number plate.');
  const stage = Math.min(store.LAST_STAGE, Math.max(0, Math.trunc(Number(fd.get('stage')) || 0)));
  return { plate: input.plate, type: input.type, parts: input.parts, stage, name: input.name, phone: cleanPhone(str(fd, 'phone')), note: str(fd, 'note', 500) };
}
export async function addVehicle(_: State, fd: FormData) { return admin(async () => { await store.addVehicle(readVehicle(fd)); return 'Vehicle added.'; }); }
export async function editVehicle(_: State, fd: FormData) { return admin(async () => { await store.editVehicle(id(fd), readVehicle(fd)); return 'Saved.'; }); }
export async function moveVehicle(_: State, fd: FormData) {
  return admin(async () => {
    if (fd.get('to') === 'collected') await store.collectVehicle(id(fd)); else await store.setStage(id(fd), Math.trunc(Number(fd.get('to')) || 0));
    return '';
  });
}
export async function deleteVehicle(_: State, fd: FormData) { return admin(async () => { await store.deleteVehicle(id(fd)); return ''; }); }

/* ---- bookings ---- */

const MISSING: Record<BookingField, string> = { plate: 'the number plate', slot: 'the time', phone: 'a 10-digit mobile number', name: 'the name' };

export async function saveBooking(_: State, fd: FormData) {
  return admin(async () => {
    const day = str(fd, 'day'), what = fd.get('do');
    // The admin may keep or choose any real date, not only the next seven days.
    const { input, bad } = readBooking({ ...Object.fromEntries(fd), parts: fd.getAll('parts') }, /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day)) ? [day] : []);
    if (bad.length) throw new store.StoreError(`Please check ${bad.map(b => MISSING[b]).join(', ')}.`);
    const status = what === 'approve' ? 'approved' : what === 'reject' ? 'rejected' : undefined;
    await store.saveBooking(id(fd), input, status);
    return 'Saved.';
  });
}
export async function deleteBooking(_: State, fd: FormData) { return admin(async () => { await store.deleteBooking(id(fd)); return ''; }); }

/* ---- services ---- */

export async function saveDetails(_: State, fd: FormData) { return admin(async () => { await store.setDetails(service(fd).id, pair(fd, 'lead', 600), pair(fd, 'time', 60)); return 'Saved.'; }); }

export async function photoAction(_: State, fd: FormData) {
  return admin(async () => {
    switch (fd.get('do')) {
      case 'cover': await store.setCover(id(fd)); return 'This is the cover now.';
      case 'delete': await store.deletePhoto(id(fd)); return '';
      default: await store.editPhoto(id(fd), str(fd, 'alt') || `${service(fd).name[0]} at Best Auto Craft, Pokhara`, pair(fd, 'caption')); return 'Saved.';
    }
  });
}
export async function videoAction(_: State, fd: FormData) {
  return admin(async () => {
    const s = service(fd);
    if (fd.get('do') === 'delete') { await store.setVideo(s.id, null); return 'Video deleted.'; }
    await store.editVideo(s.id, str(fd, 'alt') || `${s.name[0]} at Best Auto Craft, Pokhara`, pair(fd, 'caption'));
    return 'Saved.';
  });
}
export async function saveHomeVideos(_: State, fd: FormData) { return admin(async () => { await store.setHomeVideos(fd.getAll('video').map(String)); return 'Saved. The home page shows these videos now.'; }); }
