import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Reminders show on the lock screen, so they never mention gentle mode or anything she has written.
const LINES = {
  morning: ['A verse to begin the day.', 'Your morning verse is waiting.', 'Five quiet minutes with the Quran.'],
  evening: ['A few verses before you sleep?', 'Pick up where you left off.', 'A quiet moment to end the day.'],
};
type Slot = keyof typeof LINES;
// 1.0 used "daily-read" for its only reminder. It stays the main one, so updating never doubles up.
const IDS = { main: 'daily-read', second: 'daily-second' };

async function allowed() {
  const perm = await Notifications.getPermissionsAsync();
  let granted = perm.granted;
  if (!granted && perm.canAskAgain) granted = (await Notifications.requestPermissionsAsync()).granted;
  if (granted && Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily', { name: 'Daily reminder', importance: Notifications.AndroidImportance.DEFAULT });
  }
  return granted;
}

export async function scheduleDailyReminder(hour: number, minute: number, which: keyof typeof IDS = 'main'): Promise<boolean> {
  try {
    if (!(await allowed())) return false;
    const slot: Slot = hour < 15 ? 'morning' : 'evening';
    const lines = LINES[slot];
    await Notifications.cancelScheduledNotificationAsync(IDS[which]).catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: IDS[which],
      content: { title: 'Ayelle', body: lines[Math.floor(Math.random() * lines.length)] },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'daily' },
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelReminder(which: keyof typeof IDS) {
  try {
    await Notifications.cancelScheduledNotificationAsync(IDS[which]);
  } catch {}
}

export function timeLabel(hour: number, minute: number) {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${`${minute}`.padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

// Sent the day before a free week turns into a paid plan, as the paywall promises.
// Returns false when notifications are off, so the paywall never promises a reminder it can't send.
export async function scheduleTrialReminder(trialDays: number): Promise<boolean> {
  try {
    if (!(await allowed())) return false;
    const when = new Date(Date.now() + Math.max(1, trialDays - 1) * 24 * 60 * 60 * 1000);
    await Notifications.scheduleNotificationAsync({
      identifier: 'trial-end',
      content: { title: 'Your free week ends tomorrow', body: 'Keep Ayelle Premium, or cancel in your store subscriptions before it renews.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'daily' },
    });
    return true;
  } catch {
    return false;
  }
}
