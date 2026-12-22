'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { toast } from 'sonner';
import { api } from '@/lib/api';

const AuthCtx = createContext(null);
const ThemeCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);
export const useTheme = () => useContext(ThemeCtx);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Restore the session on every load so refreshing a private route keeps you signed in
  useEffect(() => {
    const token = localStorage.getItem('cs_token');
    if (!token) return setLoading(false);
    api('/auth/me', { token })
      .then((d) => setUser(d.user))
      .catch((e) => {
        if (e.status === 401 || e.status === 403) localStorage.removeItem('cs_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback((token, u) => {
    localStorage.setItem('cs_token', token);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cs_token');
    setUser(null);
    toast.success('You have been logged out.');
    router.push('/');
  }, [router]);

  return <AuthCtx.Provider value={{ user, setUser, loading, login, logout }}>{children}</AuthCtx.Provider>;
}

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  useEffect(() => setTheme(document.documentElement.dataset.theme || 'light'), []);
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem('cs_theme', next);
  };
  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>;
}

export default function Providers({ children }) {
  const gid = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const tree = (
    <ThemeProvider>
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  );
  return gid ? <GoogleOAuthProvider clientId={gid}>{tree}</GoogleOAuthProvider> : tree;
}
