import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back, Chevron, Lock } from '../components/icons';
import { Card, Header, PrimaryButton, T, tap } from '../components/ui';
import { addDays, dayKey, fromKey, niceDate, startOfWeek, WEEKDAY_LONG, WEEKDAYS } from '../lib/dates';
import { money } from '../lib/money';
import { usePro } from '../lib/pro';
import { computeStats, DayLog, useStore, weekDrinks } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Progress() {
  const insets = useSafeAreaInsets();
  const { profile, logs } = useStore();
  const { isPro } = usePro();
  const [monthOffset, setMonthOffset] = useState(0);
  const now = new Date();
  const todayKey = dayKey(now);
  const stats = computeStats(profile, logs, now);

  const month = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = (month.getDay() + 6) % 7;
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  while (cells.length % 7) cells.push(null);

  const weeks = useMemo(() => {
    const ws = startOfWeek(now);
    return Array.from({ length: 8 }, (_, i) => {
      const start = addDays(ws, -7 * (7 - i));
      return { start, drinks: weekDrinks(logs, start) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logs]);
  const maxW = Math.max(profile.weeklyLimit, ...weeks.map(w => w.drinks), 1);

  const insights = useMemo(() => buildInsights(logs), [logs]);
  const notes = Object.entries(logs)
    .filter(([, v]) => v.note)
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .slice(0, 20);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Progress" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}>
        <View style={st.statsRow}>
          <Big value={String(stats.afDays)} label="alcohol-free days" />
          <Big value={money(stats.saved, profile.currency)} label="not spent" />
        </View>

        {stats.streak > 1 ? <Text style={[T.dim, { marginTop: 12, textAlign: 'center' }]}>{stats.streak} alcohol-free days in a row right now.</Text> : null}

        {/* Calendar */}
        <Card style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pressable accessibilityLabel="Previous month" hitSlop={10} onPress={() => { tap(); setMonthOffset(m => m - 1); }} style={st.navBtn}>
              <Back size={9} color={C.text} />
            </Pressable>
            <Text style={T.h3}>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
            <Pressable
              accessibilityLabel="Next month"
              hitSlop={10}
              disabled={monthOffset >= 0}
              onPress={() => { tap(); setMonthOffset(m => Math.min(0, m + 1)); }}
              style={[st.navBtn, monthOffset >= 0 && { opacity: 0.3 }]}
            >
              <Chevron size={9} color={C.text} />
            </Pressable>
          </View>
          <View style={st.calHead}>
            {WEEKDAYS.map(w => (
              <Text key={w} style={st.calHeadText}>{w[0]}</Text>
            ))}
          </View>
          <View style={st.grid}>
            {cells.map((d, i) => {
              if (!d) return <View key={i} style={st.cell} />;
              const k = dayKey(d);
              const l = logs[k];
              const future = k > todayKey;
              return (
                <Pressable
                  key={i}
                  disabled={future}
                  onPress={() => router.push({ pathname: '/log', params: { day: k } })}
                  style={st.cell}
                >
                  <View
                    style={[
                      st.cellDot,
                      l && l.drinks === 0 && { backgroundColor: C.dew },
                      l && l.drinks > 0 && { backgroundColor: C.sunSoft, borderWidth: 1.5, borderColor: C.sun },
                      k === todayKey && !l && { borderWidth: 2, borderColor: C.plum },
                      future && { opacity: 0.35 },
                    ]}
                  >
                    <Text style={[st.cellText, l && l.drinks === 0 && { color: C.white }]}>{d.getDate()}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <View style={st.legend}>
            <Legend color={C.dew} label="Alcohol-free" />
            <Legend color={C.sunSoft} border={C.sun} label="Had a drink" />
          </View>
          <Text style={[T.small, { marginTop: 8 }]}>Tap any past day to add or change it.</Text>
        </Card>

        {/* Weekly bars */}
        <Card style={{ marginTop: 14 }}>
          <Text style={T.label}>Drinks per week</Text>
          <View style={st.bars}>
            {profile.weeklyLimit > 0 ? (
              <View style={[st.limitLine, { bottom: 24 + (profile.weeklyLimit / maxW) * 120 }]}>
                <Text style={st.limitText}>target {profile.weeklyLimit}</Text>
              </View>
            ) : null}
            {weeks.map((w, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
                <Text style={st.barNum}>{w.drinks}</Text>
                <View
                  style={{
                    width: 18,
                    height: Math.max(4, (w.drinks / maxW) * 120),
                    borderRadius: 6,
                    backgroundColor: w.drinks > profile.weeklyLimit ? C.sun : '#7FC7C4',
                    opacity: i === weeks.length - 1 ? 1 : 0.75,
                  }}
                />
                <Text style={st.barLabel}>{i === weeks.length - 1 ? 'Now' : w.start.toLocaleDateString(undefined, { day: 'numeric', month: 'numeric' })}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Insights */}
        <Text style={[T.label, { marginTop: 24, marginBottom: 10 }]}>Insights</Text>
        {isPro ? (
          insights.length ? (
            insights.map(s => (
              <Card key={s.title} style={{ marginBottom: 10 }}>
                <Text style={T.h3}>{s.title}</Text>
                <Text style={[T.dim, { marginTop: 4 }]}>{s.body}</Text>
              </Card>
            ))
          ) : (
            <Card>
              <Text style={T.dim}>Check in for a week and your patterns will show up here.</Text>
            </Card>
          )
        ) : (
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Lock size={13} color={C.plum} />
              <Text style={T.h3}>See your patterns</Text>
            </View>
            <Text style={[T.dim, { marginTop: 6 }]}>Which days ask the most of you, how your mood moves through the week, and your notes in one place.</Text>
            <PrimaryButton label="Unlock with Sundew Plus" style={{ marginTop: 14 }} onPress={() => router.push({ pathname: '/paywall', params: { from: 'insights' } })} />
          </Card>
        )}

        {isPro && notes.length ? (
          <View style={{ marginTop: 14 }}>
            <Text style={[T.label, { marginBottom: 10 }]}>Your notes</Text>
            {notes.map(([k, v]) => (
              <Card key={k} style={{ marginBottom: 10 }}>
                <Text style={T.small}>
                  {niceDate(k)} · {v.drinks === 0 ? 'alcohol-free' : `${v.drinks} drink${v.drinks === 1 ? '' : 's'}`}
                </Text>
                <Text style={[T.body, { marginTop: 4 }]}>{v.note}</Text>
              </Card>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function buildInsights(logs: Record<string, DayLog>): { title: string; body: string }[] {
  const entries = Object.entries(logs);
  if (entries.length < 5) return [];
  const sum = Array(7).fill(0);
  const cnt = Array(7).fill(0);
  let afMood = 0, afMoodN = 0, drMood = 0, drMoodN = 0;
  for (const [k, v] of entries) {
    const wd = (fromKey(k).getDay() + 6) % 7;
    sum[wd] += v.drinks;
    cnt[wd] += 1;
    if (v.mood) {
      if (v.drinks === 0) { afMood += v.mood; afMoodN++; } else { drMood += v.mood; drMoodN++; }
    }
  }
  const avg = sum.map((s, i) => (cnt[i] ? s / cnt[i] : -1));
  const out: { title: string; body: string }[] = [];
  const valid = avg.map((a, i) => ({ a, i })).filter(x => x.a >= 0);
  if (valid.length >= 3) {
    const hard = valid.reduce((m, x) => (x.a > m.a ? x : m));
    const easy = valid.reduce((m, x) => (x.a < m.a ? x : m));
    if (hard.a > 0) {
      out.push({
        title: `${WEEKDAY_LONG[hard.i]} ask the most of you`,
        body: `You average ${hard.a.toFixed(1)} drinks on ${WEEKDAY_LONG[hard.i]}. A small plan for that evening might help.`,
      });
    }
    if (easy.i !== hard.i) {
      out.push({
        title: `${WEEKDAY_LONG[easy.i]} come easiest`,
        body: `You average ${easy.a.toFixed(1)} drinks on ${WEEKDAY_LONG[easy.i]}. What’s different about that day? Could you borrow some of it?`,
      });
    }
  }
  if (afMoodN >= 2 && drMoodN >= 2) {
    const a = afMood / afMoodN;
    const d = drMood / drMoodN;
    if (a > d + 0.2) out.push({ title: 'Your mood on alcohol-free days', body: `Your mood averages ${a.toFixed(1)} out of 5 on alcohol-free days, and ${d.toFixed(1)} on drinking days.` });
    else out.push({ title: 'Your mood is steady', body: `Your mood averages ${a.toFixed(1)} on alcohol-free days and ${d.toFixed(1)} on drinking days. Keep noting it and see how it changes.` });
  }
  const af = entries.filter(([, v]) => v.drinks === 0).length;
  out.push({ title: `${Math.round((af / entries.length) * 100)}% of your check-ins are alcohol-free`, body: `That’s ${af} of ${entries.length} days you’ve logged.` });
  return out;
}

function Big({ value, label }: { value: string; label: string }) {
  return (
    <View style={st.big}>
      <Text style={st.bigNum} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={T.small}>{label}</Text>
    </View>
  );
}

function Legend({ color, border, label }: { color: string; border?: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color, borderWidth: border ? 1.5 : 0, borderColor: border }} />
      <Text style={T.small}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  statsRow: { flexDirection: 'row', gap: 10 },
  big: { flex: 1, backgroundColor: C.surface, borderRadius: 20, padding: 16 },
  bigNum: { fontFamily: F.medium, fontSize: 30, color: C.plum },
  navBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  calHead: { flexDirection: 'row', marginTop: 14 },
  calHeadText: { flex: 1, textAlign: 'center', fontFamily: F.medium, fontSize: 12, color: C.faint },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  cellDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontFamily: F.medium, fontSize: 13, color: C.text },
  legend: { flexDirection: 'row', gap: 16, marginTop: 10 },
  bars: { flexDirection: 'row', height: 170, alignItems: 'flex-end', marginTop: 12 },
  barNum: { fontFamily: F.semi, fontSize: 11, color: C.dim, marginBottom: 4 },
  barLabel: { fontFamily: F.medium, fontSize: 10, color: C.faint, marginTop: 6, height: 14 },
  limitLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed', borderColor: C.faint },
  limitText: { position: 'absolute', right: 0, top: -16, fontFamily: F.medium, fontSize: 10, color: C.faint },
});
