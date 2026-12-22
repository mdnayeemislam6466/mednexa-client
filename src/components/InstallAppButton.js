'use client';
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download, Smartphone } from 'lucide-react';
import { toast } from 'sonner';

const HELP = {
  android: 'On Android: open this page in Chrome, tap the three-dot menu, then Install app or Add to Home screen.',
  ios: 'On iPhone or iPad: open this page in Safari, tap Share, then Add to Home Screen.',
  desktop: 'On a computer: open MedNexa in Chrome or Edge, click the install icon in the address bar, or choose Install MedNexa from the browser menu.',
};

export default function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [platform, setPlatform] = useState('android');

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      setInstalled(true);
    }
    const ua = window.navigator.userAgent;
    if (/iphone|ipad|ipod/i.test(ua)) setPlatform('ios');
    else if (!/android/i.test(ua)) setPlatform('desktop');

    if (window.__mednexaInstallPrompt) setDeferredPrompt(window.__mednexaInstallPrompt);

    const handlePrompt = (event) => {
      event.preventDefault();
      window.__mednexaInstallPrompt = event;
      setDeferredPrompt(event);
    };
    const handleInstalled = () => {
      window.__mednexaInstallPrompt = null;
      setInstalled(true);
      setDeferredPrompt(null);
      setShowHelp(false);
      toast.success('MedNexa was installed on this device.');
    };

    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) {
      setShowHelp((open) => !open);
      return;
    }
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      window.__mednexaInstallPrompt = null;
      setDeferredPrompt(null);
      if (outcome === 'accepted') setShowHelp(false);
    } catch {
      window.__mednexaInstallPrompt = null;
      setDeferredPrompt(null);
      setShowHelp(true);
    }
  }, [deferredPrompt]);

  if (installed) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-line bg-card px-3 py-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
          <Smartphone size={18} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-ink">MedNexa app installed</span>
          <span className="block text-xs text-muted">Open it from your home screen or app list</span>
        </span>
        <CheckCircle2 size={16} className="shrink-0 text-brand-strong" aria-hidden="true" />
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={install}
        aria-expanded={showHelp}
        aria-controls="install-app-help"
        className="group flex w-full items-center gap-3 rounded-xl border border-line bg-card px-3 py-2.5 text-left transition-colors hover:border-brand"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
          <Smartphone size={18} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-ink">Install MedNexa app</span>
          <span className="block text-xs text-muted">Android &amp; PC · no APK</span>
        </span>
        <Download size={16} className="shrink-0 text-muted transition-colors group-hover:text-brand-strong" aria-hidden="true" />
      </button>
      {showHelp && (
        <p id="install-app-help" role="status" className="rounded-xl border border-line bg-card px-3 py-2 text-xs leading-5 text-muted">
          {HELP[platform]}
        </p>
      )}
    </>
  );
}
