import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { lastSet } from '../lib/stats';
import { DEFAULT_SETTINGS, DEFAULT_SYNC, Routine, SetEntry, Settings, State, SyncDelta, SyncMeta, Tombstone, Workout } from './types';

const KEY = 'hantel:v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

type Action =
  | { t: 'load'; history: Workout[]; active: Workout | null; routines: Routine[]; settings: Settings; tombstones: Tombstone[]; sync: SyncMeta }
  | { t: 'applySync'; delta: SyncDelta }
  | { t: 'clearSyncMeta' }
  | { t: 'settings'; patch: Partial<Settings> }
  | { t: 'reset' }
  | { t: 'saveRoutine'; routine: Routine }
  | { t: 'deleteRoutine'; id: string }
  | { t: 'start'; name: string; exerciseIds: string[]; history: Workout[] }
  | { t: 'addExercise'; id: string; history: Workout[] }
  | { t: 'removeExercise'; i: number }
  | { t: 'addSet'; i: number }
  | { t: 'updateSet'; i: number; j: number; patch: Partial<SetEntry> }
  | { t: 'removeSet'; i: number; j: number }
  | { t: 'finish' }
  | { t: 'discard' }
  | { t: 'deleteWorkout'; id: string };

const newSets = (history: Workout[], id: string): SetEntry[] => {
  const l = lastSet(history, id) ?? { kg: 0, reps: 0 };
  return [{ ...l, done: false }];
};

function reducer(s: State, a: Action): State {
  const act = s.active;
  const upd = (fn: (w: Workout) => Workout): State => (act ? { ...s, active: fn(act) } : s);
  switch (a.t) {
    case 'load': return { loaded: true, history: a.history, active: a.active, routines: a.routines, settings: a.settings, tombstones: a.tombstones, sync: a.sync };
    case 'settings': return { ...s, settings: { ...s.settings, ...a.patch, updatedAt: Date.now() } };
    case 'reset': {
      const at = Date.now();
      const dead: Tombstone[] = [...s.history.map((w) => ({ kind: 'workout' as const, id: w.id, at })), ...s.routines.map((r) => ({ kind: 'routine' as const, id: r.id, at }))];
      return { ...s, history: [], active: null, routines: [], tombstones: [...s.tombstones, ...dead] };
    }
    case 'saveRoutine': {
      const r = { ...a.routine, updatedAt: Date.now() };
      return { ...s, routines: s.routines.some((x) => x.id === r.id) ? s.routines.map((x) => (x.id === r.id ? r : x)) : [...s.routines, r] };
    }
    case 'deleteRoutine': return { ...s, routines: s.routines.filter((r) => r.id !== a.id), tombstones: [...s.tombstones, { kind: 'routine', id: a.id, at: Date.now() }] };
    case 'applySync': return applySync(s, a.delta);
    case 'clearSyncMeta': return { ...s, sync: DEFAULT_SYNC };
    case 'start':
      return { ...s, active: { id: uid(), name: a.name, startedAt: Date.now(), exercises: a.exerciseIds.map((id) => ({ exerciseId: id, sets: newSets(a.history, id) })) } };
    case 'addExercise': return upd((w) => ({ ...w, exercises: [...w.exercises, { exerciseId: a.id, sets: newSets(a.history, a.id) }] }));
    case 'removeExercise': return upd((w) => ({ ...w, exercises: w.exercises.filter((_, i) => i !== a.i) }));
    case 'addSet': return upd((w) => ({
      ...w, exercises: w.exercises.map((e, i) => {
        if (i !== a.i) return e;
        const p = e.sets[e.sets.length - 1];
        return { ...e, sets: [...e.sets, { kg: p?.kg ?? 0, reps: p?.reps ?? 0, done: false }] };
      }),
    }));
    case 'updateSet': return upd((w) => ({
      ...w, exercises: w.exercises.map((e, i) => (i !== a.i ? e : { ...e, sets: e.sets.map((x, j) => (j === a.j ? { ...x, ...a.patch } : x)) })),
    }));
    case 'removeSet': return upd((w) => ({
      ...w, exercises: w.exercises.map((e, i) => (i !== a.i ? e : { ...e, sets: e.sets.filter((_, j) => j !== a.j) })),
    }));
    case 'finish': {
      if (!act) return s;
      const exercises = act.exercises.map((e) => ({ ...e, sets: e.sets.filter((x) => x.done) })).filter((e) => e.sets.length);
      if (!exercises.length) return { ...s, active: null };
      const now = Date.now();
      return { ...s, active: null, history: [{ ...act, exercises, endedAt: now, updatedAt: now }, ...s.history] };
    }
    case 'discard': return { ...s, active: null };
    case 'deleteWorkout': return { ...s, history: s.history.filter((w) => w.id !== a.id), tombstones: [...s.tombstones, { kind: 'workout', id: a.id, at: Date.now() }] };
  }
}

