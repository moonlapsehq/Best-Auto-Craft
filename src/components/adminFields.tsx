import type { Ride } from '@/content/types.ts';
import { PARTS } from '@/lib/parts.ts';
import { TEXT } from '@/content/text.ts';

interface Values { plate: string; type: Ride; parts: string[]; name: string; phone: string }

/** The fields a vehicle and a booking share. */
export const VehicleFields = ({ v, strict }: { v?: Values; strict?: boolean }) => <>
  <label>Number plate<input name="plate" defaultValue={v?.plate} required maxLength={30} autoComplete="off" /></label>
  <label>Vehicle<select name="type" defaultValue={v?.type ?? 'hiace'}>{(['hiace', 'car', 'ev'] as const).map(k => <option key={k} value={k}>{TEXT[k][0]}</option>)}</select></label>
  <label>Customer name<input name="name" defaultValue={v?.name} maxLength={60} required={strict} autoComplete="off" /></label>
  <label>Mobile number<input name="phone" defaultValue={v?.phone} maxLength={18} required={strict} inputMode="tel" autoComplete="off" /></label>
  <div className="full"><b>Work</b><div className="ticks">{Object.entries(PARTS).map(([k, p]) => <label key={k}><input type="checkbox" name="parts" value={k} defaultChecked={v?.parts.includes(k)} />{p.name[0]}</label>)}</div></div>
</>;
