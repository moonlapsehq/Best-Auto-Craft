'use client';
import { useEffect, useState, type CSSProperties } from 'react';
import type { Ride } from '@/content/types.ts';
import { drawn } from '@/lib/parts.ts';
import { useRide } from './ride.ts';
import { Vehicle } from './Vehicle.tsx';

/** The vehicle drives from the start to the step it has reached. */
export function Road({ type, parts, stage }: { type?: Ride; parts: string[]; stage: number }) {
  const ride = useRide(), [at, setAt] = useState(0);
  useEffect(() => { const f = requestAnimationFrame(() => setAt(stage)); return () => cancelAnimationFrame(f); }, [stage]);
  const open = stage === 1 || stage === 2, on = open ? drawn(parts) : []; // the work is going on inside, so show what is being worked on
  return (
    <div className="road" id="road" style={{ '--at': at } as CSSProperties}><div className={`show${on.includes('paint') ? ' painted' : ''}${on.includes('ev') ? ' electric' : ''}`}>
      <Vehicle kind={type ? (type === 'car' ? 'car' : 'hiace') : ride} on={on} xray={open} /></div></div>
  );
}
