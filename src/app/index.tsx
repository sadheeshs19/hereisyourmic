import { Redirect, router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dew, Drop } from '../components/Dew';
import { Chevron, Gear } from '../components/icons';
import { Sky } from '../components/Sky';
import { Card, PlusBadge, T, tap } from '../components/ui';
import { addDays, dayKey, greeting, startOfWeek, WEEKDAY_LONG, WEEKDAYS } from '../lib/dates';
import { FREE_LESSONS, LESSONS } from '../lib/lessons';
import { money } from '../lib/money';
import { dewLine, dewStage, needById, tinyPlan } from '../lib/plan';
import { usePro } from '../lib/pro';
import { computeStats, useStore } from '../lib/store';
import { C, F, shadow, skyById } from '../lib/theme';

export default function Home() {
  const insets = useSafeAreaInsets();
  const { profile, logs, lessonsDone, logDay } = useStore();
  const { isPro, trialDays } = usePro();

  if (!profile.onboarded) return <Redirect href="/onboarding" />;

  const now = new Date();
  const todayKey = dayKey(now);
  const today = logs[todayKey];
  const stats = computeStats(profile, logs, now);
  const ws = startOfWeek(now);
  const limit = profile.weeklyLimit;
  const over = stats.thisWeek > limit;
  const checkIns = Object.keys(logs).length;
  const dew = dewStage(checkIns);
  const sky = skyById(profile.sky, isPro);
  const need = needById(profile.need);
  const tiny = need ? tinyPlan(need, profile.moments) : null;
  const mood = today ? (now.getHours() >= 21 ? 'sleepy' : 'happy') : 'awake';

  const nextLesson = LESSONS.find(l => !lessonsDone.includes(l.day)) ?? LESSONS[LESSONS.length - 1];
  const lessonLocked = nextLesson.day > FREE_LESSONS && !isPro;
  const sceneH = insets.top + 384;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      {/* Dew's place */}
      <Sky sky={sky} height={sceneH} />
      <View style={{ height: sceneH, paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, paddingTop: 6 }}>
            <Text accessibilityRole="header" style={[st.hello, { color: sky.ink }]}>
              {greeting(now)}
              {profile.name ? `, ${profile.name}` : ''}
            </Text>
            <Text style={[T.dim, { color: sky.inkDim, marginTop: 2 }]}>{dewLine({ logged: !!today, drinks: today?.drinks ?? 0, hour: now.getHours(), checkIns })}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" hitSlop={6} onPress={() => router.push('/settings')} style={st.gearBtn}>
            <Gear color={C.text} size={19} />
          </Pressable>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 62 }}>
          <Dew size={164} stage={dew.stage} mood={mood} sky={sky} float />
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: -46 }}>
        {/* Check-in */}
        <Card>
          {today ? (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={T.h2}>{today.drinks === 0 ? 'Alcohol-free today' : `${today.drinks} drink${today.drinks === 1 ? '' : 's'} today`}</Text>
                <Text style={[T.dim, { marginTop: 2 }]}>
                  {dew.toNext ? `${dew.name}. ${dew.toNext} more check-in${dew.toNext === 1 ? '' : 's'} and Dew grows again.` : 'Dew is in full bloom, thanks to you.'}
                </Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/log', params: { day: todayKey } })} style={st.editBtn}>
                <Text style={st.editText}>Edit</Text>
              </Pressable>
            </View>
          ) : (
            <View>
              <Text style={T.h2}>How was today?</Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    tap();
                    logDay(todayKey, { drinks: 0 });
                  }}
                  style={({ pressed }) => [st.checkBtn, { backgroundColor: C.dew }, pressed && { opacity: 0.85 }]}
                >
                  <Text style={[st.checkText, { color: C.white }]}>Alcohol-free</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/log', params: { day: todayKey } })}
                  style={({ pressed }) => [st.checkBtn, { backgroundColor: C.lilacSoft, borderWidth: 1.5, borderColor: C.lilac }, pressed && { opacity: 0.85 }]}
                >
                  <Text style={[st.checkText, { color: C.text }]}>I had a drink</Text>
                </Pressable>
              </View>
              <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/log', params: { day: dayKey(addDays(now, -1)) } })} hitSlop={10}>
                <Text style={[st.quietLink, { marginTop: 14 }]}>Add yesterday instead</Text>
              </Pressable>
            </View>
          )}
        </Card>

        {/* Craving */}
        <Pressable accessibilityRole="button" onPress={() => router.push('/sos')} style={({ pressed }) => [st.sos, pressed && { opacity: 0.9 }]}>
          <View style={{ flex: 1 }}>
            <Text style={st.sosTitle}>Want a drink right now?</Text>
            <Text style={st.sosSub}>Breathe with Dew for three minutes first.</Text>
          </View>
          <Chevron color={C.white} size={11} />
        </Pressable>

        {/* This week */}
        <Card style={{ marginTop: 14 }} onPress={() => router.push('/progress')}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Text style={T.h2}>This week</Text>
            <Text style={T.small}>{limit > 0 ? `${stats.thisWeek} of ${limit} drinks` : `${stats.thisWeek} drink${stats.thisWeek === 1 ? '' : 's'}`}</Text>
          </View>
          <View style={st.weekRow}>
            {WEEKDAYS.map((w, i) => {
              const k = dayKey(addDays(ws, i));
              const l = logs[k];
              const isToday = k === todayKey;
              return (
                <View key={w} accessible accessibilityLabel={`${WEEKDAY_LONG[i].slice(0, -1)}: ${l ? (l.drinks === 0 ? 'alcohol-free' : `${l.drinks} drinks`) : 'no check-in'}`} style={{ alignItems: 'center', flex: 1 }}>
                  <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                    <Drop size={31} fill={l ? (l.drinks === 0 ? '#7FC7C4' : C.sunSoft) : C.bg} stroke={l ? (l.drinks === 0 ? '#7FC7C4' : C.sun) : isToday ? C.plum : C.line} strokeWidth={isToday && !l ? 2.4 : 1.8} />
                    {l && l.drinks > 0 ? <Text style={st.dropNum}>{l.drinks}</Text> : null}
                  </View>
                  <Text style={[st.dayLabel, isToday && { color: C.text, fontFamily: F.semi }]}>{w}</Text>
                </View>
              );
            })}
          </View>
          <Text style={[T.dim, { marginTop: 12 }]}>
            {over && limit > 0
              ? 'A little over the number you chose. That’s okay. Tomorrow is new.'
              : limit > 0
                ? stats.thisWeek === limit ? 'Right on the number you chose.' : `${limit - stats.thisWeek} left of the ${limit} you chose.`
                : stats.thisWeek > 0
                  ? 'Every day is its own day.'
                  : 'One day at a time.'}
          </Text>
          <View style={st.stats}>
            <Stat value={String(stats.afDays)} label="alcohol-free days" />
            <Stat value={String(checkIns)} label={checkIns === 1 ? 'check-in' : 'check-ins'} />
            <Stat value={money(stats.saved, profile.currency)} label="not spent" />
          </View>
        </Card>

        {/* Plan */}
        {tiny && need ? (
          <View style={st.planCard}>
            <Text style={T.label}>Your {need.plan} plan</Text>
            <Text style={st.move}>
              {tiny.when}, {tiny.then}
            </Text>
          </View>
        ) : (
          <Card style={{ marginTop: 14, backgroundColor: C.sunSoft }} onPress={() => router.push('/onboarding')}>
            <Text style={T.h2}>Shape a plan around your evenings</Text>
            <Text style={[T.dim, { marginTop: 4, color: C.text }]}>A few gentle questions from Dew. Your check-ins stay as they are.</Text>
          </Card>
        )}

        {/* Lesson */}
        <Card style={{ marginTop: 14 }} onPress={() => router.push({ pathname: '/lesson/[day]', params: { day: String(nextLesson.day) } })}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={T.label}>
              Day {nextLesson.day}, {nextLesson.read} read
            </Text>
            {lessonLocked ? <PlusBadge /> : null}
          </View>
          <Text style={[T.h2, { marginTop: 4 }]}>{nextLesson.title}</Text>
          <Text style={[T.dim, { marginTop: 4 }]} numberOfLines={2}>
            {nextLesson.body[0]}
          </Text>
        </Card>

        {/* More */}
        <Card style={{ marginTop: 14, paddingVertical: 4 }}>
          <Row label="Sunday letter from Dew" plus={!isPro} onPress={() => router.push('/letter')} />
          <Row label="Progress and calendar" onPress={() => router.push('/progress')} />
          <Row label="Your 30-day program" onPress={() => router.push('/lessons')} />
          <Row label="Alcohol-free drinks to try" onPress={() => router.push('/recipes')} />
          <Row label="Get support" onPress={() => router.push('/help')} last />
        </Card>

        {!isPro ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/paywall')} style={({ pressed }) => [st.upsell, pressed && { opacity: 0.85 }]}>
            <View style={{ flex: 1 }}>
              <Text style={T.h3}>{trialDays ? `Try Sundew Plus free for ${trialDays} days` : 'See what’s in Sundew Plus'}</Text>
              <Text style={[T.dim, { marginTop: 2 }]}>The full program, Dew’s letters and more skies.</Text>
            </View>
            <Chevron color={C.plum} />
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={st.statNum} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={st.statLabel}>{label}</Text>
    </View>
  );
}

