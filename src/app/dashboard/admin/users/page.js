'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { Avatar, PageTitle, Skeleton, StatusBadge } from '@/components/ui';
import { useAuth } from '@/components/Providers';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [role, setRole] = useState('');
  const { data, loading, reload } = useApi(`/admin/users${role ? `?role=${role}` : ''}`);
  const act = async (fn, ok) => { try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(e.message); } };

  return (
    <>
      <PageTitle title="Users & roles" sub="Change roles and suspend or reactivate accounts." action={<select className="input w-44" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role"><option value="">All roles</option><option value="user">Patients</option><option value="operator">Doctors</option><option value="admin">Admins</option></select>} />
      {loading ? <Skeleton className="h-72" /> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {data.map((u) => (
                <tr key={u._id}>
                  <td><div className="flex items-center gap-3"><Avatar src={u.image} name={u.name} size={34} /><div><p className="font-medium">{u.name}</p><p className="text-xs text-muted">{u.email}</p></div></div></td>
                  <td>
                    <select className="input py-1.5 w-36" value={u.role} disabled={u._id === me._id} aria-label={`Role for ${u.name}`} onChange={(e) => act(() => api(`/admin/users/${u._id}/role`, { method: 'PATCH', body: { role: e.target.value } }), 'Role updated.')}>
                      <option value="user">Patient</option><option value="operator">Doctor</option><option value="admin">Admin</option>
                    </select>
                  </td>
                  <td><StatusBadge status={u.status} /></td>
                  <td className="text-muted">{new Date(u.createdAt).toLocaleDateString('en-GB')}</td>
                  <td className="text-right"><button className="btn btn-outline btn-sm" disabled={u._id === me._id} onClick={() => act(() => api(`/admin/users/${u._id}/status`, { method: 'PATCH', body: { status: u.status === 'active' ? 'suspended' : 'active' } }), u.status === 'active' ? 'Account suspended.' : 'Account reactivated.')}>{u.status === 'active' ? 'Suspend' : 'Reactivate'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
