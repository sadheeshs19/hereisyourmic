import Constants from 'expo-constants';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bloom } from '../Bloom';
import type { Diet } from '../data/meals';
import type { Petal } from '../garden';
import { PRIVACY_URL, SUPPORT_URL, TERMS_URL } from '../legal';
import { usePurchases } from '../purchases';
import { cancelReminders, scheduleDailyReminder, timeLabel } from '../reminders';
import { Icon } from '../icons';
import { useStore } from '../store';
import { FONTS, THEMES } from '../theme';
import { Body, Chip, Display, Label, tap, useTheme } from '../ui';

export const DIETS: [Diet, string][] = [
  ['any', 'I eat everything'],
  ['vegetarian', 'Vegetarian'],
  ['vegan', 'Vegan'],
  ['dairyfree', 'Dairy-free'],
];
export const LEVELS: [1 | 2 | 3, string, string][] = [
  [1, 'Gentle', 'Short walks and easy stretches'],
  [2, 'Steady', 'Walks, yoga and light strength'],
  [3, 'Active', 'Longer sessions most days'],
];
const SWATCH: Petal[] = Array.from({ length: 13 }, (_, i) => (i < 4 ? 'period' : i % 3 ? 'tended' : 'quiet'));
const TIMES: [number, number][] = [
  [7, 0],
  [8, 0],
  [12, 0],
  [18, 0],
  [20, 30],
];

