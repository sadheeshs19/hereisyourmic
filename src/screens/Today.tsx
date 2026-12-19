import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAILY, FEELINGS } from '../data/content';
import { arabic, english, HAS_ENGLISH, refLabel, surah, TOTAL_VERSES, verses } from '../data/quran';
import { usePurchases } from '../purchases';
import { daysBetween, dayKey, useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Display, Label, tap, useTheme } from '../ui';
import { shareVerse } from '../Verse';

export type Go = {
  reader: (s: number, a?: number) => void;
  feeling: (id: string) => void;
  plan: () => void;
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function planStatus(read: number, plan: { days: number; start: string }) {
  const day = Math.min(plan.days, daysBetween(plan.start, dayKey()) + 1);
  const left = Math.max(1, plan.days - day + 1);
  const remaining = Math.max(0, TOTAL_VERSES - read);
  return { day, perDay: Math.ceil(remaining / left), remaining };
}

export function Today({ go, openPaywall }: { go: Go; openPaywall: (r?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, setDaysOff } = useStore();
  const { isPremium } = usePurchases();
  const daily = DAILY[Math.floor(new Date(`${dayKey()}T12:00:00`).getTime() / 86400000) % DAILY.length];
  const dv = verses(daily);
  const goal = s.plan && isPremium ? planStatus(s.read.length, s.plan).perDay : s.dailyGoal;
  const pct = Math.min(1, s.todayCount / Math.max(1, goal));
  const last = s.last;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 20, paddingBottom: 30 }}>
      <Label>{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Label>
      <Display style={{ marginTop: 4 }}>{`${greeting()}${s.name.trim() ? `, ${s.name.trim()}` : ''}`}</Display>

      {/* Streak and today's goal */}
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line, flexDirection: 'row', alignItems: 'center' }]}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FONTS.bold, fontSize: 36, color: t.ink, lineHeight: 42 }}>{s.streak}</Text>
          <Text style={{ fontFamily: FONTS.medium, color: t.soft, fontSize: 14 }}>{s.streak === 1 ? 'day in a row' : 'days in a row'}</Text>
          {s.daysOff ? <Text style={{ fontFamily: FONTS.bold, color: t.gold, fontSize: 12, marginTop: 6 }}>PAUSED FOR DAYS OFF</Text> : null}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontFamily: FONTS.bold, color: t.ink, fontSize: 15 }}>{`${Math.min(s.todayCount, goal)} / ${goal}`}</Text>
          <Text style={{ fontFamily: FONTS.body, color: t.faint, fontSize: 12, marginBottom: 8 }}>verses today</Text>
          <View style={[styles.bar, { backgroundColor: t.wash }]}>
            <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: pct >= 1 ? t.gold : t.accent }]} />
          </View>
        </View>
      </View>

      <Button
        title={last ? `Continue ${surah(last.s).tr}, verse ${last.a}` : 'Start reading: Al-Fatiha'}
        onPress={() => (last ? go.reader(last.s, last.a) : go.reader(1))}
        style={{ marginTop: 14 }}
      />

      {/* Verse of the day */}
      <View style={[styles.card, { backgroundColor: t.wash, borderColor: 'transparent' }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Label style={{ color: t.accent }}>Verse of the day</Label>
          <Pressable hitSlop={10} onPress={() => (tap(), shareVerse(daily.s, daily.from, daily.to))}>
            <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: t.soft }}>Share</Text>
          </Pressable>
        </View>
        {s.showArabic || !HAS_ENGLISH ? (
          <Text style={{ fontFamily: FONTS.arabic, fontSize: 24, lineHeight: 50, color: t.ink, textAlign: 'right', writingDirection: 'rtl', marginTop: 10 }}>
            {dv.map((v) => arabic(v.s, v.a)).join(' \u06DD ')}
          </Text>
        ) : null}
        {HAS_ENGLISH ? (
          <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 20, lineHeight: 27, color: t.ink, marginTop: 8 }}>{dv.map((v) => english(v.s, v.a)).join(' ')}</Text>
        ) : null}
        <Pressable onPress={() => (tap(), go.reader(daily.s, daily.from))}>
          <Text style={{ fontFamily: FONTS.bold, fontSize: 13, color: t.accent, marginTop: 10 }}>{`${refLabel(daily)}  \u203A`}</Text>
        </Pressable>
      </View>

      {/* Feelings */}
      <Text style={[styles.h, { color: t.ink }]}>How is your heart today?</Text>
      <View style={styles.chips}>
        {FEELINGS.map((f) => {
          const locked = !f.free && !isPremium;
          return (
            <Pressable
              key={f.id}
              onPress={() => (tap(), locked ? openPaywall('Verses for every feeling') : go.feeling(f.id))}
              style={({ pressed }) => [styles.chip, { borderColor: t.line, backgroundColor: t.card, opacity: pressed ? 0.8 : 1 }]}
            >
              <Text style={{ fontFamily: FONTS.medium, fontSize: 14, color: t.ink }}>{f.label}</Text>
              {locked ? <Text style={{ fontSize: 11, color: t.faint, marginLeft: 6 }}>{'\u2726'}</Text> : null}
            </Pressable>
          );
        })}
      </View>

      {/* Khatm plan */}
      <Pressable
        onPress={() => (tap(), isPremium ? go.plan() : openPaywall('A plan to finish the Quran'))}
        style={({ pressed }) => [styles.card, { backgroundColor: t.card, borderColor: t.line, opacity: pressed ? 0.9 : 1 }]}
      >
        <Label style={{ color: t.gold }}>Khatm plan</Label>
        {s.plan && isPremium ? (
          (() => {
            const p = planStatus(s.read.length, s.plan);
            return (
              <>
                <Text style={[styles.cardTitle, { color: t.ink }]}>{`Day ${p.day} of ${s.plan.days}`}</Text>
                <Body style={{ fontSize: 14, marginTop: 2 }}>{`${s.read.length.toLocaleString()} of ${TOTAL_VERSES.toLocaleString()} verses read. About ${p.perDay} a day keeps you on track.`}</Body>
                <View style={[styles.bar, { backgroundColor: t.wash, width: '100%', marginTop: 12 }]}>
                  <View style={[styles.fill, { width: `${(s.read.length / TOTAL_VERSES) * 100}%`, backgroundColor: t.gold }]} />
                </View>
              </>
            );
          })()
        ) : (
          <>
            <Text style={[styles.cardTitle, { color: t.ink }]}>Finish the whole Quran</Text>
            <Body style={{ fontSize: 14, marginTop: 2 }}>Pick 30 days, a season or a year. Your daily goal follows the plan, and catches up gently if you fall behind.</Body>
          </>
        )}
      </Pressable>

      {/* Days off */}
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={[styles.cardTitle, { color: t.ink, marginTop: 0 }]}>Days off</Text>
            <Body style={{ fontSize: 14, marginTop: 2 }}>
              {s.daysOff
                ? 'Your streak is paused and safe. Read the meanings, make dhikr, or simply rest. Turn this off when you\u2019re back.'
                : 'For days you aren\u2019t reciting, like your period. Your streak pauses instead of breaking. Only you can see this.'}
            </Body>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: s.daysOff }}
            onPress={() => (tap(), setDaysOff(!s.daysOff))}
            style={[styles.switch, { backgroundColor: s.daysOff ? t.accent : t.line }]}
          >
            <View style={[styles.knob, { alignSelf: s.daysOff ? 'flex-end' : 'flex-start' }]} />
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, borderWidth: 1, padding: 18, marginTop: 14 },
  cardTitle: { fontFamily: FONTS.bold, fontSize: 17, marginTop: 6 },
  bar: { width: 130, height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  h: { fontFamily: FONTS.display, fontSize: 24, marginTop: 26 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
  switch: { width: 50, height: 30, borderRadius: 15, padding: 3, justifyContent: 'center' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
});
