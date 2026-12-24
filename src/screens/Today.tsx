import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Linking, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dailyFor } from '../data/daily';
import { hijriFor, hijriLabel, ramadanStatus } from '../lib/hijri';
import { allowReminders } from '../lib/reminders';
import { useStore } from '../lib/store';
import { clock, countdown, PRAYER_NAME, ROWS, type Now, type PrayerId } from '../lib/times';
import type { Open } from '../nav';
import { SkyPath } from '../SkyPath';
import { FONT } from '../theme';
import { Icon, T, tap, useTheme } from '../ui';

export const DATE = (y: { y: number; m: number; d: number }, long = true) =>
  new Date(y.y, y.m - 1, y.d, 12).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' });

export function askForReminders() {
  Alert.alert('Notifications are off', 'Turn them on for Noorvia in the Settings app to get prayer reminders.', [
    { text: 'Not now', style: 'cancel' },
    { text: 'Open Settings', onPress: () => void Linking.openSettings() },
  ]);
}

export function Today({ now, at, open, goDaily }: { now: Now; at: Date; open: Open; goDaily: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { s, update } = useStore();
  const place = s.place!;
  const ymd = now.today.ymd;
  const ram = ramadanStatus(ymd, s.hijriShift);
  const { verse } = dailyFor(ymd);
  const show = now.nextIsTomorrow ? now.tomorrow : now.today;

  const toggle = async (p: PrayerId) => {
    const on = !s.remind[p];
    if (on && !(await allowReminders())) return askForReminders();
    update((o) => ({ remind: { ...o.remind, [p]: on } }));
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.page }} contentContainerStyle={{ paddingBottom: 32 }} contentInsetAdjustmentBehavior="never">
      <LinearGradient colors={t.sky} locations={[0, 0.55, 1]} style={{ paddingTop: inset.top + 10 }}>
        <View style={{ paddingHorizontal: 22 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${place.name}. Change place`} hitSlop={8} onPress={() => (tap(), open({ name: 'place' }))} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: -3 }}>
            <Icon name="pin" color="#fff" size={20} />
            <T k="strong" c="#fff">{place.name}</T>
          </Pressable>
          <T k="small" c="#fff" style={{ marginTop: 2 }}>{DATE(ymd)}</T>
          <T k="small" c="#fff">{hijriLabel(hijriFor(ymd, s.hijriShift))}</T>
          <T k="title" c="#fff" style={{ fontSize: 58, lineHeight: 72, marginTop: 14 }}>{PRAYER_NAME[now.next]}</T>
          <T c="#fff" style={{ fontSize: 19, lineHeight: 26, fontFamily: FONT.medium }}>
            {`${clock(now.nextAt, place.tz, s.h24)}${now.nextIsTomorrow ? ' tomorrow' : ''}, ${countdown(now.nextAt.getTime() - at.getTime()) === 'now' ? 'now' : `in ${countdown(now.nextAt.getTime() - at.getTime())}`}`}
          </T>
        </View>
        <SkyPath width={width} height={216} day={now.today} place={place} at={at} next={now.nextIsTomorrow ? null : now.next} theme={t} />
      </LinearGradient>

      <View style={{ paddingHorizontal: 22, paddingTop: 10 }}>
        {now.nextIsTomorrow ? <T k="small" style={{ marginTop: 8 }}>Tomorrow, {DATE(show.ymd)}</T> : null}
        {ROWS.map((p) => {
          const next = p === now.next;
          const past = !now.nextIsTomorrow && show[p] <= at;
          const minor = p === 'sunrise';
          return (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', minHeight: minor ? 40 : 52 }}>
              <T c={next ? t.accent : past || minor ? t.soft : t.ink} style={{ flex: 1, fontSize: minor ? 15 : 19, lineHeight: 26, fontFamily: next ? FONT.bold : FONT.medium }}>{PRAYER_NAME[p]}</T>
              <T c={next ? t.accent : past || minor ? t.soft : t.ink} style={{ fontSize: minor ? 15 : 19, lineHeight: 26, fontVariant: ['tabular-nums'], fontFamily: next ? FONT.bold : FONT.medium }}>{clock(show[p], place.tz, s.h24)}</T>
              <View style={{ width: 48, alignItems: 'flex-end' }}>
                {minor ? null : (
                  <Pressable accessibilityRole="switch" accessibilityState={{ checked: !!s.remind[p] }} accessibilityLabel={`Remind me at ${PRAYER_NAME[p]}`} hitSlop={10} onPress={() => (tap(), void toggle(p))}>
                    <Icon name={s.remind[p] ? 'bell' : 'bellOff'} color={s.remind[p] ? t.accent : t.soft} fill={!!s.remind[p]} />
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => (tap(), open({ name: 'about' }))}>
          <T k="small" style={{ marginTop: 6, textDecorationLine: 'underline' }}>Calculated times. Check them with your mosque.</T>
        </Pressable>

        {ram ? (
          <View style={{ marginTop: 26, backgroundColor: t.panel, borderRadius: 18, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 18 }}>
            <T k="title" c={t.accent} style={{ fontSize: 48, lineHeight: 58 }}>{ram.kind === 'before' ? ram.days : ram.day}</T>
            <View style={{ flex: 1 }}>
              <T k="head">{ram.kind === 'before' ? (ram.days === 1 ? 'day to Ramadan' : 'days to Ramadan') : `Day ${ram.day} of Ramadan`}</T>
              <T k="small">
                {ram.kind === 'before'
                  ? `Expected ${DATE(ram.start, false)}. Your local announcement may differ.`
                  : `Fajr ${clock(now.today.fajr, place.tz, s.h24)}, Maghrib ${clock(now.today.maghrib, place.tz, s.h24)}`}
              </T>
            </View>
          </View>
        ) : null}

        <Pressable accessibilityRole="button" onPress={() => (tap(), goDaily())} style={{ marginTop: 28 }}>
          <T k="head">Verse for today</T>
          <T c={t.ink} style={{ marginTop: 6, fontSize: 17, lineHeight: 26 }}>{verse.en.join(' ')}</T>
          <T k="small" style={{ marginTop: 6 }}>{`${verse.surah} ${verse.ref}`}</T>
        </Pressable>
      </View>
    </ScrollView>
  );
}
