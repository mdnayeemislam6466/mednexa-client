'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Heart, MapPin, Briefcase } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Stars, Verified } from './ui';
import { useAuth } from './Providers';
import { api } from '@/lib/api';
import { taka } from '@/lib/utils';

export default function DoctorCard({ doctor: d }) {
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const saved = user?.saved?.includes(d._id);

  const toggle = async () => {
    if (!user) return toast.info('Log in as a patient to save specialists.');
    if (user.role !== 'user') return toast.info('Only patients can save specialists.');
    setBusy(true);
    try {
      const r = await api(`/wishlist/${d._id}`, { method: 'POST' });
      setUser({ ...user, saved: r.ids });
      toast.success(r.saved ? 'Added to saved specialists.' : 'Removed from saved specialists.');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="card p-5 flex flex-col h-full">
      <div className="flex items-start gap-4">
        <Avatar src={d.image} name={d.name} size={64} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug flex items-center gap-1.5">
            <span className="truncate">{d.name}</span>{d.verified && <Verified />}
          </h3>
          <p className="text-sm text-brand-strong font-medium">{d.specialty}</p>
          <Stars value={d.rating} count={d.ratingCount} />
        </div>
        <button onClick={toggle} disabled={busy} aria-label={saved ? 'Remove from saved' : 'Save specialist'} className="p-2 rounded-lg hover:bg-brand-soft">
          <Heart size={18} className={saved ? 'fill-accent text-accent' : 'text-muted'} />
        </button>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm text-muted">
        <li className="flex items-center gap-2"><Briefcase size={14} /> {d.experience}+ years experience</li>
        <li className="flex items-center gap-2"><MapPin size={14} /> <span className="truncate">{d.clinic}, {d.location}</span></li>
      </ul>
      <p className="mt-3 text-sm text-muted line-clamp-2 min-h-10">{d.bio}</p>
      <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-line mt-4">
        <div>
          <p className="text-xs text-muted">Consultation fee</p>
          <p className="font-semibold">{taka(d.fee)}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/doctors/${d._id}`} className="btn btn-outline btn-sm">Profile</Link>
          <Link href={`/doctors/${d._id}#book`} className="btn btn-primary btn-sm">Book now</Link>
        </div>
      </div>
    </article>
  );
}
