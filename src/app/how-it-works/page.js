import Link from 'next/link';
import { Search, CalendarClock, CreditCard, Video, Bot, FileText } from 'lucide-react';

export const metadata = { title: 'How it works' };

const STEPS = [
  [Search, 'Find a doctor', 'Filter by department, city and fee. Every profile shows experience, ratings and a verified license badge.'],
  [CalendarClock, 'Pick a slot', 'See only genuinely open times. When you choose one, it is held for you so nobody else can take it.'],
  [CreditCard, 'Pay instantly', 'Pay through the secure SSLCommerz checkout. Your booking is confirmed the moment payment succeeds.'],
  [Video, 'Get your consultation', 'Meet in the clinic or online. Afterwards your prescription and notes are waiting in your dashboard.'],
];

export default function HowItWorks() {
  return (
    <div className="container-x py-10 max-w-4xl">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold">How MEDNEXA works</h1>
      <p className="text-muted mt-2">Four steps from searching to sitting with your doctor.</p>
      <ol className="mt-10 space-y-5">
        {STEPS.map(([Icon, title, text], i) => (
          <li key={title} className="card p-6 flex gap-5">
            <span className="h-12 w-12 shrink-0 rounded-xl bg-brand text-on-brand grid place-items-center"><Icon size={22} /></span>
            <div><h2 className="font-semibold text-lg">Step {i + 1}: {title}</h2><p className="text-muted mt-1">{text}</p></div>
          </li>
        ))}
      </ol>
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="card p-6"><Bot className="text-brand" /><h3 className="font-semibold mt-3">Unsure where to start?</h3><p className="text-sm text-muted mt-1">The AI Health Assistant suggests a department and shows matching specialists.</p><Link href="/ai-assistant" className="btn btn-outline btn-sm mt-4">Try the assistant</Link></div>
        <div className="card p-6"><FileText className="text-brand" /><h3 className="font-semibold mt-3">Everything in one place</h3><p className="text-sm text-muted mt-1">Receipts, prescriptions and consultation notes stay in your patient dashboard.</p><Link href="/register" className="btn btn-outline btn-sm mt-4">Create an account</Link></div>
      </div>
    </div>
  );
}
