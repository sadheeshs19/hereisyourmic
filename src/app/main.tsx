import { Redirect } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Map, People, Shield, Sun } from '../components/icons';
import { tap } from '../components/ui';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';
import HealthTab from '../tabs/health';
import PlanTab from '../tabs/plan';
import SocialTab from '../tabs/social';
import TodayTab from '../tabs/today';

export type TabId = 'today' | 'plan' | 'health' | 'social';

const TABS: { id: TabId; label: string; Icon: (p: { size?: number; color?: string }) => React.ReactElement }[] = [
  { id: 'today', label: 'Today', Icon: Sun },
  { id: 'plan', label: 'Plan', Icon: Map },
  { id: 'health', label: 'Health', Icon: Shield },
  { id: 'social', label: 'Socialise', Icon: People },
];

export default function Main() {
  const { profile } = useStore();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabId>('today');
  if (!profile) return <Redirect href="/onboarding" />;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>
        {tab === 'today' && <TodayTab profile={profile} go={setTab} />}
        {tab === 'plan' && <PlanTab profile={profile} />}
        {tab === 'health' && <HealthTab profile={profile} />}
        {tab === 'social' && <SocialTab profile={profile} />}
      </View>
      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {TABS.map(t => {
          const on = t.id === tab;
          return (
            <Pressable
              key={t.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => {
                if (!on) tap();
                setTab(t.id);
              }}
              style={s.item}
            >
              <t.Icon size={22} color={on ? C.accent : C.faint} />
              <Text style={[s.label, on && { color: C.accent }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  item: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  label: { fontFamily: F.medium, fontSize: 11, color: C.faint },
});
