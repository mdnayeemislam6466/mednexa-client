'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, CalendarCheck, CreditCard, Heart, Clock, Users, BadgeCheck, Receipt, ListChecks, FolderTree, LifeBuoy, UserCog } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { Skeleton } from '@/components/ui';
import { dashboardPath } from '@/lib/utils';

const NAV = {
  user: [['/dashboard/patient', 'Overview', LayoutDashboard], ['/dashboard/patient/appointments', 'My appointments', CalendarCheck], ['/dashboard/patient/payments', 'Payment history', CreditCard], ['/dashboard/patient/saved', 'Saved specialists', Heart]],
  operator: [['/dashboard/operator', 'Analytics & earnings', LayoutDashboard], ['/dashboard/operator/slots', 'Manage schedule', Clock], ['/dashboard/operator/patients', 'Patient queue', Users]],
  admin: [['/dashboard/admin', 'Overview', LayoutDashboard], ['/dashboard/admin/doctors', 'Doctor verification', BadgeCheck], ['/dashboard/admin/users', 'Users & roles', Users], ['/dashboard/admin/appointments', 'Appointments', ListChecks], ['/dashboard/admin/transactions', 'Transaction audit', Receipt], ['/dashboard/admin/departments', 'Departments', FolderTree], ['/dashboard/admin/support', 'Support tickets', LifeBuoy]],
};

export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const segment = path.split('/')[2]; // patient | operator | admin
  const home = user && dashboardPath(user.role);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(path)}`);
    else if (segment && home !== `/dashboard/${segment}`) router.replace(home);
  }, [loading, user, path, segment, home, router]);

  if (loading || !user || (segment && home !== `/dashboard/${segment}`)) {
    return <div className="container-x py-10 grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-8"><Skeleton className="h-72" /><Skeleton className="h-96" /></div>;
  }
  const items = NAV[user.role];

  return (
    <div className="container-x py-8 grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-8 items-start">
      <aside className="lg:sticky lg:top-24">
        <nav className="card p-2 flex lg:flex-col gap-1 overflow-x-auto" aria-label="Dashboard">
          {items.map(([href, label, Icon]) => {
            const on = href === path || (href !== home && path.startsWith(href));
            return (
              <Link key={href} href={href} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap ${on ? 'bg-brand text-on-brand' : 'text-muted hover:bg-brand-soft hover:text-ink'}`}>
                <Icon size={17} /> {label}
              </Link>
            );
          })}
          <Link href="/profile" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-muted hover:bg-brand-soft whitespace-nowrap lg:mt-2 lg:border-t border-line"><UserCog size={17} /> Profile settings</Link>
        </nav>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
