'use client';
import { useEffect, useMemo, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Briefcase, MapPin, Building2, Video, Users, BadgeCheck } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { Avatar, Skeleton, Stars, Verified, Empty } from '@/components/ui';
import { api } from '@/lib/api';
import { fmtDate, fmtTime, taka } from '@/lib/utils';

export default function DoctorProfile() {
  const { id } = useParams();
  const router = useRouter();
  const path = usePathname();
  const { user, loading } = useAuth();
  const [doc, setDoc] = useState(null);
  const [slots, setSlots] = useState(null);
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    api(`/doctors/${id}`).then(setDoc).catch(() => setMissing(true));
    api(`/slots/doctor/${id}`).then((s) => { setSlots(s); setDate(s[0]?.date || ''); }).catch(() => setSlots([]));
  }, [id]);

  const dates = useMemo(() => [...new Set((slots || []).map((s) => s.date))], [slots]);
  const daySlots = (slots || []).filter((s) => s.date === date);

  const book = async () => {
    if (!user) { toast.info('Please log in to book an appointment.'); return router.push(`/login?next=${encodeURIComponent(path)}`); }
    if (user.role !== 'user') return toast.error('Only patient accounts can book appointments.');
    if (!slot) return toast.error('Choose a time slot first.');
    setBusy(true);
    try {
      const appt = await api('/appointments', { method: 'POST', body: { slotId: slot._id, symptoms } });
      const pay = await api('/payments/init', { method: 'POST', body: { appointmentId: appt._id } });
      toast.success('Slot reserved. Redirecting to secure payment...');
      window.location.href = pay.url;
    } catch (e) {
      toast.error(e.message);
      if (e.status === 409) api(`/slots/doctor/${id}`).then((s) => { setSlots(s); setSlot(null); });
      setBusy(false);
    }
  };

  if (missing) return <div className="container-x py-16"><Empty title="Doctor not found" text="This profile may have been removed or is awaiting verification." action={<Link href="/doctors" className="btn btn-primary">Browse specialists</Link>} /></div>;
  if (!doc) return <div className="container-x py-10 grid grid-cols-1 lg:grid-cols-[1fr_24rem] gap-8"><Skeleton className="h-96" /><Skeleton className="h-96" /></div>;

  return (
    <div className="container-x py-10 grid grid-cols-1 lg:grid-cols-[1fr_25rem] gap-8 items-start">
      <div className="space-y-6">
        <section className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-5">
            <Avatar src={doc.image} name={doc.name} size={96} />
            <div>
              <h1 className="font-display text-3xl font-semibold flex items-center gap-2">{doc.name} {doc.verified && <Verified size={22} />}</h1>
              <p className="text-brand-strong font-medium">{doc.specialty}</p>
              <div className="mt-1"><Stars value={doc.rating} count={doc.ratingCount} /></div>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <Info icon={Briefcase} label="Experience" value={`${doc.experience}+ years`} />
            <Info icon={Building2} label="Clinic" value={doc.clinic} />
            <Info icon={MapPin} label="Location" value={doc.location} />
            <Info icon={BadgeCheck} label="Registration no." value={doc.licenseNo || 'On file'} />
          </dl>
          <h2 className="font-semibold mt-6">About</h2>
          <p className="text-muted mt-1 leading-relaxed">{doc.bio}</p>
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="font-semibold mb-4">Patient reviews</h2>
          {doc.reviews?.length ? (
            <ul className="space-y-5">
              {doc.reviews.map((r, i) => (
                <li key={i} className="flex gap-3">
                  <Avatar src={r.patient?.image} name={r.patient?.name} size={38} />
                  <div><p className="text-sm font-semibold flex items-center gap-2">{r.patient?.name} <Stars value={r.rating} /></p><p className="text-sm text-muted mt-0.5">{r.review || 'No written comment.'}</p></div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">No reviews yet. Reviews appear after completed consultations.</p>}
        </section>
      </div>

      <aside id="book" className="card p-6 lg:sticky lg:top-24 scroll-mt-24">
        <h2 className="font-display text-xl font-semibold">Book an appointment</h2>
        <p className="text-sm text-muted mt-1">Fee: <b className="text-ink">{taka(doc.fee)}</b> per consultation</p>

        {!slots && <Skeleton className="h-40 mt-4" />}
        {slots && !slots.length && <p className="mt-5 text-sm text-muted">No open slots right now. Please check back soon.</p>}
        {slots?.length > 0 && (
          <>
            <p className="label mt-5">Choose a date</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {dates.map((d) => (
                <button key={d} onClick={() => { setDate(d); setSlot(null); }} className={`btn btn-sm shrink-0 ${d === date ? 'btn-primary' : 'btn-outline'}`}>
                  {new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                </button>
              ))}
            </div>
            <p className="label mt-3">Available times</p>
            <div className="grid grid-cols-2 gap-2">
              {daySlots.map((s) => (
                <button key={s._id} onClick={() => setSlot(s)} aria-pressed={slot?._id === s._id} className={`rounded-xl border-2 px-3 py-2 text-left transition-colors ${slot?._id === s._id ? 'border-brand bg-brand-soft' : 'border-line hover:border-brand'}`}>
                  <span className="block text-sm font-semibold">{fmtTime(s.startTime)}</span>
                  <span className="flex items-center gap-1 text-xs text-muted">{s.mode === 'Online' ? <Video size={12} /> : <Users size={12} />} {s.mode}</span>
                </button>
              ))}
            </div>
            <label className="label mt-4" htmlFor="sym">Symptoms or reason for visit</label>
            <textarea id="sym" rows={3} className="input" placeholder="Describe what you are experiencing" value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />
            {slot && <p className="mt-3 text-sm text-muted">Selected: <b className="text-ink">{fmtDate(slot.date)}, {fmtTime(slot.startTime)}</b></p>}
            <button onClick={book} disabled={busy || loading} className="btn btn-primary w-full mt-4">{busy ? 'Reserving slot...' : `Book and pay ${taka(doc.fee)}`}</button>
            <p className="text-xs text-muted mt-3 text-center">Secure payment via Stripe checkout. Your slot is confirmed once payment succeeds.</p>
          </>
        )}
      </aside>
    </div>
  );
}

const Info = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3"><Icon size={16} className="mt-0.5 text-brand" /><div><dt className="text-xs text-muted">{label}</dt><dd className="font-medium">{value}</dd></div></div>
);
