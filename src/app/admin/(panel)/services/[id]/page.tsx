import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionForm, ChangePicture, Upload } from '@/components/admin.tsx';
import { serviceById } from '@/content/services.ts';
import type { Pair } from '@/content/types.ts';
import { requireAdmin } from '@/lib/auth.ts';
import { MAX_PHOTOS, getServices } from '@/lib/store.ts';
import { photoAction, saveDetails, videoAction } from '../../../actions.ts';

const About = ({ alt, caption }: { alt: string; caption: Pair }) => <div className="fields">
  <label>Caption in English<input name="caption_en" defaultValue={caption[0]} maxLength={200} /></label>
  <label>Caption in Nepali<input name="caption_ne" lang="ne" defaultValue={caption[1]} maxLength={200} /></label>
  <label>What it shows, for Google and screen readers<input name="alt" defaultValue={alt} maxLength={200} /></label></div>;

export default async function EditService({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const s = serviceById((await params).id);
  if (!s) notFound();
  const { lead, time, cover, gallery, video } = (await getServices())[s.id], photos = cover ? [cover, ...gallery] : gallery;
  const hidden = <input type="hidden" name="service" value={s.id} />;
  return <>
    <p><Link href="/admin/services">All services</Link></p><h1>{s.name[0]}</h1><p><a href={`/services/${s.id}`} target="_blank">See it on the website</a></p>
    <section className="panel"><h2>Description and time</h2><ActionForm action={saveDetails}>{hidden}<div className="fields" style={{ marginTop: 12 }}>
      <label className="full">Description in English<textarea name="lead_en" rows={3} defaultValue={lead[0]} required maxLength={600} /></label>
      <label className="full">Description in Nepali<textarea name="lead_ne" lang="ne" rows={3} defaultValue={lead[1]} required maxLength={600} /></label>
      <label>Usually takes, in English<input name="time_en" defaultValue={time[0]} required maxLength={60} placeholder="1 to 2 days" /></label>
      <label>Usually takes, in Nepali<input name="time_ne" lang="ne" defaultValue={time[1]} required maxLength={60} placeholder="१ देखि २ दिन" /></label></div><div className="actions"><button className="btn">Save</button></div></ActionForm></section>
    <section className="panel"><h2>Photos ({photos.length} of {MAX_PHOTOS})</h2>
      <div className="photos">{photos.map(p => <div key={p.id}><Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="320px" /><ChangePicture service={s.id} photo={p.id} />
        <ActionForm action={photoAction}>{hidden}<input type="hidden" name="id" value={p.id} />{p.cover && <p><span className="badge">Cover</span></p>}<About {...p} />
          <div className="actions"><button className="btn" name="do" value="save">Save</button>{!p.cover && <button className="btn ghost" name="do" value="cover">Make cover</button>}{(!p.cover || photos.length === 1) && <button className="textbtn" name="do" value="delete" data-ask="Press again to delete">Delete</button>}</div></ActionForm></div>)}</div>
      {photos.length < MAX_PHOTOS ? <Upload service={s.id} kind="photo" open="Add new photo" label="Upload photo" /> : <p style={{ marginTop: 18 }}>This service has all {MAX_PHOTOS} photos. Delete one to add another.</p>}</section>
    <section className="panel"><h2>Video ({video ? 1 : 0} of 1)</h2>
      {video && <div className="clipedit" key={video.src}><video src={video.src} poster={video.poster ?? undefined} controls muted playsInline preload="none" />
        <ActionForm action={videoAction}>{hidden}<About {...video} /><div className="actions"><button className="btn" name="do" value="save">Save</button><button className="textbtn" name="do" value="delete" data-ask="Press again to delete">Delete video</button></div></ActionForm></div>}
      <Upload service={s.id} kind="video" open={video ? 'Replace video' : 'Add new video'} label={video ? 'Upload and replace' : 'Upload video'} /></section>
  </>;
}
