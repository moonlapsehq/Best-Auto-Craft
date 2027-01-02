'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { State } from '@/app/admin/actions.ts';

type Action = (state: State, data: FormData) => Promise<State>;

/** A form for a server action. It keeps what was typed when something is wrong, and shows the message. */
export function ActionForm({ action, children, className, reset }: { action: Action; children: ReactNode; className?: string; reset?: boolean }) {
  const [state, run, busy] = useActionState(action, {}), form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (reset && state.ok) form.current?.reset(); }, [reset, state]);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (button?.dataset.ask && button.dataset.sure !== 'yes') { // a second press confirms
      button.dataset.sure = 'yes'; const text = button.textContent; button.textContent = button.dataset.ask;
      setTimeout(() => { button.dataset.sure = ''; button.textContent = text; }, 4000);
      return;
    }
    const data = new FormData(e.currentTarget, button);
    startTransition(() => run(data));
  };
  return <form ref={form} className={className} onSubmit={submit}><fieldset disabled={busy}>{children}</fieldset>
    {state.error && <p className="err" role="alert">{state.error}</p>}{state.ok && !busy && <p className="ok" role="status">{state.ok}</p>}</form>;
}

/** The dashboard's menu, with the page you are on marked. `fresh` is the number of new bookings. */
export function Tabs({ fresh }: { fresh: number }) {
  const path = usePathname(), at = (on: boolean) => on ? 'page' : undefined;
  return <nav aria-label="Dashboard"><Link href="/admin" aria-current={at(path === '/admin')}>Vehicles</Link>
    <Link href="/admin/bookings" aria-current={at(path === '/admin/bookings')}>Bookings{fresh > 0 && <b>{fresh}<span hidden> new</span></b>}</Link>
    <Link href="/admin/services" aria-current={at(path.startsWith('/admin/services'))}>Services</Link><a href="/">Website</a></nav>;
}

/** Looks for new bookings while the dashboard is open. */
export function Refresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) router.refresh(); }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}

// Reads a video's size and takes a still from it, so the site has a picture to show before it plays.
async function inspect(file: File): Promise<{ width: number; height: number; poster: Blob | null } | null> {
  const v = document.createElement('video'), url = URL.createObjectURL(file);
  const wait = (event: string) => new Promise<void>((ok, fail) => {
    const timer = setTimeout(() => fail(new Error('slow')), 15_000);
    v.addEventListener(event, () => { clearTimeout(timer); ok(); }, { once: true });
    v.addEventListener('error', () => { clearTimeout(timer); fail(new Error('unreadable')); }, { once: true });
  });
  try {
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    let next = wait('loadeddata'); v.src = url; await next;
    if (!v.videoWidth) return null;
    next = wait('seeked'); v.currentTime = Math.min(1, v.duration / 2); await next;
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    const poster = await new Promise<Blob | null>(done => c.toBlob(done, 'image/jpeg', .85));
    return { width: v.videoWidth, height: v.videoHeight, poster };
  } catch { return null; } finally { v.removeAttribute('src'); URL.revokeObjectURL(url); }
}

async function send(data: FormData) {
  const res = await fetch('/admin/upload', { method: 'POST', body: data });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? 'The upload failed. Please try again.');
}

/** Swaps one photo's picture as soon as a file is chosen. */
export function ChangePicture({ service, photo }: { service: string; photo: number }) {
  const router = useRouter(), input = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function change(file?: File) {
    if (!file) return;
    setError(''); setBusy(true);
    try {
      const data = new FormData();
      data.set('service', service); data.set('kind', 'photo'); data.set('replace', String(photo)); data.set('file', file);
      await send(data); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : 'The upload failed.'); }
    input.current!.value = ''; setBusy(false);
  }
  return <div className="swap"><input ref={input} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} aria-label="New picture" onChange={e => change(e.target.files?.[0])} />
    <button className="btn ghost" type="button" disabled={busy} onClick={() => input.current!.click()}>{busy ? 'Uploading…' : 'Change picture'}</button>{error && <p className="err" role="alert">{error}</p>}</div>;
}

/** A button that opens the form for a new photo or video. The form closes again once the upload is done. */
export function Upload({ service, kind, open: openLabel, label }: { service: string; kind: 'photo' | 'video'; open: string; label: string }) {
  const router = useRouter(), [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form), file = data.get('file') as File;
    setError(''); setBusy(true);
    try {
      data.set('service', service); data.set('kind', kind);
      if (kind === 'video') {
        if (file.size > 50 * 1024 * 1024) throw new Error('The video is larger than 50 MB. Please make it shorter or smaller.');
        const info = await inspect(file);
        if (!info) throw new Error('This video does not play in a browser. Please save it as an MP4 (H.264) and try again.');
        data.set('width', String(info.width)); data.set('height', String(info.height));
        if (info.poster) data.set('poster', info.poster, 'poster.jpg');
      }
      await send(data);
      setOpen(false); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : 'The upload failed.'); }
    setBusy(false);
  }
  if (!open) return <div className="actions"><button className="btn" type="button" onClick={() => setOpen(true)}>{openLabel}</button></div>;
  return <form className="addnew" onSubmit={submit}><fieldset disabled={busy}><div className="fields">
    <label className="full">File<input type="file" name="file" required autoFocus accept={kind === 'photo' ? 'image/jpeg,image/png,image/webp' : 'video/mp4'} /></label>
    <label>Caption in English<input name="caption_en" maxLength={200} /></label><label>Caption in Nepali<input name="caption_ne" lang="ne" maxLength={200} /></label>
    <label>What it shows, for Google and screen readers<input name="alt" maxLength={200} /></label>
  </div>{kind === 'video' && <p style={{ marginTop: 14 }}>The video is made smaller and its sound is removed automatically. This can take a minute.</p>}<div className="actions"><button className="btn">{busy ? 'Uploading…' : label}</button><button className="btn ghost" type="button" onClick={() => { setError(''); setOpen(false); }}>Cancel</button></div></fieldset>{error && <p className="err" role="alert">{error}</p>}</form>;
}

const PLACES = ['First video', 'Second video', 'Third video', 'Fourth video'];

/** Three lists for the home page's videos, each with a picture of the video chosen in it. */
export function HomeVideos({ videos, chosen }: { videos: { id: string; name: string; poster: string | null }[]; chosen: string[] }) {
  const [now, setNow] = useState(chosen);
  return <div className="homevids">{PLACES.map((place, i) => { const poster = videos.find(v => v.id === now[i])?.poster; return <label key={place}>{place}
    <select name="video" value={now[i]} onChange={e => setNow(now.map((id, n) => n === i ? e.target.value : id))}><option value="">No video</option>{videos.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}</select>
    {poster ? <Image src={poster} alt="" width={180} height={320} /> : <span className="noposter" />}</label>; })}</div>;
}
