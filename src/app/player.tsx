import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Figure } from '../components/Figure';
import { Icon } from '../components/icons';
import { MOVE } from '../data/moves';
import { sessionFromKey } from '../lib/session';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

type Phase = 'ready' | 'work';
const FIRST_READY = 8;

export default function Player() {
  useKeepAwake();
  const { key } = useLocalSearchParams<{ key: string }>();
  const insets = useSafeAreaInsets();
  const { state, set, finishSession } = useStore();
  const s = useMemo(() => sessionFromKey(state.profile, key ?? ''), [state.profile, key]);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [left, setLeft] = useState(FIRST_READY);
  const [span, setSpan] = useState(FIRST_READY);
  const [paused, setPaused] = useState(false);
  const worked = useRef(0);
  const voice = state.voice;

  const say = useCallback((t: string) => {
    if (!voice) return;
    Speech.stop();
    Speech.speak(t, { rate: 0.95, pitch: 1.0 });
  }, [voice]);

  const item = s?.items[idx];
  const move = item ? MOVE[item.moveId] : undefined;
  const nextItem = s?.items[idx + 1];

  // Announce each phase.
  useEffect(() => {
    if (!item || !move) return;
    if (phase === 'ready') {
      const sameMove = idx > 0 && s!.items[idx - 1].moveId === item.moveId;
      say(sameMove ? `Switch sides. ${item.side ?? ''}` : `${idx === 0 ? 'First' : 'Next'}: ${move.name}${item.side ? `, ${item.side.toLowerCase()}` : ''}. ${move.cues[0]}`);
    } else {
      say(`Begin. ${move.cues[1]}`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, [idx, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = useCallback(() => {
    if (!s) return;
    Speech.stop();
    say('All done. Lovely work.');
    finishSession(s.key, worked.current);
    router.replace({ pathname: '/done', params: { key: s.key, secs: String(worked.current) } });
  }, [s, finishSession, say]);

  const goTo = useCallback((i: number) => {
    if (!s) return;
    if (i >= s.items.length) return finish();
    const sameMove = i > 0 && s.items[i - 1].moveId === s.items[i].moveId;
    setIdx(Math.max(0, i));
    setPhase('ready');
    const r = i === 0 ? FIRST_READY : sameMove ? 5 : s.rest;
    setLeft(r);
    setSpan(r);
  }, [s, finish]);

  useEffect(() => {
    if (paused || !s || !item) return;
    const t = setInterval(() => {
      setLeft(l => {
        if (phase === 'work') worked.current += 1;
        if (l > 1) {
          if (phase === 'work' && l === 11 && item.secs >= 30) say('Ten more seconds.');
          if (l <= 4) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          return l - 1;
        }
        if (phase === 'ready') {
          setPhase('work');
          setSpan(item.secs);
          return item.secs;
        }
        setTimeout(() => goTo(idx + 1), 0);
        return 0;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [paused, phase, idx, s, item, goTo, say]);

  useEffect(() => () => { Speech.stop(); }, []);

  if (!s || !item || !move) return null;
  const frac = span ? left / span : 0;
  const R = 34;
  const progress = (idx + (phase === 'work' ? 1 - frac : 0)) / s.items.length;

  const quit = () =>
    Platform.OS === 'web'
      ? (Speech.stop(), router.back())
      : Alert.alert('End this session?', 'Your progress for this session will not be saved.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'End', style: 'destructive', onPress: () => { Speech.stop(); router.back(); } },
    ]);

  return (
    <View style={[st.wrap, { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 14 }]}>
      <StatusBar style="light" />
      <View style={st.top}>
        <Pressable onPress={quit} hitSlop={12} style={st.iconBtn}>
          <Icon.close size={22} color="#E9D6CC" />
        </Pressable>
        <View style={st.bar}>
          <View style={[st.barFill, { width: `${progress * 100}%` }]} />
        </View>
        <Pressable onPress={() => set({ voice: !voice })} hitSlop={12} style={st.iconBtn}>
          {voice ? <Icon.sound size={22} color="#E9D6CC" /> : <Icon.mute size={22} color="#E9D6CC" />}
        </Pressable>
      </View>

      <View style={st.stage}>
        <Figure move={move.id} size={360} playing={phase === 'work' && !paused} period={move.speed ?? 3.2} still="a" dark />
      </View>

      <View style={{ paddingHorizontal: 24 }}>
        <Text style={st.phase}>{phase === 'ready' ? (idx === 0 ? 'Get ready' : 'Up next') : item.side ?? move.spot}</Text>
        <Text style={st.name}>{move.name}</Text>
        <Text style={st.cue}>{phase === 'ready' ? move.cues[0] : move.cues.slice(1).join(' ')}</Text>
      </View>

      <View style={st.controls}>
        <Pressable onPress={() => goTo(idx - 1)} hitSlop={10} style={st.side}>
          <Icon.prev size={26} color="#E9D6CC" />
        </Pressable>
        <Pressable onPress={() => setPaused(p => !p)} style={st.ring}>
          <Svg width={96} height={96} style={StyleSheet.absoluteFill}>
            <Circle cx={48} cy={48} r={R + 8} stroke="#4A372F" strokeWidth={5} fill="none" />
            <Circle
              cx={48} cy={48} r={R + 8} stroke={phase === 'work' ? C.clay : C.sage} strokeWidth={5} fill="none"
              strokeDasharray={`${2 * Math.PI * (R + 8)}`} strokeDashoffset={`${2 * Math.PI * (R + 8) * (1 - frac)}`}
              strokeLinecap="round" transform="rotate(-90 48 48)"
            />
          </Svg>
          {paused ? <Icon.play size={30} color="#F6E3D8" /> : <Text style={st.count}>{left}</Text>}
        </Pressable>
        <Pressable onPress={() => goTo(idx + 1)} hitSlop={10} style={st.side}>
          <Icon.next size={26} color="#E9D6CC" />
        </Pressable>
      </View>
      <Text style={st.next}>
        {paused ? 'Paused. Tap to carry on.' : nextItem ? `Then: ${MOVE[nextItem.moveId].name}${nextItem.side ? `, ${nextItem.side.toLowerCase()}` : ''}` : 'Last one'}
      </Text>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.night },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  bar: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#4A372F', overflow: 'hidden' },
  barFill: { height: 5, backgroundColor: C.clay },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  phase: { fontFamily: F.semi, fontSize: 12.5, letterSpacing: 1.6, color: C.figureFar, textTransform: 'uppercase' },
  name: { fontFamily: F.serif, fontSize: 34, color: '#FBEFE8', marginTop: 6 },
  cue: { fontFamily: F.body, fontSize: 16.5, lineHeight: 24, color: '#D9C3B8', marginTop: 8, minHeight: 48 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 40, marginTop: 22 },
  side: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3A2A23' },
  ring: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: F.serif, fontSize: 34, color: '#FBEFE8' },
  next: { fontFamily: F.body, fontSize: 14, color: '#A88F83', textAlign: 'center', marginTop: 14 },
});
