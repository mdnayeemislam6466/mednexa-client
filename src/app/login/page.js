'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { GoogleLogin } from '@react-oauth/google';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/components/Providers';
import { dashboardPath } from '@/lib/utils';

const DEMOS = [['Patient', 'patient@caresync.com', 'Patient@1234'], ['Doctor', 'doctor@caresync.com', 'Doctor@1234'], ['Admin', 'admin@caresync.com', 'Admin@1234']];

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get('next');
  const { user, login } = useAuth();
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) router.replace(next || dashboardPath(user.role)); }, [user, next, router]);

  const done = (r) => { login(r.token, r.user); toast.success(`Welcome back, ${r.user.name.split(' ')[0]}.`); router.replace(next || dashboardPath(r.user.role)); };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { done(await api('/auth/login', { method: 'POST', body: f })); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="container-x py-14 grid place-items-center">
      <div className="card p-8 w-full max-w-md">
        <h1 className="font-display text-3xl font-semibold">Welcome back</h1>
        <p className="text-sm text-muted mt-1">Log in to manage your appointments.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" required autoComplete="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" required autoComplete="current-password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Logging in...' : 'Login'}</button>
        </form>
        {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
          <div className="mt-5 flex flex-col items-center gap-3">
            <span className="text-xs text-muted">or</span>
            <GoogleLogin onSuccess={async (c) => { try { done(await api('/auth/google', { method: 'POST', body: { credential: c.credential } })); } catch (e) { toast.error(e.message); } }} onError={() => toast.error('Google sign-in was cancelled.')} />
          </div>
        )}
        <p className="text-sm text-muted mt-6 text-center">New to MEDNEXA? <Link href="/register" className="font-semibold text-brand-strong hover:underline">Create an account</Link></p>
        <div className="mt-6 pt-5 border-t border-line">
          <p className="text-xs text-muted mb-2">Demo accounts (click to fill)</p>
          <div className="flex gap-2">{DEMOS.map(([l, email, password]) => <button key={l} type="button" onClick={() => setF({ email, password })} className="btn btn-outline btn-sm flex-1">{l}</button>)}</div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
