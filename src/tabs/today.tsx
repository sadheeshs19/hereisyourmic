import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { TabId } from '../app/main';
import { TabHeader, useNow } from '../components/header';
import { Bell, Bowl, Chevron, Drop, Moon, Paw } from '../components/icons';
import { Card, Eyebrow, Tick, tap } from '../components/ui';
import { cancelPotty, ensurePermission, schedulePotty } from '../lib/notify';
import { WEEKS } from '../lib/plan';
import { usePro } from '../lib/pro';
import { DAY, Profile, ageLabel, dailyRoutine, dayKey, fmtDuration, fmtMin, fmtTime, planDay, planWeek, pottyGapMinutes, startOfDay } from '../lib/puppy';
import { LogKind, useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function TodayTab({ profile, go }: { profile: Profile; go: (t: TabId) => void }) {
  const now = useNow();
  const store = useStore();
  const { isPro } = usePro();
  const [allDay, setAllDay] = useState(false);

  const day = planDay(profile, now);
  const week = planWeek(profile, now);
  const gap = pottyGapMinutes(profile, now);
  const todayStart = startOfDay(now);
  const key = dayKey(now);

  const todays = store.logs.filter(l => l.t >= todayStart);
  const count = (k: LogKind) => todays.filter(l => l.kind === k).length;
  const outside = count('pee') + count('poo');
  const accidents = count('accident');
  const lastToilet = store.logs.find(l => l.kind === 'pee' || l.kind === 'poo' || l.kind === 'accident');
  const nextAt = lastToilet ? lastToilet.t + gap * 60_000 : now;
  const dueIn = nextAt - now;

  const routine = useMemo(() => dailyRoutine(profile, now), [profile, Math.floor(now / DAY)]);
  const nowMin = (() => {
    const d = new Date(now);
    const m = d.getHours() * 60 + d.getMinutes();
    return m < profile.wakeMin - 60 ? m + 1440 : m;
  })();
  const upcoming = routine.filter(r => r.min >= nowMin - 30);
  const shown = allDay ? routine : upcoming.slice(0, 4);
  const doneCount = routine.filter(r => store.done[`routine:${key}:${r.id}`]).length;

  const log = async (kind: LogKind) => {
    tap();
    const ev = store.addLog(kind);
    if (store.settings.pottyReminders && isPro && (kind === 'pee' || kind === 'poo' || kind === 'accident')) {
      schedulePotty(profile, ev.t + gap * 60_000).catch(() => {});
    }
  };

  const toggleReminders = async () => {
    if (!isPro) {
      router.push('/paywall');
      return;
    }
    if (store.settings.pottyReminders) {
      store.updateSettings({ pottyReminders: false });
      cancelPotty().catch(() => {});
      return;
    }
    const ok = await ensurePermission();
    if (!ok) {
      Alert.alert('Notifications are off', 'Turn on notifications for Wagling in your phone settings to get potty reminders.');
      return;
    }
    store.updateSettings({ pottyReminders: true });
    schedulePotty(profile, nextAt).catch(() => {});
  };

  const w = WEEKS[week];
  const eyebrow = day >= 1 ? `Day ${Math.min(day, 90)} of 90 · ${ageLabel(profile, now)}` : `${ageLabel(profile, now)}`;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <TabHeader eyebrow={eyebrow} title={profile.name} sub={day < 1 ? `Coming home in ${1 - day} day${1 - day === 1 ? '' : 's'}` : day > 90 ? 'You finished the 90 days. Lovely work.' : undefined} />

      <View style={{ paddingHorizontal: 16, gap: 14 }}>
        {day >= 1 ? (
          <Card style={{ backgroundColor: dueIn <= 0 ? C.accentSoft : C.surface }}>
            <View style={s.rowBetween}>
              <Eyebrow>Next potty break</Eyebrow>
              <Pressable onPress={toggleReminders} hitSlop={10} style={[s.bell, store.settings.pottyReminders && isPro && { backgroundColor: C.accent }]} accessibilityLabel="Potty reminders">
                <Bell size={16} color={store.settings.pottyReminders && isPro ? C.onAccent : C.dim} />
              </Pressable>
            </View>
            <Text style={s.potty}>{dueIn <= 0 ? 'Now' : `In ${fmtDuration(dueIn)}`}</Text>
            <Text style={s.pottySub}>
              {lastToilet ? `Last trip ${fmtTime(lastToilet.t)}. ` : 'Nothing logged yet today. '}
              {`At ${ageLabel(profile, now).replace(' old', '')}, about every ${gap < 60 ? `${gap} min` : fmtDuration(gap * 60_000)}, and right after naps, meals and play.`}
            </Text>
            <View style={s.logRow}>
              <LogBtn label="Pee" onPress={() => log('pee')} icon={<Drop size={18} color={C.sky} />} />
              <LogBtn label="Poo" onPress={() => log('poo')} icon={<Paw size={18} color={C.moss} />} />
              <LogBtn label="Accident" onPress={() => log('accident')} icon={<Drop size={18} color={C.warn} />} />
            </View>
            <View style={s.logRow}>
              <LogBtn label="Meal" small onPress={() => log('meal')} icon={<Bowl size={16} color={C.dim} />} />
              <LogBtn label="Nap" small onPress={() => log('nap')} icon={<Moon size={16} color={C.dim} />} />
              <Pressable onPress={() => router.push('/log')} style={[s.logBtn, s.logSmall, { backgroundColor: 'transparent' }]}>
                <Text style={s.link}>History</Text>
                <Chevron size={14} color={C.accentDeep} />
              </Pressable>
            </View>
            <View style={s.stats}>
              <Stat n={outside} label="outside today" />
              <Stat n={accidents} label={accidents === 1 ? 'accident' : 'accidents'} />
              <Stat n={outside + accidents ? `${Math.round((outside / (outside + accidents)) * 100)}%` : '–'} label="success" />
            </View>
          </Card>
        ) : null}

        <Pressable onPress={() => go('plan')}>
          <Card style={{ backgroundColor: C.mossSoft, borderColor: C.mossSoft }}>
            <Eyebrow color={C.moss}>{week === 0 ? 'Before they come home' : `Week ${week} focus`}</Eyebrow>
            <Text style={s.weekTitle}>{w.title}</Text>
            <Text style={s.weekGoal}>{w.goal}</Text>
            <View style={[s.rowBetween, { marginTop: 10 }]}>
              <Text style={[s.link, { color: C.moss }]}>Open this week’s steps</Text>
              <Chevron size={16} color={C.moss} />
            </View>
          </Card>
        </Pressable>

        {day >= 1 ? (
          <Card>
            <View style={s.rowBetween}>
              <Eyebrow>Today’s routine</Eyebrow>
              <Text style={s.count}>
                {doneCount}/{routine.length}
              </Text>
            </View>
            {shown.length === 0 ? <Text style={s.pottySub}>That’s the day done. Sleep well, both of you.</Text> : null}
            {shown.map(r => (
              <View key={r.id} style={{ flexDirection: 'row', gap: 10 }}>
                <Text style={s.time}>{fmtMin(r.min)}</Text>
                <View style={{ flex: 1 }}>
                  <Tick on={!!store.done[`routine:${key}:${r.id}`]} onPress={() => store.toggleDone(`routine:${key}:${r.id}`)} label={r.title} sub={r.note} />
                </View>
              </View>
            ))}
            <Pressable onPress={() => setAllDay(v => !v)} style={{ paddingTop: 6 }}>
              <Text style={s.link}>{allDay ? 'Show what’s next' : 'Show the whole day'}</Text>
            </Pressable>
          </Card>
        ) : null}
      </View>
    </ScrollView>
  );
}

