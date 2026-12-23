'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { ICONS } from '@/components/icons';
import { CardSkeletons } from '@/components/ui';
import { api } from '@/lib/api';

export default function Departments() {
  const [depts, setDepts] = useState(null);
  useEffect(() => { api('/departments').then(setDepts).catch(() => setDepts([])); }, []);
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold">Clinics & departments</h1>
      <p className="text-muted mt-1 max-w-2xl">Each department is staffed by license-verified specialists working from partner clinics and hospitals.</p>
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {!depts && <CardSkeletons n={6} h="h-40" />}
        {depts?.map((d) => {
          const Icon = ICONS[d.icon] || Stethoscope;
          return (
            <Link key={d._id} href={`/doctors?department=${encodeURIComponent(d.name)}`} className="card p-6 h-full flex flex-col hover:border-brand transition-colors">
              <span className="h-12 w-12 rounded-xl bg-brand-soft text-brand-strong grid place-items-center"><Icon size={24} /></span>
              <h2 className="mt-4 font-semibold text-lg">{d.name}</h2>
              <p className="text-sm text-muted mt-1 flex-1">{d.description}</p>
              <p className="mt-4 text-sm font-semibold text-brand-strong">{d.doctors} specialist{d.doctors === 1 ? '' : 's'} available</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
