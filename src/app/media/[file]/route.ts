import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { uploadPath } from '@/lib/store.ts';

const TYPES: Record<string, string> = { webp: 'image/webp', mp4: 'video/mp4' };

/** Photos and videos uploaded in the dashboard. Safari only plays video from servers that answer range requests. */
export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params, ext = /^[0-9a-f-]{36}\.(webp|mp4)$/.exec(file)?.[1];
  const path = uploadPath(file), size = ext ? await stat(path).then(s => s.size, () => 0) : 0;
  if (!ext || !size) return new Response('Not found', { status: 404 });

  // Names are never reused, so a file can be kept for good.
  const headers: Record<string, string> = { 'content-type': TYPES[ext], 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
  let start = 0, end = size - 1, status = 200;
  if (m && (m[1] || m[2])) {
    if (m[1]) { start = +m[1]; if (m[2]) end = Math.min(+m[2], end); } else start = Math.max(0, size - +m[2]);
    if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    status = 206; headers['content-range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['content-length'] = String(end - start + 1);
  return new Response(Readable.toWeb(createReadStream(path, { start, end })) as ReadableStream, { status, headers });
}
