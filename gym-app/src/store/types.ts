export type SetEntry = { kg: number; reps: number; done: boolean };
export type WorkoutExercise = { exerciseId: string; sets: SetEntry[] };
export type Workout = {
  id: string;
  name: string;
  startedAt: number;
  endedAt?: number;
  exercises: WorkoutExercise[];
};
export type State = { loaded: boolean; history: Workout[]; active: Workout | null };
