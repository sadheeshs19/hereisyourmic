import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { JOURNEYS } from '../data/content';
import { ARABIC_SOURCE, HAS_ENGLISH, TOTAL_VERSES, TRANSLATION_NAME } from '../data/quran';
import { usePurchases } from '../purchases';
import { cancelReminders, scheduleDailyReminder, timeLabel } from '../reminders';
import { useStore } from '../store';
import { FONTS, THEMES } from '../theme';
import { Body, Display, Label, tap, useTheme } from '../ui';

const GOALS = [5, 10, 20, 40];
const HOURS = [6, 9, 13, 18, 20, 22];

export const PRIVACY_URL = ''; // set before release (hosted privacy page)
export const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

export function Me({ openPaywall, openCredits }: { openPaywall: (r?: string) => void; openCredits: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update, reset } = useStore();
  const { isPremium, restore } = usePurchases();

  const Row = ({ label, value, onPress }: { label: string; value?: string; onPress?: () => void }) => (
    <Pressable disabled={!onPress} onPress={() => (tap(), onPress?.())} style={({ pressed }) => [styles.row, { borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}>
      <Text style={{ fontFamily: FONTS.medium, fontSize: 16, color: t.ink, flex: 1 }}>{label}</Text>
      {value ? <Text style={{ fontFamily: FONTS.body, fontSize: 15, color: t.soft }}>{value}</Text> : null}
    </Pressable>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Display>You</Display>
      <View style={styles.stats}>
        {[
          [String(s.bestStreak), 'best streak'],
          [`${Math.round((s.read.length / TOTAL_VERSES) * 100)}%`, 'of the Quran read'],
          [`${s.journeysDone.length}/${JOURNEYS.length}`, 'journeys'],
        ].map(([n, l]) => (
          <View key={l} style={[styles.stat, { backgroundColor: t.card, borderColor: t.line }]}>
            <Text style={{ fontFamily: FONTS.bold, fontSize: 24, color: t.ink }}>{n}</Text>
            <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: t.faint, textAlign: 'center' }}>{l}</Text>
          </View>
        ))}
      </View>

      {!isPremium ? (
        <Pressable onPress={() => (tap(), openPaywall())} style={[styles.promo, { backgroundColor: t.accent }]}>
          <Text style={{ fontFamily: FONTS.display, fontSize: 24, color: t.accentInk }}>Ayelle Premium</Text>
          <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: t.accentInk, opacity: 0.9, marginTop: 2 }}>All journeys, every feeling, your khatm plan, notes and themes.</Text>
        </Pressable>
      ) : null}

      <Label style={styles.section}>Daily goal</Label>
      <View style={styles.pills}>
        {GOALS.map((g) => (
          <Pressable key={g} onPress={() => (tap(), update({ dailyGoal: g }))} style={[styles.pill, { borderColor: s.dailyGoal === g ? t.accent : t.line, backgroundColor: s.dailyGoal === g ? t.accent : t.card }]}>
            <Text style={{ fontFamily: FONTS.bold, color: s.dailyGoal === g ? t.accentInk : t.ink }}>{`${g} verses`}</Text>
          </Pressable>
        ))}
      </View>

      <Label style={styles.section}>Reminder</Label>
      <Row
        label="Daily reminder"
        value={s.reminderOn ? timeLabel(s.reminderHour, s.reminderMinute) : 'Off'}
        onPress={async () => {
          if (s.reminderOn) {
            await cancelReminders();
            update({ reminderOn: false });
          } else {
            const ok = await scheduleDailyReminder(s.reminderHour, s.reminderMinute);
            update({ reminderOn: ok });
            if (!ok) Alert.alert('Notifications are off', 'Turn on notifications for Ayelle in your phone settings to get a reminder.');
          }
        }}
      />
      {s.reminderOn ? (
        <View style={[styles.pills, { marginTop: 10 }]}>
          {HOURS.map((h) => (
            <Pressable
              key={h}
              onPress={async () => {
                tap();
                update({ reminderHour: h, reminderMinute: 0 });
                await scheduleDailyReminder(h, 0);
              }}
              style={[styles.pill, { borderColor: s.reminderHour === h ? t.accent : t.line, backgroundColor: s.reminderHour === h ? t.wash : t.card }]}
            >
              <Text style={{ fontFamily: FONTS.medium, color: t.ink }}>{timeLabel(h, 0)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <Label style={styles.section}>Colour</Label>
      <View style={styles.pills}>
        {THEMES.map((th) => {
          const on = s.themeId === th.id;
          const locked = th.premium && !isPremium;
          return (
            <Pressable
              key={th.id}
              onPress={() => (tap(), locked ? openPaywall('Every colour theme') : update({ themeId: th.id }))}
              style={[styles.theme, { borderColor: on ? t.accent : t.line, backgroundColor: th.paper }]}
            >
              <View style={[styles.swatch, { backgroundColor: th.accent }]} />
              <Text style={{ fontFamily: FONTS.bold, fontSize: 13, color: th.ink }}>{th.name}</Text>
              {locked ? <Text style={{ fontSize: 10, color: th.faint }}>{'\u2726'}</Text> : null}
            </Pressable>
          );
        })}
      </View>

      <Label style={styles.section}>Account</Label>
      <Row
        label="Restore purchase"
        onPress={async () => {
          const ok = await restore();
          Alert.alert(ok ? 'Premium restored' : 'Nothing to restore', ok ? 'Welcome back.' : 'We could not find an active subscription for this account.');
        }}
      />
      <Row label="Sources and credits" onPress={openCredits} />
      {PRIVACY_URL ? <Row label="Privacy policy" onPress={() => Linking.openURL(PRIVACY_URL)} /> : null}
      <Row label="Terms of use" onPress={() => Linking.openURL(TERMS_URL)} />
      <Row
        label="Erase my reading data"
        onPress={() =>
          Alert.alert('Erase everything?', 'Your streak, bookmarks, notes and progress on this phone will be deleted.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Erase', style: 'destructive', onPress: reset },
          ])
        }
      />
      <Body style={{ fontSize: 13, marginTop: 18, color: t.faint }}>
        {`Arabic text: ${ARABIC_SOURCE.source.split(' - ')[0]}. ${HAS_ENGLISH ? `English: ${TRANSLATION_NAME}.` : ''} Your reading stays on this phone.`}
      </Body>
    </ScrollView>
  );
}

export function Credits({ onBack }: { onBack: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 12, paddingHorizontal: 22, paddingBottom: 40 }}>
      <Pressable onPress={onBack} hitSlop={12}>
        <Text style={{ fontFamily: FONTS.medium, color: t.accent, fontSize: 16 }}>{'\u2039 Back'}</Text>
      </Pressable>
      <Display style={{ marginTop: 14 }}>Sources</Display>
      <Text style={[styles.h, { color: t.ink }]}>Arabic text</Text>
      <Body>
        {`Tanzil Quran Text (Uthmani, minimal), version ${ARABIC_SOURCE.version}. ${ARABIC_SOURCE.copyright}. Licensed under the Creative Commons Attribution 3.0 License.`}
      </Body>
      <Body style={{ marginTop: 8 }}>
        This copy of the Quran text is carefully produced, highly verified and continuously monitored by a group of specialists in Tanzil Project. The text is used without any change.
      </Body>
      <Pressable onPress={() => Linking.openURL('https://tanzil.net')}>
        <Text style={{ fontFamily: FONTS.bold, color: t.accent, marginTop: 6 }}>tanzil.net</Text>
      </Pressable>
      <Text style={[styles.h, { color: t.ink }]}>English meaning</Text>
      <Body>
        {HAS_ENGLISH
          ? 'The Meaning of the Glorious Koran, translated by Marmaduke Pickthall (1930), which is in the public domain. A translation conveys the meaning; only the Arabic is the Quran itself.'
          : 'The English meaning is not included in this build.'}
      </Body>
      <Text style={[styles.h, { color: t.ink }]}>Arabic font</Text>
      <Body>Amiri Quran by Khaled Hosny, under the SIL Open Font License.</Body>
      <Text style={[styles.h, { color: t.ink }]}>Journeys and notes</Text>
      <Body>The short introductions to each journey are plain summaries of what the verses describe. They are not tafsir. For rulings, please follow your own scholars.</Body>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 10, marginTop: 16 },
  stat: { flex: 1, borderRadius: 18, borderWidth: 1, paddingVertical: 14, alignItems: 'center' },
  promo: { borderRadius: 22, padding: 18, marginTop: 16 },
  section: { marginTop: 26, marginBottom: 8 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: StyleSheet.hairlineWidth },
  theme: { width: '48%', flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 2, borderRadius: 16, padding: 12 },
  swatch: { width: 18, height: 18, borderRadius: 9 },
  h: { fontFamily: FONTS.bold, fontSize: 16, marginTop: 22, marginBottom: 6 },
});
