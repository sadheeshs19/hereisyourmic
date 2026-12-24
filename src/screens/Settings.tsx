import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hijriFor, hijriLabel } from '../lib/hijri';
import { allowReminders } from '../lib/reminders';
import { usePurchases } from '../lib/purchases';
import { calcOf, useStore } from '../lib/store';
import { METHODS, PRAYER_NAME, PRAYERS, type Now } from '../lib/times';
import type { Open } from '../nav';
import { PRIVACY_URL, SUPPORT_URL, TERMS_URL } from '../legal';
import { THEMES, themeFor } from '../theme';
import { Button, Group, Icon, Row, Stepper, T, tap, Toggle, useTheme } from '../ui';
import { askForReminders } from './Today';

const LEADS = [0, 5, 10, 15, 20, 30, 45];
const SUHOOR = [0, 30, 45, 60, 90];
const HOURS = [null, 7, 9, 12, 18, 21];
const after = <V,>(list: V[], v: V) => list[(list.indexOf(v) + 1) % list.length];

export function Settings({ now, open }: { now: Now; open: Open }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update, reset } = useStore();
  const { isPremium, restore } = usePurchases();
  const method = METHODS.find((m) => m.id === calcOf(s).method)!;
  const lock = <Icon name="lock" color={t.soft} size={20} />;
  // Premium reminders: ask for notifications first, then change.
  const gated = (change: () => void) => async () => {
    if (!isPremium) return open({ name: 'paywall', from: 'reminders' });
    if (!(await allowReminders())) return askForReminders();
    change();
  };
  const hourLabel = (h: number | null) => (h === null ? 'Off' : s.h24 ? `${`${h}`.padStart(2, '0')}:00` : `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`);
  const doRestore = async () => {
    const r = await restore();
    Alert.alert(r === 'restored' ? 'Premium is back' : r === 'none' ? 'Nothing to restore' : 'Could not restore', r === 'restored' ? 'Everything in Premium is unlocked.' : r === 'none' ? 'No active subscription was found for this Apple Account.' : 'Check your connection and try again.');
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.page }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 22, paddingBottom: 40 }}>
      <T k="title">Settings</T>

      <Group title="Prayer times">
        <Row title="Place" right={s.place?.name} onPress={() => open({ name: 'place' })} />
        <Row title="Calculation" sub={`${method.name}, ${s.asr === 'hanafi' ? 'later Asr' : 'earlier Asr'}`} onPress={() => open({ name: 'method' })} />
        <Row title="Match your mosque" sub="Move a time by a few minutes" onPress={() => open({ name: 'offsets' })} />
        <Row title="30-day timetable" right={isPremium ? undefined : lock} onPress={() => open(isPremium ? { name: 'timetable' } : { name: 'paywall', from: 'timetable' })} />
        <Row title="24-hour clock" role="switch" checked={s.h24} right={<Toggle on={s.h24} />} onPress={() => update({ h24: !s.h24 })} />
        <Row title="Hijri date" sub={hijriLabel(hijriFor(now.today.ymd, s.hijriShift))} right={<Stepper label="Hijri date" value={s.hijriShift} min={-2} max={2} onChange={(hijriShift) => update({ hijriShift })} />} last />
      </Group>

      <Group title="Reminders" note="Reminders are planned about a week or more ahead. Open Noorvia now and then so they keep coming.">
        {PRAYERS.map((p) => (
          <Row key={p} title={PRAYER_NAME[p]} role="switch" checked={!!s.remind[p]} right={<Toggle on={!!s.remind[p]} />} onPress={async () => {
            if (!s.remind[p] && !(await allowReminders())) return askForReminders();
            update((o) => ({ remind: { ...o.remind, [p]: !o.remind[p] } }));
          }} />
        ))}
        <Row title="Friday prayer" sub="An hour before Dhuhr on Fridays" right={isPremium ? <Toggle on={s.friday} /> : lock} onPress={gated(() => update({ friday: !s.friday }))} />
        <Row title="Suhoor in Ramadan" sub="Before Fajr" right={isPremium ? (s.suhoor ? `${s.suhoor} min` : 'Off') : lock} onPress={gated(() => update({ suhoor: after(SUHOOR, s.suhoor) }))} />
        <Row title="Daily verse" right={isPremium ? hourLabel(s.verseHour) : lock} onPress={gated(() => update({ verseHour: after(HOURS, s.verseHour) }))} last />
      </Group>
      <Group title="Early reminders" note="A second reminder before the prayer. Works for prayers with a reminder on.">
        {PRAYERS.map((p, i) => (
          <Row key={p} title={PRAYER_NAME[p]} last={i === 4} right={isPremium ? (s.lead[p] ? `${s.lead[p]} min before` : 'Off') : lock} onPress={gated(() => update((o) => ({ lead: { ...o.lead, [p]: after(LEADS, o.lead[p] ?? 0) }, remind: { ...o.remind, [p]: true } })))} />
        ))}
      </Group>

      <T k="head" style={{ marginTop: 28 }}>Theme</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 10 }}>
        {THEMES.map((x) => {
          const v = themeFor(x.id, now.period, true);
          const on = (isPremium || !x.premium ? s.themeId : 'sky') === x.id;
          return (
            <Pressable key={x.id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${x.name} theme${x.premium && !isPremium ? ', Premium' : ''}`} onPress={() => (tap(), x.premium && !isPremium ? open({ name: 'paywall', from: 'themes' }) : update({ themeId: x.id }))} style={{ width: '30%' }}>
              <LinearGradient colors={v.sky} style={{ height: 84, borderRadius: 16, borderWidth: on ? 3 : 0, borderColor: t.ink, alignItems: 'flex-end', padding: 8 }}>
                {x.premium && !isPremium ? <Icon name="lock" color="#fff" size={18} /> : null}
              </LinearGradient>
              <T k="small" c={t.ink} style={{ marginTop: 4 }}>{x.name}</T>
            </Pressable>
          );
        })}
      </View>
      <T k="small" style={{ marginTop: 8 }}>Sky follows the light outside through the day.</T>

      <Group title="Noorvia Premium">
        {isPremium ? <Row title="Manage subscription" sub="Premium is active" onPress={() => void Linking.openURL('https://apps.apple.com/account/subscriptions')} /> : <Row title="See Premium" sub="Themes, early reminders, timetable, dhikr history" onPress={() => open({ name: 'paywall' })} />}
        <Row title="Restore purchases" onPress={doRestore} last />
      </Group>
      <Group title="About">
        <Row title="Sources and accuracy" onPress={() => open({ name: 'about' })} />
        <Row title="Help and contact" onPress={() => void Linking.openURL(SUPPORT_URL)} />
        <Row title="Privacy policy" onPress={() => void Linking.openURL(PRIVACY_URL)} />
        <Row title="Terms of use" onPress={() => void Linking.openURL(TERMS_URL)} last />
      </Group>
      <Button quiet title="Erase everything on this phone" style={{ marginTop: 16 }} onPress={() => Alert.alert('Erase everything?', 'Your place, settings, saved passages and dhikr history will be deleted from this phone. A subscription is not affected.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Erase', style: 'destructive', onPress: reset }])} />
    </ScrollView>
  );
}
