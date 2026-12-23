'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GoogleLogin } from '@react-oauth/google';
import { toast } from 'sonner';
import { api, uploadImage } from '@/lib/api';
import { useAuth } from '@/components/Providers';
import { PASSWORD_RULE, dashboardPath } from '@/lib/utils';

export default function Register() {
  const router = useRouter();
  const { user, login } = useAuth();
  const [depts, setDepts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'user', image: '', specialty: '', experience: '', fee: '', location: '', clinic: '', licenseNo: '', licenseDoc: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { api('/departments').then(setDepts).catch(() => {}); }, []);
  useEffect(() => { if (user) router.replace(dashboardPath(user.role)); }, [user, router]);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const t = toast.loading('Uploading photo...');
    try { setF((p) => ({ ...p, image: '' })); const url = await uploadImage(file); setF((p) => ({ ...p, image: url })); toast.success('Photo uploaded.', { id: t }); } catch (err) { toast.error(err.message, { id: t }); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!PASSWORD_RULE.test(f.password)) return toast.error('Password needs 6+ characters with one uppercase and one lowercase letter.');
    setBusy(true);
    try {
      const r = await api('/auth/register', { method: 'POST', body: f });
      login(r.token, r.user);
      toast.success(f.role === 'operator' ? 'Account created. An admin will verify your license before you are listed.' : 'Account created. Welcome to MEDNEXA.');
      router.replace(dashboardPath(r.user.role));
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };
  const doctor = f.role === 'operator';

  return (
    <div className="container-x py-12 grid place-items-center">
      <div className="card p-8 w-full max-w-2xl">
        <h1 className="font-display text-3xl font-semibold">Create your account</h1>
        <p className="text-sm text-muted mt-1">Already registered? <Link href="/login" className="font-semibold text-brand-strong hover:underline">Log in</Link></p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <fieldset>
            <legend className="label">I am joining as</legend>
            <div className="grid grid-cols-2 gap-3">
              {[['user', 'Patient', 'Book and manage consultations'], ['operator', 'Doctor / Clinic', 'List my practice and manage schedule']].map(([v, l, d]) => (
                <label key={v} className={`rounded-xl border-2 p-3 cursor-pointer ${f.role === v ? 'border-brand bg-brand-soft' : 'border-line'}`}>
                  <input type="radio" name="role" value={v} checked={f.role === v} onChange={set('role')} className="sr-only" />
                  <span className="block font-semibold text-sm">{l}</span><span className="block text-xs text-muted">{d}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="label" htmlFor="rn">Full name</label><input id="rn" required className="input" value={f.name} onChange={set('name')} /></div>
            <div><label className="label" htmlFor="re">Email</label><input id="re" type="email" required className="input" value={f.email} onChange={set('email')} /></div>
          </div>
          <div>
            <label className="label" htmlFor="rp">Password</label>
            <input id="rp" type="password" required className="input" value={f.password} onChange={set('password')} />
            <p className="text-xs text-muted mt-1">At least 6 characters, with one uppercase and one lowercase letter.</p>
          </div>
          <div>
            <label className="label" htmlFor="ri">Profile image URL</label>
            <div className="flex gap-2"><input id="ri" className="input" placeholder="https://..." value={f.image} onChange={set('image')} /><label className="btn btn-outline cursor-pointer">Upload<input type="file" accept="image/*" className="sr-only" onChange={upload} /></label></div>
          </div>

          {doctor && (
            <div className="border-t border-line pt-4 space-y-4">
              <p className="text-sm font-semibold">Professional details</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="label" htmlFor="sp">Specialty</label><select id="sp" required className="input" value={f.specialty} onChange={set('specialty')}><option value="">Select department</option>{depts.map((d) => <option key={d._id}>{d.name}</option>)}</select></div>
                <div><label className="label" htmlFor="ex">Years of experience</label><input id="ex" type="number" min="0" required className="input" value={f.experience} onChange={set('experience')} /></div>
                <div><label className="label" htmlFor="fe">Consultation fee (৳)</label><input id="fe" type="number" min="0" required className="input" value={f.fee} onChange={set('fee')} /></div>
                <div><label className="label" htmlFor="lo">City</label><input id="lo" required className="input" value={f.location} onChange={set('location')} /></div>
                <div><label className="label" htmlFor="cl">Clinic / hospital</label><input id="cl" required className="input" value={f.clinic} onChange={set('clinic')} /></div>
                <div><label className="label" htmlFor="ln">Medical license number</label><input id="ln" required className="input" value={f.licenseNo} onChange={set('licenseNo')} /></div>
              </div>
              <div><label className="label" htmlFor="ld">License document link</label><input id="ld" required className="input" placeholder="Link to your scanned license or certificate" value={f.licenseDoc} onChange={set('licenseDoc')} /></div>
            </div>
          )}
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
        </form>
        {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && !doctor && (
          <div className="mt-5 flex flex-col items-center gap-3"><span className="text-xs text-muted">or</span>
            <GoogleLogin text="signup_with" onSuccess={async (c) => { try { const r = await api('/auth/google', { method: 'POST', body: { credential: c.credential } }); login(r.token, r.user); router.replace(dashboardPath(r.user.role)); } catch (e) { toast.error(e.message); } }} onError={() => toast.error('Google sign-in was cancelled.')} />
          </div>
        )}
      </div>
    </div>
  );
}
