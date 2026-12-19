import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const LINES = [
  'Ten minutes, your floor. Ready when you are.',
  'Your Pilates is waiting. Short and quiet today.',
  'A little core, a little calm. Shall we?',
];

export async function setReminder(hour: number, minute: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return false;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('daily', { name: 'Daily reminder', importance: Notifications.AndroidImportance.DEFAULT });
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Matlet', body: LINES[new Date().getDate() % LINES.length] },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'daily' },
    });
    return true;
  } catch {
    return false;
  }
}

export async function clearReminder() {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {}
}

export function fmtTime(h: number, m: number) {
  const ap = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ap}`;
}
