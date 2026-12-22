'use client';
import { useState } from 'react';
import { useApi } from '@/lib/hooks';
import { Empty, PageTitle, Skeleton, StatusBadge } from '@/components/ui';
import { fmtDate, fmtTime, taka } from '@/lib/utils';

export default function AdminAppointments() {
  const [status, setStatus] = useState('');
  const { data, loading } = useApi(`/admin/appointments${status ? `?status=${status}` : ''}`);
  return (
    <>
      <PageTitle title="All appointments" sub="Every booking across the platform." action={<select className="input w-44" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{['Pending', 'Confirmed', 'In-Progress', 'Completed', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select>} />
      {loading && <Skeleton className="h-72" />}
      {!loading && !data.length && <Empty title="No appointments found" />}
      {data?.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Doctor</th><th>When</th><th>Mode</th><th>Fee</th><th>Status</th><th>Payment</th></tr></thead>
            <tbody>
              {data.map((a) => (
                <tr key={a._id}>
                  <td>{a.patient?.name}</td><td>{a.doctor?.name}<span className="block text-xs text-muted">{a.doctor?.specialty}</span></td>
                  <td>{fmtDate(a.date)}<span className="block text-xs text-muted">{fmtTime(a.startTime)}</span></td>
                  <td>{a.mode}</td><td>{taka(a.fee)}</td><td><StatusBadge status={a.status} /></td><td><StatusBadge status={a.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
