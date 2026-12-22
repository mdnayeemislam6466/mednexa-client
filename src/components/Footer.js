import Link from 'next/link';
import { Facebook, Linkedin, ShieldAlert } from 'lucide-react';
import { Logo } from './Navbar';

const XLogo = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-card">
      <div className="container-x py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 text-sm text-muted max-w-sm">Verified specialists, guaranteed time slots and secure payments, in one place.</p>
          <p className="mt-4 flex gap-2 text-xs text-muted max-w-md">
            <ShieldAlert size={16} className="shrink-0 mt-0.5 text-accent" />
            Health disclaimer: MEDNEXA and its AI assistant provide general information only and do not replace professional medical advice, diagnosis or treatment. In an emergency, call your local emergency number.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-sm mb-3">Quick links</h3>
          <ul className="space-y-2 text-sm text-muted">
            {[['/doctors', 'Find specialists'], ['/departments', 'Clinics & departments'], ['/how-it-works', 'How it works'], ['/ai-assistant', 'AI health assistant']].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-brand-strong">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-sm mb-3">Company</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/about" className="hover:text-brand-strong">About us</Link></li>
            <li><Link href="/contact" className="hover:text-brand-strong">Contact & support</Link></li>
          </ul>
          <div className="flex gap-2 mt-5">
            {[[XLogo, 'X', 'https://x.com'], [Facebook, 'Facebook', 'https://facebook.com'], [Linkedin, 'LinkedIn', 'https://linkedin.com']].map(([Icon, label, href]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="h-9 w-9 grid place-items-center rounded-lg border border-line hover:border-brand hover:text-brand-strong">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">© {new Date().getFullYear()} MEDNEXA Health Technologies. All rights reserved.</div>
    </footer>
  );
}
