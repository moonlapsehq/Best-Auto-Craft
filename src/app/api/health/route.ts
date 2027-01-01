import { ping } from '@/lib/store.ts';

export const dynamic = 'force-dynamic';

/** Coolify and the Dockerfile ask this before sending visitors to a new version. */
export async function GET() {
  try { await ping(); return Response.json({ ok: true }); } catch (e) {
    console.error('Health check failed:', e instanceof Error ? e.message : e);
    return Response.json({ ok: false }, { status: 503 });
  }
}
