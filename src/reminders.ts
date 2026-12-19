import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const LINES = [
  'Your plan for today is ready. Breakfast first.',
  'Small steps count. Open today\u2019s plan.',
  'How are you feeling today? A 10-second log helps you spot patterns.',
  'Today\u2019s gentle movement is waiting. Ten minutes is enough.',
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

// Sent the day before a free trial turns into a paid plan, as the paywall promises.
export async function scheduleTrialReminder(trialDays: number) {
  try {
    if (!(await allowed())) return;
    const when = new Date(Date.now() + Math.max(1, trialDays - 1) * 24 * 60 * 60 * 1000);
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Your Ovella trial ends tomorrow', body: 'Keep your plan, or cancel any time in your store subscriptions before then.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'daily' },
    });
  } catch {}
}
