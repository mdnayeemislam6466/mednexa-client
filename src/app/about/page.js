import { Target, Eye, ShieldCheck, Stethoscope, Lock, Scale } from 'lucide-react';

export const metadata = { title: 'About us' };

const TEAM = [
  ['Dr. Selina Rahman', 'Chair, Clinical Advisory Board', 'Former head of internal medicine, 25 years in public health.'],
  ['Prof. Anwar Kabir', 'Cardiology advisor', 'Leads our credential review for cardiac specialists.'],
  ['Dr. Priya Nair', 'Digital health advisor', 'Designs our triage guidance and patient-safety checks.'],
];
const PARTNERS = ['Square Heart Center', 'Labaid Specialized Hospital', 'Parkview Medical', 'NeuroCare Center', 'Little Steps Children Clinic', 'BrightSmile Dental'];
const STANDARDS = [
  [ShieldCheck, 'Verified credentials', 'Every doctor submits a medical license that our admins review before a profile goes live.'],
  [Lock, 'Private by default', 'Patient history and prescriptions are visible only to the patient and their doctor.'],
  [Scale, 'Transparent pricing', 'The fee you see is the fee you pay. No hidden charges at checkout.'],
  [Stethoscope, 'Safety-first AI', 'Our assistant suggests departments, never diagnoses, and points to emergency care when needed.'],
];

export default function About() {
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-3xl sm:text-5xl font-semibold max-w-3xl">Healthcare access should be simple, verified and fair.</h1>
      <p className="text-muted mt-4 max-w-2xl text-lg">MEDNEXA connects patients with license-checked specialists, guarantees appointment slots and keeps every consultation record in one place.</p>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card p-7"><Eye className="text-brand" /><h2 className="font-semibold text-lg mt-3">Our vision</h2><p className="text-muted mt-2">A country where finding the right doctor takes minutes, not days of phone calls and uncertainty.</p></div>
        <div className="card p-7"><Target className="text-brand" /><h2 className="font-semibold text-lg mt-3">Our mission</h2><p className="text-muted mt-2">Give every patient clear schedules, honest pricing and trusted specialists, and give doctors tools to run their practice without paperwork.</p></div>
      </div>

      <h2 className="font-display text-2xl font-semibold mt-16">Core clinical standards</h2>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {STANDARDS.map(([Icon, t, d]) => <div key={t} className="card p-6 h-full"><Icon className="text-brand" /><h3 className="font-semibold mt-3">{t}</h3><p className="text-sm text-muted mt-1">{d}</p></div>)}
      </div>

      <h2 className="font-display text-2xl font-semibold mt-16">Healthcare advisory team</h2>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        {TEAM.map(([n, r, b]) => <div key={n} className="card p-6 h-full"><p className="font-semibold">{n}</p><p className="text-sm text-brand-strong">{r}</p><p className="text-sm text-muted mt-2">{b}</p></div>)}
      </div>

      <h2 className="font-display text-2xl font-semibold mt-16">Partner medical centers</h2>
      <div className="mt-6 flex flex-wrap gap-3">{PARTNERS.map((p) => <span key={p} className="card px-4 py-2.5 text-sm font-medium">{p}</span>)}</div>
    </div>
  );
}
