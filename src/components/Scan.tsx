'use client';
import { useEffect, useState } from 'react';
import type { ServiceId } from '@/content/services.ts';
import type { Lang } from '@/content/types.ts';
import { Credit } from './Credit.tsx';
import { calm, useRide } from './ride.ts';
import { Vehicle } from './Vehicle.tsx';

/** Page tops: the real van arrives first, then one scan shows the part. */
export function Scan({ part, lang }: { part?: ServiceId; lang: Lang }) {
  const kind = useRide(), [scan, setScan] = useState(false), [still, setStill] = useState(false);
  useEffect(() => {
    // If the van came along from the home page it is already lit, so it is not scanned again.
    let came: string | null = null;
    try { came = sessionStorage.getItem('bac-van'); } catch {}
    const along = !!came && came === part;
    const timer = setTimeout(() => {
      try { sessionStorage.removeItem('bac-van'); } catch {}
      setStill(along); setScan(true);
    }, along || calm() ? 0 : 600);
    return () => clearTimeout(timer);
  }, [part]);
  return <div className="show scan" data-now={part}><Vehicle kind={kind} on={part ? [part] : []} xray={part ? undefined : true} scan={scan} still={still} zoom /><Credit lang={lang} /></div>;
}
