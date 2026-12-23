'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, ArrowRight, ChevronLeft, ChevronRight, Quote, Stethoscope, Activity, CalendarClock, CreditCard, Video, ShieldCheck } from 'lucide-react';
import DoctorCard from '@/components/DoctorCard';
import { ICONS } from '@/components/icons';
import { Avatar, CardSkeletons, Stars, Verified } from '@/components/ui';
import { api } from '@/lib/api';
import { taka } from '@/lib/utils';

const STEPS = [
  [Search, 'Find a doctor', 'Search by specialty, condition or city and compare verified profiles.'],
  [CalendarClock, 'Pick a slot', 'Choose a free time. Slots are guaranteed, never double-booked.'],
  [CreditCard, 'Pay instantly', 'Secure checkout confirms your booking in seconds.'],
  [Video, 'Get your consultation', 'Visit in person or join online, then keep prescriptions in one place.'],
];

export default function Home() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [featured, setFeatured] = useState(null);
  const [depts, setDepts] = useState(null);
  const [stats, setStats] = useState(null);
  const [t, setT] = useState(0);

  useEffect(() => {
    api('/doctors?limit=6&sort=rating').then((d) => setFeatured(d.data)).catch(() => setFeatured([]));
    api('/departments').then(setDepts).catch(() => setDepts([]));
    api('/analytics/public').then(setStats).catch(() => setStats({ testimonials: [] }));
  }, []);

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set('search', q);
    if (city) p.set('location', city);
    router.push(`/doctors?${p.toString()}`);
  };
  const tests = stats?.testimonials || [];
  const top3 = featured?.slice(0, 3) || [];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-navy text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-right lg:bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/hero-background.jpg')" }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/40" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-navy/20" />
        <div className="container-x relative py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm">
              <Activity size={13} /> Better care starts here
            </p>
            <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight text-white">
              The right specialist, at a time that is actually free.
            </h1>
            <p className="mt-5 text-lg text-white/80 max-w-xl">
              Compare verified doctors, see real availability and book in minutes, in person or by video.
            </p>
            <form onSubmit={search} className="mt-8 card p-2 flex flex-col sm:flex-row gap-2 max-w-2xl text-ink shadow-xl">
              <label className="flex items-center gap-2 px-3 flex-1">
                <Search size={18} className="text-muted" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Specialty, condition or doctor" className="w-full py-2.5 bg-transparent text-ink placeholder:text-muted outline-none text-sm" aria-label="Specialty or doctor" />
              </label>
              <label className="flex items-center gap-2 px-3 sm:border-l border-line sm:w-44">
                <MapPin size={18} className="text-muted" />
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full py-2.5 bg-transparent text-ink placeholder:text-muted outline-none text-sm" aria-label="City" />
              </label>
              <button className="btn btn-primary">Find care <ArrowRight size={16} /></button>
            </form>
            <p className="mt-4 text-sm text-white/75">Popular: {['Cardiology', 'Dermatology', 'Pediatrics'].map((s, i) => (
              <Link key={s} href={`/doctors?department=${s}`} className="text-white underline underline-offset-4 decoration-white/40 hover:decoration-white">{s}{i < 2 ? ', ' : ''}</Link>
            ))}</p>
          </motion.div>

          {/* Live matches panel */}
          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="card p-5 shadow-xl text-ink">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Top matches for you</h2>
              <span className="flex items-center gap-1.5 text-xs text-muted">
                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand" /></span>
                Live availability
              </span>
            </div>
            <div className="space-y-3">
              {!featured && <CardSkeletons n={3} h="h-20" />}
              {top3.map((d) => (
                <Link key={d._id} href={`/doctors/${d._id}#book`} className="flex items-center gap-3 p-3 rounded-xl border border-line hover:border-brand transition-colors">
                  <Avatar src={d.image} name={d.name} size={46} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm flex items-center gap-1.5 truncate">{d.name} <Verified size={14} /></p>
                    <p className="text-xs text-muted">{d.specialty} · {d.experience}+ yrs</p>
                    <Stars value={d.rating} count={d.ratingCount} />
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">{taka(d.fee)}</p>
                    <p className="text-xs text-brand-strong">Book</p>
                  </div>
                </Link>
              ))}
              {featured && !top3.length && <p className="text-sm text-muted py-6 text-center">Specialists will appear here once the database is seeded.</p>}
            </div>
            <p className="mt-4 text-xs text-muted flex items-center gap-1.5"><ShieldCheck size={14} className="text-brand" /> Every doctor is license-checked by our admin team.</p>
          </motion.div>
        </div>
      </section>

      {/* Featured doctors */}
      <section className="container-x pt-20">
        <SectionHead title="Featured medical specialists" sub="Top-rated, verified doctors on MEDNEXA" href="/doctors" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {!featured && <CardSkeletons n={3} />}
          {featured?.map((d) => <DoctorCard key={d._id} doctor={d} />)}
        </div>
      </section>

      {/* Departments */}
      <section className="container-x pt-20">
        <SectionHead title="Browse by department" sub="Choose the area of care you need" href="/departments" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {!depts && <CardSkeletons n={4} h="h-32" />}
          {depts?.map((d) => {
            const Icon = ICONS[d.icon] || Stethoscope;
            return (
              <Link key={d._id} href={`/doctors?department=${encodeURIComponent(d.name)}`} className="card p-5 h-full hover:border-brand transition-colors">
                <span className="h-11 w-11 rounded-xl bg-brand-soft text-brand-strong grid place-items-center"><Icon size={22} /></span>
                <h3 className="mt-4 font-semibold">{d.name}</h3>
                <p className="text-xs text-muted mt-0.5">{d.doctors} specialist{d.doctors === 1 ? '' : 's'}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="container-x pt-20">
        <SectionHead title="How MEDNEXA works" sub="From search to consultation in four steps" />
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map(([Icon, title, text], i) => (
            <li key={title} className="card p-6 h-full">
              <div className="flex items-center justify-between">
                <span className="h-11 w-11 rounded-xl bg-brand text-on-brand grid place-items-center"><Icon size={20} /></span>
                <span className="font-display text-3xl text-line font-semibold">{i + 1}</span>
              </div>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="text-sm text-muted mt-1">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Trust metrics + testimonials */}
      <section className="container-x pt-20">
        <div
          className="relative overflow-hidden rounded-3xl bg-navy bg-cover bg-center bg-no-repeat text-white p-8 sm:p-12"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(8, 25, 47, 0.90) 0%, rgba(8, 25, 47, 0.80) 45%, rgba(8, 25, 47, 0.90) 100%), url('/images/trust-metrics-bg.jpg')",
          }}
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              [stats?.consultations != null ? `${stats.consultations.toLocaleString()}+` : '-', 'Consultations completed'],
              [stats?.consultations != null ? `${stats.satisfaction || 0}%` : '-', 'Patient satisfaction'],
              [stats?.consultations != null ? `${stats.doctors}` : '-', 'Verified specialists'],
              [stats?.consultations != null ? `${stats.patients}` : '-', 'Patients served'],
            ].map(([v, l]) => (
              <div key={l}><p className="font-display text-3xl sm:text-4xl font-semibold">{v}</p><p className="text-sm text-white/70 mt-1">{l}</p></div>
            ))}
          </div>
          {tests.length > 0 && (
            <div className="mt-10 border-t border-white/15 pt-8 max-w-3xl mx-auto text-center">
              <Quote className="mx-auto text-brand" size={26} />
              <p className="mt-4 text-lg sm:text-xl leading-relaxed min-h-20">{tests[t % tests.length].review}</p>
              <div className="mt-4 flex items-center justify-center gap-3">
                <Avatar src={tests[t % tests.length].patient?.image} name={tests[t % tests.length].patient?.name} size={36} />
                <div className="text-left text-sm">
                  <p className="font-semibold">{tests[t % tests.length].patient?.name}</p>
                  <p className="text-white/60">Saw {tests[t % tests.length].doctor?.name}</p>
                </div>
              </div>
              <div className="mt-5 flex justify-center gap-2">
                <button onClick={() => setT((t - 1 + tests.length) % tests.length)} className="h-9 w-9 grid place-items-center rounded-full border border-white/25 hover:bg-white/10" aria-label="Previous testimonial"><ChevronLeft size={18} /></button>
                <button onClick={() => setT((t + 1) % tests.length)} className="h-9 w-9 grid place-items-center rounded-full border border-white/25 hover:bg-white/10" aria-label="Next testimonial"><ChevronRight size={18} /></button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="container-x pt-20">
        <div className="card p-8 sm:p-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">Not sure which specialist you need?</h2>
            <p className="text-muted mt-1">Describe your symptoms to the AI Health Assistant and get a department suggestion.</p>
          </div>
          <Link href="/ai-assistant" className="btn btn-primary">Ask the assistant <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  );
}

function SectionHead({ title, sub, href }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-7">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold">{title}</h2>
        <p className="text-muted text-sm mt-1">{sub}</p>
      </div>
      {href && <Link href={href} className="text-sm font-semibold text-brand-strong hover:underline whitespace-nowrap">View all</Link>}
    </div>
  );
}
