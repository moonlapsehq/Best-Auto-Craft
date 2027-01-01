// One shared staff email and password.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const COOKIE = 'bac_admin', DAYS = 14;

// The email and password are part of the key, so changing either signs everyone out.
function sign(text: string) {
  const { SESSION_SECRET: secret, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!secret || secret.length < 32 || !email || !password) throw new Error('Set ADMIN_EMAIL, ADMIN_PASSWORD and a SESSION_SECRET of at least 32 characters. See .env.example.');
  return createHmac('sha256', `${secret}\n${tidy(email)}\n${password}`).update(text).digest();
}
const tidy = (email: string) => email.trim().toLowerCase();
const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export const credentialsOk = (email: string, password: string) =>
  same(sign(`${tidy(email)}\n${password}`), sign(`${tidy(process.env.ADMIN_EMAIL ?? '')}\n${process.env.ADMIN_PASSWORD ?? ''}`));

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
