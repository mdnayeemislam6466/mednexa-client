'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { Avatar, Empty, PageTitle, Skeleton, StatusBadge, Verified } from '@/components/ui';
import { taka } from '@/lib/utils';

const FILTERS = [['', 'All'], ['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']];

export default function AdminDoctors() {
  const [filter, setFilter] = useState('pending');
  const { data, loading, reload } = useApi(`/admin/doctors${filter ? `?verification=${filter}` : ''}`);

  const act = async (fn, ok) => { try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(e.message); } };
  const verify = (d, action) => act(() => api(`/admin/doctors/${d._id}/verification`, { method: 'PATCH', body: { action } }), action === 'approve' ? `${d.name} approved.` : `${d.name} rejected.`);
  const badge = (d) => act(() => api(`/admin/doctors/${d._id}/badge`, { method: 'PATCH' }), 'Verification badge updated.');
  const suspend = (d) => act(() => api(`/admin/users/${d._id}/status`, { method: 'PATCH', body: { status: d.status === 'active' ? 'suspended' : 'active' } }), d.status === 'active' ? 'Account suspended.' : 'Account reactivated.');

  return (
    <>
      <PageTitle title="Doctor verification" sub="Review applications and manage listed specialists." />
      <div className="flex gap-2 mb-5 flex-wrap">{FILTERS.map(([k, l]) => <button key={l} onClick={() => setFilter(k)} className={`btn btn-sm ${filter === k ? 'btn-primary' : 'btn-outline'}`}>{l}</button>)}</div>
      {loading && <Skeleton className="h-64" />}
      {!loading && !data.length && <Empty title="No doctors in this view" />}
      <div className="space-y-3">
        {data?.map((d) => (
          <article key={d._id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar src={d.image} name={d.name} size={48} />
                <div><h3 className="font-semibold flex items-center gap-1.5">{d.name} {d.verified && <Verified />}</h3><p className="text-sm text-muted">{d.specialty} · {d.clinic}, {d.location} · {taka(d.fee)}</p></div>
              </div>
              <div className="flex gap-2"><StatusBadge status={d.verification || 'pending'} /><StatusBadge status={d.status} /></div>
            </div>
            <p className="text-sm text-muted mt-3">License no. <b className="text-ink">{d.licenseNo || 'Not provided'}</b> · {d.experience ?? 0} yrs · {d.email}
              {d.licenseDoc && <> · <a href={d.licenseDoc} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-strong font-semibold hover:underline">View license document <ExternalLink size={12} /></a></>}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {d.verification !== 'approved' && <button className="btn btn-primary btn-sm" onClick={() => verify(d, 'approve')}>Approve</button>}
              {d.verification !== 'rejected' && <button className="btn btn-danger btn-sm" onClick={() => verify(d, 'reject')}>Reject</button>}
              {d.verification === 'approved' && <button className="btn btn-outline btn-sm" onClick={() => badge(d)}>{d.verified ? 'Remove verified badge' : 'Grant verified badge'}</button>}
              <button className="btn btn-outline btn-sm" onClick={() => suspend(d)}>{d.status === 'active' ? 'Suspend account' : 'Reactivate account'}</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