/** Wendet ein Abgleich-Ergebnis auf den aktuellen Stand an. Unveränderte Teile behalten ihre Referenz. */
function applySync(s: State, d: SyncDelta): State {
  let base = s;
  if (d.wipe) base = { ...s, history: [], routines: [], active: null, tombstones: [], settings: { ...s.settings, updatedAt: 0 } };
  const dropW = new Set(d.deleteWorkoutIds), dropR = new Set(d.deleteRoutineIds);
  const newer = (local: { updatedAt?: number } | undefined, remote: { updatedAt?: number }) => !local || (local.updatedAt ?? 0) < (remote.updatedAt ?? 0);

  let history = base.history;
  if (dropW.size && history.some((w) => dropW.has(w.id))) history = history.filter((w) => !dropW.has(w.id));
  const upW = d.upsertWorkouts.filter((r) => newer(history.find((w) => w.id === r.id), r));
  if (upW.length) history = [...history.filter((w) => !upW.some((r) => r.id === w.id)), ...upW].sort((x, y) => y.startedAt - x.startedAt);

  let routines = base.routines;
  if (dropR.size && routines.some((r) => dropR.has(r.id))) routines = routines.filter((r) => !dropR.has(r.id));
  const upR = d.upsertRoutines.filter((r) => newer(routines.find((x) => x.id === r.id), r));
  if (upR.length) routines = [...routines.map((x) => upR.find((r) => r.id === x.id) ?? x), ...upR.filter((r) => !routines.some((x) => x.id === r.id))];

  const settings = d.settings && newer(base.settings, d.settings) ? { ...base.settings, ...d.settings } : base.settings;
  const tombstones = d.pushed.length ? base.tombstones.filter((t) => !d.pushed.some((p) => p.kind === t.kind && p.id === t.id && p.at === t.at)) : base.tombstones;
  return { ...base, history, routines, settings, tombstones, sync: { userId: d.userId, lastPull: d.lastPull, lastPush: d.lastPush } };
}

type Ctx = {
  state: State;
  start: (name: string, exerciseIds: string[]) => void;
  addExercise: (id: string) => void;
  removeExercise: (i: number) => void;
  addSet: (i: number) => void;
  updateSet: (i: number, j: number, patch: Partial<SetEntry>) => void;
  removeSet: (i: number, j: number) => void;
  finish: () => Workout | null;
  discard: () => void;
  deleteWorkout: (id: string) => void;
  saveRoutine: (name: string, exerciseIds: string[], id?: string) => void;
  deleteRoutine: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  resetData: () => void;
  applySync: (delta: SyncDelta) => void;
  clearSyncMeta: () => void;
};
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { loaded: false, history: [], active: null, routines: [], settings: DEFAULT_SETTINGS, tombstones: [], sync: DEFAULT_SYNC });

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const d = raw ? JSON.parse(raw) : null;
        // Ältere Speicherstände haben noch keine Zeitstempel: einmalig nachtragen, damit sie abgeglichen werden können.
        const now = Date.now();
        const history = (d?.history ?? []).map((w: Workout) => ({ ...w, updatedAt: w.updatedAt ?? w.endedAt ?? w.startedAt }));
        const routines = (d?.routines ?? []).map((r: Routine) => ({ ...r, updatedAt: r.updatedAt ?? now }));
        const settings = { ...DEFAULT_SETTINGS, ...(d?.settings ?? {}) };
        settings.updatedAt = settings.updatedAt ?? 0;
        dispatch({ t: 'load', history, active: d?.active ?? null, routines, settings, tombstones: d?.tombstones ?? [], sync: { ...DEFAULT_SYNC, ...(d?.sync ?? {}) } });
      })
      .catch(() => dispatch({ t: 'load', history: [], active: null, routines: [], settings: DEFAULT_SETTINGS, tombstones: [], sync: DEFAULT_SYNC }));
  }, []);

  useEffect(() => {
    if (!state.loaded) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ history: state.history, active: state.active, routines: state.routines, settings: state.settings, tombstones: state.tombstones, sync: state.sync })).catch(() => {});
  }, [state.history, state.active, state.routines, state.settings, state.tombstones, state.sync, state.loaded]);

  const api = useMemo<Ctx>(() => ({
    state,
    start: (name, exerciseIds) => dispatch({ t: 'start', name, exerciseIds, history: state.history }),
    addExercise: (id) => dispatch({ t: 'addExercise', id, history: state.history }),
    removeExercise: (i) => dispatch({ t: 'removeExercise', i }),
    addSet: (i) => dispatch({ t: 'addSet', i }),
    updateSet: (i, j, patch) => dispatch({ t: 'updateSet', i, j, patch }),
    removeSet: (i, j) => dispatch({ t: 'removeSet', i, j }),
    finish: () => {
      const a = state.active;
      dispatch({ t: 'finish' });
      return a ? { ...a, exercises: a.exercises.map((e) => ({ ...e, sets: e.sets.filter((x) => x.done) })).filter((e) => e.sets.length), endedAt: Date.now() } : null;
    },
    discard: () => dispatch({ t: 'discard' }),
    deleteWorkout: (id) => dispatch({ t: 'deleteWorkout', id }),
    saveRoutine: (name, exerciseIds, id) => dispatch({ t: 'saveRoutine', routine: { id: id ?? uid(), name: name.trim() || 'Meine Routine', exerciseIds } }),
    deleteRoutine: (id) => dispatch({ t: 'deleteRoutine', id }),
    setSettings: (patch) => dispatch({ t: 'settings', patch }),
    resetData: () => dispatch({ t: 'reset' }),
    applySync: (delta) => dispatch({ t: 'applySync', delta }),
    clearSyncMeta: () => dispatch({ t: 'clearSyncMeta' }),
  }), [state]);

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>;
}

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider fehlt');
  return c;
};
