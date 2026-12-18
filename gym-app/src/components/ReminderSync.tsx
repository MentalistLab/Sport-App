import { useEffect } from 'react';
import { syncReminders } from '../lib/reminders';
import { useStore } from '../store/store';

/** Hält die geplanten Erinnerungen aktuell (Einstellungen oder Verlauf geändert, App gestartet). */
export function ReminderSync() {
  const { state } = useStore();
  const { loaded, history, settings } = state;
  const r = settings.reminders;
  const key = JSON.stringify(r);
  const last = history.length ? Math.max(...history.map((w) => w.startedAt)) : 0;
  useEffect(() => {
    if (!loaded) return;
    syncReminders(r, history).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, key, last, history.length]);
  return null;
}
