'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, Moon, Sun, ChevronDown, LayoutDashboard, CalendarCheck, UserCog, LogOut } from 'lucide-react';
import { useAuth, useTheme } from './Providers';
import { Avatar } from './ui';
import { dashboardPath, roleLabel } from '@/lib/utils';

const LINKS = [
  ['/', 'Home'],
  ['/doctors', 'Find Specialists'],
  ['/departments', 'Clinics & Departments'],
  ['/how-it-works', 'How It Works'],
  ['/ai-assistant', 'AI Health Assistant'],
];

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-[10px] shrink-0" />
      <span>
        Med<span className="bg-gradient-to-r from-[#0ab4ff] to-[#8b5cf6] bg-clip-text text-transparent">Nexa</span>
      </span>
    </span>
  );
}

export default function Navbar() {
  const path = usePathname();
  const { user, loading, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);

  useEffect(() => { setOpen(false); setMenu(false); }, [path]);
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const active = (href) => (href === '/' ? path === '/' : path.startsWith(href));
  const dash = user && dashboardPath(user.role);

  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-line">
      <div className="container-x h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/" aria-label="MedNexa home"><Logo /></Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${active(href) ? 'bg-brand-soft text-brand-strong' : 'text-muted hover:text-ink'}`}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button onClick={toggle} className="p-2 rounded-lg hover:bg-brand-soft" aria-label="Toggle dark mode">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {!loading && !user && (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}

          {user && (
            <div className="relative" ref={ref}>
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-line hover:border-brand" aria-haspopup="menu" aria-expanded={menu}>
                <Avatar src={user.image} name={user.name} size={32} />
                <span className="hidden md:block text-sm font-medium max-w-28 truncate">{user.name}</span>
                <span className="hidden md:inline-flex"><span className="badge">{roleLabel(user.role)}</span></span>
                <ChevronDown size={14} className="text-muted" />
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-60 card p-2 shadow-lg" role="menu">
                  <div className="px-3 py-2 border-b border-line mb-1">
                    <p className="font-semibold text-sm truncate">{user.name}</p>
                    <p className="text-xs text-muted truncate">{user.email}</p>
                  </div>
                  <MenuLink href={dash} icon={LayoutDashboard}>Dashboard</MenuLink>
                  <MenuLink href={user.role === 'operator' ? '/dashboard/operator/patients' : user.role === 'user' ? '/dashboard/patient/appointments' : '/dashboard/admin/appointments'} icon={CalendarCheck}>
                    {user.role === 'operator' ? 'Schedule Queue' : 'My Appointments'}
                  </MenuLink>
                  <MenuLink href="/profile" icon={UserCog}>Profile Settings</MenuLink>
                  <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-accent hover:bg-brand-soft" role="menuitem">
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <button className="lg:hidden p-2 rounded-lg hover:bg-brand-soft" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line bg-paper">
          <div className="container-x py-3 flex flex-col">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} className={`px-3 py-3 rounded-lg text-sm font-medium ${active(href) ? 'bg-brand-soft text-brand-strong' : ''}`}>{label}</Link>
            ))}
            {!user && !loading && (
              <div className="flex gap-2 pt-3">
                <Link href="/login" className="btn btn-outline flex-1">Login</Link>
                <Link href="/register" className="btn btn-primary flex-1">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, icon: Icon, children }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-brand-soft">
      <Icon size={16} className="text-muted" /> {children}
    </Link>
  );
}
