import Constants from 'expo-constants';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePurchases } from '../purchases';
import { cancelReminders, scheduleDailyReminder, timeLabel } from '../reminders';
import { useStore } from '../store';
import { FONTS, THEMES } from '../theme';
import { Body, Display, Label, tap, useTheme } from '../ui';

const TIMES: [number, number][] = [
  [8, 0],
  [9, 0],
  [12, 30],
  [18, 0],
  [21, 0],
];

export function Settings({ openPaywall }: { openPaywall: (reason?: string) => void }) {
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
    <ScrollView style={{ backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 22, paddingBottom: 40 }}>
      <Label>Settings</Label>
      <Display style={{ fontSize: 36, marginTop: 6 }}>Make it yours</Display>

      <Pressable onPress={() => !isPremium && openPaywall()} style={[styles.premium, { backgroundColor: t.ink }]}>
        <Text style={{ fontFamily: FONTS.display, fontSize: 22, color: t.paper }}>{isPremium ? 'Premium is on' : 'Try Premium free'}</Text>
        <Body style={{ color: t.paper, opacity: 0.75, marginTop: 4, fontSize: 14 }}>
          {isPremium ? 'Every topic, no limits. Thank you for supporting Lexora.' : 'Every topic, unlimited words and practice, all themes.'}
        </Body>
      </Pressable>

      <Label style={{ marginTop: 26, marginBottom: 10 }}>Theme</Label>
      <View style={styles.themes}>
        {THEMES.map((th) => {
          const locked = th.premium && !isPremium;
          const on = s.themeId === th.id && !locked;
          return (
            <Pressable
              key={th.id}
              onPress={() => {
                tap();
                if (locked) openPaywall('Unlock all colour themes');
                else update({ themeId: th.id });
              }}
              style={[styles.theme, { backgroundColor: th.paper, borderColor: on ? t.accent : t.line, borderWidth: on ? 2 : 1 }]}
            >
              <View style={[styles.swatch, { backgroundColor: th.accent }]} />
              <Text style={{ fontFamily: FONTS.display, color: th.ink, fontSize: 18 }}>Aa</Text>
              <Text style={{ fontFamily: FONTS.medium, color: th.soft, fontSize: 11, marginTop: 4 }}>
                {th.name}
                {locked ? ' \u{1F512}' : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Label style={{ marginTop: 26, marginBottom: 4 }}>Daily words</Label>
      <View style={styles.chips}>
        {[5, 10, 15, 20].map((n) => (
          <Pressable
            key={n}
            onPress={() => {
              tap();
              update({ dailyGoal: n });
            }}
            style={[styles.chip, { borderColor: s.dailyGoal === n ? t.ink : t.line, backgroundColor: s.dailyGoal === n ? t.ink : t.card }]}
          >
            <Text style={{ fontFamily: FONTS.medium, color: s.dailyGoal === n ? t.paper : t.ink }}>{n}</Text>
          </Pressable>
        ))}
      </View>

      <Label style={{ marginTop: 26, marginBottom: 4 }}>Reminder</Label>
      <View style={[styles.row, { borderColor: t.line }]}>
        <Text style={{ fontFamily: FONTS.medium, fontSize: 16, color: t.ink }}>Daily reminder</Text>
        <Switch
          value={s.reminderOn}
          trackColor={{ true: t.accent, false: t.line }}
          onValueChange={async (v) => {
            if (v) {
              const ok = await scheduleDailyReminder(s.reminderHour, s.reminderMinute);
              update({ reminderOn: ok });
              if (!ok) Alert.alert('Notifications are off', 'Turn on notifications for Lexora in your phone settings.');
            } else {
              await cancelReminders();
              update({ reminderOn: false });
            }
          }}
        />
      </View>
      {s.reminderOn ? (
        <View style={styles.chips}>
          {TIMES.map(([h, m]) => {
            const on = s.reminderHour === h && s.reminderMinute === m;
            return (
              <Pressable
                key={`${h}${m}`}
                onPress={async () => {
                  tap();
                  await scheduleDailyReminder(h, m);
                  update({ reminderHour: h, reminderMinute: m });
                }}
                style={[styles.chip, { borderColor: on ? t.ink : t.line, backgroundColor: on ? t.ink : t.card }]}
              >
                <Text style={{ fontFamily: FONTS.medium, color: on ? t.paper : t.ink }}>{timeLabel(h, m)}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <Label style={{ marginTop: 26, marginBottom: 4 }}>Account</Label>
      <Row
        title="Restore purchase"
        onPress={async () => {
          const ok = await restore();
          Alert.alert(ok ? 'Premium restored' : 'Nothing to restore', ok ? 'Welcome back.' : 'We could not find an active subscription.');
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
        <Row title="Test build: turn Premium off" onPress={() => update({ testPremium: false })} />
      )}
      <Row
        title="Start over"
        onPress={() =>
          Alert.alert('Start over?', 'This clears your streak, saved words and settings on this phone.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', style: 'destructive', onPress: reset },
          ])
        }
      />
      <Body style={{ fontSize: 12, marginTop: 24, textAlign: 'center' }}>
        Lexora {Constants.expoConfig?.version ?? ''} {'\u00B7'} Snow Park Interactive
      </Body>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  premium: { borderRadius: 24, padding: 20, marginTop: 20 },
  themes: { flexDirection: 'row', justifyContent: 'space-between' },
  theme: { width: '23%', borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  swatch: { width: 14, height: 14, borderRadius: 7, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, borderWidth: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1 },
});
