import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { lastSet } from '../lib/stats';
import { DEFAULT_SETTINGS, Routine, SetEntry, Settings, State, Workout } from './types';

const KEY = 'hantel:v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

type Action =
  | { t: 'load'; history: Workout[]; active: Workout | null; routines: Routine[]; settings: Settings }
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
    case 'load': return { loaded: true, history: a.history, active: a.active, routines: a.routines, settings: a.settings };
    case 'settings': return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'reset': return { ...s, history: [], active: null, routines: [] };
    case 'saveRoutine': return { ...s, routines: s.routines.some((r) => r.id === a.routine.id) ? s.routines.map((r) => (r.id === a.routine.id ? a.routine : r)) : [...s.routines, a.routine] };
    case 'deleteRoutine': return { ...s, routines: s.routines.filter((r) => r.id !== a.id) };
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
      return { ...s, active: null, history: [{ ...act, exercises, endedAt: Date.now() }, ...s.history] };
    }
    case 'discard': return { ...s, active: null };
    case 'deleteWorkout': return { ...s, history: s.history.filter((w) => w.id !== a.id) };
  }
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
};
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { loaded: false, history: [], active: null, routines: [], settings: DEFAULT_SETTINGS });

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const d = raw ? JSON.parse(raw) : null;
        dispatch({ t: 'load', history: d?.history ?? [], active: d?.active ?? null, routines: d?.routines ?? [], settings: { ...DEFAULT_SETTINGS, ...(d?.settings ?? {}) } });
      })
      .catch(() => dispatch({ t: 'load', history: [], active: null, routines: [], settings: DEFAULT_SETTINGS }));
  }, []);

  useEffect(() => {
    if (!state.loaded) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ history: state.history, active: state.active, routines: state.routines, settings: state.settings })).catch(() => {});
  }, [state.history, state.active, state.routines, state.settings, state.loaded]);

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
  }), [state]);

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>;
}

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider fehlt');
  return c;
};
