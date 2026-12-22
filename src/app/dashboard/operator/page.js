'use client';
import Link from 'next/link';
import { CalendarCheck, CheckCircle2, Banknote, Star, AlertTriangle } from 'lucide-react';
import { useApi } from '@/lib/hooks';
import { useAuth } from '@/components/Providers';
import { Bars, PageTitle, Skeleton, StatCard } from '@/components/ui';
import { monthLabel, taka } from '@/lib/utils';

export default function OperatorAnalytics() {
  const { user } = useAuth();
  const { data, loading } = useApi('/analytics/operator');

  return (
    <>
      <PageTitle title="Analytics & earnings" sub={`Practice performance for ${user.name}`} />
      {user.verification !== 'approved' && (
        <div className="card p-4 mb-6 flex gap-3 border-amber-400/60 bg-amber-50 dark:bg-amber-900/20">
          <AlertTriangle className="text-amber-600 shrink-0" size={20} />
          <p className="text-sm">{user.verification === 'rejected' ? 'Your application was not approved. Update your license details in profile settings or contact support.' : 'Your profile is awaiting admin verification. You can create slots and appear in search once approved.'} <Link href="/profile" className="font-semibold underline">Review profile</Link></p>
        </div>
      )}
      {loading ? <Skeleton className="h-80" /> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard icon={CalendarCheck} label="Total appointments" value={data.totals.totalAppointments} />
            <StatCard icon={CheckCircle2} label="Completed" value={data.totals.completed} />
            <StatCard icon={Banknote} label="Revenue generated" value={taka(data.totals.revenue)} />
            <StatCard icon={Star} label="Patient feedback" value={data.ratings.avgRating ? `${data.ratings.avgRating} / 5` : 'No ratings'} sub={`${data.ratings.reviews} review${data.ratings.reviews === 1 ? '' : 's'}`} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">
            <div className="card p-6"><h2 className="font-semibold mb-4">Monthly appointment volume</h2><Bars data={data.monthly.map((m) => ({ ...m, label: monthLabel(m.month) }))} valueKey="appointments" labelKey="label" /></div>
            <div className="card p-6"><h2 className="font-semibold mb-4">Monthly revenue</h2><Bars data={data.monthly.map((m) => ({ ...m, label: monthLabel(m.month) }))} valueKey="revenue" labelKey="label" format={taka} /></div>
          </div>
        </>
      )}
    </>
  );
}
