'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, Ban } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/components/Providers';
import { downloadInvoice } from '@/lib/pdf';
import { fmtDate, fmtTime, taka } from '@/lib/utils';

const VIEW = {
  success: { Icon: CheckCircle2, color: 'text-emerald-600', title: 'Payment successful', text: 'Your appointment is confirmed.' },
  fail: { Icon: XCircle, color: 'text-accent', title: 'Payment failed', text: 'No money was taken for this booking. You can try again from the doctor profile.' },
  cancel: { Icon: Ban, color: 'text-amber-600', title: 'Payment cancelled', text: 'You cancelled the payment. Your slot stays reserved for a short time as a pending appointment.' },
};

function Result() {
  const { status } = useParams();
  const sp = useSearchParams();
  const tran = sp.get('tran_id');
  const reason = sp.get('reason');
  const { user, loading } = useAuth();
  const [p, setP] = useState(null);
  const v = VIEW[status] || VIEW.fail;

  useEffect(() => {
    if (tran && user) api(`/payments/by-tran/${tran}`).then(setP).catch(() => {});
  }, [tran, user]);

  return (
    <div className="container-x py-16 grid place-items-center">
      <div className="card p-8 w-full max-w-md text-center">
        <v.Icon size={56} className={`mx-auto ${v.color}`} />
        <h1 className="font-display text-2xl font-semibold mt-4">{v.title}</h1>
        <p className="text-muted mt-1 text-sm">{reason === 'slot_taken' ? 'Another patient confirmed this slot first. Your payment will be refunded; please choose a different time.' : v.text}</p>
        {p && status === 'success' && (
          <dl className="mt-6 text-sm text-left space-y-2 border-t border-line pt-4">
            <Row l="Doctor" v={p.doctor?.name} /><Row l="Date" v={p.appointment ? fmtDate(p.appointment.date) : '-'} />
            <Row l="Time" v={p.appointment ? fmtTime(p.appointment.startTime) : '-'} /><Row l="Amount" v={taka(p.amount)} /><Row l="Transaction" v={p.transactionId} />
          </dl>
        )}
        <div className="mt-6 flex flex-col gap-2">
          {p && status === 'success' && <button className="btn btn-outline" onClick={() => downloadInvoice(p)}>Download invoice (PDF)</button>}
          {!loading && <Link href={user ? '/dashboard/patient/appointments' : '/login'} className="btn btn-primary">{status === 'success' ? 'View my appointments' : 'Go to my appointments'}</Link>}
          {status !== 'success' && <Link href="/doctors" className="btn btn-outline">Browse specialists</Link>}
        </div>
      </div>
    </div>
  );
}
const Row = ({ l, v }) => <div className="flex justify-between gap-4"><dt className="text-muted">{l}</dt><dd className="font-medium text-right break-all">{v}</dd></div>;

export default function PaymentResult() {
  return <Suspense><Result /></Suspense>;
}
