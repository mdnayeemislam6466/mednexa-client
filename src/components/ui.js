'use client';
import { useEffect } from 'react';
import { Star, X, BadgeCheck, Inbox } from 'lucide-react';
import { initials } from '@/lib/utils';

export function Avatar({ src, name, size = 48, className = '' }) {
  const style = { width: size, height: size, minWidth: size };
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name || 'avatar'} style={style} className={`rounded-full object-cover bg-brand-soft ${className}`} />
  ) : (
    <span style={{ ...style, fontSize: size * 0.36 }} className={`rounded-full bg-brand-soft text-brand-strong font-semibold grid place-items-center ${className}`}>
      {initials(name)}
    </span>
  );
}

export function Stars({ value = 0, count }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star size={15} className="fill-amber-400 text-amber-400" />
      <b>{value ? value.toFixed(1) : 'New'}</b>
      {count > 0 && <span className="text-muted">({count})</span>}
    </span>
  );
}

export const Verified = ({ size = 16 }) => <BadgeCheck size={size} className="text-brand shrink-0" aria-label="Verified" />;

const STATUS = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  Confirmed: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200',
  'In-Progress': 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
  Completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  Paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  Unpaid: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  Failed: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  suspended: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  Open: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  Resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
};
export const StatusBadge = ({ status }) => (
  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS[status] || 'bg-brand-soft'}`}>{status}</span>
);

export const Skeleton = ({ className = 'h-24' }) => <div className={`skeleton ${className}`} />;
export const CardSkeletons = ({ n = 3, h = 'h-56' }) => (
  <>{Array.from({ length: n }).map((_, i) => <Skeleton key={i} className={h} />)}</>
);

export function Empty({ title, text, action }) {
  return (
    <div className="card p-10 text-center">
      <Inbox className="mx-auto text-muted" size={32} />
      <h3 className="mt-3 font-semibold">{title}</h3>
      {text && <p className="text-sm text-muted mt-1 max-w-sm mx-auto">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/50" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={`card w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto p-6`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-brand-soft" aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav className="flex flex-wrap items-center justify-center gap-2 mt-8" aria-label="Pagination">
      <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      {pages.map((p) => (
        <button key={p} onClick={() => onChange(p)} aria-current={p === page} className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-outline'}`}>{p}</button>
      ))}
      <button className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}

export const PageTitle = ({ title, sub, action }) => (
  <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
    <div>
      <h1 className="font-display text-2xl sm:text-3xl font-semibold">{title}</h1>
      {sub && <p className="text-muted text-sm mt-1">{sub}</p>}
    </div>
    {action}
  </div>
);

export function Bars({ data, valueKey, labelKey, format = (v) => v, height = 150 }) {
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  if (!data.length) return <p className="text-sm text-muted py-8 text-center">No data yet.</p>;
  return (
    <div className="flex items-end gap-3" style={{ height: height + 44 }}>
      {data.map((d) => (
        <div key={d[labelKey]} className="flex-1 min-w-0 flex flex-col items-center justify-end gap-1.5">
          <span className="text-[11px] text-muted truncate max-w-full">{format(d[valueKey])}</span>
          <div className="w-full rounded-t-md bg-brand" style={{ height: Math.max(4, (d[valueKey] / max) * height) }} title={`${d[labelKey]}: ${format(d[valueKey])}`} />
          <span className="text-[11px] text-muted truncate max-w-full">{d[labelKey]}</span>
        </div>
      ))}
    </div>
  );
}

export const StatCard = ({ icon: Icon, label, value, sub }) => (
  <div className="card p-5 flex items-center gap-4">
    <span className="h-11 w-11 rounded-xl bg-brand-soft text-brand-strong grid place-items-center shrink-0"><Icon size={20} /></span>
    <div className="min-w-0">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-2xl font-semibold leading-tight">{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </div>
  </div>
);
