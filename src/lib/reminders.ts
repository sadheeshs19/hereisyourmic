import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const ID = 'sundew-daily-checkin';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
  });
}

const LINES = [
  'How was today? A 10-second check-in keeps you on track.',
  'Time for your evening check-in. Every day counts, whatever the number.',
  'Quick check-in: alcohol-free day, or a drink or two?',
];

// Asks for permission and schedules one daily reminder. Returns false if not allowed.
export async function scheduleDaily(hour: number, minute: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const perm = await Notifications.getPermissionsAsync();
  let granted = perm.granted;
  if (!granted) granted = (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return false;
  await cancelDaily();
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('checkin', { name: 'Daily check-in', importance: Notifications.AndroidImportance.DEFAULT });
  }
  await Notifications.scheduleNotificationAsync({
    identifier: ID,
    content: { title: 'Sundew', body: LINES[Math.floor(Math.random() * LINES.length)] },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'checkin' },
  });
  return true;
}

export async function cancelDaily(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(ID).catch(() => {});
}
