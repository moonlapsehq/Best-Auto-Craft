import Link from 'next/link';
import { ActionForm, HomeVideos } from '@/components/admin.tsx';
import { Cover } from '@/components/pieces.tsx';
import { SERVICES } from '@/content/services.ts';
import { requireAdmin } from '@/lib/auth.ts';
import { MAX_PHOTOS, getHomeVideos, getServices } from '@/lib/store.ts';
import { saveHomeVideos } from '../../actions.ts';

export default async function Services() {
  await requireAdmin();
  const [all, chosen] = await Promise.all([getServices(), getHomeVideos()]);
  // A chosen service stays in the list even when its video was deleted, so the form shows what is saved.
  const videos = SERVICES.filter(s => all[s.id].video || chosen.includes(s.id)).map(s => ({ id: s.id, name: s.name[0] + (all[s.id].video ? '' : ' (no video now)'), poster: all[s.id].video?.poster ?? null }));
  return <><h1>Services</h1><p>Choose a service to change its description, usual time, photos and video.</p>
    <details className="panel" open><summary>Videos on the home page</summary><p style={{ marginTop: 12 }}>These show under “Inside the workshop”, in this order. To use a new video, first add it to its service below.</p>
      <ActionForm action={saveHomeVideos}><HomeVideos videos={videos} chosen={chosen} /><div className="actions"><button className="btn">Save</button><a className="textbtn" href="/#inside" target="_blank">See it on the website</a></div></ActionForm></details>
    <div className="tiles">{SERVICES.map(s => { const c = all[s.id]; return <Link key={s.id} href={`/admin/services/${s.id}`}><Cover photo={c.cover} /><span><b>{s.name[0]}</b><small>{c.gallery.length + (c.cover ? 1 : 0)} of {MAX_PHOTOS} photos, {c.video ? '1 video' : 'no video'}</small></span></Link>; })}</div></>;
}
