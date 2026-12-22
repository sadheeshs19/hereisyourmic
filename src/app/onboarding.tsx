import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Figure } from '../components/Figure';
import { Icon } from '../components/icons';
import { Body, Button, Label, tap, Title } from '../components/ui';
import { Avoid } from '../data/moves';
import { fmtTime, setReminder } from '../lib/remind';
import { Goal, Level, PLAN, Profile } from '../lib/session';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

type Opt<T> = { v: T; title: string; sub?: string };

const GOALS: Opt<Goal>[] = [
  { v: 'core', title: 'A flatter, stronger core', sub: 'Deep belly muscles, not crunches' },
  { v: 'posture', title: 'Better posture', sub: 'Shoulders back, standing taller' },
  { v: 'back', title: 'Less back ache', sub: 'From desks, driving and carrying' },
  { v: 'glutes', title: 'Toned legs and glutes', sub: 'Quiet strength, no jumping' },
  { v: 'energy', title: 'More energy', sub: 'Move a little, feel a lot better' },
];
const TIMES: Opt<number>[] = [
  { v: 5, title: '5 minutes', sub: 'Better than nothing, and it counts' },
  { v: 10, title: '10 minutes', sub: 'The sweet spot for most busy days' },
  { v: 15, title: '15 minutes', sub: 'A proper session' },
  { v: 20, title: '20 minutes', sub: 'When you can steal a little more' },
];
const SLOTS: Opt<Profile['slot']>[] = [
  { v: 'morning', title: 'Before everyone wakes up' },
  { v: 'lunch', title: 'On a lunch break' },
  { v: 'nap', title: 'During nap time' },
  { v: 'evening', title: 'When the day is done' },
];
const SLOT_TIME: Record<Profile['slot'], [number, number]> = { morning: [6, 30], lunch: [12, 30], nap: [14, 0], evening: [20, 30] };
const LEVELS: Opt<Level>[] = [
  { v: 1, title: 'New to Pilates', sub: 'Start gentle, learn the basics' },
  { v: 2, title: 'Done a few classes', sub: 'Know a hundred from a plank' },
  { v: 3, title: 'I practise often', sub: 'Bring the harder moves' },
];
const AVOIDS: Opt<Avoid>[] = [
  { v: 'knees', title: 'My knees' },
  { v: 'back', title: 'My lower back' },
  { v: 'wrists', title: 'My wrists' },
];

