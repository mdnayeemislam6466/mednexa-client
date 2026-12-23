'use client';
import { useState } from 'react';
import { Phone, Siren, Mail, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/components/Providers';

export default function Contact() {
  const { user } = useAuth();
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const val = (k) => (k === 'name' ? f.name || user?.name || '' : k === 'email' ? f.email || user?.email || '' : f[k]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api('/contact', { method: 'POST', body: { name: val('name'), email: val('email'), subject: f.subject, message: f.message } });
      toast.success(`Support ticket #${r.ticketId} created. We will reply by email within one business day.`);
      setF({ name: '', email: '', subject: '', message: '' });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold">Contact & support</h1>
      <p className="text-muted mt-1">Send us a message and it becomes a support ticket you can reference.</p>
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8">
        <form onSubmit={submit} className="card p-6 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="label" htmlFor="n">Name</label><input id="n" required className="input" value={val('name')} onChange={set('name')} /></div>
            <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" required className="input" value={val('email')} onChange={set('email')} /></div>
          </div>
          <div><label className="label" htmlFor="s">Subject</label><input id="s" required className="input" value={f.subject} onChange={set('subject')} placeholder="e.g. Refund for a failed payment" /></div>
          <div><label className="label" htmlFor="m">Message</label><textarea id="m" required rows={6} className="input" value={f.message} onChange={set('message')} /></div>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending...' : 'Submit support ticket'}</button>
        </form>
        <div className="space-y-5">
          <div className="card p-6 space-y-4 text-sm">
            <p className="flex gap-3"><Phone size={18} className="text-brand shrink-0" /><span><b>Support hotline</b><br />+880 9611-000 111 (8am to 10pm)</span></p>
            <p className="flex gap-3"><Siren size={18} className="text-accent shrink-0" /><span><b>Emergency helpline</b><br />Call 999 for life-threatening emergencies. MEDNEXA does not handle emergencies.</span></p>
            <p className="flex gap-3"><Mail size={18} className="text-brand shrink-0" /><span><b>Email</b><br />support@mednexa.com</span></p>
            <p className="flex gap-3"><Clock size={18} className="text-brand shrink-0" /><span><b>Response time</b><br />Within one business day</span></p>
          </div>
          <div className="card overflow-hidden">
            <iframe title="MEDNEXA office map" className="w-full h-64 border-0" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=90.38%2C23.77%2C90.43%2C23.80&layer=mapnik&marker=23.7808%2C90.4072" />
          </div>
        </div>
      </div>
    </div>
  );
}
