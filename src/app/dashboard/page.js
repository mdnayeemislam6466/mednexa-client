'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/Providers';
import { Skeleton } from '@/components/ui';
import { dashboardPath } from '@/lib/utils';

export default function DashboardIndex() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    router.replace(user ? dashboardPath(user.role) : '/login?next=/dashboard');
  }, [loading, user, router]);
  return <Skeleton className="h-96" />;
}
