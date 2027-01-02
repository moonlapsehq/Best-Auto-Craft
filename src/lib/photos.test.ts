import test from 'node:test';
import assert from 'node:assert/strict';
import { arrange } from './photos.ts';
import type { Photo, Video } from './store.ts';

const photo = (id: number, cover = false) => ({ id, cover }) as Photo, video = {} as Video;
const ids = (p: (Photo | null)[]) => p.map(x => x?.id);

test('a service page shows every photo, the cover first', () => {
  const { lead, row } = arrange({ cover: photo(1, true), gallery: [photo(2), photo(3)], video });
  assert.equal(lead, null); // the video has the top place
  assert.deepEqual(ids(row), [1, 2, 3]);
});

test('without a video the cover takes the top place, and no photo is shown twice or left out', () => {
  const { lead, row } = arrange({ cover: photo(1, true), gallery: [photo(2), photo(3)], video: null });
  assert.deepEqual([lead?.id, ...ids(row)], [1, 2, 3]);
});

test('a service without photos has nothing to show', () => {
  assert.deepEqual(arrange({ cover: null, gallery: [], video: null }), { lead: null, row: [] });
});
