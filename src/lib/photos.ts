import type { Photo, ServiceContent } from './store.ts';

/** Where a service page puts its photos. Every photo is shown once, the cover first; without a video, the first one takes the video's place. */
export function arrange({ cover, gallery, video }: Pick<ServiceContent, 'cover' | 'gallery' | 'video'>): { lead: Photo | null; row: Photo[] } {
  const all = cover ? [cover, ...gallery] : gallery;
  return video ? { lead: null, row: all } : { lead: all[0] ?? null, row: all.slice(1) };
}
