'use client';
import { Banknote, Users, CalendarClock, Stethoscope } from 'lucide-react';
import { useApi } from '@/lib/hooks';
import { Bars, PageTitle, Skeleton, StatCard } from '@/components/ui';
import { monthLabel, taka } from '@/lib/utils';

export default function AdminOverview() {
  const { data, loading } = useApi('/analytics/admin');
  return (
    <>
      <PageTitle title="Platform overview" sub="Live aggregation across all bookings and payments." />
      {loading ? <Skeleton className="h-80" /> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard icon={Banknote} label="Total platform revenue" value={taka(data.revenue.total)} sub={`${data.revenue.transactions} paid transactions`} />
            <StatCard icon={Users} label="Total users" value={data.totalUsers} sub={`${data.patients} patients`} />
            <StatCard icon={Stethoscope} label="Doctors" value={data.doctors} />
            <StatCard icon={CalendarClock} label="Active appointments" value={data.activeAppointments} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">
            <div className="card p-6"><h2 className="font-semibold mb-4">Monthly revenue</h2><Bars data={data.monthlyRevenue.map((m) => ({ ...m, label: monthLabel(m.month) }))} valueKey="revenue" labelKey="label" format={taka} /></div>
            <div className="card p-6">
              <h2 className="font-semibold mb-4">Top specialties</h2>
              <ul className="space-y-3">
                {data.topSpecialties.map((s) => {
                  const max = data.topSpecialties[0].appointments;
                  return (
                    <li key={s.specialty}>
                      <div className="flex justify-between text-sm"><span className="font-medium">{s.specialty}</span><span className="text-muted">{s.appointments} visits · {taka(s.revenue)}</span></div>
                      <div className="h-2 rounded-full bg-brand-soft mt-1.5"><div className="h-2 rounded-full bg-brand" style={{ width: `${(s.appointments / max) * 100}%` }} /></div>
                    </li>
                  );
                })}
                {!data.topSpecialties.length && <p className="text-sm text-muted">No completed appointments yet.</p>}
              </ul>
            </div>
          </div>
        </>
      )}
    </>
  );
}
