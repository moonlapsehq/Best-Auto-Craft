'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { GROUPS, SERVICES, serviceById, type GroupId, type ServiceId } from '@/content/services.ts';
import { pick, t } from '@/content/text.ts';
import type { Lang } from '@/content/types.ts';
import { href } from '@/lib/site.ts';
import type { Photo } from '@/lib/store.ts';
import { Credit } from './Credit.tsx';
import { Cover, bookHref } from './pieces.tsx';
import { calm, setRide, useRide } from './ride.ts';
import { Vehicle } from './Vehicle.tsx';

/** "Where is the problem?": picking a part lights it up, and parts behind the bodywork switch the van to x-ray. */
export function Finder({ lang, content }: { lang: Lang; content: Record<string, { lead: string; time: string; cover: Photo | null }> }) {
  const kind = useRide(), [now, setNow] = useState<ServiceId>('gearbox'), [hover, setHover] = useState<ServiceId | null>(null);
  const [scan, setScan] = useState(false), [warm, setWarm] = useState(false), [leaving, setLeaving] = useState(false);
  const viewer = useRef<HTMLDivElement>(null), name = (id: ServiceId) => pick(lang, serviceById(id)!.name);

  // Arrive on the real van, then scan once when it comes into view.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setScan(true); } }, { threshold: calm() ? 0 : .6 });
    io.observe(viewer.current!);
    // Have the other vehicle's pictures ready before it is asked for.
    const ready = () => setWarm(true), back = () => setLeaving(false);
    if (document.readyState === 'complete') setTimeout(ready); else window.addEventListener('load', ready);
    window.addEventListener('pageshow', back);
    return () => { io.disconnect(); window.removeEventListener('load', ready); window.removeEventListener('pageshow', back); };
  }, []);

  const choose = (id: ServiceId) => { setNow(id); setScan(true); };
  const groups = Object.keys(GROUPS) as GroupId[], group = serviceById(now)!.group;
  // On the way to a service page, take the van along if it is on screen.
  const leave = (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const box = viewer.current!.getBoundingClientRect();
    if (box.bottom < 80 || box.top > innerHeight) return;
    setLeaving(true);
    try { sessionStorage.setItem('bac-van', now); } catch {}
  };

  return (
    <section className="finder" data-now={now}><div className="wrap">
      <header><h2>{t(lang, 'finderH')}</h2><div className="rides" role="group" aria-label={t(lang, 'vehicle')}>
        {(['hiace', 'car'] as const).map(k => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setRide(k)}>{t(lang, k)}</button>)}
      </div></header>
      <div className="viewer" ref={viewer}><Vehicle kind={kind} on={[now]} scan={scan} leaving={leaving} warm={warm} zoom onSpot={choose} onHover={setHover} />
        <p className="sub" aria-hidden="true">{name(hover ?? now)}</p></div>
      <div className="readout" aria-live="polite">
        {SERVICES.map(s => <div key={s.id} className={s.id === now ? undefined : 'off'}>
          <Cover photo={content[s.id].cover} />
          <div><h3>{pick(lang, s.name)}</h3><p>{content[s.id].lead}</p><p className="takes">{t(lang, 'takes')} <b>{content[s.id].time}</b></p>
            <div className="actions"><a className="btn" href={href(lang, `/services/${s.id}`)} onClick={leave}>{t(lang, 'seeJob')}</a><a className="btn ghost" href={bookHref(lang, s)}>{t(lang, 'book')}</a></div></div>
        </div>)}
      </div>
      {/* Phones show one group of buttons at a time. */}
      <div className="picktabs" role="group" aria-label={t(lang, 'navServices')}>{groups.map(g => <button key={g} type="button" aria-pressed={g === group} onClick={() => { if (g !== group) choose(SERVICES.find(s => s.group === g)!.id); }}>{pick(lang, GROUPS[g])}</button>)}</div>
      <div className="picker">{groups.map(g => <div key={g} className={g === group ? undefined : 'rest'} role="group" aria-labelledby={`g-${g}`}><h3 id={`g-${g}`}>{pick(lang, GROUPS[g])}</h3><div>
        {SERVICES.filter(s => s.group === g).map(s => <button key={s.id} type="button" aria-pressed={s.id === now} onClick={() => choose(s.id)}>{pick(lang, s.name)}</button>)}
      </div></div>)}</div>
      <Credit lang={lang} />
    </div></section>
  );
}
