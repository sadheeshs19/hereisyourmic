import { Redirect, router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chevron, Gear, Lock, Mark } from '../components/icons';
import { Card, PlusBadge, T, tap } from '../components/ui';
import { addDays, dayKey, greeting, startOfWeek, WEEKDAYS } from '../lib/dates';
import { FREE_LESSONS, LESSONS } from '../lib/lessons';
import { money } from '../lib/money';
import { usePro } from '../lib/pro';
import { computeStats, useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Home() {
  const insets = useSafeAreaInsets();
  const { profile, logs, lessonsDone, logDay } = useStore();
  const { isPro } = usePro();

  if (!profile.onboarded) return <Redirect href="/onboarding" />;

  const now = new Date();
  const todayKey = dayKey(now);
  const today = logs[todayKey];
  const stats = computeStats(profile, logs, now);
  const ws = startOfWeek(now);
  const limit = profile.weeklyLimit;
  const over = stats.thisWeek > limit;
  const pct = limit > 0 ? Math.min(1, stats.thisWeek / limit) : stats.thisWeek > 0 ? 1 : 0;

  const nextLesson = LESSONS.find(l => !lessonsDone.includes(l.day)) ?? LESSONS[LESSONS.length - 1];
  const lessonLocked = nextLesson.day > FREE_LESSONS && !isPro;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40, paddingHorizontal: 20 }}>
      <View style={st.topRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Mark size={30} />
          <View>
            <Text style={T.h3}>
              {greeting(now)}
              {profile.name ? `, ${profile.name}` : ''}
            </Text>
            <Text style={T.small}>{now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          </View>
        </View>
        <Pressable accessibilityLabel="Settings" hitSlop={10} onPress={() => router.push('/settings')} style={st.gearBtn}>
          <Gear color={C.dim} size={18} />
        </Pressable>
      </View>

      {/* This week */}
      <Card style={{ marginTop: 18 }}>
        <Text style={T.label}>This week</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 6 }}>
          <Text style={st.bigNum}>{stats.thisWeek}</Text>
          <Text style={[T.dim, { marginLeft: 8, marginBottom: 9 }]}>
            {limit > 0 ? `of ${limit} drinks` : `drink${stats.thisWeek === 1 ? '' : 's'} · target 0`}
          </Text>
        </View>
        <View style={st.bar}>
          <View style={[st.barFill, { width: `${pct * 100}%`, backgroundColor: over ? C.blush : C.dew }]} />
        </View>
        <Text style={[T.small, { marginTop: 8 }]}>
          {over
            ? 'A bit over this week. That’s okay, tomorrow is a fresh day.'
            : limit > 0
              ? `${limit - stats.thisWeek} left in your week. You’ve got this.`
              : 'Every alcohol-free day counts.'}
        </Text>
        <View style={st.weekRow}>
          {WEEKDAYS.map((w, i) => {
            const d = addDays(ws, i);
            const k = dayKey(d);
            const l = logs[k];
            const isToday = k === todayKey;
            const future = k > todayKey;
            return (
              <View key={w} style={{ alignItems: 'center', flex: 1 }}>
                <View
                  style={[
                    st.dot,
                    l && l.drinks === 0 && { backgroundColor: C.dew, borderColor: C.dew },
                    l && l.drinks > 0 && { backgroundColor: C.blushSoft, borderColor: C.blush },
                    isToday && !l && { borderColor: C.plum, borderWidth: 2 },
                    future && { opacity: 0.4 },
                  ]}
                >
                  {l && l.drinks > 0 ? <Text style={st.dotNum}>{l.drinks}</Text> : null}
                </View>
                <Text style={[st.dotLabel, isToday && { color: C.text, fontFamily: F.semi }]}>{w[0]}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      {/* Check-in */}
      <Card style={{ marginTop: 14 }}>
        {today ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={T.label}>Today</Text>
              <Text style={[T.h2, { marginTop: 4, fontSize: 21 }]}>
                {today.drinks === 0 ? 'Alcohol-free day' : `${today.drinks} drink${today.drinks === 1 ? '' : 's'}`}
              </Text>
              <Text style={[T.small, { marginTop: 4 }]}>{today.drinks === 0 ? 'Lovely. Your future self says thank you.' : 'Logged. Noticing is how change starts.'}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/log', params: { day: todayKey } })} style={st.editBtn}>
              <Text style={st.editText}>Edit</Text>
            </Pressable>
          </View>
        ) : (
          <View>
            <Text style={T.label}>Check in</Text>
            <Text style={[T.h2, { marginTop: 4, fontSize: 21 }]}>How was today?</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  tap();
                  logDay(todayKey, { drinks: 0 });
                }}
                style={[st.checkBtn, { backgroundColor: C.dew }]}
              >
                <Text style={[st.checkText, { color: C.white }]}>Alcohol-free</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/log', params: { day: todayKey } })}
                style={[st.checkBtn, { backgroundColor: C.surface2 }]}
              >
                <Text style={[st.checkText, { color: C.text }]}>I had a drink</Text>
              </Pressable>
            </View>
            <Pressable onPress={() => router.push({ pathname: '/log', params: { day: dayKey(addDays(now, -1)) } })} hitSlop={8}>
              <Text style={[T.small, { marginTop: 12, color: C.dew }]}>Log yesterday instead</Text>
            </Pressable>
          </View>
        )}
      </Card>

      {/* Stats */}
      <View style={st.statsRow}>
        <Stat value={String(stats.afDays)} label="alcohol-free days" />
        <Stat value={String(stats.streak)} label={stats.streak === 1 ? 'day in a row' : 'days in a row'} />
        <Stat value={money(stats.saved, profile.currency)} label="kept in pocket" />
      </View>

      {/* Craving */}
      <Pressable accessibilityRole="button" onPress={() => router.push('/sos')} style={({ pressed }) => [st.sos, pressed && { opacity: 0.9 }]}>
        <View style={{ flex: 1 }}>
          <Text style={st.sosTitle}>Want a drink right now?</Text>
          <Text style={st.sosSub}>Ride the wave with me. It takes 3 minutes.</Text>
        </View>
        <View style={st.sosPill}>
          <Text style={st.sosPillText}>Open</Text>
        </View>
      </Pressable>

      {/* Lesson */}
      <Card style={{ marginTop: 14 }} onPress={() => router.push({ pathname: '/lesson/[day]', params: { day: String(nextLesson.day) } })}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={T.label}>Day {nextLesson.day} of 30</Text>
          {lessonLocked ? <PlusBadge /> : <Text style={T.small}>{nextLesson.read}</Text>}
        </View>
        <Text style={[T.h2, { marginTop: 6, fontSize: 21 }]}>{nextLesson.title}</Text>
        <Text style={[T.dim, { marginTop: 4 }]} numberOfLines={2}>
          {nextLesson.body[0]}
        </Text>
      </Card>

      {/* More */}
      <View style={{ marginTop: 22 }}>
        <Text style={[T.label, { marginBottom: 10 }]}>More</Text>
        <Card style={{ paddingVertical: 4 }}>
          <Row label="Progress and calendar" onPress={() => router.push('/progress')} />
          <Row label="Your 30-day program" onPress={() => router.push('/lessons')} />
          <Row label="Alcohol-free drinks to try" locked={!isPro} onPress={() => router.push('/recipes')} />
          <Row label="Get support" onPress={() => router.push('/help')} last />
        </Card>
      </View>

      {!isPro ? (
        <Pressable onPress={() => router.push('/paywall')} style={st.upsell}>
          <Text style={[T.h3, { color: C.text }]}>Try Sundew Plus free for 7 days</Text>
          <Text style={[T.small, { marginTop: 4 }]}>The full 30-day program, insights and alcohol-free drink ideas.</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={st.stat}>
      <Text style={st.statNum} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={st.statLabel}>{label}</Text>
    </View>
  );
}

function Row({ label, onPress, last, locked }: { label: string; onPress: () => void; last?: boolean; locked?: boolean }) {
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
      {locked ? <Lock size={13} color={C.faint} /> : null}
      <View style={{ marginLeft: 10 }}>
        <Chevron />
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gearBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  bigNum: { fontFamily: F.serif, fontSize: 52, lineHeight: 58, color: C.text },
  bar: { height: 10, borderRadius: 5, backgroundColor: C.surface2, marginTop: 6, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5 },
  weekRow: { flexDirection: 'row', marginTop: 16 },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  dotNum: { fontFamily: F.semi, fontSize: 12, color: C.text },
  dotLabel: { fontFamily: F.medium, fontSize: 12, color: C.faint, marginTop: 6 },
  editBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: C.surface2 },
  editText: { fontFamily: F.semi, fontSize: 14, color: C.text },
  checkBtn: { flex: 1, minHeight: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  checkText: { fontFamily: F.semi, fontSize: 15 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  stat: { flex: 1, backgroundColor: C.surface, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 10, alignItems: 'center' },
  statNum: { fontFamily: F.serif, fontSize: 24, color: C.plum },
  statLabel: { fontFamily: F.medium, fontSize: 11.5, color: C.dim, textAlign: 'center', marginTop: 2 },
  sos: { marginTop: 14, backgroundColor: C.plum, borderRadius: 22, padding: 18, flexDirection: 'row', alignItems: 'center' },
  sosTitle: { fontFamily: F.serif, fontSize: 20, color: C.white },
  sosSub: { fontFamily: F.body, fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  sosPill: { backgroundColor: C.sun, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9, marginLeft: 12 },
  sosPillText: { fontFamily: F.semi, fontSize: 14, color: C.text },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  upsell: { marginTop: 16, backgroundColor: C.sunSoft, borderRadius: 20, padding: 18 },
});
