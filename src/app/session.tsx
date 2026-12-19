import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Figure } from '../components/Figure';
import { Icon } from '../components/icons';
import { Button } from '../components/ui';
import { MOVE } from '../data/moves';
import { usePro } from '../lib/pro';
import { FREE_DAYS, fmtMin, moveCount, sessionFromKey } from '../lib/session';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function SessionScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const { isPro } = usePro();
  const s = useMemo(() => sessionFromKey(state.profile, key ?? ''), [state.profile, key]);
  if (!s) return null;

  const planDay = s.key.startsWith('plan-') ? Number(s.key.split('-')[1]) : 0;
  const locked = !isPro && ((planDay > FREE_DAYS) || s.key.startsWith('custom-'));

  const rows: { id: string; secs: number; sides: boolean }[] = [];
  s.items.forEach(it => {
    const last = rows[rows.length - 1];
    if (it.side === 'Right side' && last?.id === it.moveId) last.secs += it.secs;
    else rows.push({ id: it.moveId, secs: it.secs, sides: !!it.side });
  });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 130 }}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ width: 40, height: 40, justifyContent: 'center' }}>
          <Icon.back size={24} color={C.dim} />
        </Pressable>
        <Text style={st.kicker}>{s.subtitle}</Text>
        <Text style={st.title}>{s.title}</Text>
        <View style={st.meta}>
          <Text style={st.metaT}>{fmtMin(s.totalSecs)}</Text>
          <Text style={st.metaDot}>·</Text>
          <Text style={st.metaT}>{moveCount(s)} moves</Text>
          <Text style={st.metaDot}>·</Text>
          <Text style={st.metaT}>a mat or rug</Text>
        </View>
        {rows.map((r, i) => {
          const m = MOVE[r.id];
          return (
            <View key={i} style={st.row}>
              <View style={st.fig}>
                <Figure move={r.id} size={96} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.name}>{m.name}</Text>
                <Text style={st.sub}>{r.secs} sec{r.sides ? ' · both sides' : ''}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
      <View style={[st.foot, { paddingBottom: insets.bottom + 14 }]}>
        <Button
          title={locked ? 'Unlock with Pro' : 'Start'}
          onPress={() =>
            locked
              ? router.push({ pathname: '/paywall', params: { from: 'session' } })
              : router.replace({ pathname: '/player', params: { key: s.key } })
          }
        />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  kicker: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4, color: C.clay, textTransform: 'uppercase', marginTop: 8 },
  title: { fontFamily: F.serif, fontSize: 32, color: C.text, marginTop: 6 },
  meta: { flexDirection: 'row', gap: 6, marginTop: 6, marginBottom: 18 },
  metaT: { fontFamily: F.body, fontSize: 15, color: C.dim },
  metaDot: { fontFamily: F.body, fontSize: 15, color: C.faint },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 },
  fig: { width: 96, height: 66, borderRadius: 14, backgroundColor: C.claySoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  name: { fontFamily: F.semi, fontSize: 16, color: C.text },
  sub: { fontFamily: F.body, fontSize: 14, color: C.dim, marginTop: 2 },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, backgroundColor: C.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
});
