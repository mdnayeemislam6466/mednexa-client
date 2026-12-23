'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import DoctorCard from '@/components/DoctorCard';
import { CardSkeletons, Empty, Pagination } from '@/components/ui';
import { api } from '@/lib/api';

function Catalog() {
  const sp = useSearchParams();
  const [depts, setDepts] = useState([]);
  const [f, setF] = useState({
    search: sp.get('search') || '', department: sp.get('department') || '', location: sp.get('location') || '',
    minFee: '', maxFee: '', sort: 'rating',
  });
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api('/departments').then(setDepts).catch(() => {}); }, []);

  const load = useCallback(() => {
    const p = new URLSearchParams({ page, limit: 9, sort: f.sort });
    ['search', 'department', 'location', 'minFee', 'maxFee'].forEach((k) => f[k] && p.set(k, f[k]));
    setError('');
    api(`/doctors?${p}`).then(setRes).catch((e) => { setError(e.message); setRes({ data: [], total: 0, totalPages: 0 }); });
  }, [f, page]);

  useEffect(() => {
    setRes(null);
    const t = setTimeout(load, 300); // debounce typing
    return () => clearTimeout(t);
  }, [load]);

  const set = (k) => (e) => { setPage(1); setF({ ...f, [k]: e.target.value }); };
  const reset = () => { setPage(1); setF({ search: '', department: '', location: '', minFee: '', maxFee: '', sort: 'rating' }); };

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold">Find a specialist</h1>
      <p className="text-muted mt-1">Every doctor listed here has been verified by the MEDNEXA team.</p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[18rem_1fr] gap-8 items-start">
        <aside className="card p-5 space-y-4 lg:sticky lg:top-24">
          <h2 className="font-semibold flex items-center gap-2"><SlidersHorizontal size={16} /> Filters</h2>
          <div>
            <label className="label" htmlFor="s">Search</label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input id="s" className="input pl-9" placeholder="Name, condition, clinic" value={f.search} onChange={set('search')} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="d">Department</label>
            <select id="d" className="input" value={f.department} onChange={set('department')}>
              <option value="">All departments</option>
              {depts.map((d) => <option key={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="l">City</label>
            <input id="l" className="input" placeholder="e.g. Dhaka" value={f.location} onChange={set('location')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="mn">Min fee (৳)</label><input id="mn" type="number" min="0" className="input" value={f.minFee} onChange={set('minFee')} /></div>
            <div><label className="label" htmlFor="mx">Max fee (৳)</label><input id="mx" type="number" min="0" className="input" value={f.maxFee} onChange={set('maxFee')} /></div>
          </div>
          <div>
            <label className="label" htmlFor="so">Sort by</label>
            <select id="so" className="input" value={f.sort} onChange={set('sort')}>
              <option value="rating">Highest rated</option>
              <option value="fee_asc">Fee: low to high</option>
              <option value="fee_desc">Fee: high to low</option>
              <option value="experience">Most experienced</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>
          <button onClick={reset} className="btn btn-outline w-full">Clear filters</button>
        </aside>

        <section>
          {res && <p className="text-sm text-muted mb-4">{res.total} specialist{res.total === 1 ? '' : 's'} found</p>}
          {error && <p className="text-sm text-accent mb-4">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {!res && <CardSkeletons n={6} />}
            {res?.data.map((d) => <DoctorCard key={d._id} doctor={d} />)}
          </div>
          {res && !res.data.length && !error && <Empty title="No specialists match these filters" text="Try a different department, city or fee range." action={<button onClick={reset} className="btn btn-primary">Clear filters</button>} />}
          {res && <Pagination page={page} totalPages={res.totalPages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
        </section>
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  return <Suspense fallback={<div className="container-x py-10"><CardSkeletons n={3} /></div>}><Catalog /></Suspense>;
}
