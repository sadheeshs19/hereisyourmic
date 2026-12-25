import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

if (Platform.OS !== 'web') Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export async function allowed(): Promise<boolean> {
  return Platform.OS !== 'web' && (await Notifications.getPermissionsAsync()).granted;
}
/** Shows Apple's question if it has not been asked yet. */
export async function askPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const p = await Notifications.getPermissionsAsync();
  return p.granted || (p.canAskAgain && (await Notifications.requestPermissionsAsync()).granted);
}
export async function pushToken(): Promise<string | null> {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId || !(await allowed())) return null;
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

export type Reminder = 'off' | 'am' | 'pm';
/** The gentle daily reminder is planned on the phone itself. */
export async function setReminder(when: Reminder): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  await Notifications.cancelScheduledNotificationAsync('daily');
  if (when === 'off') return true;
  if (!(await askPermission())) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: 'daily',
    content: { title: 'TwoPad', body: "There's a new question for the two of you.", data: { url: '/main?tab=play' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: when === 'am' ? 8 : 19, minute: 30 },
  });
  return true;
}

/** Notes the partner has scheduled: this iPhone plans the alert itself, without knowing what the note says. */
export async function planSoon(pad: string | null, partner: string, soon: { id: string; at: string }[]) {
  if (Platform.OS === 'web' || !(await allowed())) return;
  const want = new Map(soon.filter((x) => Date.parse(x.at) > Date.now() + 1000).map((x) => [`soon-${pad}-${x.id}-${x.at}`, x]));
  for (const { identifier: id } of await Notifications.getAllScheduledNotificationsAsync()) {
    if (want.delete(id) || !id.startsWith(pad ? `soon-${pad}-` : 'soon-')) continue;
    await Notifications.cancelScheduledNotificationAsync(id);
  }
  for (const [identifier, x] of [...want].slice(0, 20)) await Notifications.scheduleNotificationAsync({
    identifier, content: { title: 'TwoPad', body: `${partner} left something on your pad`, data: { url: '/main', pad } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(x.at) },
  });
}

export function onOpen(go: (url: string, pad?: string) => void) {
  if (Platform.OS === 'web') return () => {};
  const open = (r: Notifications.NotificationResponse | null) => {
    const d = r?.notification.request.content.data as { url?: string; pad?: string } | undefined;
    if (d?.url && /^\/(main|round\/|game\/)/.test(d.url)) go(d.url, d.pad);
  };
  const first = Notifications.getLastNotificationResponse();
  if (first) { open(first); Notifications.clearLastNotificationResponse(); }
  const sub = Notifications.addNotificationResponseReceivedListener(open);
  return () => sub.remove();
}
export function onArrive(f: () => void) {
  if (Platform.OS === 'web') return () => {};
  const sub = Notifications.addNotificationReceivedListener(f);
  return () => sub.remove();
}
