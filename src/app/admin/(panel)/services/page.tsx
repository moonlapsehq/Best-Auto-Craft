import Image from 'next/image';
import Link from 'next/link';
import { SERVICES } from '@/content/services.ts';
import { requireAdmin } from '@/lib/auth.ts';
import { MAX_PHOTOS, getServices } from '@/lib/store.ts';

export default async function Services() {
  await requireAdmin();
  const all = await getServices();
  return <><h1>Services</h1><p>Choose a service to change its description, photos and video.</p>
    <div className="tiles">{SERVICES.map(s => { const c = all[s.id]; return <Link key={s.id} href={`/admin/services/${s.id}`}><Image src={c.cover.src} alt="" width={c.cover.width} height={c.cover.height} sizes="300px" /><span><b>{s.name[0]}</b><small>{c.gallery.length + 1} of {MAX_PHOTOS} photos, {c.video ? '1 video' : 'no video'}</small></span></Link>; })}</div></>;
}
