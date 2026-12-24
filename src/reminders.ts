import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const LINES = [
  'Your plan is ready. Breakfast first, everything else after.',
  'One small thing for you today. Come and pick it.',
  'How are you, really? It takes ten seconds to say.',
  'A new petal opened today. Come and see.',
];

async function allowed() {
  const perm = await Notifications.getPermissionsAsync();
  let granted = perm.granted;
  if (!granted && perm.canAskAgain) granted = (await Notifications.requestPermissionsAsync()).granted;
  if (granted && Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily', { name: 'Daily plan', importance: Notifications.AndroidImportance.DEFAULT });
  }
  return granted;
}

export async function scheduleDailyReminder(hour: number, minute: number): Promise<boolean> {
  try {
    if (!(await allowed())) return false;
    await Notifications.cancelScheduledNotificationAsync('daily-plan').catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: 'daily-plan',
      content: { title: 'Ovella', body: LINES[Math.floor(Math.random() * LINES.length)] },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'daily' },
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelReminders() {
  try {
    await Notifications.cancelScheduledNotificationAsync('daily-plan');
  } catch {}
}

export function timeLabel(hour: number, minute: number) {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${`${minute}`.padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

// Apple needs a cancellation at least 24 hours before a trial ends, so a reminder on the
// last day would come too late to be useful. This one goes out two days before the end.
export const trialReminderDay = (trialDays: number) => Math.max(1, trialDays - 2);

export async function scheduleTrialReminder(trialDays: number) {
  try {
    if (!(await allowed())) return;
    const when = new Date(Date.now() + trialReminderDay(trialDays) * 24 * 60 * 60 * 1000);
    await Notifications.scheduleNotificationAsync({
      identifier: 'trial-ending',
      content: { title: 'Your Ovella Plus trial ends in 2 days', body: 'Happy? Do nothing. Not for you? Cancel today in your store subscriptions and you won\u2019t be charged.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'daily' },
    });
  } catch {}
}
