import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { runSync } from '../lib/sync';
import { supabase } from '../lib/supabase';
import { useAuth } from './auth';
import { useStore } from './store';

type Status = { state: 'off' | 'idle' | 'syncing' | 'ok' | 'error'; at: number | null; error: string | null };
type Ctx = Status & { syncNow: () => Promise<void> };
const SyncCtx = createContext<Ctx | null>(null);

/** Gleicht beim Anmelden, beim Zurückkehren in die App und kurz nach lokalen Änderungen ab. */
export function SyncProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const store = useStore();
  const { state, applySync } = store;
  const userId = session?.user.id ?? null;
  const [status, setStatus] = useState<Status>({ state: 'off', at: null, error: null });
  const stateRef = useRef(state);
  const running = useRef(false);
  const again = useRef(false);
  useEffect(() => { stateRef.current = state; });

  // Die eigentliche Arbeit liegt in einer Referenz, damit sie sich selbst erneut anstoßen kann.
  const work = useRef<() => Promise<void>>(async () => {});
  useEffect(() => {
    work.current = async () => {
      const s = stateRef.current;
      if (!userId || !s.loaded) return;
      if (running.current) { again.current = true; return; }
      running.current = true;
      setStatus((p) => ({ ...p, state: 'syncing', error: null }));
      try {
        const delta = await runSync(supabase, userId, { history: s.history, routines: s.routines, settings: s.settings, tombstones: s.tombstones, sync: s.sync });
        applySync(delta);
        setStatus({ state: 'ok', at: Date.now(), error: null });
      } catch (e) {
        const msg = e instanceof Error ? e.message : (e as { message?: string })?.message ?? 'Unbekannter Fehler';
        setStatus((p) => ({ state: 'error', at: p.at, error: /fetch|network/i.test(msg) ? 'Keine Verbindung' : msg }));
      } finally {
        running.current = false;
        if (again.current) { again.current = false; setTimeout(() => { work.current(); }, 500); }
      }
    };
  });
  const syncNow = useCallback(() => work.current(), []);

  // Anmelden / App-Start mit Konto
  useEffect(() => {
    if (userId && state.loaded) syncNow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, state.loaded]);

  // Lokale Änderungen: kurz warten, dann hochladen
  useEffect(() => {
    if (!userId || !state.loaded) return;
    const t = setTimeout(() => { syncNow(); }, 2500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.history, state.routines, state.settings, state.tombstones]);

  // Zurück in der App
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') syncNow(); });
    return () => sub.remove();
  }, [syncNow]);

  const api = useMemo<Ctx>(() => ({ ...status, state: userId ? status.state : 'off', syncNow }), [status, userId, syncNow]);
  return <SyncCtx.Provider value={api}>{children}</SyncCtx.Provider>;
}

export const useSync = () => {
  const c = useContext(SyncCtx);
  if (!c) throw new Error('SyncProvider fehlt');
  return c;
};
