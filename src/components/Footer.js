import Link from 'next/link';
import { Download, Facebook, Linkedin, Monitor, Package, ShieldAlert, Smartphone } from 'lucide-react';
import { Logo } from './Navbar';
import InstallAppButton from './InstallAppButton';

const XLogo = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const downloads = [
  { href: '/downloads/MedNexa-Setup.exe', title: 'MedNexa for Windows', meta: 'Windows 10/11 installer · 64 MB', Icon: Monitor, sha256: '28189ca308e8c8d6e80822ec7aa1c9ab27da6ac6380f56ce3e3c0c0746b82084', signed: false },
  { href: '/downloads/MedNexa.msi', title: 'MedNexa MSI package', meta: 'IT & silent deployment · 65 MB', Icon: Package, sha256: '56e0ddf246aa74c1005aa0deb2bf323cfe306669cc22a2065c252519744f8656', signed: false },
  { href: '/downloads/MedNexa-Android.apk', title: 'MedNexa for Android', meta: 'Android 7+ · 0.5 MB', Icon: Smartphone, sha256: 'a2d10ee4437c92a7781674f7c060d5ae53f0310fd6c97734beb7097eb1528ace' },
];

const windowsDownloads = downloads.filter(({ href }) => href.endsWith('.exe') || href.endsWith('.msi'));
const windowsSigned = windowsDownloads.length > 0 && windowsDownloads.every(({ signed }) => signed);

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-card">
      <div className="container-x py-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.25fr]">
        <div className="md:col-span-2 lg:col-span-1">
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
        <div className="w-full max-w-sm lg:justify-self-end xl:-mt-10">
          <div className="rounded-2xl border border-line bg-paper p-5">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm">Download MedNexa</h3>
              <span className="badge">Free</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted">Book verified specialists from the dedicated app on your phone or PC.</p>
            <div className="mt-4 grid gap-2">
              <InstallAppButton />
              <p className="pt-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Or download an installer</p>
              {downloads.map(({ href, title, meta, Icon }) => (
                <a
                  key={href}
                  href={href}
                  download
                  className="group flex items-center gap-3 rounded-xl border border-line bg-card px-3 py-2.5 transition-colors hover:border-brand"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">{title}</span>
                    <span className="block text-xs text-muted">{meta}</span>
                  </span>
                  <Download size={16} className="shrink-0 text-muted transition-colors group-hover:text-brand-strong" aria-hidden="true" />
                </a>
              ))}
            </div>
            <details className="mt-3 rounded-xl border border-line bg-card px-3 py-2 text-xs text-muted">
              <summary className="cursor-pointer font-medium text-ink">Browser warned the file might be harmful?</summary>
              <div className="mt-2 space-y-2 leading-5">
                <p>Android: Chrome shows <span className="font-medium text-ink">&quot;File might be harmful&quot;</span> for any APK installed outside Google Play. This is the browser&apos;s standard sideload warning. Tap <span className="font-medium text-ink">Download anyway</span>, then allow installs from this browser in Android settings. To skip the warning entirely, use <span className="font-medium text-ink">Install MedNexa app</span> above instead.</p>
                {windowsSigned ? (
                  <p>Windows: the installers are code-signed by MEDNEXA Health Technologies. If a new release still triggers a warning, check that the publisher reads MEDNEXA Health Technologies and the SHA-256 matches.</p>
                ) : (
                  <p>Windows: the installers are not code-signed yet, so Chrome flags them as uncommon and SmartScreen shows an unknown publisher. Choose <span className="font-medium text-ink">Download anyway</span> or <span className="font-medium text-ink">Keep file</span>, then <span className="font-medium text-ink">More info</span> and <span className="font-medium text-ink">Run anyway</span>.</p>
                )}
                <p>Confirm you received the genuine file. On Windows run <code className="font-mono">{'certutil -hashfile <file> SHA256'}</code> and compare:</p>
                <ul className="space-y-1">
                  {downloads.map(({ href, title, sha256 }) => (
                    <li key={href}>
                      <span className="block font-medium text-ink">{title}</span>
                      <code className="block break-all font-mono text-[11px]">{sha256}</code>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          </div>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">© {new Date().getFullYear()} MEDNEXA Health Technologies. All rights reserved.</div>
    </footer>
  );
}
