import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArchWindow, Icon, Moon, Star } from '../art';
import { DAILY, DUAS, FEELINGS, pick } from '../data/content';
import { arabic, english, HAS_ENGLISH, refLabel, surah, TOTAL_VERSES, verses } from '../data/quran';
import { usePurchases } from '../purchases';
import { addDays, daysBetween, dayKey, nextGentle, useStore, type State } from '../store';
import { CREAM, FONTS, partOfDay, SKY_GOLD, type Part } from '../theme';
import { Body, Button, Label, tap, useTheme } from '../ui';
import { shareVerse } from '../Verse';

export type Go = {
  reader: (s: number, a?: number) => void;
  feeling: (id: string) => void;
  plan: () => void;
  ritual: (part: 'm' | 'e') => void;
  duas: (id: string) => void;
  gentle: () => void;
};

const HELLO: Record<Part, string> = { morning: 'Good morning', day: 'Good afternoon', evening: 'Good evening', night: 'Good evening' };

export function planStatus(read: number, plan: { days: number; start: string }) {
  const day = Math.min(plan.days, daysBetween(plan.start, dayKey()) + 1);
  const left = Math.max(1, plan.days - day + 1);
  const remaining = Math.max(0, TOTAL_VERSES - read);
  return { day, perDay: Math.ceil(remaining / left), remaining };
}