function Row({ label, onPress, last, plus }: { label: string; onPress: () => void; last?: boolean; plus?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [st.row, last && { borderBottomWidth: 0 }, pressed && { opacity: 0.6 }]}
    >
      <Text style={[T.body, { flex: 1 }]}>{label}</Text>
      {plus ? <PlusBadge /> : null}
      <View style={{ marginLeft: 12 }}>
        <Chevron />
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  hello: { fontFamily: F.serif, fontSize: 28, lineHeight: 35 },
  gearBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.72)', alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  editBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 999, backgroundColor: C.lilacSoft, marginLeft: 12 },
  editText: { fontFamily: F.semi, fontSize: 15, color: C.plum },
  checkBtn: { flex: 1, minHeight: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  checkText: { fontFamily: F.semi, fontSize: 16 },
  quietLink: { fontFamily: F.medium, fontSize: 14, color: C.dew, textAlign: 'center' },
  sos: { marginTop: 14, backgroundColor: C.plum, borderRadius: 26, padding: 20, flexDirection: 'row', alignItems: 'center', ...shadow },
  sosTitle: { fontFamily: F.serif, fontSize: 22, lineHeight: 28, color: C.white },
  sosSub: { fontFamily: F.body, fontSize: 15, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  weekRow: { flexDirection: 'row', marginTop: 14 },
  dropNum: { position: 'absolute', top: 15, fontFamily: F.semi, fontSize: 13, color: C.text },
  dayLabel: { fontFamily: F.medium, fontSize: 12, color: C.faint, marginTop: 5 },
  stats: { flexDirection: 'row', gap: 12, marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.line },
  statNum: { fontFamily: F.medium, fontSize: 25, lineHeight: 32, color: C.plum },
  statLabel: { fontFamily: F.medium, fontSize: 12.5, color: C.dim },
  planCard: { marginTop: 14, backgroundColor: C.sunSoft, borderRadius: 26, padding: 20 },
  move: { fontFamily: F.serif, fontSize: 21, lineHeight: 30, color: C.text, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: C.line },
  upsell: { marginTop: 14, backgroundColor: C.lilacSoft, borderRadius: 26, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 10 },
});
