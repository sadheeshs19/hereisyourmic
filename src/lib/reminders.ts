import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { hijriFor } from './hijri';
import { calcOf, type State } from './store';
import { addDays, clock, dayTimes, PRAYER_NAME, PRAYERS, valid, wall, weekday } from './times';

// iOS keeps at most 64 pending local notifications per app, so we plan as far ahead
// as fits and refill every time the app opens.
const MAX = 58;
const PREFIX = 'w:';
type Planned = { at: Date; title: string; body: string };

export async function allowReminders(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.granted) return true;
    if (!p.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

export function plan(s: State, premium: boolean, from = new Date()): Planned[] {
  if (!s.place) return [];
  const { place } = s;
  const calc = calcOf(s);
  const out: Planned[] = [];
  const start = wall(from, place.tz);
  for (let i = -1; i < 21; i++) {
    const ymd = addDays(start, i);
    const t = dayTimes(place, calc, ymd);
    for (const p of PRAYERS) {
      if (!s.remind[p] || !valid(t[p])) continue;
      const time = clock(t[p], place.tz, s.h24);
      out.push({ at: t[p], title: `${PRAYER_NAME[p]}, ${time}`, body: `It is time for ${PRAYER_NAME[p]} in ${place.name}.` });
      const lead = premium ? (s.lead[p] ?? 0) : 0;
      if (lead) out.push({ at: new Date(t[p].getTime() - lead * 60000), title: `${PRAYER_NAME[p]} in ${lead} minutes`, body: `${time} in ${place.name}.` });
    }
    if (!premium) continue;
    if (s.suhoor && valid(t.fajr) && hijriFor(ymd, s.hijriShift)?.m === 9)
      out.push({ at: new Date(t.fajr.getTime() - s.suhoor * 60000), title: 'Suhoor', body: `Fajr is at ${clock(t.fajr, place.tz, s.h24)}.` });
    if (s.friday && weekday(ymd) === 5 && valid(t.dhuhr))
      out.push({ at: new Date(t.dhuhr.getTime() - 60 * 60000), title: 'Friday prayer', body: `Dhuhr is at ${clock(t.dhuhr, place.tz, s.h24)}. Check your mosque for its Jumuah time.` });
    if (s.verseHour !== null && valid(t.dhuhr)) {
      const noon = wall(t.dhuhr, place.tz);
      out.push({ at: new Date(t.dhuhr.getTime() + ((s.verseHour - noon.h) * 60 - noon.min) * 60000), title: 'Your verse for today', body: 'Open Waqtara to read it.' });
    }
  }
  return out.filter((x) => x.at.getTime() > from.getTime() + 5000).sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX);
}

let queue: Promise<unknown> = Promise.resolve();
let latest = 0;
// Runs one at a time; a newer request makes older queued ones skip.
export function syncReminders(s: State, premium: boolean) {
  if (Platform.OS === 'web') return;
  const mine = ++latest;
  queue = queue.then(async () => {
    if (mine !== latest) return;
    try {
      const old = await Notifications.getAllScheduledNotificationsAsync();
      await Promise.all(old.filter((n) => n.identifier.startsWith(PREFIX)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
      const items = plan(s, premium);
      if (!items.length || !(await Notifications.getPermissionsAsync()).granted) return;
      const last = items[items.length - 1].at;
      items.push({ at: new Date(last.getTime() + 60000), title: 'Keep your reminders coming', body: 'Open Waqtara once to set up the next days.' });
      for (const [i, n] of items.entries()) {
        await Notifications.scheduleNotificationAsync({
          identifier: `${PREFIX}${i}`,
          content: { title: n.title, body: n.body, sound: true },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.at },
        });
      }
    } catch {}
  });
}

// The day before a free trial becomes a paid plan, if notifications are already allowed.
export async function trialReminder(days: number) {
  if (Platform.OS === 'web' || days < 2) return;
  try {
    if (!(await Notifications.getPermissionsAsync()).granted) return;
    await Notifications.scheduleNotificationAsync({
      identifier: 'trial',
      content: { title: 'Your free trial ends tomorrow', body: 'Keep Waqtara Premium, or cancel in your Apple subscriptions.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + (days - 1) * 86400000) },
    });
  } catch {}
}
