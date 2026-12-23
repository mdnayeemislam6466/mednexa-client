'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Trash2, Video, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { useAuth } from '@/components/Providers';
import { Empty, PageTitle, Skeleton } from '@/components/ui';
import { fmtDate, fmtTime, taka, todayISO } from '@/lib/utils';

export default function Slots() {
  const { user } = useAuth();
  const { data, loading, reload } = useApi('/slots/mine');
  const blank = { date: todayISO(), startTime: '09:00', endTime: '09:30', fee: user.fee || '', mode: 'Online' };
  const [f, setF] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing) await api(`/slots/${editing}`, { method: 'PUT', body: f });
      else await api('/slots', { method: 'POST', body: f });
      toast.success(editing ? 'Slot updated.' : 'Slot created.');
      setEditing(null); setF(blank); reload();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };
  const remove = async (s) => {
    try { await api(`/slots/${s._id}`, { method: 'DELETE' }); toast.success('Slot removed.'); reload(); } catch (err) { toast.error(err.message); }
  };
  const edit = (s) => { setEditing(s._id); setF({ date: s.date, startTime: s.startTime, endTime: s.endTime, fee: s.fee, mode: s.mode }); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const today = todayISO();
  const upcoming = (data || []).filter((s) => s.date >= today).sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));

  return (
    <>
      <PageTitle title="Manage schedule" sub="Create the consultation times patients can book." />
      <form onSubmit={submit} className="card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        <div className="lg:col-span-2"><label className="label" htmlFor="sd">Date</label><input id="sd" type="date" min={today} required className="input" value={f.date} onChange={set('date')} /></div>
        <div><label className="label" htmlFor="ss">Start time</label><input id="ss" type="time" required className="input" value={f.startTime} onChange={set('startTime')} /></div>
        <div><label className="label" htmlFor="se">End time</label><input id="se" type="time" required className="input" value={f.endTime} onChange={set('endTime')} /></div>
        <div><label className="label" htmlFor="sf">Fee (৳)</label><input id="sf" type="number" min="0" required className="input" value={f.fee} onChange={set('fee')} /></div>
        <div><label className="label" htmlFor="sm">Mode</label><select id="sm" className="input" value={f.mode} onChange={set('mode')}><option>Online</option><option>In-Person</option></select></div>
        <div className="sm:col-span-2 lg:col-span-6 flex gap-2">
          <button className="btn btn-primary" disabled={busy}>{editing ? 'Save changes' : 'Create slot'}</button>
          {editing && <button type="button" className="btn btn-outline" onClick={() => { setEditing(null); setF(blank); }}>Cancel edit</button>}
          <p className="text-xs text-muted self-center ml-2">Overlapping slots are blocked. Your name and clinic are added automatically.</p>
        </div>
      </form>

      <h2 className="font-semibold mt-8 mb-3">Upcoming slots</h2>
      {loading && <Skeleton className="h-48" />}
      {!loading && !upcoming.length && <Empty title="No upcoming slots" text="Create your first slot above to start receiving bookings." />}
      {upcoming.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Time</th><th>Mode</th><th>Fee</th><th>Status</th><th /></tr></thead>
            <tbody>
              {upcoming.map((s) => (
                <tr key={s._id}>
                  <td>{fmtDate(s.date)}</td><td>{fmtTime(s.startTime)} - {fmtTime(s.endTime)}</td>
                  <td><span className="inline-flex items-center gap-1.5">{s.mode === 'Online' ? <Video size={14} /> : <Users size={14} />}{s.mode}</span></td>
                  <td>{taka(s.fee)}</td>
                  <td><span className={`badge ${s.isBooked ? '' : 'opacity-80'}`}>{s.isBooked ? 'Booked' : 'Open'}</span></td>
                  <td className="text-right whitespace-nowrap">
                    <button className="btn btn-outline btn-sm mr-2" disabled={s.isBooked} onClick={() => edit(s)} aria-label="Edit slot"><Pencil size={14} /></button>
                    <button className="btn btn-danger btn-sm" disabled={s.isBooked} onClick={() => remove(s)} aria-label="Delete slot"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
