import { Workout } from '../store/types';
import { fmtNum, toUnit, Unit } from './units';

const DAY = 86400000;
export const dayKey = (t: number) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const startOfDay = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

export const doneSets = (w: Workout) => w.exercises.flatMap((e) => e.sets.filter((s) => s.done));
export const volume = (w: Workout) => doneSets(w).reduce((a, s) => a + s.kg * s.reps, 0);
export const setCount = (w: Workout) => doneSets(w).length;

/** Serie aufeinanderfolgender Trainingstage. Heute noch nicht trainiert zählt nicht als Bruch. */
export function streak(history: Workout[], now = Date.now()) {
  const days = new Set(history.map((w) => dayKey(w.startedAt)));
  let t = startOfDay(now);
  if (!days.has(dayKey(t))) t -= DAY;
  let n = 0;
  while (days.has(dayKey(t))) { n++; t -= DAY; }
  return n;
}

export function daysSinceLast(history: Workout[], now = Date.now()) {
  if (!history.length) return null;
  const last = Math.max(...history.map((w) => w.startedAt));
  return Math.round((startOfDay(now) - startOfDay(last)) / DAY);
}

export const xpOf = (history: Workout[]) => history.reduce((a, w) => a + 50 + setCount(w) * 5, 0);
export function level(xp: number) {
  const lv = Math.floor(Math.sqrt(xp / 100)) + 1;
  const base = (lv - 1) ** 2 * 100, next = lv ** 2 * 100;
  return { lv, into: xp - base, need: next - base };
}

/** Trainingstage der aktuellen Woche (Mo = 0). */
export function weekDots(history: Workout[], now = Date.now()) {
  const d = new Date(now); const dow = (d.getDay() + 6) % 7;
  const mon = startOfDay(now) - dow * DAY;
  const days = new Set(history.map((w) => dayKey(w.startedAt)));
  return Array.from({ length: 7 }, (_, i) => ({ done: days.has(dayKey(mon + i * DAY)), today: i === dow }));
}

export const est1rm = (kg: number, reps: number) => (reps <= 1 ? kg : kg * (1 + reps / 30));

export function records(history: Workout[]) {
  const best: Record<string, { kg: number; reps: number; e1rm: number; at: number }> = {};
  for (const w of history) for (const ex of w.exercises) for (const s of ex.sets) {
    if (!s.done || s.reps <= 0) continue;
    const e = est1rm(s.kg, s.reps);
    const cur = best[ex.exerciseId];
    if (!cur || e > cur.e1rm || (s.kg === 0 && s.reps > cur.reps && cur.kg === 0)) best[ex.exerciseId] = { kg: s.kg, reps: s.reps, e1rm: e, at: w.startedAt };
  }
  return best;
}

/** Letzte Werte einer Übung, um neue Sätze vorzubelegen. */
export function lastSet(history: Workout[], exerciseId: string) {
  for (const w of [...history].sort((a, b) => b.startedAt - a.startedAt))
    for (const ex of w.exercises) if (ex.exerciseId === exerciseId) {
      const s = [...ex.sets].reverse().find((x) => x.done);
      if (s) return { kg: s.kg, reps: s.reps };
    }
  return null;
}

export const fmtDuration = (ms: number) => {
  const m = Math.max(0, Math.floor(ms / 60000)); const s = Math.max(0, Math.floor(ms / 1000) % 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}:${String(s).padStart(2, '0')}`;
};
export const fmtKg = (n: number, unit: Unit = 'kg') => {
  if (unit === 'lb') return `${Math.round(toUnit(n, 'lb')).toLocaleString('de-DE')} lb`;
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')} t` : `${Math.round(n)} kg`;
};

/** Die Sätze der Übung aus den letzten n Workouts, neueste zuerst. */
export function recentSessions(history: Workout[], exerciseId: string, n = 5) {
  return [...history]
    .sort((a, b) => b.startedAt - a.startedAt)
    .flatMap((w) => {
      const ex = w.exercises.find((e) => e.exerciseId === exerciseId);
      const sets = ex ? ex.sets.filter((x) => x.done) : [];
      return sets.length ? [{ at: w.startedAt, sets }] : [];
    })
    .slice(0, n);
}

export const fmtSet = (s: { kg: number; reps: number }, timed?: boolean, unit: Unit = 'kg') =>
  `${s.kg > 0 ? `${fmtNum(toUnit(s.kg, unit))} ${unit} × ` : ''}${s.reps}${timed ? ' s' : ''}`;
