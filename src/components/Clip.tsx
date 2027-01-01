'use client';
import { useEffect, useRef, useState } from 'react';
import type { Video } from '@/lib/store.ts';
import { calm } from './ride.ts';

/** A silent clip. With `auto` it plays while it is on screen; otherwise it waits for its play button. */
export function Clip({ video, auto, playLabel }: { video: Omit<Video, 'caption' | 'added'>; auto?: boolean; playLabel: string }) {
  const ref = useRef<HTMLVideoElement>(null), [asked, setAsked] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!auto || !v || calm()) return;
    let ours = false, stopped = false; // a clip the visitor paused stays paused
    const onPause = () => { if (!ours) stopped = true; ours = false; };
    v.addEventListener('pause', onPause);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped) v.play().catch(() => {});
      else if (!e.isIntersecting && !v.paused) { ours = true; v.pause(); }
    }, { threshold: .3 });
    io.observe(v);
    return () => { io.disconnect(); v.removeEventListener('pause', onPause); };
  }, [auto]);

  const player = <video ref={ref} src={video.src} poster={video.poster ?? undefined} width={video.width} height={video.height} className={video.height / video.width < 1.5 ? 'short' : undefined}
    controls={auto || asked} muted loop playsInline preload="none" aria-label={video.alt} />;
  if (auto) return player;
  return <div className="clip">{player}<button className="play" type="button" hidden={asked} onClick={() => { setAsked(true); ref.current?.focus(); ref.current?.play().catch(() => {}); }}>{playLabel}</button></div>;
}
