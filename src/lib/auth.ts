// One shared staff password for phase 1. Phase 2 can swap this file for Supabase Auth.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const COOKIE = 'bac_admin', DAYS = 14;

// The password is part of the key, so changing it signs everyone out.
function sign(text: string) {
  const { SESSION_SECRET: secret, ADMIN_PASSWORD: password } = process.env;
  if (!secret || secret.length < 32 || !password) throw new Error('Set ADMIN_PASSWORD and a SESSION_SECRET of at least 32 characters. See .env.example.');
  return createHmac('sha256', `${secret}\n${password}`).update(text).digest();
}
const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export const passwordOk = (given: string) => same(sign(given), sign(process.env.ADMIN_PASSWORD ?? ''));

export async function signIn() {
  const until = String(Date.now() + DAYS * 86_400_000);
  (await cookies()).set(COOKIE, `${until}.${sign(until).toString('hex')}`, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/admin', maxAge: DAYS * 86_400
  });
}
export async function signOut() { (await cookies()).delete({ name: COOKIE, path: '/admin' }); }

export async function isAdmin(): Promise<boolean> {
  const [until, mac] = ((await cookies()).get(COOKIE)?.value ?? '').split('.');
  return !!mac && Number(until) > Date.now() && same(Buffer.from(mac, 'hex'), sign(until));
}

/** Call first in every admin page and every admin action. */
export async function requireAdmin() { if (!await isAdmin()) redirect('/admin/login'); }
