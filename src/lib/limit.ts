import { headers } from 'next/headers';
import { visitorIp } from './ip.ts';

// Counts tries per visitor in memory. Enough for one server; it resets on restart.
const seen = new Map<string, { n: number; until: number }>();

const keyFor = async (what: string) => `${what} ${visitorIp(await headers())}`;

/** False once a visitor has made more than `max` tries at `what` within `seconds`. */
export async function allow(what: string, max: number, seconds: number): Promise<boolean> {
  const key = await keyFor(what), now = Date.now();
  if (seen.size > 10_000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
  const hit = seen.get(key);
  if (!hit || hit.until < now) { seen.set(key, { n: 1, until: now + seconds * 1000 }); return true; }
  return ++hit.n <= max;
}

/** Starts the visitor's count again, for example after a correct password. */
export async function forgive(what: string) { seen.delete(await keyFor(what)); }
