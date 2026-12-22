'use client';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { Empty, PageTitle, Skeleton, StatusBadge } from '@/components/ui';

export default function Support() {
  const { data, loading, reload } = useApi('/admin/tickets');
  const resolve = async (t) => { try { await api(`/admin/tickets/${t._id}`, { method: 'PATCH' }); toast.success('Ticket resolved.'); reload(); } catch (e) { toast.error(e.message); } };
  return (
    <>
      <PageTitle title="Support tickets" sub="Messages submitted from the contact page." />
      {loading && <Skeleton className="h-48" />}
      {!loading && !data.length && <Empty title="No tickets yet" />}
      <div className="space-y-3">
        {data?.map((t) => (
          <article key={t._id} className="card p-5">
            <div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">#{String(t._id).slice(-6).toUpperCase()} · {t.subject}</h3><p className="text-sm text-muted">{t.name} · {t.email} · {new Date(t.createdAt).toLocaleDateString('en-GB')}</p></div><StatusBadge status={t.status} /></div>
            <p className="text-sm mt-3">{t.message}</p>
            {t.status === 'Open' && <button className="btn btn-outline btn-sm mt-3" onClick={() => resolve(t)}>Mark resolved</button>}
          </article>
        ))}
      </div>
    </>
  );
}
