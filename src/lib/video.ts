import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { constants, setPriority, tmpdir } from 'node:os';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';

// Cloudflare gives up on an upload after 100 seconds without an answer, so compressing has to be over well before that.
const BUDGET = 70_000;

/** Runs FFmpeg and gives back what it printed. It steps aside for the websites on the same server. */
function run(args: string[], timeout: number): Promise<string> {
  if (!ffmpeg) throw new Error('ffmpeg-static has no program for this computer.');
  return new Promise((ok, fail) => {
    const child = execFile(ffmpeg!, ['-hide_banner', '-nostdin', ...args], { timeout, windowsHide: true, maxBuffer: 8 << 20 }, (e, _, text) => e ? fail(e) : ok(text));
    try { if (child.pid) setPriority(child.pid, constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
  });
}

// The long side is at most 1280 pixels, and the short side stays even, as H.264 needs.
const SIZE = "scale='if(gte(iw,ih),min(1280,iw),-2)':'if(gte(iw,ih),-2,min(1280,ih))':flags=lanczos";
// HDR phone videos look dull on ordinary screens unless their colours are converted. These numbers keep white white and mid grey mid grey.
const HDR = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:param=0.9:desat=0,zscale=t=bt709:m=bt709:r=tv';
// The picture only: no sound, and no hidden data such as where it was filmed.
const BARE = ['-map', '0:v:0', '-an', '-map_metadata', '-1', '-map_chapters', '-1', '-movflags', '+faststart'];

let last: Promise<unknown> = Promise.resolve();

/** Makes an uploaded MP4 ready for the site: silent, and smaller without looking worse. Fails if it is not a real video. */
export async function prepare(data: Buffer): Promise<Buffer> {
  const end = Date.now() + BUDGET, dir = await mkdtemp(path.join(tmpdir(), 'bac-video-'));
  const from = path.join(dir, 'in.mp4'), quiet = path.join(dir, 'quiet.mp4'), small = path.join(dir, 'small.mp4');
  try {
    await writeFile(from, data);
    // The file comes from outside, so it may only be read as an MP4, and may not point to other files or addresses.
    const about = await run(['-protocol_whitelist', 'file', '-f', 'mov', '-i', from, ...BARE, '-c', 'copy', quiet], 30_000);
    const hdr = /Video:.*(smpte2084|arib-std-b67)/.test(about);

    // One video at a time. If it cannot be made smaller in time, the silent copy is used as it is.
    const job = last.then(() => run(['-v', 'error', '-i', quiet, ...BARE, '-vf', [SIZE, ...(hdr ? [HDR] : []), 'format=yuv420p'].join(),
      '-fpsmax', '30', '-c:v', 'libx264', '-preset', 'fast', '-crf', '23', '-maxrate', '5M', '-bufsize', '10M', small], Math.max(1, end - Date.now())));
    last = job.catch(() => {});
    const made = await job.then(() => true, e => { console.error('The video was kept at its own size:', e instanceof Error ? e.message.slice(0, 300) : e); return false; });
    const better = made && (hdr || !/Video: h264/.test(about) || (await stat(small)).size < (await stat(quiet)).size);
    return await readFile(better ? small : quiet);
  } finally { await rm(dir, { recursive: true, force: true }); }
}
