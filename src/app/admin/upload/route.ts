import sharp from 'sharp';
import { serviceById } from '@/content/services.ts';
import type { Pair } from '@/content/types.ts';
import { isAdmin } from '@/lib/auth.ts';
import * as store from '@/lib/store.ts';
import { prepare } from '@/lib/video.ts';

const MB = 1024 * 1024, MAX = { photo: 15 * MB, video: 50 * MB };
const no = (error: string, status = 400) => Response.json({ error }, { status });

const toWebp = (data: Buffer, size: number) =>
  // Turns the photo upright, shrinks it, and drops hidden data such as where it was taken.
  sharp(data, { limitInputPixels: 60_000_000 }).rotate().resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });

/** One photo or video for a service, or with `replace` a new picture for a photo it already has. The sign-in is checked before the file is read. */
export async function POST(req: Request) {
  if (!await isAdmin()) return no('Please sign in again.', 401);
  const length = Number(req.headers.get('content-length'));
  if (!length) return no('No file was sent.', 411);
  if (length > MAX.video + 5 * MB) return no('The video is larger than 50 MB.', 413);

  const fd = await req.formData(), file = fd.get('file'), poster = fd.get('poster');
  const str = (k: string) => String(fd.get(k) ?? '').trim().slice(0, 200);
  const s = serviceById(str('service')), kind = fd.get('kind') === 'video' ? 'video' : 'photo';
  if (!s || !(file instanceof File) || !file.size) return no('Please choose a file.');
  if (file.size > MAX[kind]) return no(`The file is larger than ${MAX[kind] / MB} MB.`, 413);

  const caption: Pair = [str('caption_en'), str('caption_ne')], alt = str('alt') || caption[0] || `${s.name[0]} at Best Auto Craft, Pokhara`;
  const data = Buffer.from(await file.arrayBuffer()), saved: string[] = [];
  const save = async (d: Buffer, ext: 'webp' | 'mp4') => { const src = await store.saveFile(d, ext); saved.push(src); return src; };
  try {
    if (kind === 'photo') {
      const img = await toWebp(data, 1600).catch(() => null);
      if (!img) return no('This picture could not be read. Please use a JPG, PNG or WebP file.');
      const replace = Number(fd.get('replace'));
      if (Number.isInteger(replace) && replace > 0) {
        await store.replacePhoto(s.id, replace, { src: await save(img.data, 'webp'), width: img.info.width, height: img.info.height });
        return Response.json({ ok: true });
      }
      // y: the height, in percent, that stays in view when the photo is cropped.
      const y = Math.min(100, Math.max(0, Math.round(Number(fd.get('y') ?? 50)) || 0));
      await store.addPhoto(s.id, { src: await save(img.data, 'webp'), width: img.info.width, height: img.info.height, alt, caption, y });
    } else {
      if (data.toString('latin1', 4, 8) !== 'ftyp') return no('Please use an MP4 video.');
      const width = Math.trunc(Number(fd.get('width'))), height = Math.trunc(Number(fd.get('height')));
      if (!(width > 0 && height > 0 && width < 10_000 && height < 10_000)) return no('This video could not be read.');
      const ready = await prepare(data).catch(e => { console.error('The video could not be prepared:', e instanceof Error ? e.message : e); return null; });
      if (!ready) return no('This video could not be read. Please save it as an MP4 (H.264) and try again.');
      const still = poster instanceof File && poster.size && poster.size < MAX.photo ? await toWebp(Buffer.from(await poster.arrayBuffer()), 1280).catch(() => null) : null;
      await store.setVideo(s.id, { src: await save(ready, 'mp4'), poster: still && await save(still.data, 'webp'), width, height, alt, caption });
    }
  } catch (e) {
    await Promise.all(saved.map(store.removeFile));
    if (e instanceof store.StoreError) return no(e.message);
    throw e;
  }
  return Response.json({ ok: true });
}
