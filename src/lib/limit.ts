import { headers } from 'next/headers';

// Counts tries per visitor in memory. Enough for one server; it resets on restart.
const seen = new Map<string, { n: number; until: number }>();

/** False once a visitor has made more than `max` tries at `what` within `seconds`. */
export async function allow(what: string, max: number, seconds: number): Promise<boolean> {
  const h = await headers();
  // nginx sets x-real-ip (see README). The last x-forwarded-for entry is the one our own proxy added.
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',').at(-1)?.trim() ?? 'local';
  const key = `${what} ${ip}`, now = Date.now();
  if (seen.size > 10_000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
  const hit = seen.get(key);
  if (!hit || hit.until < now) { seen.set(key, { n: 1, until: now + seconds * 1000 }); return true; }
  return ++hit.n <= max;
}
