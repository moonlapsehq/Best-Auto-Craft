import { ActionForm } from '@/components/admin.tsx';
import { VehicleFields } from '@/components/adminFields.tsx';
import { requireAdmin } from '@/lib/auth.ts';
import { SLOTS, dayText, timeText } from '@/lib/dates.ts';
import { partsText } from '@/lib/parts.ts';
import { listBookings } from '@/lib/store.ts';
import { confirmLink } from '@/lib/whatsapp.ts';
import { deleteBooking, saveBooking } from '../../actions.ts';

const when = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

export default async function Bookings() {
  await requireAdmin();
  const all = await listBookings(), fresh = all.filter(b => b.status === 'new'), past = all.filter(b => b.status !== 'new');
  return <>
    <h1>Bookings</h1><p>Change anything that is wrong, then approve. Approved vehicles go to the board as “Booked” and can be tracked by number plate.</p>
    {fresh.map(b => <section className="panel" key={b.id}>
      <div className="bhead"><span className="tag">{b.plate}</span><b>{dayText(b.day, 'en')}, {timeText(b.slot, 'en')}</b>
        {b.whatsapp && <span className={`badge ${b.whatsapp}`}>WhatsApp {b.whatsapp}</span>}<span>#{b.id}, sent {when.format(new Date(b.created))}</span></div>
      <ActionForm action={saveBooking}><input type="hidden" name="id" value={b.id} /><div className="fields"><VehicleFields v={b} strict />
        <label>Day<input type="date" name="day" defaultValue={b.day} required /></label>
        <label>Time<select name="slot" defaultValue={b.slot}>{SLOTS.map(s => <option key={s} value={s}>{timeText(s, 'en')}</option>)}</select></label></div>
        <div className="actions"><button className="btn" name="do" value="approve">Approve</button><button className="btn ghost" name="do" value="save">Save changes</button><button className="btn ghost" name="do" value="reject" data-ask="Press again to reject">Reject</button><a className="textbtn" href={`tel:+977${b.phone}`}>Call {b.phone}</a></div></ActionForm>
    </section>)}
    {!fresh.length && <p className="panel">No new bookings.</p>}
    {past.length > 0 && <section className="panel"><h2>Handled</h2><table className="past"><thead><tr><th>Booking</th><th>Vehicle</th><th>Work</th><th>Time</th><th>Customer</th><th>Result</th><th /></tr></thead><tbody>
      {past.map(b => <tr key={b.id}><td data-label="Booking">#{b.id}</td><td data-label="Vehicle">{b.plate}</td><td data-label="Work">{partsText(b.parts, 'en')}</td><td data-label="Time">{dayText(b.day, 'en')}, {timeText(b.slot, 'en')}</td><td data-label="Customer">{b.name}<br />{b.phone}</td><td data-label="Result"><span>{b.status === 'approved' ? <>Approved<br /><a href={confirmLink(b)} target="_blank" rel="noopener">Tell the customer on WhatsApp</a></> : 'Rejected'}</span></td>
        <td><ActionForm action={deleteBooking}><input type="hidden" name="id" value={b.id} /><button className="textbtn" data-ask="Press again">Delete</button></ActionForm></td></tr>)}
    </tbody></table></section>}
  </>;
}