export function Me({ openPaywall, openPlans }: { openPaywall: (reason?: string) => void; openPlans: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update, reset } = useStore();
  const { isPremium, restore, configured } = usePurchases();

  const Row = ({ title, value, onPress }: { title: string; value?: string; onPress?: () => void }) => (
    <Pressable
      disabled={!onPress}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={[styles.row, { borderColor: t.line }]}
    >
      <Text style={{ fontFamily: FONTS.medium, fontSize: 16, color: t.ink }}>{title}</Text>
      {value ? <Text style={{ fontFamily: FONTS.body, fontSize: 15, color: t.soft }}>{value}</Text> : null}
    </Pressable>
  );

  return (
    <ScrollView style={{ backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 22, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Display>Make it yours</Display>

      <Pressable onPress={openPlans} style={[styles.premium, { backgroundColor: t.hero }]}>
        <Text style={{ fontFamily: FONTS.display, fontSize: 22, lineHeight: 29, color: t.ink }}>{isPremium ? 'Ovella Plus is on' : 'Ovella Plus'}</Text>
        <Body style={{ color: t.ink, marginTop: 4, fontSize: 15 }}>
          {isPremium ? 'Your full plan, every lesson and your patterns. Thank you, truly.' : 'Your full daily plan, meal swaps, every lesson and your patterns.'}
        </Body>
      </Pressable>

      <Label style={{ marginTop: 26, marginBottom: 8 }}>Your name</Label>
      <TextInput
        value={s.name}
        onChangeText={(v) => update({ name: v.slice(0, 24) })}
        placeholder="Optional"
        placeholderTextColor={t.faint}
        style={[styles.input, { borderColor: t.line, color: t.ink, backgroundColor: t.card, fontFamily: FONTS.body }]}
      />

      <Label style={{ marginTop: 22, marginBottom: 8 }}>How you eat</Label>
      <View style={styles.chips}>
        {DIETS.map(([d, name]) => (
          <Chip key={d} title={name} on={s.diet === d} onPress={() => update({ diet: d })} />
        ))}
      </View>

      <Label style={{ marginTop: 22, marginBottom: 8 }}>Movement level</Label>
      <View style={styles.chips}>
        {LEVELS.map(([n, name]) => (
          <Chip key={n} title={name} on={s.level === n} onPress={() => update({ level: n })} />
        ))}
      </View>

      <Label style={{ marginTop: 22, marginBottom: 10 }}>Theme</Label>
      <View style={styles.themes}>
        {THEMES.map((th) => {
          const locked = th.premium && !isPremium;
          const on = s.themeId === th.id && !locked;
          return (
            <Pressable
              key={th.id}
              onPress={() => {
                tap();
                if (locked) openPaywall('Unlock every colour theme');
                else update({ themeId: th.id });
              }}
              style={[styles.theme, { backgroundColor: th.hero, borderColor: on ? t.accent : t.line, borderWidth: on ? 2 : 1 }]}
            >
              <Bloom petals={SWATCH} size={46} leaves={false} theme={th} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <Text style={{ fontFamily: FONTS.medium, color: th.ink, fontSize: 13 }}>{th.name}</Text>
                {locked ? <Icon name="lock" size={13} color={th.ink} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Label style={{ marginTop: 26, marginBottom: 4 }}>Reminder</Label>
      <View style={[styles.row, { borderColor: t.line }]}>
        <Text style={{ fontFamily: FONTS.medium, fontSize: 16, color: t.ink }}>Daily plan reminder</Text>
        <Switch
          value={s.reminderOn}
          trackColor={{ true: t.accent, false: t.line }}
          onValueChange={async (v) => {
            if (v) {
              const ok = await scheduleDailyReminder(s.reminderHour, s.reminderMinute);
              update({ reminderOn: ok });
              if (!ok) Alert.alert('Notifications are off', 'Turn on notifications for Ovella in your phone settings.');
            } else {
              await cancelReminders();
              update({ reminderOn: false });
            }
          }}
        />
      </View>
      {s.reminderOn ? (
        <View style={[styles.chips, { marginTop: 10 }]}>
          {TIMES.map(([h, m]) => (
            <Chip
              key={`${h}${m}`}
              title={timeLabel(h, m)}
              on={s.reminderHour === h && s.reminderMinute === m}
              onPress={async () => {
                await scheduleDailyReminder(h, m);
                update({ reminderHour: h, reminderMinute: m });
              }}
            />
          ))}
        </View>
      ) : null}

      <Label style={{ marginTop: 26, marginBottom: 4 }}>Account</Label>
      <Row title="Ovella Plus plans" value={isPremium ? 'On' : undefined} onPress={openPlans} />
      <Row
        title="Restore purchase"
        onPress={async () => {
          const ok = await restore();
          Alert.alert(ok ? 'Ovella Plus restored' : 'Nothing to restore', ok ? 'Welcome back.' : 'We could not find an active subscription.');
        }}
      />
      {configured ? (
        <Row
          title="Manage subscription"
          onPress={() =>
            Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions').catch(() => {})
          }
        />
      ) : (
        <Row title="Test build: turn Plus off" onPress={() => update({ testPremium: false })} />
      )}
      <Row title="Retake the quiz" onPress={() => update({ onboarded: false })} />
      <Row title="Help and contact" onPress={() => Linking.openURL(SUPPORT_URL).catch(() => {})} />
      <Row title="Privacy Policy" onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} />
      <Row title="Terms of Use" onPress={() => Linking.openURL(TERMS_URL).catch(() => {})} />
      <Row
        title="Start over"
        onPress={() =>
          Alert.alert('Start over?', 'This deletes your garden, logs and settings from this phone. It can\u2019t be undone.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: reset },
          ])
        }
      />

      <View style={[styles.note, { borderColor: t.line }]}>
        <Label style={{ marginBottom: 6 }}>About your health</Label>
        <Body style={{ fontSize: 13, lineHeight: 19 }}>
          Ovella offers general wellness ideas. It does not diagnose, treat or cure any condition, and it is not a substitute for a doctor. Your logs stay on this phone. Always talk to a doctor before changing
          your diet, exercise, medicines or supplements, and get medical help straight away if something feels wrong.
        </Body>
      </View>

      <Body style={{ fontSize: 12, marginTop: 24, textAlign: 'center' }}>
        Ovella {Constants.expoConfig?.version ?? ''} {'\u00B7'} Snow Park Interactive
      </Body>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  premium: { borderRadius: 24, padding: 20, marginTop: 20 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, height: 48, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  themes: { flexDirection: 'row', justifyContent: 'space-between' },
  theme: { width: '23%', borderRadius: 16, paddingVertical: 14, alignItems: 'center', gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1 },
  note: { borderWidth: 1, borderRadius: 18, padding: 16, marginTop: 26 },
});
