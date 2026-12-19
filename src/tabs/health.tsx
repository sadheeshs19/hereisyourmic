import { router } from 'expo-router';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { TabHeader } from '../components/header';
import { Check } from '../components/icons';
import { Card, PlusBadge, tap } from '../components/ui';
import { cancelHealth, ensurePermission, scheduleHealth } from '../lib/notify';
import { usePro } from '../lib/pro';
import { HEALTH, HealthStatus, Profile, fmtDate, healthStatus, healthWindow } from '../lib/puppy';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const LABEL: Record<HealthStatus, { text: string; bg: string; fg: string }> = {
  done: { text: 'Done', bg: C.mossSoft, fg: C.moss },
  overdue: { text: 'Overdue', bg: C.warnSoft, fg: C.warn },
  due: { text: 'Due now', bg: C.accentSoft, fg: C.accentDeep },
  soon: { text: 'Soon', bg: C.skySoft, fg: C.sky },
  later: { text: 'Later', bg: C.surface2, fg: C.dim },
  check: { text: 'Ask breeder', bg: C.skySoft, fg: C.sky },
};

export default function HealthTab({ profile }: { profile: Profile }) {
  const store = useStore();
  const { isPro } = usePro();
  const on = store.settings.healthReminders && isPro;

  const items = HEALTH.map(h => ({ h, w: healthWindow(h, profile), st: healthStatus(h, profile, !!store.health[h.id]) })).sort((a, b) => a.w.from - b.w.from);
  const open = items.filter(i => i.st === 'overdue' || i.st === 'due').length;

  const toggle = async (v: boolean) => {
    if (!isPro) {
      router.push('/paywall');
      return;
    }
    if (!v) {
      store.updateSettings({ healthReminders: false });
      cancelHealth().catch(() => {});
      return;
    }
    const ok = await ensurePermission();
    if (!ok) {
      Alert.alert('Notifications are off', 'Turn on notifications for Wagling in your phone settings to get vaccine reminders.');
      return;
    }
    store.updateSettings({ healthReminders: true });
    scheduleHealth(profile, store.health).catch(() => {});
  };

  const mark = (id: string, done: boolean) => {
    tap();
    store.setHealthDone(id, done);
    if (on) {
      const next = { ...store.health };
      if (done) next[id] = Date.now();
      else delete next[id];
      scheduleHealth(profile, next).catch(() => {});
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <TabHeader eyebrow="Vaccines and care" title="Health" sub={open ? `${open} thing${open === 1 ? '' : 's'} to sort out now.` : 'Nothing due right now.'} />
      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <Card style={s.remind}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={s.remindTitle}>Remind me</Text>
              {!isPro ? <PlusBadge /> : null}
            </View>
            <Text style={s.small}>A reminder at 10 AM on the day each one is due.</Text>
          </View>
          <Switch value={on} onValueChange={toggle} trackColor={{ true: C.accent, false: C.line }} thumbColor="#fff" />
        </Card>

        {items.map(({ h, w, st }) => {
          const l = LABEL[st];
          const window = w.from === w.to || h.homeRelative ? `By ${fmtDate(w.to)}` : `${fmtDate(w.from)} to ${fmtDate(w.to)}`;
          return (
            <Pressable key={h.id} onPress={() => mark(h.id, st !== 'done')}>
              <Card style={[s.row, st === 'done' && { opacity: 0.7 }]}>
                <View style={[s.box, st === 'done' && { backgroundColor: C.moss, borderColor: C.moss }]}>{st === 'done' ? <Check size={14} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>
                    {h.title}
                    {h.optional ? <Text style={s.opt}>  optional</Text> : null}
                  </Text>
                  <Text style={s.small}>{h.note}</Text>
                  <Text style={s.when}>
                    {h.homeRelative ? window : `At ${h.fromWeek === h.toWeek ? h.fromWeek : `${h.fromWeek} to ${h.toWeek}`} weeks · ${window}`}
                  </Text>
                </View>
                <View style={[s.pill, { backgroundColor: l.bg }]}>
                  <Text style={[s.pillText, { color: l.fg }]}>{l.text}</Text>
                </View>
              </Card>
            </Pressable>
          );
        })}

        <Text style={s.disclaimer}>
          This is a typical schedule based on common vet guidance, to help you remember. It is not medical advice. Your vet sets the right plan for your puppy and where you live. Tap an item to mark it done. Items marked “Ask breeder” were due before your puppy came home, so check their papers.
        </Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  remind: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  remindTitle: { fontFamily: F.semi, fontSize: 16, color: C.text },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16 },
  box: { width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  title: { fontFamily: F.semi, fontSize: 15, color: C.text },
  opt: { fontFamily: F.body, fontSize: 12, color: C.faint },
  small: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.dim, marginTop: 3 },
  when: { fontFamily: F.medium, fontSize: 12, color: C.text, marginTop: 6 },
  pill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  pillText: { fontFamily: F.semi, fontSize: 11 },
  disclaimer: { fontFamily: F.body, fontSize: 12, lineHeight: 17, color: C.faint, marginTop: 6, paddingHorizontal: 4 },
});
