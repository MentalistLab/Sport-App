export type SetEntry = { kg: number; reps: number; done: boolean };
export type WorkoutExercise = { exerciseId: string; sets: SetEntry[] };
export type Workout = {
  id: string;
  name: string;
  startedAt: number;
  endedAt?: number;
  exercises: WorkoutExercise[];
  updatedAt?: number; // für den Abgleich zwischen Geräten (Unix-ms)
};
export type Routine = { id: string; name: string; exerciseIds: string[]; updatedAt?: number };
export type Reminders = { enabled: boolean; days: boolean[]; hour: number; minute: number };
export type Settings = { unit: 'kg' | 'lb'; restSec: number; name: string; reminders: Reminders; updatedAt?: number };
export const DEFAULT_SETTINGS: Settings = {
  unit: 'kg', restSec: 90, name: '',
  reminders: { enabled: false, days: [true, false, true, false, true, false, false], hour: 18, minute: 0 },
};
/** Gelöschtes Element, das noch an den Server gemeldet werden muss. */
export type Tombstone = { kind: 'workout' | 'routine'; id: string; at: number };
export type SyncMeta = { userId: string | null; lastPull: string | null; lastPush: number };
export const DEFAULT_SYNC: SyncMeta = { userId: null, lastPull: null, lastPush: 0 };
export type State = {
  loaded: boolean; history: Workout[]; active: Workout | null; routines: Routine[]; settings: Settings;
  tombstones: Tombstone[]; sync: SyncMeta;
};
/** Ergebnis eines Abgleichs mit dem Server; wird auf den aktuellen Stand angewendet. */
export type SyncDelta = {
  userId: string; wipe: boolean;
  upsertWorkouts: Workout[]; deleteWorkoutIds: string[];
  upsertRoutines: Routine[]; deleteRoutineIds: string[];
  settings: Settings | null;
  lastPull: string | null; lastPush: number; pushed: Tombstone[];
};
