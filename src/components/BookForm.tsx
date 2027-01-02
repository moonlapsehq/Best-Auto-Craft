'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { book, type BookResult } from '@/app/[lang]/book/actions.ts';
import { t, pick, type TextKey } from '@/content/text.ts';
import type { Lang, Ride } from '@/content/types.ts';
import { readBooking, type BookingField } from '@/lib/booking.ts';
import { SLOTS, dayParts, dayText, timeText } from '@/lib/dates.ts';
import { PARTS, drawn, partsText } from '@/lib/parts.ts';
import { TEL, href } from '@/lib/site.ts';
import { Credit } from './Credit.tsx';
import { setRide, useRide } from './ride.ts';
import { Vehicle } from './Vehicle.tsx';

const ERRORS: Record<BookingField, TextKey> = { plate: 'ePlate', slot: 'eTime', name: 'eName', phone: 'ePhone' };
type Done = Extract<BookResult, { ok: true }>;

export function BookForm({ lang, days, full: firstFull, start, parts: firstParts }: { lang: Lang; days: string[]; full: string[]; start?: Ride; parts: string[] }) {
  const ride = useRide(), [picked, setPicked] = useState<Ride | undefined>(start), type = picked ?? ride;
  const [parts, setParts] = useState(firstParts), [day, setDay] = useState(days[0]), [slot, setSlot] = useState('');
  const [text, setText] = useState({ plate: '', phone: '', name: '' });
  const [bad, setBad] = useState<BookingField[]>([]), [full, setFull] = useState(firstFull);
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState<TextKey | null>(null), [done, setDone] = useState<Done | null>(null);
  const form = useRef<HTMLFormElement>(null), doneBox = useRef<HTMLDivElement>(null);
  const isFull = (s: string, d = day) => full.includes(`${d} ${s}`);

  useEffect(() => { if (done) doneBox.current?.focus(); }, [done]);

  const pickType = (k: Ride) => { setPicked(k); if (k !== 'ev') setRide(k); setParts(p => p.filter(x => PARTS[x].on.includes(k))); };
  const toggle = (p: string) => setParts(all => all.includes(p) ? all.filter(x => x !== p) : [...all, p]);
  const clear = (f: BookingField) => setBad(b => b.filter(x => x !== f));
  const show = (list: BookingField[]) => {
    setBad(list);
    const first = (['slot', 'plate', 'phone', 'name'] as const).find(f => list.includes(f));
    form.current?.querySelector<HTMLElement>(first === 'slot' ? '#slot input:not(:disabled)' : `#${first}`)?.focus();
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const all = { ...text, type, parts, day, slot }, check = readBooking(all, days);
    setProblem(null);
    if (check.bad.length) return show(check.bad);
    setBusy(true);
    try {
      const r = await book(all);
      if (r.ok) { setBad([]); setDone(r); }
      else {
        if (r.full) { setFull(r.full); setSlot(''); }
        if (r.busy) setProblem('busy');
        show(r.bad);
      }
    } catch { setProblem('failed'); }
    setBusy(false);
  }
  function again() {
    setDone(null); setParts([]); setSlot(''); setText({ plate: '', phone: '', name: '' });
  }

  const err = (f: BookingField) => <p className="err" id={`e-${f}`}>{bad.includes(f) && t(lang, ERRORS[f])}</p>;
  const field = (f: 'plate' | 'phone' | 'name', attrs: object, cls?: string) => (
    <div className={cls}><label htmlFor={f}>{t(lang, f)}</label><input id={f} value={text[f]} onChange={e => { setText({ ...text, [f]: e.target.value }); clear(f); }} aria-invalid={bad.includes(f)} aria-describedby={`e-${f}`} {...attrs} />{err(f)}</div>
  );
  const on = drawn(parts);

  return (
    <section className="book" id="book">
      <div className="bookside"><div><h1>{t(lang, 'bookH')}</h1><p>{t(lang, 'bookP')}</p><a className="textlink" href={TEL}>{t(lang, 'callNow')}</a>
        <div className={`show${on.includes('paint') ? ' painted' : ''}${on.includes('ev') ? ' electric' : ''}`} id="bookvan" data-type={type} inert={!!done}>
          {/* The dots tick the same boxes. Electric parts share one dot, so it starts with the battery. */}
          <Vehicle kind={type === 'ev' ? ride : type} on={on} onSpot={id => { const p = id === 'ev' ? 'battery' : id; if (PARTS[p]?.on.includes(type)) toggle(p); }} />
          <p className="sub" id="chosen" aria-live="polite">{partsText(parts, lang)}</p><Credit lang={lang} /></div></div></div>
      <div className="bookform">
        <form id="form" ref={form} noValidate onSubmit={submit} hidden={!!done}>
          <fieldset><legend>{t(lang, 'vehicle')}</legend><div className="chips">{(['hiace', 'car', 'ev'] as const).map(k => <label key={k}><input type="radio" name="type" checked={type === k} onChange={() => pickType(k)} /><span>{t(lang, k)}</span></label>)}</div></fieldset>
          <fieldset><legend>{t(lang, 'work')}</legend><p className="hint">{t(lang, 'workHint')}</p><div className="chips" id="parts">{Object.entries(PARTS).filter(([, p]) => p.on.includes(type)).map(([k, p]) => <label key={k}><input type="checkbox" checked={parts.includes(k)} onChange={() => toggle(k)} /><span>{pick(lang, p.name)}</span></label>)}</div></fieldset>
          <fieldset><legend>{t(lang, 'day')}</legend><div className="chips days" id="day">{days.map(d => { const p = dayParts(d, lang); return <label key={d}><input type="radio" name="day" checked={d === day} onChange={() => { setDay(d); if (isFull(slot, d)) setSlot(''); }} /><span><b>{p.week}</b> {p.date}</span></label>; })}</div></fieldset>
          <fieldset role="radiogroup" id="slotset" aria-describedby="e-slot" aria-invalid={bad.includes('slot')}><legend>{t(lang, 'time')}</legend><div className="chips slots" id="slot">{SLOTS.map(s => <label key={s}><input type="radio" name="slot" checked={s === slot} disabled={isFull(s)} onChange={() => { setSlot(s); clear('slot'); }} /><span>{timeText(s, lang)}{isFull(s) && ` (${t(lang, 'full')})`}</span></label>)}</div>{err('slot')}</fieldset>
          <div className="pair">
            {field('plate', { maxLength: 30, autoComplete: 'off' })}
            {field('phone', { type: 'tel', inputMode: 'tel', maxLength: 18, autoComplete: 'tel' })}
            {field('name', { maxLength: 60, autoComplete: 'name' }, 'full')}
          </div>
          <button className="btn" disabled={busy}>{t(lang, 'submit')}</button>
          <p className="err" role="alert">{problem && t(lang, problem)}</p>
          <p className="hint">{t(lang, 'formNote')} <a href={href(lang, '/privacy')}>{t(lang, 'privacy')}</a></p>
        </form>
        {done && <div id="done" ref={doneBox} tabIndex={-1}><h2>{t(lang, 'booked')}</h2><p className="jobid"><span className="tag">{done.plate}</span></p><p>{dayText(done.day, lang)}, {timeText(done.slot, lang)}</p><p>{t(lang, 'keep')}</p>
          <div className="actions">{done.whatsapp && <a className="btn" href={done.whatsapp} target="_blank" rel="noopener">{t(lang, 'sendWa')}</a>}<a className={`btn${done.whatsapp ? ' ghost' : ''}`} href={`${href(lang, '/track')}?plate=${encodeURIComponent(done.plate)}`}>{t(lang, 'trackThis')}</a><button className="btn ghost" type="button" onClick={again}>{t(lang, 'another')}</button></div></div>}
        <ol className="how">{([['how1', 'how1p'], ['how2', 'how2p'], ['how3', 'how3p']] as const).map(([h, p]) => <li key={h}><h2>{t(lang, h)}</h2><p>{t(lang, p)}</p></li>)}</ol>
      </div>
    </section>
  );
}
