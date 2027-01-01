import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { prepare } from './video.ts';

const dir = mkdtempSync(path.join(os.tmpdir(), 'bac-video-test-')), at = (f: string) => path.join(dir, f);
test.after(() => rmSync(dir, { recursive: true, force: true }));
const ff = (...args: string[]) => { const r = spawnSync(ffmpeg!, ['-hide_banner', '-nostdin', '-y', ...args], { encoding: 'utf8' }); return r.stdout + r.stderr; };
const make = async (f: string) => { const out = await prepare(readFileSync(at(f))); writeFileSync(at('out.mp4'), out); return out; };
const light = (f: string) => Number(/YAVG=([\d.]+)/.exec(ff('-i', at(f), '-vf', 'signalstats,metadata=print:file=-', '-f', 'null', '-'))?.[1]);

test('a phone video loses its sound, location and extra size, and stays upright', async () => {
  ff('-f', 'lavfi', '-i', 'testsrc2=size=1920x1080:rate=60:duration=1', '-f', 'lavfi', '-i', 'sine=duration=1', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', '-pix_fmt', 'yuv420p', '-c:a', 'aac', at('plain.mp4'));
  ff('-display_rotation', '90', '-i', at('plain.mp4'), '-c', 'copy', '-metadata', 'location=+28.2095+083.9892/', at('phone.mp4'));
  const before = ff('-i', at('phone.mp4'));
  assert.match(before, /Audio: aac/); assert.match(before, /28\.2095/); assert.match(before, /rotation of/);

  const out = await make('phone.mp4'), after = ff('-i', at('out.mp4'));
  assert.doesNotMatch(after, /Audio:|28\.2095|rotation of/);
  assert.match(after, /Video: h264.*yuv420p.*720x1280.* 30 fps/); // filmed upright, so it is taller than wide
  assert.ok(out.length < readFileSync(at('phone.mp4')).length / 2);
  assert.ok(Math.abs(light('phone.mp4') - light('out.mp4')) < 2);
});

test('a video that is already small is not made bigger', async () => {
  ff('-f', 'lavfi', '-i', 'testsrc2=size=320x180:rate=10:duration=1', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '40', '-pix_fmt', 'yuv420p', at('small.mp4'));
  const out = await make('small.mp4');
  assert.ok(out.length <= readFileSync(at('small.mp4')).length + 200);
  assert.match(ff('-i', at('out.mp4')), /320x180/);
});

test('HDR phone videos do not turn dull', async () => {
  // Normal white and mid grey in HLG, as in ITU-R BT.2408. On an ordinary screen they are about 235 and 106.
  for (const [code, low, high] of [[721, 220, 236], [397, 98, 116]]) {
    ff('-f', 'lavfi', '-i', 'color=c=gray:s=128x128:d=0.3:r=10,format=yuv420p10le', '-vf', `geq=lum=${code}:cb=512:cr=512,setparams=color_primaries=bt2020:color_trc=arib-std-b67:colorspace=bt2020nc:range=tv`,
      '-c:v', 'libx265', '-crf', '10', '-x265-params', 'log-level=none', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-colorspace', 'bt2020nc', '-color_range', 'tv', at('hdr.mp4'));
    assert.match(ff('-i', at('hdr.mp4')), /arib-std-b67/);
    await make('hdr.mp4');
    const y = light('out.mp4');
    assert.ok(y >= low && y <= high, `${code} became ${y}`);
    assert.match(ff('-i', at('out.mp4')), /h264.*yuv420p\(.*bt709/);
  }
});

test('a file that is not a video is refused', async () => {
  await assert.rejects(() => prepare(Buffer.from('0000ftypnot really a video')));
});
