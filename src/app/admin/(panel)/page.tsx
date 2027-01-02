import { ActionForm } from '@/components/admin.tsx';
import { VehicleFields } from '@/components/adminFields.tsx';
import { STAGES, TEXT } from '@/content/text.ts';
import { requireAdmin } from '@/lib/auth.ts';
import { dayText, timeText } from '@/lib/dates.ts';
import { partsText } from '@/lib/parts.ts';
import { LAST_STAGE, listVehicles, type Vehicle } from '@/lib/store.ts';
import { addVehicle, deleteVehicle, editVehicle, moveVehicle } from '../actions.ts';

const More = ({ v }: { v?: Vehicle }) => <>
  <label>Status<select name="stage" defaultValue={v?.stage ?? 1}>{STAGES.map((s, i) => <option key={i} value={i}>{s[0]}</option>)}</select></label>
  <label>Note (only staff see this)<input name="note" defaultValue={v?.note} maxLength={500} /></label>
</>;

export default async function Vehicles() {
  await requireAdmin();
  const all = await listVehicles();
  return <>
    <div className="boardhead"><div><h1>Vehicles</h1><p>Move each vehicle to its next step. Customers see the change when they enter their number plate on the tracking page.</p></div><p className="count"><b>{all.filter(v => v.stage > 0).length}</b> in the workshop</p></div>
    <details className="panel"><summary>Add a vehicle</summary><ActionForm action={addVehicle} reset><div className="fields" style={{ marginTop: 16 }}><VehicleFields /><More /></div><div className="actions"><button className="btn">Add vehicle</button></div></ActionForm></details>
    <nav className="jump" aria-label="Steps">{STAGES.map((s, i) => <a key={i} href={`#step-${i}`}>{s[0]} <b>{all.filter(v => v.stage === i).length}</b></a>)}</nav>
    <div className="cols">{STAGES.map((s, i) => { const here = all.filter(v => v.stage === i); return <section key={i} id={`step-${i}`}><h2>{s[0]} <small>{here.length}</small></h2>
      {here.map(v => <article key={v.id}><span className="tag">{v.plate}</span><h3>{partsText(v.parts, 'en')}</h3>
        <p>{TEXT[v.type][0]}{v.name && <><br />{v.name}</>}{v.phone && <>, <a href={`tel:+977${v.phone}`}>{v.phone}</a></>}{i === 0 && v.day && <><br />Arriving {dayText(v.day.slice(0, 10), 'en')}, {timeText(v.day.slice(11), 'en')}</>}{v.note && <><br />Note: {v.note}</>}</p>
        <ActionForm action={moveVehicle}><input type="hidden" name="id" value={v.id} /><div className="move">
          {i < LAST_STAGE ? <button className="btn" name="to" value={i + 1}>Move to: {STAGES[i + 1][0]}</button> : <button className="btn dark" name="to" value="collected">Vehicle collected</button>}
          {i > 0 && <button className="textbtn" name="to" value={i - 1}>Move back</button>}</div></ActionForm>
        <details><summary>Edit</summary>
          <ActionForm key={v.updated} action={editVehicle}><input type="hidden" name="id" value={v.id} /><div className="fields"><VehicleFields v={v} /><More v={v} /></div><button className="btn">Save</button></ActionForm>
          <ActionForm action={deleteVehicle}><input type="hidden" name="id" value={v.id} /><button className="textbtn" data-ask="Press again to delete">Delete vehicle</button></ActionForm></details>
      </article>)}
      {!here.length && <p className="none">No vehicles here</p>}</section>; })}</div>
  </>;
}
