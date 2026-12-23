import { Fraunces, Instrument_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const display = Fraunces({ subsets: ['latin'], variable: '--font-display-var', axes: ['opsz'] });
const body = Instrument_Sans({ subsets: ['latin'], variable: '--font-body-var' });

export const metadata = {
  title: { default: 'MEDNEXA - Verified specialists, booked in minutes', template: '%s | MEDNEXA' },
  description: 'Find verified medical specialists, pick a guaranteed slot, pay securely and consult in person or online.',
  applicationName: 'MedNexa',
  appleWebApp: { capable: true, title: 'MedNexa', statusBarStyle: 'default' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f9f8' },
    { media: '(prefers-color-scheme: dark)', color: '#09131f' },
  ],
};

const themeScript = `try{var t=localStorage.getItem('cs_theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}`;
// Android Chrome can offer installation before React hydrates, so hold the event for the install button
const installPromptScript = `window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__mednexaInstallPrompt=e});`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: installPromptScript }} />
      </head>
      <body>
        <Providers>
          <Navbar />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
          <Toaster position="top-right" richColors closeButton />
        </Providers>
      </body>
    </html>
  );
}