const STEPS = 8;

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { state, setProfile, set } = useStore();
  const p = state.profile;
  const [step, setStep] = useState(0);
  const [building, setBuilding] = useState(false);

  const next = () => setStep(x => Math.min(STEPS - 1, x + 1));
  const back = () => setStep(x => Math.max(0, x - 1));

  useEffect(() => {
    if (step !== 6) return;
    setBuilding(true);
    const t = setTimeout(() => setBuilding(false), 2200);
    return () => clearTimeout(t);
  }, [step]);

  const finish = async (remind: boolean) => {
    if (remind) {
      const [h, m] = SLOT_TIME[p.slot];
      const ok = await setReminder(h, m);
      set({ reminder: ok ? { hour: h, minute: m } : null });
    }
    set({ onboarded: true });
    router.replace('/(tabs)');
    router.push({ pathname: '/paywall', params: { from: 'onboarding' } });
  };

  const list = <T,>(opts: Opt<T>[], cur: T, pick: (v: T) => void) => (
    <View style={{ gap: 10 }}>
      {opts.map(o => {
        const on = o.v === cur;
        return (
          <Pressable key={String(o.v)} onPress={() => { tap(); pick(o.v); }} style={[st.opt, on && st.optOn]}>
            <View style={{ flex: 1 }}>
              <Text style={[st.optTitle, on && { color: C.ink }]}>{o.title}</Text>
              {o.sub ? <Text style={[st.optSub, on && { color: '#F7E6DD' }]}>{o.sub}</Text> : null}
            </View>
            <View style={[st.radio, on && st.radioOn]}>{on ? <Icon.check size={14} color={C.clay} /> : null}</View>
          </Pressable>
        );
      })}
    </View>
  );

  const avoidLabel = useMemo(() => {
    if (!p.avoid.length) return null;
    const words = p.avoid.map(a => (a === 'back' ? 'lower back' : a));
    return `Gentle on your ${words.join(' and ')}`;
  }, [p.avoid]);

  const goalLine = GOALS.find(g => g.v === p.goal)?.title.toLowerCase();

  let body: React.ReactNode = null;
  // Every question screen has a Continue button pinned at the bottom, so the answer that is
  // already picked can be kept without tapping it again.
  let footer: React.ReactNode = null;
  if (step >= 1 && step <= 4) footer = <Button title="Continue" onPress={next} />;
  if (step === 0) {
    body = (
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <View style={{ alignItems: 'center', marginTop: 24 }}>
          <View style={st.hero}>
            <Figure move="pelvic_curl" size={300} playing period={3.6} />
          </View>
        </View>
        <View>
          <Label style={{ color: C.clay, marginBottom: 10 }}>Matlet</Label>
          <Title style={{ fontSize: 36, lineHeight: 42 }}>Pilates that fits{'\n'}a busy day.</Title>
          <Body dim style={{ marginTop: 12 }}>
            Short, quiet workouts on your living room floor. No kit, no jumping, no studio. Just you and ten minutes.
          </Body>
          <Button title="Build my plan" onPress={next} style={{ marginTop: 28 }} />
        </View>
      </View>
    );
  } else if (step === 1) {
    body = (
      <>
        <Title>What would feel best right now?</Title>
        <Body dim style={st.lead}>We'll shape your plan around it.</Body>
        {list(GOALS, p.goal, v => setProfile({ goal: v }))}
      </>
    );
  } else if (step === 2) {
    body = (
      <>
        <Title>How much time can you give most days?</Title>
        <Body dim style={st.lead}>Be honest. A plan you can keep beats a perfect one.</Body>
        {list(TIMES, p.minutes, v => setProfile({ minutes: v }))}
      </>
    );
  } else if (step === 3) {
    body = (
      <>
        <Title>When does it usually fit?</Title>
        <Body dim style={st.lead}>Every move is quiet, so nobody wakes up.</Body>
        {list(SLOTS, p.slot, v => setProfile({ slot: v }))}
      </>
    );
  } else if (step === 4) {
    body = (
      <>
        <Title>How familiar is Pilates?</Title>
        <Body dim style={st.lead}>You can change this any time.</Body>
        {list(LEVELS, p.level, v => setProfile({ level: v }))}
      </>
    );
  } else if (step === 5) {
    body = (
      <>
        <Title>Anything we should go easy on?</Title>
        <Body dim style={st.lead}>Pick any that apply. We'll swap those moves out.</Body>
        <View style={{ gap: 10 }}>
          {AVOIDS.map(o => {
            const on = p.avoid.includes(o.v);
            return (
              <Pressable
                key={o.v}
                onPress={() => { tap(); setProfile({ avoid: on ? p.avoid.filter(x => x !== o.v) : [...p.avoid, o.v] }); }}
                style={[st.opt, on && st.optOn]}
              >
                <Text style={[st.optTitle, { flex: 1 }, on && { color: C.ink }]}>{o.title}</Text>
                <View style={[st.box, on && st.radioOn]}>{on ? <Icon.check size={14} color={C.clay} /> : null}</View>
              </Pressable>
            );
          })}
        </View>
        <Text style={st.note}>If you're pregnant, recently had a baby, or have an injury, check with your doctor before you start.</Text>
      </>
    );
    footer = <Button title={p.avoid.length ? 'Continue' : 'Nothing, all good'} onPress={next} />;
  } else if (step === 6) {
    body = building ? (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Figure move="roll_down" size={220} playing period={2.4} />
        <Title style={{ textAlign: 'center', marginTop: 20, fontSize: 26 }}>Building your plan…</Title>
        <Body dim style={{ textAlign: 'center', marginTop: 8 }}>Picking moves for {goalLine}.</Body>
      </View>
    ) : (
      <>
        <Label style={{ color: C.clay }}>Your plan is ready</Label>
        <Title style={{ marginTop: 8 }}>28 days, {p.minutes} minutes a day.</Title>
        <View style={st.planCard}>
          <Row icon={<Icon.sparkle size={18} color={C.clay} />} text={`Built for ${goalLine}`} />
          <Row icon={<Icon.clock size={18} color={C.clay} />} text={`${p.minutes} minutes, ${LEVELS.find(l => l.v === p.level)?.title.toLowerCase()}`} />
          <Row icon={<Icon.moves size={18} color={C.clay} />} text="Quiet moves, no jumping, no kit" />
          {avoidLabel ? <Row icon={<Icon.check size={18} color={C.clay} />} text={avoidLabel} /> : null}
        </View>
        <Label style={{ marginTop: 22, marginBottom: 10 }}>Your first week</Label>
        {PLAN.slice(0, 4).map(d => (
          <View key={d.day} style={st.dayRow}>
            <Text style={st.dayNum}>{d.day}</Text>
            <View style={{ flex: 1 }}>
              <Text style={st.dayTitle}>{d.title}</Text>
              <Text style={st.daySub}>{d.note}</Text>
            </View>
          </View>
        ))}
      </>
    );
    if (!building) footer = <Button title="Continue" onPress={next} />;
  } else if (step === 7) {
    const [h, m] = SLOT_TIME[p.slot];
    body = (
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <View>
          <Title>Want a little nudge?</Title>
          <Body dim style={st.lead}>A small nudge makes it easier to keep going. We'll send one quiet note a day, and you can change the time later.</Body>
          <View style={st.bell}>
            <Text style={st.bellTime}>{fmtTime(h, m)}</Text>
            <Text style={st.bellSub}>{SLOTS.find(s => s.v === p.slot)?.title}</Text>
          </View>
        </View>
        <View style={{ gap: 6 }}>
          <Button title="Remind me" onPress={() => finish(true)} />
          <Button title="Not now" kind="ghost" onPress={() => finish(false)} />
        </View>
      </View>
    );
  }

  const showTop = step > 0 && !(step === 6 && building);
  return (
    <View style={[st.wrap, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
      {showTop ? (
        <View style={st.top}>
          <Pressable onPress={() => { tap(); back(); }} hitSlop={12} style={{ width: 32 }}>
            <Icon.back size={24} color={C.dim} />
          </Pressable>
          <View style={st.track}>
            <View style={[st.fill, { width: `${(step / (STEPS - 1)) * 100}%` }]} />
          </View>
          <View style={{ width: 32 }} />
        </View>
      ) : null}
      {step === 0 || step === 7 || (step === 6 && building) ? (
        <View style={{ flex: 1, paddingHorizontal: 24 }}>{body}</View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      )}
      {footer ? <View style={st.footer}>{footer}</View> : null}
    </View>
  );
}

function Row({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 7 }}>
      {icon}
      <Text style={{ fontFamily: F.medium, fontSize: 15.5, color: C.text, flex: 1 }}>{text}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 22, gap: 12 },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.soft, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: C.clay, borderRadius: 3 },
  lead: { marginTop: 8, marginBottom: 22 },
  hero: { width: 330, height: 260, borderRadius: 32, backgroundColor: C.claySoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  opt: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 16, gap: 12 },
  optOn: { backgroundColor: C.clay, borderColor: C.clay },
  optTitle: { fontFamily: F.semi, fontSize: 16.5, color: C.text },
  optSub: { fontFamily: F.body, fontSize: 14, color: C.dim, marginTop: 3 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: C.ink, borderColor: C.ink },
  footer: { paddingHorizontal: 24, paddingTop: 12 },
  note: { fontFamily: F.body, fontSize: 13, lineHeight: 19, color: C.faint, marginTop: 18 },
  planCard: { backgroundColor: C.card, borderRadius: 24, borderWidth: 1, borderColor: C.line, padding: 16, marginTop: 18 },
  dayRow: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  dayNum: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.claySoft, textAlign: 'center', lineHeight: 34, fontFamily: F.semi, color: C.clayDeep, overflow: 'hidden' },
  dayTitle: { fontFamily: F.semi, fontSize: 15.5, color: C.text },
  daySub: { fontFamily: F.body, fontSize: 13.5, color: C.dim, marginTop: 2 },
  bell: { marginTop: 30, alignSelf: 'center', alignItems: 'center', backgroundColor: C.card, borderRadius: 28, paddingVertical: 28, paddingHorizontal: 40, borderWidth: 1, borderColor: C.line },
  bellTime: { fontFamily: F.serif, fontSize: 44, color: C.text },
  bellSub: { fontFamily: F.body, fontSize: 15, color: C.dim, marginTop: 6 },
});
