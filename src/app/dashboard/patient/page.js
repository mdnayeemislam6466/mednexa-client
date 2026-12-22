'use client';
import Link from 'next/link';
import { CalendarCheck, CheckCircle2, Wallet, Heart } from 'lucide-react';
import { useApi } from '@/lib/hooks';
import { useAuth } from '@/components/Providers';
import { Empty, PageTitle, Skeleton, StatCard, StatusBadge } from '@/components/ui';
import { fmtDate, fmtTime, taka } from '@/lib/utils';

export default function PatientOverview() {
  const { user } = useAuth();
  const { data, loading } = useApi('/appointments/my');
  const list = data || [];
  const upcoming = list.filter((a) => ['Pending', 'Confirmed', 'In-Progress'].includes(a.status)).sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  const spent = list.filter((a) => a.paymentStatus === 'Paid').reduce((s, a) => s + a.fee, 0);

  return (
    <>
      <PageTitle title={`Hello, ${user.name.split(' ')[0]}`} sub="Here is what is coming up." action={<Link href="/doctors" className="btn btn-primary">Book a consultation</Link>} />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={CalendarCheck} label="Upcoming" value={loading ? '-' : upcoming.length} />
        <StatCard icon={CheckCircle2} label="Completed" value={loading ? '-' : list.filter((a) => a.status === 'Completed').length} />
        <StatCard icon={Wallet} label="Total paid" value={loading ? '-' : taka(spent)} />
        <StatCard icon={Heart} label="Saved specialists" value={user.saved?.length || 0} />
      </div>
      <h2 className="font-semibold mt-8 mb-3">Next appointments</h2>
      {loading && <Skeleton className="h-40" />}
      {!loading && !upcoming.length && <Empty title="No upcoming appointments" text="Find a specialist and pick a time that suits you." action={<Link href="/doctors" className="btn btn-primary">Find a specialist</Link>} />}
      <div className="space-y-3">
        {upcoming.slice(0, 4).map((a) => (
          <div key={a._id} className="card p-4 flex flex-wrap items-center justify-between gap-3">
            <div><p className="font-semibold">{a.doctor?.name}</p><p className="text-sm text-muted">{a.doctor?.specialty} · {fmtDate(a.date)}, {fmtTime(a.startTime)} · {a.mode}</p></div>
            <StatusBadge status={a.status} />
          </div>
        ))}
      </div>
    </>
  );
}
