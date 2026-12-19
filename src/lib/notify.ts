import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { HEALTH, Profile, healthWindow } from './puppy';

// Local notifications only. Nothing leaves the phone.

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const K_POTTY = 'wagling.notif.potty';
const K_HEALTH = 'wagling.notif.health';

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.HIGH,
    }).catch(() => {});
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

async function cancelStored(key: string) {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return;
  const ids: string[] = JSON.parse(raw);
  await Promise.all(ids.map(id => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));
  await AsyncStorage.removeItem(key);
}

function inWakingHours(p: Profile, t: number) {
  const d = new Date(t);
  const m = d.getHours() * 60 + d.getMinutes();
  const bed = p.bedMin > p.wakeMin ? p.bedMin : p.bedMin + 1440;
  const mm = m < p.wakeMin ? m + 1440 : m;
  return mm >= p.wakeMin && mm <= bed;
}

/** Schedules the next potty reminder at `at`, if that falls in waking hours. */
export async function schedulePotty(p: Profile, at: number) {
  await cancelStored(K_POTTY);
  if (at <= Date.now() + 60_000 || !inWakingHours(p, at)) return;
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: `Potty time for ${p.name}`, body: 'Take them to their spot, and treat right after they go.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'reminders' },
  });
  await AsyncStorage.setItem(K_POTTY, JSON.stringify([id]));
}

export async function cancelPotty() {
  await cancelStored(K_POTTY);
}

/** One reminder at 10 AM on the first day of each open health item. */
export async function scheduleHealth(p: Profile, done: Record<string, number>) {
  await cancelStored(K_HEALTH);
  const ids: string[] = [];
  const now = Date.now();
  for (const item of HEALTH) {
    if (done[item.id]) continue;
    const { from } = healthWindow(item, p);
    const d = new Date(from);
    d.setHours(10, 0, 0, 0);
    if (d.getTime() <= now) continue;
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: item.title, body: `${p.name} is due about now. ${item.note}` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: d.getTime(), channelId: 'reminders' },
    });
    ids.push(id);
  }
  await AsyncStorage.setItem(K_HEALTH, JSON.stringify(ids));
}

export async function cancelHealth() {
  await cancelStored(K_HEALTH);
}

export async function cancelAll() {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  await AsyncStorage.multiRemove([K_POTTY, K_HEALTH]).catch(() => {});
}