function LogBtn({ label, onPress, icon, small }: { label: string; onPress: () => void; icon: React.ReactNode; small?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.logBtn, small && s.logSmall, pressed && { transform: [{ scale: 0.96 }] }]}>
      {icon}
      <Text style={[s.logLabel, small && { fontSize: 13 }]}>{label}</Text>
    </Pressable>
  );
}

function Stat({ n, label }: { n: number | string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={s.statN}>{n}</Text>
      <Text style={s.statL}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bell: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  potty: { fontFamily: F.serif, fontSize: 40, color: C.text, marginTop: 4 },
  pottySub: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.dim, marginTop: 4 },
  logRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  logBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: C.surface2, borderRadius: 14, height: 50 },
  logSmall: { height: 40 },
  logLabel: { fontFamily: F.semi, fontSize: 15, color: C.text },
  link: { fontFamily: F.semi, fontSize: 14, color: C.accentDeep },
  stats: { flexDirection: 'row', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.line },
  statN: { fontFamily: F.serif, fontSize: 22, color: C.text },
  statL: { fontFamily: F.body, fontSize: 12, color: C.dim, marginTop: 2 },
  weekTitle: { fontFamily: F.serif, fontSize: 24, color: C.text, marginTop: 6 },
  weekGoal: { fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.text, opacity: 0.8, marginTop: 4 },
  count: { fontFamily: F.semi, fontSize: 13, color: C.dim },
  time: { width: 70, fontFamily: F.medium, fontSize: 13, color: C.dim, paddingTop: 13 },
});
