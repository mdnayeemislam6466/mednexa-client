'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { FileText, Star, Video, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { CardSkeletons, Empty, Modal, PageTitle, StatusBadge } from '@/components/ui';
import { downloadPrescription } from '@/lib/pdf';
import { fmtDate, fmtTime, taka } from '@/lib/utils';

const TABS = [['upcoming', 'Upcoming'], ['completed', 'Completed'], ['cancelled', 'Cancelled']];

export default function MyAppointments() {
  const { data, loading, reload } = useApi('/appointments/my');
  const [tab, setTab] = useState('upcoming');
  const [rx, setRx] = useState(null);
  const [rev, setRev] = useState(null);
  const [form, setForm] = useState({ rating: 5, review: '' });
  const [busy, setBusy] = useState('');

  const list = (data || []).filter((a) => (tab === 'upcoming' ? ['Pending', 'Confirmed', 'In-Progress'].includes(a.status) : tab === 'completed' ? a.status === 'Completed' : a.status === 'Cancelled'));

  const cancel = async (a) => {
    setBusy(a._id);
    try { await api(`/appointments/${a._id}/cancel`, { method: 'PATCH' }); toast.success('Appointment cancelled.'); reload(); } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };
  const pay = async (a) => {
    setBusy(a._id);
    try { const r = await api('/payments/init', { method: 'POST', body: { appointmentId: a._id } }); window.location.href = r.url; } catch (e) { toast.error(e.message); setBusy(''); }
  };
  const submitReview = async (e) => {
    e.preventDefault();
    try { await api(`/appointments/${rev._id}/review`, { method: 'POST', body: form }); toast.success('Thanks for your feedback.'); setRev(null); setForm({ rating: 5, review: '' }); reload(); } catch (err) { toast.error(err.message); }
  };

  return (
    <>
      <PageTitle title="My appointments" sub="Track every consultation and its status." />
      <div className="flex gap-2 mb-5" role="tablist">{TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} role="tab" aria-selected={tab === k} className={`btn btn-sm ${tab === k ? 'btn-primary' : 'btn-outline'}`}>{l}</button>)}</div>
      {loading && <div className="space-y-3"><CardSkeletons n={3} h="h-28" /></div>}
      {!loading && !list.length && <Empty title={`No ${tab} appointments`} action={tab === 'upcoming' && <Link href="/doctors" className="btn btn-primary">Find a specialist</Link>} />}
      <div className="space-y-3">
        {list.map((a) => (
          <article key={a._id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{a.doctor?.name} <span className="font-normal text-muted">· {a.doctor?.specialty}</span></h3>
                <p className="text-sm text-muted mt-1">{fmtDate(a.date)}, {fmtTime(a.startTime)} - {fmtTime(a.endTime)}</p>
                <p className="text-sm text-muted flex items-center gap-1.5 mt-0.5">{a.mode === 'Online' ? <Video size={14} /> : <Users size={14} />} {a.mode} · {taka(a.fee)}</p>
              </div>
              <div className="flex gap-2"><StatusBadge status={a.status} /><StatusBadge status={a.paymentStatus} /></div>
            </div>
            {a.symptoms && <p className="text-sm mt-3 text-muted"><b className="text-ink">Reason:</b> {a.symptoms}</p>}
            <div className="flex flex-wrap gap-2 mt-4">
              {a.status === 'Pending' && <><button className="btn btn-primary btn-sm" disabled={busy === a._id} onClick={() => pay(a)}>Pay now</button><button className="btn btn-danger btn-sm" disabled={busy === a._id} onClick={() => cancel(a)}>Cancel appointment</button></>}
              {a.status === 'Completed' && a.prescription?.issuedAt && <button className="btn btn-outline btn-sm" onClick={async () => { const full = await api(`/appointments/${a._id}`); setRx(full); }}><FileText size={14} /> Prescription</button>}
              {a.status === 'Completed' && !a.rating && <button className="btn btn-outline btn-sm" onClick={() => setRev(a)}><Star size={14} /> Rate consultation</button>}
              {a.rating && <span className="text-sm text-muted flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" /> You rated {a.rating}/5</span>}
            </div>
          </article>
        ))}
      </div>

      <Modal open={!!rx} onClose={() => setRx(null)} title="Prescription & notes" wide>
        {rx && (
          <div className="space-y-4 text-sm">
            <p className="text-muted">{rx.doctor?.name} · {fmtDate(rx.date)}</p>
            <ul className="space-y-2">{rx.prescription?.medicines?.map((m, i) => <li key={i} className="rounded-xl border border-line p-3"><b>{m.name}</b><br /><span className="text-muted">{m.dosage} {m.duration && `· ${m.duration}`}</span></li>)}</ul>
            {rx.prescription?.advice && <p><b>Advice:</b> {rx.prescription.advice}</p>}
            {rx.consultationNotes && <p><b>Consultation notes:</b> {rx.consultationNotes}</p>}
            <button className="btn btn-primary" onClick={() => downloadPrescription(rx)}>Download PDF</button>
          </div>
        )}
      </Modal>

      <Modal open={!!rev} onClose={() => setRev(null)} title="Rate your consultation">
        <form onSubmit={submitReview} className="space-y-4">
          <div><label className="label" htmlFor="rt">Rating</label>
            <div className="flex gap-1" id="rt">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })} aria-label={`${n} stars`}><Star size={28} className={n <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-line'} /></button>)}</div></div>
          <div><label className="label" htmlFor="rc">Comment (optional)</label><textarea id="rc" rows={3} className="input" value={form.review} onChange={(e) => setForm({ ...form, review: e.target.value })} /></div>
          <button className="btn btn-primary">Submit review</button>
        </form>
      </Modal>
    </>
  );
}
