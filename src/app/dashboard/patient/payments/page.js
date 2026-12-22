'use client';
import { Download } from 'lucide-react';
import { useApi } from '@/lib/hooks';
import { Empty, PageTitle, Skeleton, StatusBadge } from '@/components/ui';
import { downloadInvoice } from '@/lib/pdf';
import { fmtDate, taka } from '@/lib/utils';

export default function Payments() {
  const { data, loading } = useApi('/payments/my');
  return (
    <>
      <PageTitle title="Payment history" sub="Every transaction, with downloadable receipts." />
      {loading && <Skeleton className="h-64" />}
      {!loading && !data.length && <Empty title="No payments yet" text="Your receipts will appear here after you book a consultation." />}
      {data?.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Doctor</th><th>Transaction ID</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead>
            <tbody>
              {data.map((p) => (
                <tr key={p._id}>
                  <td>{fmtDate((p.paidAt || p.createdAt).slice(0, 10))}</td>
                  <td>{p.doctor?.name}</td>
                  <td className="font-mono text-xs">{p.transactionId}</td>
                  <td className="font-semibold">{taka(p.amount)}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td>{p.status === 'Paid' ? <button className="btn btn-outline btn-sm" onClick={() => downloadInvoice(p)}><Download size={14} /> PDF</button> : <span className="text-muted">-</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
