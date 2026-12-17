import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const LINES = [
  'Your word for today is ready. It takes ten seconds.',
  'One new word, then get on with your day.',
  'A small word habit beats a big plan. Today\u2019s word is waiting.',
  'Keep your streak going with today\u2019s words.',
];

export async function scheduleDailyReminder(hour: number, minute: number): Promise<boolean> {
  try {
    const perm = await Notifications.getPermissionsAsync();
    let granted = perm.granted;
    if (!granted && perm.canAskAgain) granted = (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return false;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('daily', { name: 'Daily word', importance: Notifications.AndroidImportance.DEFAULT });
    }
    await Notifications.cancelScheduledNotificationAsync('daily-word').catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: 'daily-word',
      content: { title: 'Lexora', body: LINES[Math.floor(Math.random() * LINES.length)] },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'daily' },
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelReminders() {
  try {
    await Notifications.cancelScheduledNotificationAsync('daily-word');
  } catch {}
}

export function timeLabel(hour: number, minute: number) {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${`${minute}`.padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

// Sent the day before a free trial turns into a paid plan, as the paywall promises.
export async function scheduleTrialReminder(trialDays: number) {
  try {
    const perm = await Notifications.getPermissionsAsync();
    let granted = perm.granted;
    if (!granted && perm.canAskAgain) granted = (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('daily', { name: 'Daily word', importance: Notifications.AndroidImportance.DEFAULT });
    }
    const when = new Date(Date.now() + Math.max(1, trialDays - 1) * 24 * 60 * 60 * 1000);
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Your Lexora trial ends tomorrow', body: 'Keep Premium, or cancel any time in your store subscriptions before then.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'daily' },
    });
  } catch {}
}
