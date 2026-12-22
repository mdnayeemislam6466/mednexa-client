'use client';
import Link from 'next/link';
import { useApi } from '@/lib/hooks';
import DoctorCard from '@/components/DoctorCard';
import { CardSkeletons, Empty, PageTitle } from '@/components/ui';

export default function Saved() {
  const { data, loading } = useApi('/wishlist');
  return (
    <>
      <PageTitle title="Saved specialists" sub="Bookmarked doctors for quick booking." />
      {loading && <div className="grid grid-cols-1 md:grid-cols-2 gap-5"><CardSkeletons n={2} /></div>}
      {!loading && !data.length && <Empty title="Nothing saved yet" text="Tap the heart on any doctor card to save them here." action={<Link href="/doctors" className="btn btn-primary">Browse specialists</Link>} />}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{data?.map((d) => <DoctorCard key={d._id} doctor={d} />)}</div>
    </>
  );
}
