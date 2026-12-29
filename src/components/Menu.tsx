'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** The header, with the phone and tablet menu. */
export function Header({ menuLabel, children }: { menuLabel: string; children: ReactNode }) {
  const [open, setOpen] = useState(false), btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => {
      const at = e.target as Element;
      if (!at.closest('.menubtn') && (!at.closest('#menu') || at.closest('#menu a'))) setOpen(false);
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('click', click); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('click', click); document.removeEventListener('keydown', key); };
  }, [open]);
  return <header className={`head${open ? ' open' : ''}`}>{children}<button ref={btn} className="menubtn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><i /><span>{menuLabel}</span></button></header>;
}
