'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { PageTitle, Skeleton } from '@/components/ui';

export default function AdminDepartments() {
  const { data, loading, reload } = useApi('/departments');
  const [f, setF] = useState({ name: '', description: '' });
  const add = async (e) => {
    e.preventDefault();
    try { await api('/admin/departments', { method: 'POST', body: f }); toast.success('Department added.'); setF({ name: '', description: '' }); reload(); } catch (err) { toast.error(err.message); }
  };
  const remove = async (d) => { try { await api(`/admin/departments/${d._id}`, { method: 'DELETE' }); toast.success('Department removed.'); reload(); } catch (err) { toast.error(err.message); } };
  return (
    <>
      <PageTitle title="Departments" sub="Categories patients can browse and doctors can join." />
      <form onSubmit={add} className="card p-5 grid grid-cols-1 sm:grid-cols-[1fr_2fr_auto] gap-3 items-end">
        <div><label className="label" htmlFor="dn">Name</label><input id="dn" required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="dd">Description</label><input id="dd" className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        <button className="btn btn-primary">Add department</button>
      </form>
      {loading ? <Skeleton className="h-64 mt-6" /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
          {data.map((d) => (
            <div key={d._id} className="card p-4 flex items-start justify-between gap-3">
              <div><p className="font-semibold">{d.name}</p><p className="text-sm text-muted">{d.description || 'No description'} · {d.doctors} doctor{d.doctors === 1 ? '' : 's'}</p></div>
              <button className="btn btn-danger btn-sm" onClick={() => remove(d)} aria-label={`Remove ${d.name}`}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
