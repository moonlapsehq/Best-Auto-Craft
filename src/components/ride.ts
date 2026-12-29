'use client';
import { useSyncExternalStore } from 'react';

export type RideKind = 'hiace' | 'car';

// The van or the car: the last one picked is remembered while the visitor moves around the site.
const read = (): RideKind => { try { return sessionStorage.getItem('bac-ride') === 'car' ? 'car' : 'hiace'; } catch { return 'hiace'; } };
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

export function setRide(kind: RideKind) {
  try { sessionStorage.setItem('bac-ride', kind); } catch {}
  listeners.forEach(f => f());
}
export const useRide = () => useSyncExternalStore<RideKind>(subscribe, read, () => 'hiace');
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
