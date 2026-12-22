'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api, uploadImage } from '@/lib/api';
import { useAuth } from '@/components/Providers';
import { Avatar, Skeleton, StatusBadge } from '@/components/ui';
import { roleLabel } from '@/lib/utils';

export default function Profile() {
  const { user, setUser, loading } = useAuth();
  const router = useRouter();
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!loading && !user) router.replace('/login?next=/profile'); }, [loading, user, router]);
  useEffect(() => { if (user && !f) setF({ name: user.name || '', phone: user.phone || '', bio: user.bio || '', image: user.image || '', specialty: user.specialty || '', experience: user.experience ?? '', fee: user.fee ?? '', location: user.location || '', clinic: user.clinic || '', licenseNo: user.licenseNo || '', licenseDoc: user.licenseDoc || '' }); }, [user, f]);

  if (!user || !f) return <div className="container-x py-10 max-w-2xl"><Skeleton className="h-96" /></div>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const doctor = user.role === 'operator';

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const t = toast.loading('Uploading photo...');
    try { const url = await uploadImage(file); setF((p) => ({ ...p, image: url })); toast.success('Photo uploaded. Save to keep it.', { id: t }); } catch (err) { toast.error(err.message, { id: t }); }
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = doctor ? f : { name: f.name, phone: f.phone, bio: f.bio, image: f.image };
      const r = await api('/auth/profile', { method: 'PUT', body });
      setUser(r.user);
      toast.success('Profile updated.');
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="container-x py-10 max-w-2xl">
      <h1 className="font-display text-3xl font-semibold">Profile settings</h1>
      <form onSubmit={save} className="card p-6 sm:p-8 mt-6 space-y-4">
        <div className="flex items-center gap-4">
          <Avatar src={f.image} name={f.name} size={72} />
          <div>
            <p className="font-semibold">{user.email}</p>
            <div className="flex items-center gap-2 mt-1"><span className="badge">{roleLabel(user.role)}</span>{doctor && <StatusBadge status={user.verification} />}</div>
            <label className="btn btn-outline btn-sm mt-2 cursor-pointer">Change photo<input type="file" accept="image/*" className="sr-only" onChange={upload} /></label>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label" htmlFor="pn">Full name</label><input id="pn" required className="input" value={f.name} onChange={set('name')} /></div>
          <div><label className="label" htmlFor="pp">Phone number</label><input id="pp" className="input" value={f.phone} onChange={set('phone')} /></div>
        </div>
        <div><label className="label" htmlFor="pi">Avatar image URL</label><input id="pi" className="input" value={f.image} onChange={set('image')} /></div>
        <div><label className="label" htmlFor="pb">Bio</label><textarea id="pb" rows={4} className="input" value={f.bio} onChange={set('bio')} /></div>
        {doctor && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-line pt-4">
            <div><label className="label" htmlFor="ps">Specialty</label><input id="ps" className="input" value={f.specialty} onChange={set('specialty')} /></div>
            <div><label className="label" htmlFor="pe">Experience (years)</label><input id="pe" type="number" className="input" value={f.experience} onChange={set('experience')} /></div>
            <div><label className="label" htmlFor="pf">Default fee (৳)</label><input id="pf" type="number" className="input" value={f.fee} onChange={set('fee')} /></div>
            <div><label className="label" htmlFor="pl">City</label><input id="pl" className="input" value={f.location} onChange={set('location')} /></div>
            <div><label className="label" htmlFor="pc">Clinic</label><input id="pc" className="input" value={f.clinic} onChange={set('clinic')} /></div>
            <div><label className="label" htmlFor="pr">License number</label><input id="pr" className="input" value={f.licenseNo} onChange={set('licenseNo')} /></div>
          </div>
        )}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
      </form>
    </div>
  );
}
