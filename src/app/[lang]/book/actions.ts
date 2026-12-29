'use server';
import { after } from 'next/server';
import { readBooking, type BookingField } from '@/lib/booking.ts';
import { bookingDays } from '@/lib/dates.ts';
import { allow } from '@/lib/limit.ts';
import { addBooking, fullSlots, noteWhatsapp } from '@/lib/store.ts';
import { bookingLink, sendToAdmin, whatsappOn } from '@/lib/whatsapp.ts';

export type BookResult =
  | { ok: true; id: number; plate: string; day: string; slot: string; whatsapp: string | null }
  | { ok: false; bad: BookingField[]; full?: string[]; busy?: boolean };

export async function book(raw: Record<string, unknown>): Promise<BookResult> {
  const days = bookingDays(), { input, bad } = readBooking(raw ?? {}, days);
  if (bad.length) return { ok: false, bad };
  if (!await allow('book', 6, 600)) return { ok: false, bad: [], busy: true };
  const made = await addBooking(input);
  if (!made) return { ok: false, bad: ['slot'], full: await fullSlots(days) };
  // Tell the admin after the visitor has their answer. The booking is safe in the dashboard either way.
  if (whatsappOn) after(async () => noteWhatsapp(made.id, await sendToAdmin(made)));
  return { ok: true, id: made.id, plate: made.plate, day: made.day, slot: made.slot, whatsapp: whatsappOn ? null : bookingLink(made) };
}
