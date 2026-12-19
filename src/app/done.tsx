import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Figure } from '../components/Figure';
import { Icon } from '../components/icons';
import { Button } from '../components/ui';
import { usePro } from '../lib/pro';
import { FREE_DAYS } from '../lib/session';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const LINES = [
  'That was time just for you.',
  'Small and steady wins this.',
  'Your future back says thank you.',
  'Quiet work, real strength.',
];

export default function Done() {
  const { key, secs } = useLocalSearchParams<{ key: string; secs: string }>();
  const insets = useSafeAreaInsets();
  const { streak, state, nextPlanDay } = useStore();
  const { isPro } = usePro();
  const mins = Math.max(1, Math.round(Number(secs || 0) / 60));
  const planDay = key?.startsWith('plan-') ? Number(key.split('-')[1]) : 0;
  const showUpsell = !isPro && planDay === FREE_DAYS;
  return (
    <View style={[st.wrap, { paddingTop: insets.top + 30, paddingBottom: insets.bottom + 16 }]}>
      <View style={{ alignItems: 'center' }}>
        <View style={st.badge}>
          <Icon.check size={34} color={C.ink} />
        </View>
        <Text style={st.title}>{planDay ? `Day ${planDay} done` : 'Session done'}</Text>
        <Text style={st.sub}>{LINES[(state.planDone.length + mins) % LINES.length]}</Text>
      </View>
      <View style={st.fig}>
        <Figure move="knee_hug" size={260} playing period={4} />
      </View>
      <View style={st.stats}>
        <View style={st.stat}><Text style={st.n}>{mins}</Text><Text style={st.l}>minutes</Text></View>
        <View style={st.stat}><Text style={st.n}>{streak}</Text><Text style={st.l}>day streak</Text></View>
        <View style={st.stat}><Text style={st.n}>{state.planDone.length}/28</Text><Text style={st.l}>plan days</Text></View>
      </View>
      <View style={{ gap: 8 }}>
        {showUpsell ? (
          <>
            <Text style={st.upsell}>You've finished your free days. Day {nextPlanDay} is ready when you are.</Text>
            <Button title="Keep my plan going" onPress={() => router.replace({ pathname: '/paywall', params: { from: 'done' } })} />
            <Button title="Back to today" kind="ghost" onPress={() => router.replace('/(tabs)')} />
          </>
        ) : (
          <Button title="Back to today" onPress={() => router.replace('/(tabs)')} />
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 24, justifyContent: 'space-between' },
  badge: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.sage, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.serif, fontSize: 34, color: C.text, marginTop: 18 },
  sub: { fontFamily: F.serifItalic, fontSize: 18, color: C.dim, marginTop: 6 },
  fig: { alignSelf: 'center', backgroundColor: C.claySoft, borderRadius: 28, width: '100%', height: 190, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: C.line, paddingVertical: 16, alignItems: 'center' },
  n: { fontFamily: F.serif, fontSize: 26, color: C.text },
  l: { fontFamily: F.body, fontSize: 13, color: C.dim, marginTop: 2 },
  upsell: { fontFamily: F.body, fontSize: 15, color: C.text, textAlign: 'center', marginBottom: 6 },
});