/** Seven moons, one a day. Gentle days rest; they are never shown as missed. */
export function Week({ s, goal }: { s: State; goal: number }) {
  const t = useTheme();
  const today = dayKey();
  return (
    <View style={styles.week}>
      {Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((d) => {
        const l = s.log[d];
        const isToday = d === today;
        const read = isToday ? s.todayCount : (l?.v ?? 0);
        const p = read ? Math.max(0.14, Math.min(1, read / Math.max(1, isToday ? goal : l?.g || goal))) : l?.kept ? 1 : 0;
        const rest = !read && !l?.kept && (l?.rest || (s.daysOff && d >= s.daysOffSince));
        const date = new Date(`${d}T12:00:00`);
        const said = read ? `${read} ${read === 1 ? 'verse' : 'verses'} read` : l?.kept ? 'you read' : rest ? 'a gentle day' : 'nothing read';
        return (
          <View key={d} accessible accessibilityLabel={`${date.toLocaleDateString(undefined, { weekday: 'long' })}, ${said}`} style={{ alignItems: 'center', gap: 6 }}>
            {rest ? (
              <View style={[styles.rest, { backgroundColor: t.wash }]}>
                <Icon name="leaf" size={17} color={t.accent} />
              </View>
            ) : (
              <Moon size={30} p={p} lit={t.gold} shade={t.wash} ring={isToday ? t.goldInk : undefined} />
            )}
            <Text style={{ fontFamily: isToday ? FONTS.bold : FONTS.body, fontSize: 12, color: isToday ? t.ink : t.faint }}>{date.toLocaleDateString(undefined, { weekday: 'narrow' })}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function Today({ go, openPaywall }: { go: Go; openPaywall: (r?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s } = useStore();
  const { isPremium } = usePurchases();
  const part = partOfDay();
  const sky = t.sky[part];
  const today = dayKey();
  const daily = pick(DAILY, today);
  const dv = verses(daily);
  const goal = s.plan && isPremium ? planStatus(s.read.length, s.plan).perDay : s.dailyGoal;
  const last = s.last;
  const done = s.todayCount >= goal;
  const log = s.log[today];
  const first = part === 'evening' || part === 'night' ? 'e' : 'm';
  const next = isPremium && s.gentleAware && !s.daysOff ? nextGentle(s.gentleStarts) : null;
  const inDays = next ? daysBetween(today, next) : 99;
  const near = inDays <= 2 && inDays >= -3;
  const name = s.name.trim();

  // One quiet moment a day is free, whichever she chooses. Premium opens both.
  const moments = ([
    { id: 'm', icon: 'sun', title: 'Morning', sub: 'A verse, a dua, an intention', done: !!log?.m, locked: !isPremium && !log?.m && !!log?.e },
    { id: 'e', icon: 'moon', title: 'Evening', sub: 'A verse, a dua, a reflection', done: !!log?.e, locked: !isPremium && !log?.e && !!log?.m },
  ] as const);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.paper }} contentContainerStyle={{ paddingBottom: 34 }}>
      <LinearGradient colors={sky} locations={[0, 0.62, 1]} style={[styles.hero, { paddingTop: inset.top + 16 }]}>
        <Text style={styles.date}>{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
        <Text accessibilityRole="header" style={styles.hello}>{`${HELLO[part]}${name ? `, ${name}` : ''}`}</Text>
        <View style={{ marginTop: 18 }}>
          <ArchWindow width={186} sky={sky} p={goal ? s.todayCount / goal : 0} gold={SKY_GOLD} moon={CREAM} />
        </View>
        <Text style={styles.count}>
          {s.daysOff ? 'Rest is part of the rhythm' : done ? 'Your moon is full today' : `${s.todayCount} of ${goal} verses today`}
        </Text>
        <Button
          kind="cream"
          title={last ? `Continue ${surah(last.s).tr}, verse ${last.a}` : `Begin with ${surah(s.start).tr}`}
          onPress={() => (last ? go.reader(last.s, last.a) : go.reader(s.start))}
          style={{ alignSelf: 'stretch', marginTop: 16 }}
        />
      </LinearGradient>

      <View style={{ paddingHorizontal: 20 }}>
        <Week s={s} goal={goal} />
        <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: t.soft, textAlign: 'center', marginTop: 10 }}>
          {s.daysOff ? s.streak ? `Gentle mode is on. Your ${s.streak}-day rhythm is safe.` : 'Gentle mode is on. Nothing counts as missed.' : s.streak > 1 ? `${s.streak} days together` : 'Each day you read, a moon fills'}
        </Text>

        {/* The two moments of the day, the current one first */}
        <Text accessibilityRole="header" style={[styles.h, { color: t.ink }]}>Today{'\u2019'}s quiet moments</Text>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
          {moments.map((m) => {
            const now = m.id === first;
            return (
              <Pressable
                key={m.id}
                accessibilityRole="button"
                onPress={() => (tap(), m.locked ? openPaywall('Morning and evening, every day') : go.ritual(m.id))}
                style={({ pressed }) => [styles.moment, { backgroundColor: now ? t.accent : t.card, borderColor: now ? t.accent : t.line, opacity: pressed ? 0.9 : 1 }]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Icon name={m.icon} size={26} color={now ? (t.dark ? t.accentInk : SKY_GOLD) : t.goldInk} />
                  {m.done ? <Icon name="check" size={20} color={now ? t.accentInk : t.goldInk} /> : m.locked ? <Icon name="lock" size={16} color={now ? t.accentInk : t.faint} /> : null}
                </View>
                <Text style={{ fontFamily: FONTS.display, fontSize: 21, color: now ? t.accentInk : t.ink, marginTop: 18 }}>{m.title}</Text>
                <Text style={{ fontFamily: FONTS.body, fontSize: 14, lineHeight: 19, color: now ? t.accentInk : t.soft, marginTop: 3 }}>{m.done ? 'Done for today' : m.sub}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Verse of the day: set like a page, not a card of controls */}
        <View style={[styles.page, { backgroundColor: t.card, borderColor: t.gold }]}>
          <View style={styles.pageStar}>
            <View style={{ backgroundColor: t.card, paddingHorizontal: 10 }}>
              <Star size={16} color={t.gold} />
            </View>
          </View>
          <Label style={{ textAlign: 'center', color: t.goldInk }}>Verse of the day</Label>
          {s.showArabic || !HAS_ENGLISH ? (
            <Text style={{ fontFamily: FONTS.arabic, fontSize: 25, lineHeight: 54, color: t.ink, textAlign: 'center', writingDirection: 'rtl', marginTop: 8 }}>
              {dv.map((v) => arabic(v.s, v.a)).join(' \u06DD ')}
            </Text>
          ) : null}
          {HAS_ENGLISH ? <Text style={{ fontFamily: FONTS.verse, fontSize: 20, lineHeight: 29, color: t.ink, textAlign: 'center', marginTop: 8 }}>{dv.map((v) => english(v.s, v.a)).join(' ')}</Text> : null}
          <View style={styles.pageFoot}>
            <Pressable accessibilityRole="button" hitSlop={12} onPress={() => (tap(), go.reader(daily.s, daily.from))}>
              <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: t.accent }}>{refLabel(daily)}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" hitSlop={12} onPress={() => (tap(), shareVerse(daily.s, daily.from, daily.to))}>
              <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: t.accent }}>Share</Text>
            </Pressable>
          </View>
        </View>

        <Text accessibilityRole="header" style={[styles.h, { color: t.ink }]}>How is your heart today?</Text>
        <View style={styles.chips}>
          {FEELINGS.map((f) => {
            const locked = !f.free && !isPremium;
            return (
              <Pressable
                key={f.id}
                accessibilityRole="button"
                accessibilityLabel={locked ? `${f.label}, Premium` : f.label}
                onPress={() => (tap(), locked ? openPaywall('A verse for every feeling') : go.feeling(f.id))}
                style={({ pressed }) => [styles.chip, { borderColor: t.line, backgroundColor: t.card, opacity: pressed ? 0.8 : 1 }]}
              >
                <Text style={{ fontFamily: FONTS.medium, fontSize: 15, color: t.ink }}>{f.label}</Text>
                {locked ? <Star size={9} color={t.gold} /> : null}
              </Pressable>
            );
          })}
        </View>

        <Text accessibilityRole="header" style={[styles.h, { color: t.ink }]}>Duas in the Quran{'\u2019'}s words</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingTop: 12 }}>
        {DUAS.map((d) => {
          const locked = !d.free && !isPremium;
          return (
            <Pressable
              key={d.id}
              accessibilityRole="button"
              onPress={() => (tap(), locked ? openPaywall('Duas for every part of your life') : go.duas(d.id))}
              style={({ pressed }) => [styles.dua, { backgroundColor: t.wash, opacity: pressed ? 0.85 : 1 }]}
            >
              <Text style={{ fontFamily: FONTS.display, fontSize: 19, lineHeight: 24, color: t.ink }}>{d.title}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.soft }}>{`${d.items.length} duas`}</Text>
                {locked ? <Icon name="lock" size={14} color={t.faint} /> : null}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ paddingHorizontal: 20 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => (tap(), isPremium ? go.plan() : openPaywall('A plan to finish the Quran'))}
          style={({ pressed }) => [styles.row, { borderColor: t.line, opacity: pressed ? 0.8 : 1 }]}
        >
          <Moon size={40} p={Math.max(0.09, s.read.length / TOTAL_VERSES)} lit={t.gold} shade={t.wash} />
          <View style={{ flex: 1 }}>
            {s.plan && isPremium ? (
              <>
                <Text style={[styles.rowTitle, { color: t.ink }]}>{`Khatm plan, day ${planStatus(s.read.length, s.plan).day} of ${s.plan.days}`}</Text>
                <Body style={styles.rowBody}>{`${s.read.length.toLocaleString()} of ${TOTAL_VERSES.toLocaleString()} verses read. About ${goal} a day keeps you on track.`}</Body>
              </>
            ) : (
              <>
                <Text style={[styles.rowTitle, { color: t.ink }]}>Finish the whole Quran</Text>
                <Body style={styles.rowBody}>Choose 30 days, a season or a year. The plan adjusts when life gets busy.</Body>
              </>
            )}
          </View>
          {isPremium ? null : <Icon name="lock" size={16} color={t.faint} />}
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => (tap(), go.gentle())} style={({ pressed }) => [styles.row, { borderColor: t.line, opacity: pressed ? 0.8 : 1 }]}>
          <View style={[styles.leaf, { backgroundColor: t.wash }]}>
            <Icon name="leaf" size={22} color={t.accent} filled={s.daysOff} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.rowTitle, { color: t.ink }]}>{s.daysOff ? 'Gentle mode is on' : near ? 'Gentle days may be near' : 'Gentle mode'}</Text>
            <Body style={styles.rowBody}>
              {s.daysOff
                ? 'Your streak is resting. Come back whenever you\u2019re ready.'
                : near
                  ? 'Turn it on whenever you need it. Your streak will wait.'
                  : 'For your period, or any days you need rest. Your streak waits.'}
            </Body>
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingHorizontal: 20, paddingBottom: 24, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  date: { fontFamily: FONTS.medium, fontSize: 14, color: CREAM, opacity: 0.85 },
  hello: { fontFamily: FONTS.display, fontSize: 30, lineHeight: 38, color: CREAM, marginTop: 4, textAlign: 'center' },
  count: { fontFamily: FONTS.verseItalic, fontSize: 20, color: CREAM, marginTop: 12 },
  week: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 22, paddingHorizontal: 4 },
  rest: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  h: { fontFamily: FONTS.display, fontSize: 22, lineHeight: 28, marginTop: 32 },
  moment: { flex: 1, borderRadius: 22, borderWidth: 1, padding: 16 },
  page: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 18, marginTop: 40 },
  pageStar: { position: 'absolute', top: -9, left: 0, right: 0, alignItems: 'center' },
  pageFoot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, minHeight: 44 },
  dua: { width: 156, minHeight: 124, borderRadius: 20, padding: 16, justifyContent: 'space-between', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 18, borderBottomWidth: StyleSheet.hairlineWidth },
  rowTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  rowBody: { fontSize: 14, lineHeight: 20, marginTop: 2 },
  leaf: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
