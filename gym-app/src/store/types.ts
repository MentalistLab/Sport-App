export type SetEntry = { kg: number; reps: number; done: boolean };
export type WorkoutExercise = { exerciseId: string; sets: SetEntry[] };
export type Workout = {
  id: string;
  name: string;
  startedAt: number;
  endedAt?: number;
  exercises: WorkoutExercise[];
};
export type Routine = { id: string; name: string; exerciseIds: string[] };
export type Settings = { unit: 'kg' | 'lb'; restSec: number; name: string };
export const DEFAULT_SETTINGS: Settings = { unit: 'kg', restSec: 90, name: '' };
export type State = { loaded: boolean; history: Workout[]; active: Workout | null; routines: Routine[]; settings: Settings };
