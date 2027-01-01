import { SERVICES } from '../content/services.ts';
import { EV_PARTS, TEXT, pick } from '../content/text.ts';
import type { Lang, Pair, Ride } from '../content/types.ts';

/** What can be ticked on the booking form. Built from the services; electric vehicles get their own three. */
export const PARTS: Record<string, { on: Ride[]; name: Pair }> = Object.fromEntries(
  SERVICES.flatMap(s => s.parts ? s.parts.map(p => [p, { on: s.on, name: EV_PARTS[p] }]) : [[s.id, { on: s.on, name: s.name }]])
);

/** Battery, motor and charging are one drawing on the vehicle. */
export const drawn = (parts: string[]) => [...new Set(parts.map(p => p in EV_PARTS ? 'ev' : p))];

export const partsText = (parts: string[], lang: Lang) =>
  parts.length ? parts.map(p => PARTS[p] ? pick(lang, PARTS[p].name) : p).join(', ') : pick(lang, TEXT.inspect);
