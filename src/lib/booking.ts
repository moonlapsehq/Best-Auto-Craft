import type { Ride } from '../content/types.ts';
import { SLOTS } from './dates.ts';
import { PARTS } from './parts.ts';
import { latinDigits, tidyPlate, validPlate } from './plate.ts';

export interface BookingInput { plate: string; type: Ride; parts: string[]; day: string; slot: string; name: string; phone: string }
export type BookingField = 'plate' | 'slot' | 'name' | 'phone';

export const cleanPhone = (s: string) => latinDigits(s).replace(/\D/g, '').replace(/^977(?=\d{10}$)/, '');
export const validPhone = (s: string) => /^9\d{9}$/.test(s);

/** Checks what a visitor or the admin sent. Never trust the types here: it comes straight from the network. */
export function readBooking(raw: Record<string, unknown>, days: string[]): { input: BookingInput; bad: BookingField[] } {
  const str = (k: string, max: number) => typeof raw[k] === 'string' ? (raw[k] as string).trim().slice(0, max) : '';
  const type = (['hiace', 'car', 'ev'] as const).find(k => k === raw.type) ?? 'hiace';
  const parts = Array.isArray(raw.parts) ? [...new Set(raw.parts)].filter((p): p is string => typeof p === 'string' && Object.hasOwn(PARTS, p) && PARTS[p].on.includes(type)) : [];
  const input: BookingInput = {
    plate: tidyPlate(str('plate', 40)), type, parts, day: str('day', 10), slot: str('slot', 5), name: str('name', 60), phone: cleanPhone(str('phone', 24))
  };
  const bad: BookingField[] = [];
  if (!SLOTS.includes(input.slot) || !days.includes(input.day)) bad.push('slot');
  if (!validPlate(input.plate)) bad.push('plate');
  if (!validPhone(input.phone)) bad.push('phone');
  if (!input.name) bad.push('name');
  return { input, bad };
}
