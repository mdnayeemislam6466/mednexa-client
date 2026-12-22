'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, UserCheck, ClipboardList } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { Avatar, Empty, Modal, PageTitle, Skeleton, StatusBadge } from '@/components/ui';
import { fmtDate, fmtTime } from '@/lib/utils';

const NEXT = { Confirmed: ['In-Progress', 'Start consultation'], 'In-Progress': ['Completed', 'Mark completed'] };
const emptyMed = { name: '', dosage: '', duration: '' };

export default function Queue() {
  const [date, setDate] = useState('');
  const { data, loading, reload } = useApi(`/appointments/queue${date ? `?date=${date}` : ''}`);
  const [rx, setRx] = useState(null);
  const [form, setForm] = useState({ medicines: [{ ...emptyMed }], advice: '', consultationNotes: '' });
  const [detail, setDetail] = useState(null);

  const advance = async (a) => {
    try { await api(`/appointments/${a._id}/status`, { method: 'PATCH', body: { status: NEXT[a.status][0] } }); toast.success(`Appointment ${NEXT[a.status][0].toLowerCase()}.`); reload(); } catch (e) { toast.error(e.message); }
  };
  const attendance = async (a) => {
    try { await api(`/appointments/${a._id}/attendance`, { method: 'PATCH', body: { attended: !a.attended } }); reload(); } catch (e) { toast.error(e.message); }
  };
  const openRx = (a) => {
    setRx(a);
    setForm({ medicines: a.prescription?.medicines?.length ? a.prescription.medicines : [{ ...emptyMed }], advice: a.prescription?.advice || '', consultationNotes: a.consultationNotes || '' });
  };
  const saveRx = async (e) => {
    e.preventDefault();
    try { await api(`/appointments/${rx._id}/prescription`, { method: 'POST', body: form }); toast.success('Prescription issued to the patient.'); setRx(null); reload(); } catch (err) { toast.error(err.message); }
  };
  const setMed = (i, k, v) => setForm({ ...form, medicines: form.medicines.map((m, j) => (j === i ? { ...m, [k]: v } : m)) });

  return (
    <>
      <PageTitle title="Patient queue" sub="Confirmed consultations, symptom logs and prescriptions." action={<div><label className="label" htmlFor="qd">Filter by date</label><div className="flex gap-2"><input id="qd" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />{date && <button className="btn btn-outline" onClick={() => setDate('')}>All</button>}</div></div>} />
      {loading && <Skeleton className="h-64" />}
      {!loading && !data.length && <Empty title="No patients in the queue" text="Paid bookings appear here automatically." />}
      <div className="space-y-3">
        {data?.map((a) => (
          <article key={a._id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar src={a.patient?.image} name={a.patient?.name} size={46} />
                <div><h3 className="font-semibold">{a.patient?.name}</h3><p className="text-sm text-muted">{fmtDate(a.date)}, {fmtTime(a.startTime)} · {a.mode}</p></div>
              </div>
              <div className="flex gap-2 items-center">{a.attended && <span className="badge"><UserCheck size={12} /> Attended</span>}<StatusBadge status={a.status} /></div>
            </div>
            <p className="text-sm mt-3"><b>Symptoms:</b> <span className="text-muted">{a.symptoms || 'Not provided'}</span></p>
            <div className="flex flex-wrap gap-2 mt-4">
              {NEXT[a.status] && <button className="btn btn-primary btn-sm" onClick={() => advance(a)}>{NEXT[a.status][1]}</button>}
              {a.status !== 'Completed' && <button className="btn btn-outline btn-sm" onClick={() => attendance(a)}>{a.attended ? 'Unmark attendance' : 'Mark attended'}</button>}
              {['In-Progress', 'Completed'].includes(a.status) && <button className="btn btn-outline btn-sm" onClick={() => openRx(a)}>{a.prescription?.issuedAt ? 'Edit prescription' : 'Write prescription'}</button>}
              <button className="btn btn-outline btn-sm" onClick={() => setDetail(a)}><ClipboardList size={14} /> Patient details</button>
            </div>
          </article>
        ))}
      </div>

      <Modal open={!!rx} onClose={() => setRx(null)} title={`Prescription for ${rx?.patient?.name || ''}`} wide>
        <form onSubmit={saveRx} className="space-y-4">
          <div>
            <p className="label">Medicines</p>
            <div className="space-y-2">
              {form.medicines.map((m, i) => (
                <div key={i} className="grid grid-cols-[1.4fr_1fr_1fr_auto] gap-2">
                  <input className="input" placeholder="Medicine" value={m.name} onChange={(e) => setMed(i, 'name', e.target.value)} aria-label="Medicine" />
                  <input className="input" placeholder="Dosage" value={m.dosage} onChange={(e) => setMed(i, 'dosage', e.target.value)} aria-label="Dosage" />
                  <input className="input" placeholder="Duration" value={m.duration} onChange={(e) => setMed(i, 'duration', e.target.value)} aria-label="Duration" />
                  <button type="button" className="btn btn-outline btn-sm" aria-label="Remove medicine" onClick={() => setForm({ ...form, medicines: form.medicines.filter((_, j) => j !== i) })}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-outline btn-sm mt-2" onClick={() => setForm({ ...form, medicines: [...form.medicines, { ...emptyMed }] })}><Plus size={14} /> Add medicine</button>
          </div>
          <div><label className="label" htmlFor="ad">Advice</label><textarea id="ad" rows={2} className="input" value={form.advice} onChange={(e) => setForm({ ...form, advice: e.target.value })} /></div>
          <div><label className="label" htmlFor="cn">Consultation notes (downloadable by the patient)</label><textarea id="cn" rows={3} className="input" value={form.consultationNotes} onChange={(e) => setForm({ ...form, consultationNotes: e.target.value })} /></div>
          <button className="btn btn-primary">Issue prescription</button>
        </form>
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Patient details">
        {detail && (
          <dl className="space-y-3 text-sm">
            {[['Name', detail.patient?.name], ['Email', detail.patient?.email], ['Phone', detail.patient?.phone || 'Not provided'], ['Symptom log', detail.symptoms || 'Not provided'], ['Previous notes', detail.consultationNotes || 'None yet']].map(([l, v]) => <div key={l}><dt className="text-xs text-muted">{l}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
        )}
      </Modal>
    </>
  );
}
