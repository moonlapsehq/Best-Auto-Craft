import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionForm, Upload } from '@/components/admin.tsx';
import { serviceById } from '@/content/services.ts';
import type { Pair } from '@/content/types.ts';
import { requireAdmin } from '@/lib/auth.ts';
import { MAX_PHOTOS, getServices } from '@/lib/store.ts';
import { photoAction, saveLead, videoAction } from '../../../actions.ts';

const About = ({ alt, caption }: { alt: string; caption: Pair }) => <div className="fields">
  <label>Caption in English<input name="caption_en" defaultValue={caption[0]} maxLength={200} /></label>
  <label>Caption in Nepali<input name="caption_ne" lang="ne" defaultValue={caption[1]} maxLength={200} /></label>
  <label>What it shows, for Google and screen readers<input name="alt" defaultValue={alt} maxLength={200} /></label></div>;

export default async function EditService({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const s = serviceById((await params).id);
  if (!s) notFound();
  const { lead, cover, gallery, video } = (await getServices())[s.id], photos = cover ? [cover, ...gallery] : gallery;
  const hidden = <input type="hidden" name="service" value={s.id} />;
  return <>
    <p><Link href="/admin/services">All services</Link></p><h1>{s.name[0]}</h1><p><a href={`/services/${s.id}`} target="_blank">See it on the website</a></p>
    <section className="panel"><h2>Description</h2><ActionForm action={saveLead}>{hidden}<div className="fields" style={{ marginTop: 12 }}>
      <label className="full">English<textarea name="lead_en" rows={3} defaultValue={lead[0]} required maxLength={600} /></label>
      <label className="full">Nepali<textarea name="lead_ne" lang="ne" rows={3} defaultValue={lead[1]} required maxLength={600} /></label></div><div className="actions"><button className="btn">Save description</button></div></ActionForm></section>
    <section className="panel"><h2>Photos ({photos.length} of {MAX_PHOTOS})</h2>
      <div className="photos">{photos.map(p => <div key={p.id}><Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="320px" />
        <ActionForm action={photoAction}>{hidden}<input type="hidden" name="id" value={p.id} />{p.cover && <p><span className="badge">Cover</span></p>}<About {...p} />
          <div className="actions"><button className="btn" name="do" value="save">Save</button>{!p.cover && <button className="btn ghost" name="do" value="cover">Make cover</button>}{(!p.cover || photos.length === 1) && <button className="textbtn" name="do" value="delete" data-ask="Press again to delete">Delete</button>}</div></ActionForm></div>)}</div>
      {photos.length < MAX_PHOTOS ? <><h2 style={{ marginTop: 28 }}>Add a photo</h2><Upload service={s.id} kind="photo" label="Upload photo" /></> : <p style={{ marginTop: 18 }}>This service has all {MAX_PHOTOS} photos. Delete one to add another.</p>}</section>
    <section className="panel"><h2>Video ({video ? 1 : 0} of 1)</h2>
      {video && <div className="clipedit" key={video.src}><video src={video.src} poster={video.poster ?? undefined} controls muted playsInline preload="none" />
        <ActionForm action={videoAction}>{hidden}<About {...video} /><div className="actions"><button className="btn" name="do" value="save">Save</button><button className="textbtn" name="do" value="delete" data-ask="Press again to delete">Delete video</button></div></ActionForm></div>}
      <h2 style={{ marginTop: 28 }}>{video ? 'Replace the video' : 'Add a video'}</h2><Upload service={s.id} kind="video" label={video ? 'Upload and replace' : 'Upload video'} /></section>
  </>;
}
