import { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { supabase } from '../lib/supabase';

type Result = { ok: true; needsConfirm?: boolean } | { ok: false; error: string };
type Ctx = {
  session: Session | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<Result>;
  signUp: (email: string, password: string) => Promise<Result>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<Result>;
  resetPassword: (email: string) => Promise<Result>;
  exchangeCode: (code: string) => Promise<Result>;
  updatePassword: (password: string) => Promise<Result>;
};

/** Ziel der Links in E-Mails (öffnet die App bzw. die Web-Seite auf diesem Gerät). */
export const confirmUrl = () => Linking.createURL('auth-confirm');
export const resetUrl = () => Linking.createURL('auth-reset');
const AuthCtx = createContext<Ctx | null>(null);

export function germanError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'E-Mail oder Passwort stimmt nicht.';
  if (m.includes('email not confirmed')) return 'Bitte bestätige zuerst deine E-Mail-Adresse (Link in der Mail).';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Zu dieser E-Mail gibt es schon ein Konto. Melde dich an.';
  if (m.includes('password should be') || m.includes('weak')) return 'Das Passwort ist zu schwach. Nimm mindestens 8 Zeichen.';
  if (m.includes('valid email') || m.includes('invalid email')) return 'Bitte gib eine gültige E-Mail-Adresse ein.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Zu viele Versuche. Warte kurz und probier es dann nochmal.';
  if (m.includes('network') || m.includes('fetch')) return 'Keine Verbindung. Prüf dein Internet und versuch es nochmal.';
  return 'Das hat nicht geklappt. Versuch es bitte nochmal.';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); }).catch(() => setReady(true));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    // Token nur erneuern, solange die App im Vordergrund ist.
    const app = AppState.addEventListener('change', (st) => {
      if (st === 'active') supabase.auth.startAutoRefresh(); else supabase.auth.stopAutoRefresh();
    });
    supabase.auth.startAutoRefresh();
    return () => { sub.subscription.unsubscribe(); app.remove(); supabase.auth.stopAutoRefresh(); };
  }, []);

  const api = useMemo<Ctx>(() => ({
    session, ready,
    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      return error ? { ok: false, error: germanError(error.message) } : { ok: true };
    },
    signUp: async (email, password) => {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: confirmUrl() } });
      if (error) return { ok: false, error: germanError(error.message) };
      return { ok: true, needsConfirm: !data.session };
    },
    signOut: async () => { await supabase.auth.signOut(); },
    resetPassword: async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: resetUrl() });
      return error ? { ok: false, error: germanError(error.message) } : { ok: true };
    },
    exchangeCode: async (code) => {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      return error ? { ok: false, error: germanError(error.message) } : { ok: true };
    },
    updatePassword: async (password) => {
      const { error } = await supabase.auth.updateUser({ password });
      return error ? { ok: false, error: germanError(error.message) } : { ok: true };
    },
    deleteAccount: async () => {
      const { error } = await supabase.rpc('delete_my_account');
      if (error) return { ok: false, error: germanError(error.message) };
      await supabase.auth.signOut().catch(() => {});
      return { ok: true };
    },
  }), [session, ready]);

  return <AuthCtx.Provider value={api}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => {
  const c = useContext(AuthCtx);
  if (!c) throw new Error('AuthProvider fehlt');
  return c;
};
