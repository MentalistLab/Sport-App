import { Workout } from '../store/types';
import { daysSinceLast, dayKey, streak } from './stats';
import { Mood } from './mascot';

/** Welche Stimmung die Hantel auf dem Home-Screen zeigt. */
export function homeMood(history: Workout[], now = new Date()): Mood {
  const hour = now.getHours();
  const since = daysSinceLast(history, now.getTime());
  if (hour >= 22 || hour < 5) return 'tired';
  if (since === null) return 'wave';
  if (since >= 7) return 'sad';
  if (since >= 3) return 'annoyed';
  const trainedToday = history.some((w) => dayKey(w.startedAt) === dayKey(now.getTime()));
  const st = streak(history, now.getTime());
  if (trainedToday) return st >= 7 ? 'trophy' : 'celebrate';
  if (st >= 3) return 'proud';
  return 'neutral';
}
