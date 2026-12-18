import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { dayKey, daysSinceLast } from './stats';
import { Reminders, Workout } from '../store/types';

export const remindersSupported = Platform.OS !== 'web';
const CHANNEL = 'training';
const HORIZON_DAYS = 28; // So weit im Voraus wird geplant; bei jedem App-Start und nach jedem Workout neu.
const DAY = 86400000;

if (remindersSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

const NORMAL = [
  'Heute ist Trainingstag. Ich stehe schon bereit.',
  'Na? Das Eisen wartet. Ich auch.',
  'Zeit zu heben. Ich hab sogar die Schuhe an.',
  'Kurzer Check: Wann bist du zuletzt gerannt, gehoben, gezogen? Eben.',
  'Training ruft. Ich wiege 20 kg und warte.',
];
const ANNOYED = [
  'Ich staube schon ein. Training?',
  'Das Sofa führt gerade 3:0. Zeit für ein Comeback.',
  'Ich warte. Ich bin schwer zu übersehen.',
];
const SAD = [
  'Dein Streak ist weg. Ich bin nicht enttäuscht. Doch, bin ich.',
  'Es ist eine Woche her. Ich vermisse dich. Und die Hanteln.',
];
const FIRST = ['Bereit für dein erstes Training? Ich bin es.', 'Heute geht’s los. Ein Satz reicht für den Anfang.'];

export function reminderText(daysSince: number | null, n: number) {
  const pool = daysSince === null ? FIRST : daysSince >= 7 ? SAD : daysSince >= 3 ? ANNOYED : NORMAL;
  return pool[n % pool.length];
}

/** Fragt bei Bedarf nach der Erlaubnis. true = Benachrichtigungen sind erlaubt. */
export async function ensurePermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
  return p.granted;
}

export async function sendTestNotification() {
  if (!remindersSupported) return;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Hantel', body: reminderText(0, Math.floor(Math.random() * 5)) },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
  });
}

/**
 * Plant die Erinnerungen der nächsten Tage neu (einzelne Termine statt Wochen-Wiederholung).
 * So entfällt die Erinnerung an Tagen, an denen schon trainiert wurde, und der Ton passt zur Pause.
 */
export async function syncReminders(r: Reminders, history: Workout[], now = Date.now()) {
  if (!remindersSupported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!r.enabled || !r.days.some(Boolean)) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Trainings-Erinnerungen',
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const trained = new Set(history.map((w) => dayKey(w.startedAt)));
  const lastDay = history.length ? Math.max(...history.map((w) => w.startedAt)) : null;
  const since0 = daysSinceLast(history, now);

  let n = 0;
  for (let k = 0; k < HORIZON_DAYS; k++) {
    const d = new Date(now + k * DAY);
    d.setHours(r.hour, r.minute, 0, 0);
    if (d.getTime() <= now) continue;
    if (!r.days[(d.getDay() + 6) % 7]) continue;       // Mo = 0
    if (trained.has(dayKey(d.getTime()))) continue;     // heute schon trainiert
    const since = lastDay === null ? null : since0 === null ? null : Math.round((d.getTime() - lastDay) / DAY);
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Hantel', body: reminderText(since, n++), ...(Platform.OS === 'android' ? { channelId: CHANNEL } : {}) },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: d },
    });
  }
}
