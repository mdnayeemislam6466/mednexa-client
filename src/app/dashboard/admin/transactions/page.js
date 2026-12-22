'use client';
import { useState } from 'react';
import { useApi } from '@/lib/hooks';
import { Empty, PageTitle, Skeleton, StatusBadge } from '@/components/ui';
import { taka } from '@/lib/utils';

export default function Transactions() {
  const [status, setStatus] = useState('');
  const { data, loading } = useApi(`/admin/transactions${status ? `?status=${status}` : ''}`);
  return (
    <>
      <PageTitle title="Transaction audit" sub="All payment records processed through the gateway." action={<select className="input w-44" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{['Paid', 'Unpaid', 'Failed', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select>} />
      {loading && <Skeleton className="h-72" />}
      {!loading && !data.length && <Empty title="No transactions found" />}
      {data?.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Transaction ID</th><th>Booking ref</th><th>Patient</th><th>Doctor</th><th>Amount</th><th>Gateway</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {data.map((p) => (
                <tr key={p._id}>
                  <td className="font-mono text-xs">{p.transactionId}</td><td>{p.bookingRef}</td><td>{p.patient?.name}</td><td>{p.doctor?.name}</td>
                  <td className="font-semibold">{taka(p.amount)}</td><td>{p.gateway}</td>
                  <td><StatusBadge status={p.status} />{p.note && <span className="block text-xs text-muted mt-1 max-w-48">{p.note}</span>}</td>
                  <td className="text-muted whitespace-nowrap">{new Date(p.paidAt || p.createdAt).toLocaleString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
